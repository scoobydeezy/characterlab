import { expect, it } from 'vitest';
import { retainedEpisodeIds, type UncreditedEpisode } from '../assembled/retention';
import { rankPositionPresentations, type PositionAccessCandidate as Row } from '../assembled/positionPresentation';
import type { MemoryUseLaw } from '../assembled/memoryUse';
import { certify, choose, decode, remove, rehearse, retain, version, decoder } from './fixtures/episodeSelection';
import { componentReceipt, hash, source } from './fixtures/componentReceipt';

const pins = [
    'e6131e62187789d26e00ff90d0637c4e20389353a3ac2310ebbbe5f8009a43b7',
    'af4062b04acc4628a44647914f71d0f65283aac401c0be3fe489ba32af4bcd6c',
    '92d0382591b73ca757148b431ac04f42fcea36bcc5740f2fbf716b8121c5703a',
    'fc49c637ec84c9e0905cb90434013594ec8fc303592627a437d1119b791de8e7',
    '1e4fce92a8a53276ff837e2a87da51b7822c64ac7733127ba819880c72106498',
    'ff992e7c772cd1e568c8d0b26fc5ce64d6b8385071cc74182b2e717018cd02c3',
    '48fddfc034d90c960503275412aa88fddf8fd02215f55e724373316c6e440f70',
    'e41270363df331dea36eacb4f8193a1d1a916c13b752dafc2be54ede8d3bb52d',
    'c321843cb2d7ad04e306faae12160e4ae424474af8d41be0146abd5feb255e29'
];
type Case = { index: number; candidate: string; status: string; model: string; run: string;
    spec: { law: MemoryUseLaw; capacity: number; now: number; cue: string };
    acquired: { acquiredAt: number; acquisition: string; significance: string[]; used: boolean }[];
    retained: number[]; selected: number[];
    access: { acquiredAt: string; acquisition: string; priorPresentations: string[]; score: string; base: string; pull: string }[] };

function check(m: ReturnType<typeof certify>, at: bigint, slots: number) {
    const actual = choose(m, at, slots);
    const full = rankPositionPresentations(m.rows, at, slots, 'PresentationFrequency');
    expect([actual.selected, actual.eligible]).toEqual([full.selected, full.eligible]);
    return actual;
}

function archived(c: Case) {
    const { law, capacity, now, cue } = c.spec, at = BigInt(now), slots = cue === 'matching' ? 1 : 0;
    expect([c.status, c.candidate]).toEqual(['PASS', '0.186-candidate']);
    const prior: UncreditedEpisode[] = c.acquired.map(x => ({ acquisition: BigInt(x.acquisition),
        acquiredAt: BigInt(x.acquiredAt), kind: 'event', significant: x.significance.length > 0,
        useProtection: x.used }));
    const keep = retain(prior, at, capacity, law);
    expect(keep.ids).toEqual(retainedEpisodeIds(prior, at, { diagnostic: 0, body: 0, event: capacity }, law));
    const rows: Row[] = c.access.map(x => ({ acquisition: BigInt(x.acquisition),
        acquiredAt: BigInt(x.acquiredAt), history: x.priorPresentations.map(BigInt) }));
    expect(new Set(keep.ids)).toEqual(new Set(rows.map(r => r.acquisition)));
    const dates = (ids: bigint[]) => rows.filter(r => ids.includes(r.acquisition)).map(r => Number(r.acquiredAt)).sort((a,b) => a-b);
    expect(dates(keep.ids)).toEqual(c.retained);
    const m = certify(rows, at), result = check(m, at, slots);
    expect(dates(result.selected)).toEqual(c.selected);
    const ratio = (q: { numerator: bigint; denominator: bigint }) => q.numerator + '/' + q.denominator;
    expect(decode(m, at, slots).scores.map(s => [ratio(s.base), ratio(s.pull), ratio(s.score)]))
        .toEqual(c.access.map(s => [s.base, s.pull, s.score]));
    expect(certify(structuredClone(rows), at)).toEqual(m);
    const copy = structuredClone(m);
    expect(choose(copy, at, slots)).toEqual(result);
    const next = rehearse(copy, at, slots);
    expect(next.rows).toEqual(rows.map(r => result.selected.includes(r.acquisition)
        ? { ...r, history: [...r.history, at] } : r));
    const later = check(next, 5000n, 2);
    if (later.selected.length) check(remove(next, later.selected[0]), 5001n, 1);
    return { index: c.index, model: c.model, run: c.run, law, capacity, cue, now, keep, result,
        comparisons: m.comparisons, terms: rows.reduce((n, r) => n + r.history.length, 0), later };
}

function controls() {
    const laws: MemoryUseLaw[] = ['SignificanceFirst', 'UseOnly', 'SharedProtection', 'AgeOnly'];
    let checks = 0;
    for (const law of laws) for (let bits = 0; bits < 64; bits++) {
        const rows = [300n, 2n, 128n].map((acquisition, i): UncreditedEpisode => ({ acquisition, kind: 'event',
            acquiredAt: i ? 2n : 1n, significant: !!(bits & 1 << (2*i)), useProtection: !!(bits & 2 << (2*i)) }));
        for (let limit = 0; limit <= 3; limit++) {
            const full = retainedEpisodeIds(rows, 3n, { diagnostic: 0, body: 0, event: limit }, law);
            expect(retain(rows, 3n, limit, law).ids).toEqual(full);
            checks++;
        }
    }
    const row = (id: number, ...times: number[]): Row => ({
        acquisition: BigInt(id), acquiredAt: BigInt(times[0]), history: times.map(BigInt) });
    const crossing = certify([row(1, 1, 2), row(2, 9)], 10n);
    const early = check(crossing, 10n, 1), late = check(crossing, 30n, 1);
    expect([early.path, early.selected, late.selected]).toEqual(['full', [2n], [1n]]);
    const tie = certify([row(2, 1, 3), row(1, 1, 3)], 4n);
    expect(check(tie, 4n, 1).selected).toEqual([1n]);
    const extra = certify([tie.rows[1], row(2, 1, 3, 4)], 5n);
    expect(check(extra, 5n, 1).selected).toEqual([2n]);
    expect(check(certify([...tie.rows, row(3, 4)], 5n), 5n, 1).path).toBe('full');
    expect(() => certify([row(1, 1), row(1, 2)], 3n)).toThrow();
    expect(() => certify([row(1, 1, 3)], 3n)).toThrow();
    expect(() => choose(tie, 3n, 1)).toThrow();
    expect(() => choose(tie, 4n, 33)).toThrow();
    expect(() => rehearse(certify([row(1, 1, ...Array(1023).fill(2))], 3n), 3n, 1)).toThrow();
    let prefix = certify([row(2, 2), row(1, 1), row(3, 3)], 4n);
    for (let i = 4n; i < 20n; i++) {
        expect(check(prefix, i, Number(i % 4n)).path).toBe('ordered');
        prefix = rehearse(prefix, i, Number(i % 4n));
    }
    return { checks, early, late, prefix: check(prefix, 1000000n, 3) };
}

it('H8 compares retention and durable recall order', () => {
    componentReceipt('H8', version, decoder, ['src/test/characterEpisodeSelection.test.ts',
        'src/test/fixtures/episodeSelection.ts', 'src/assembled/retention.ts',
        'src/assembled/positionPresentation.ts', 'src/campaign3/encodingAccessMath.ts'], () => {
        const cases = pins.flatMap((pin, i) => {
            const data = source('docs/planning/ASSEMBLED_CHARACTER_M' + (497+i) + '_CASES.json');
            expect(hash(data)).toBe(pin);
            return (JSON.parse(data).attempts as Case[]).map(archived);
        });
        expect(cases.map(c => c.index)).toEqual(Array.from({ length: 68 }, (_, i) => i));
        return { pins, controls: controls(), cases };
    });
}, 60000);
