import { expect, it } from 'vitest';
// @ts-expect-error Node-only evidence.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Node-only evidence.
import { createHash } from 'node:crypto';
// @ts-expect-error Explicit opt-in collection.
import process from 'node:process';
import { appendPositionPresentations, positionHistory, rankPositionPresentations,
    type PositionAccessCandidate as Row } from '../assembled/positionPresentation';
import { list, signed } from '../substrate/canonicalEncoding';
import type { ExactRational } from '../substrate/exactMath';
import { decoder, pack, publish, rank, unpack, version } from './fixtures/presentationMemory';

const normalized = (path: string): string => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const digest = (s: string): string => createHash('sha256').update(s).digest('hex');
const fraction = (q: ExactRational) => q.numerator + '/' + q.denominator;
const pins = [
    'e6131e62187789d26e00ff90d0637c4e20389353a3ac2310ebbbe5f8009a43b7',
    'af4062b04acc4628a44647914f71d0f65283aac401c0be3fe489ba32af4bcd6c',
    '92d0382591b73ca757148b431ac04f42fcea36bcc5740f2fbf716b8121c5703a'
];
type Access = { acquiredAt: string; acquisition: string; base: string; pull: string; score: string;
    priorPresentations: string[] };
type Memory = ReturnType<typeof pack>['memory'];

function compare(m: Memory, rows: readonly Row[], now: bigint, slots = 1) {
    expect(unpack(m)).toEqual(rows);
    const full = rankPositionPresentations(rows, now, slots, 'PresentationFrequency');
    const trial = rank(m, now, slots);
    expect(trial.result).toEqual(full);
    return { terms: trial.terms, fullTerms: rows.reduce((n, x) => n + x.history.length, 0),
        selected: trial.result.selected.map(String), eligible: trial.result.eligible.map(String),
        scores: trial.result.scores.map(x => fraction(x.score)) };
}

// The original reader and updater inspect only fields 5 and 10 here.
// Other fields are opaque. No synthetic episode enters authoritative state.
function updated(row: Row, at: bigint, count: number) {
    const v = list([false, false, false, false, false, signed(row.acquiredAt),
        false, false, false, false, list(row.history.map(signed))]);
    return { ...row, history: positionHistory(appendPositionPresentations(v, at, count)) };
}

function archived(pin: string, i: number) {
    const source = normalized('docs/planning/ASSEMBLED_CHARACTER_M' + (497 + i) + '_CASES.json');
    expect(digest(source)).toBe(pin);
    const a = JSON.parse(source).attempts[0];
    expect([a.index, a.status, a.candidate, a.spec.law, a.spec.goal, a.spec.capacity, a.spec.cue,
        a.spec.now, a.spec.rehearsals, a.finalReads]).toEqual([8 * i, 'PASS', '0.186-candidate',
        'SignificanceFirst', 'High', i ? 8 : 1, 'matching', 50, i === 2 ? 3 : 0, i ? 8 : 1]);
    expect(a.acquired.find((x: { acquisition: string }) => x.acquisition === '35').significance)
        .toEqual(['MovingCloser']);
    const rows: Row[] = a.access.map((x: Access) => ({ acquisition: BigInt(x.acquisition),
        acquiredAt: BigInt(x.acquiredAt), history: x.priorPresentations.map(BigInt) }));
    expect(rows.map(r => Number(r.acquiredAt)).sort((a, b) => a - b)).toEqual(a.retained);
    const { memory, ...cost } = pack(rows, 50n);
    expect(memory.kind).toBe(i ? 'shared' : 'original');
    const first = compare(memory, rows, 50n);
    const again = pack(structuredClone(rows), 50n);
    expect(again).toEqual({ memory, ...cost });
    expect(compare(again.memory, rows, 50n)).toEqual(first);
    const restored = structuredClone(memory);
    const { scores, selected } = rank(restored, 50n, 1).result;
    expect(scores.map((s, j) => ({ acquisition: String(s.acquisition), acquiredAt: String(s.acquiredAt),
        base: fraction(s.base), pull: fraction(s.pull), score: fraction(s.score),
        priorPresentations: unpack(restored)[j].history.map(String) }))).toEqual(a.access);
    expect(scores.filter(x => selected.includes(x.acquisition)).map(x => Number(x.acquiredAt))).toEqual(a.selected);
    expect(selected).toEqual(i ? [119n] : [35n]);
    expect(a.retainedButUnselectedEarly).toBe(i !== 0);
    const next = rows.map(r => r.acquisition === selected[0] ? updated(r, 50n, 1) : r);
    const after = publish(restored, selected[0], 50n, 1);
    expect(publish(memory, selected[0], 50n, 1)).toEqual(after);
    const later = compare(structuredClone(after), next, 5000n);
    expect(compare(memory, rows, 50n)).toEqual(first);
    expect(() => publish(after, selected[0], 50n, 1)).toThrow();
    expect(() => rank(after, 50n, 1)).toThrow();
    return { pin, index: a.index, model: a.model, run: a.run, retained: a.retained,
        selectedAt: a.selected, path: memory.kind, ...cost,
        prefix: memory.kind === 'shared' ? memory.common.length : 0, first, later };
}

function controls() {
    // Same count, age, last date, exact score at 10. Dates 5,8 and
    // 7,7 both contribute 1/2 now, but 11/28 versus 2/5 at 11.
    const row = (id: bigint, ...dates: bigint[]): Row =>
        ({ acquisition: id, acquiredAt: 1n, history: [1n, 2n, 3n, ...dates, 9n] });
    const rows = [row(2n, 7n, 7n), row(1n, 5n, 8n)];
    const { memory } = pack(rows, 10n);
    expect(memory.kind).toBe('shared');
    const tie = compare(memory, rows, 10n);
    expect(tie.scores[0]).toBe(tie.scores[1]);
    expect(tie.selected).toEqual(['1']);
    const delayed = compare(structuredClone(memory), rows, 11n);
    expect(delayed.selected).toEqual(['2']);
    const batch = publish(memory, 1n, 10n, 2);
    const repeated = compare(batch, [rows[0], updated(rows[1], 10n, 2)], 11n);
    expect(repeated.selected).toEqual(['1']);
    expect(compare(memory, rows, 10n, 0).selected).toEqual([]);
    expect(() => publish(memory, 3n, 10n, 1)).toThrow();
    expect(() => publish(memory, 1n, 10n, 1019)).toThrow();
    expect(() => publish(memory, 1n, 10n, 0)).toThrow();
    expect(() => rank(memory, 10n, 33)).toThrow();
    const capped = publish(memory, 1n, 10n, 1018);
    const limit = compare(capped, [rows[0], updated(rows[1], 10n, 1018)], 11n);
    for (const bad of [[rows[0], rows[0]], [row(1n, 8n, 5n)], [row(1n, 1n)], [row(1n, 10n)]]) {
        expect(() => pack(bad, 10n)).toThrow();
        expect(() => rankPositionPresentations(bad, 10n, 1, 'PresentationFrequency')).toThrow();
    }
    const different = [rows[0], { ...rows[1], history: [1n, 4n, 8n] }];
    const fallback = pack(different, 10n).memory;
    expect(fallback.kind).toBe('original');
    compare(fallback, different, 10n);
    return { tie, delayed, repeated, limit, fallback: fallback.kind };
}

it('H2 defining memory', () => {
    const file = 'docs/planning/CHARACTER_REDUCTION_H2.json';
    const collect = process.env.CHARACTER_H2 === 'collect';
    if (collect) expect(existsSync(file)).toBe(false);
    const cases: ReturnType<typeof archived>[] = [];
    const header = { version, decoder, rules: '0.186-candidate', starts: 0,
        sources: ['src/test/characterPresentationMemory.test.ts', 'src/test/fixtures/presentationMemory.ts',
            'src/assembled/positionPresentation.ts', 'src/campaign3/encodingAccessMath.ts',
            'src/test/assembledDefiningFinalReplay.test.ts'].map(p => [p, digest(normalized(p))]) };
    try {
        const checks = controls();
        pins.forEach((pin, i) => cases.push(archived(pin, i)));
        const receipt = { header, checks, cases };
        if (collect) writeFileSync(file, JSON.stringify(receipt, null, 2) + '\n', { flag: 'wx' });
        expect(JSON.parse(normalized(file))).toEqual(receipt);
    } catch (e) {
        if (collect) writeFileSync(file + '.failure', JSON.stringify({ header, cases, failure: String(e) }),
            { flag: 'wx' });
        throw e;
    }
});
