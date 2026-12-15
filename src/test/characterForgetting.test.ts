import { expect, it } from 'vitest';
// @ts-expect-error Native evidence only.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Native evidence only.
import { gzipSync, gunzipSync } from 'node:zlib';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { canonicalEncode as encode, list, text, signed, unsigned as u, typedIdentifier,
    type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { restoreAuthoritativeState, statePathValue } from '../substrate/state';
import { dataItems, dataKey as key, dataField as f, dataText, dataUnsigned as uint } from '../campaign2/canonicalData';
import { characterModelIdentity, prepareCharacterModel, createCharacterRun } from '../assembled/character';
import { decodeCognitive as decode, receivingRecord as rec } from '../assembled/codecs';
import { APPEARANCE_EPISODE, newAppearance, appearancePath, appearanceEpisode, isAppearancePath,
    deriveFamiliarity, sensoryRecall, fragmentAppearance, FAMILIARITY, VIVID } from '../assembled/familiarity';
import { RECOLLECTION, summaryPath, summaryValue, isSummaryPath, creditSummary, recollectAppearance } from '../assembled/recollection';
import { isPositionEpisodePath, isSocialEpisodePath, MEMORY_FORMATION } from '../assembled/memory';
import { isInstructionPath } from '../assembled/intentionMemory';
import { isEffectEpisodePath } from '../assembled/effectEvidence';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { traceCosts } from './fixtures/reductionObservation';
import { sha } from './fixtures/pressureAlternative';
import { version, decoder, empty, form, episodes, summaries, recall, type Memory } from './fixtures/forgetting';

const collect = process.env.CHARACTER_H5 === 'collect';
const fixtures = collect ? {
    ...(await import('./fixtures/assembledRecollection')),
    ...(await import('./fixtures/assembledMemoryFinal')),
    ...(await import('./fixtures/assembledFinalCandidate')),
    C: (await import('./fixtures/assembledFamiliarity')).C
} : undefined;
const rows = (v: V) => dataItems(v, 'list');
const digest = (v: V) => sha(encode(v));
const tagged = (v: V, name: string) => typeof v !== 'boolean' && v.kind === 'list' && v.items.length > 0 &&
    key(v.items[0]) === key(text(name));

function controls() {
    const percept = (at: number, detail?: boolean, category = 1, source = at) => list([
        typedIdentifier(1115, u(source)), typedIdentifier(1106, u(at)), signed(at), u(category),
        list([true]), list([false]), list(detail === undefined ? [] : [detail])]);
    const sample = (at: number, detail?: boolean, category = 1, source = at) =>
        newAppearance(percept(at, detail, category, source), BigInt(at),
            list([list([u(2)]), list([u(2)]), list(detail === undefined ? [] : [u(2)])]));
    const query = (m: Memory, at: number) => {
        const p = percept(at), v = recall(m, p), a = rows(v.report);
        return { status: Number(uint(a[2])), detail: rows(a[5]), sources: rows(a[6]).length,
            band: dataText(rows(v.sensory)[4]) };
    };
    function swapped(first: boolean) {
        const m = empty(8), a = sample(1, first), b = sample(2, !first);
        form(m, a, 1n); form(m, b, 2n);
        const earlier = query(m, 10);
        expect(earlier).toEqual({ status: 1, detail: [first], sources: 0, band: 'Vivid' });
        const summary = creditSummary(creditSummary(undefined, a), b);
        const gap = sample(10, undefined, 2);
        expect(form(m, gap, 10n).retired).toBe(2);
        const expected = [fragmentAppearance(a), fragmentAppearance(b), gap];
        expect(episodes(m)).toEqual(expected);
        expect(summaries(m)).toEqual([summary]);
        const full = deriveFamiliarity(percept(11), expected);
        const report = recollectAppearance(full, expected, summary);
        expect(recall(m, percept(11))).toEqual({ familiarity: full, report, sensory: sensoryRecall(report, expected) });
        const tie = query(m, 11);
        expect(tie).toEqual({ status: 2, detail: [], sources: 0, band: 'Fragmentary' });
        const snapshot = structuredClone(m);
        // These attempts would also age the most recent entry if applied.
        for (const bad of [sample(16, true, 1, 1), sample(16, true, 1, 2), sample(2, true), list([])])
            expect(() => form(m, bad, 16n)).toThrow();
        expect(() => form(m, sample(10, true), 10n)).toThrow();
        expect(m).toEqual(snapshot);
        expect(() => creditSummary(summary, sample(16, true, 1, 1))).toThrow();
        form(m, sample(11, true, 2), 11n);
        expect(query(m, 12)).toEqual(tie);
        form(m, sample(12, true), 12n);
        const later = query(m, 13);
        expect(later).toEqual({ status: 3, detail: [true], sources: 3, band: 'Fragmentary' });
        return { snapshot, earlier, tie, later, m };
    }
    const a = swapped(false), b = swapped(true);
    expect(a.snapshot).toEqual(b.snapshot);
    expect(a.m).toEqual(b.m);
    const contradiction = [1, 2].map(n => {
        const m = empty(8);
        for (let i = 1; i <= n; i++) form(m, sample(i, true), BigInt(i));
        form(m, sample(6, undefined), 6n);
        const prior = query(m, 7);
        form(m, sample(7, false), 7n);
        return { prior, after: query(m, 8) };
    });
    expect(contradiction.map(x => x.prior.detail)).toEqual([[true], [true]]);
    expect(contradiction.map(x => x.after.detail)).toEqual([[], [true]]);
    const denied = empty(4);
    form(denied, sample(1), 1n);
    expect(summaries(denied)).toHaveLength(0);
    expect(query(denied, 2).status).toBe(2);
    return { before: [a.earlier, b.earlier], converged: a.tie, later: a.later, contradiction,
        rejected: ['expired source', 'repeated source', 'wrong time', 'malformed', 'same instant'] };
}

function owner(m: Memory, holder: V, state: ReturnType<typeof restoreAuthoritativeState>) {
    const actual = state.entries().filter(e => isAppearancePath(e.path) || isSummaryPath(e.path));
    const expected = [
        ...episodes(m).map(value => ({ path: appearancePath(holder, appearanceEpisode(value)[2]), value })),
        ...summaries(m).map(value => ({ path: summaryPath(holder, summaryValue(value)[1]), value }))
    ];
    expect(expected.length).toBe(actual.length);
    for (const { path, value } of expected) {
        const read = state.read(path);
        expect(read.presence).toBe(true);
        expect(key(value)).toBe(key(read.value!));
    }
    return digest(list(expected.map(e => list([statePathValue(e.path), e.value]))));
}

async function execute(mode: 'baseline' | 'evicted') {
    const { fixture155, currentMemory, finalCandidate, C } = fixtures!;
    const b = finalCandidate(currentMemory(fixture155(mode)));
    expect(b.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    const retention = rows(rows(decode(b.s.registry))[8]), capacity = Number(uint(retention[5]));
    expect(rows(retention[4])).toHaveLength(0);
    expect(capacity).toBe(mode === 'baseline' ? 32 : 2);
    const model = await prepareCharacterModel(b.s), run = await createCharacterRun(model, b.d);
    const m = empty(capacity), repeat = empty(capacity);
    let restored: Memory | undefined;
    owner(m, C, restoreAuthoritativeState(decode(b.d.initialState)));
    let out = 0, traced = 0;
    const points = [];
    for (let i = 1; i <= 8; i++) {
        expect(await run.settleNextInstant()).toBe(true);
        const s = run.snapshot(), state = restoreAuthoritativeState(decode(s.state));
        expect(s.clock).toBe(BigInt(i));
        const all = rows(decode(s.outputs)), trace = rows(decode(s.trace));
        const next = all.slice(out), fresh = trace.slice(traced);
        out = all.length; traced = trace.length;
        const one = (tag: string) => {
            const values = next.filter(v => tagged(v, tag));
            expect(values, tag + ' at ' + i).toHaveLength(1);
            return values[0];
        };
        // Only the permitted input projection. No scores, result, prior
        // episode, archive or true detail from the reference crosses here.
        const familiar = one(FAMILIARITY), percept = rows(familiar)[2], report = one(RECOLLECTION);
        const sensory = next.filter(v => tagged(v, VIVID));
        const answers = recall(m, percept);
        expect(key(answers.familiarity)).toBe(key(familiar));
        expect(key(answers.report)).toBe(key(report));
        expect(sensory.length).toBeLessThanOrEqual(1);
        if (sensory.length) expect(key(answers.sensory)).toBe(key(sensory[0]));
        expect(recall(m, percept)).toEqual(answers);
        expect(recall(repeat, percept)).toEqual(answers);
        if (restored) expect(recall(restored, percept)).toEqual(answers);

        // Several trace contributions may share one authenticated event.
        const formations = new Map<string, V>();
        for (const v of fresh) {
            const e = rec(f(rec(v, 160n), 4n), 130n);
            if (key(f(e, 5n)) !== key(MEMORY_FORMATION)) continue;
            const value = f(e, 6n);
            if (!tagged(value, APPEARANCE_EPISODE)) continue;
            expect(uint(f(e, 3n))).toBe(140n);
            expect(key(f(e, 2n))).toBe(key(signed(i)));
            const event = key(f(e, 1n));
            if (formations.has(event)) expect(key(value)).toBe(key(formations.get(event)!));
            formations.set(event, value);
        }
        expect(formations.size).toBe(1);
        const incoming = [...formations.values()][0], a = appearanceEpisode(incoming);
        expect(key(a[2])).toBe(key(rows(percept)[0]));
        expect(key(a[8])).toBe(key(rows(percept)[6]));
        expect(state.entries().some(({ path }) => isInstructionPath(path) || isEffectEpisodePath(path) ||
            isPositionEpisodePath(path) || isSocialEpisodePath(path))).toBe(false);
        const cost = form(m, incoming, s.clock);
        expect(form(repeat, structuredClone(incoming), s.clock)).toEqual(cost);
        if (restored) {
            expect(form(restored, structuredClone(incoming), s.clock)).toEqual(cost);
            expect(restored).toEqual(m);
        }
        expect(repeat).toEqual(m);
        const correspondence = owner(m, C, state);
        if (i === 4) {
            restored = structuredClone(m);
            expect(owner(restored, C, state)).toBe(correspondence);
        }
        const r = rows(report), votes = m.categories.get(1n)!;
        points.push({ at: i, cost, correspondence, incoming: digest(incoming), percept: digest(percept),
            sensory: sensory.length ? dataText(rows(sensory[0])[4]) : null,
            status: Number(uint(r[2])), detail: rows(r[5]), supports: rows(r[6]).length,
            source: rows(r[3]).map(digest), balance: Number(votes.balance), n: votes.sources.length,
            shape: a.length, remembered: episodes(m).map(e => rows(appearanceEpisode(e)[8])),
            familiarity: digest(familiar), report: digest(report), state: sha(s.state), outputs: sha(s.outputs),
            trace: sha(s.trace), decisions: sha(run.decisionHistory()), save: sha(run.save()) });
    }
    const costs = await traceCosts(run.snapshot().trace);
    return { mode, version, decoder, capacity, model: sha(characterModelIdentity(model)), run: sha(run.runIdentity()),
        seed: sha(b.d.runSeed), initial: sha(b.d.initialState), inputs: sha(b.d.orderedInputs),
        points: points.map(p => ({ ...p, ...costs.get(p.at)! })) };
}

type Result = Awaited<ReturnType<typeof execute>>;
it('H5 forgetting', async () => {
    const file = 'docs/planning/CHARACTER_REDUCTION_H5.json.gz';
    const header = { version, decoder, revision: '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',
        rules: '0.186-candidate', rng: RANDOM_ALGORITHM_VERSION,
        sources: ['src/test/characterForgetting.test.ts', 'src/test/fixtures/forgetting.ts',
            'src/test/fixtures/assembledFamiliarity.ts', 'src/test/fixtures/assembledRecollection.ts',
            'src/test/fixtures/assembledMemoryFinal.ts', 'src/test/fixtures/assembledFinalCandidate.ts',
            'src/test/assembledPerceptualMemoryFinal.test.ts', 'src/test/assembledPerceptualMemoryFinalReplay.test.ts',
            'src/test/fixtures/reductionObservation.ts', 'src/test/fixtures/pressureAlternative.ts',
            'src/assembled/familiarity.ts', 'src/assembled/recollection.ts', 'src/assembled/memory.ts',
            'src/assembled/retention.ts'].map(path =>
                [path, sha(readFileSync(path, 'utf8').replaceAll('\r\n', '\n'))]) };
    const checks = controls();
    if (collect) expect(existsSync(file)).toBe(false);
    const receipt: { header: typeof header; checks: typeof checks; runs: Result[]; failure?: string } =
        collect ? { header, checks, runs: [] } : JSON.parse(gunzipSync(readFileSync(file)).toString('utf8'));
    expect(receipt.header).toEqual(header);
    expect(receipt.checks).toEqual(checks);
    expect(receipt.failure).toBeUndefined();
    const plan = ['baseline', 'evicted'] as const;
    function verify(run: Result, i: number) {
        const ps = run.points, fourth = ps[3], fifth = ps[4], eighth = ps[7];
        expect([run.mode, run.version, run.decoder]).toEqual([plan[i], version, decoder]);
        expect(ps.map(p => p.at)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
        expect(ps.map(p => p.n)).toEqual([1, 2, 3, 3, 3, 4, 5, 5]);
        expect(ps.map(p => p.balance)).toEqual([1, 0, -1, -1, -1, 0, 1, 1]);
        for (const p of ps) expect(p.cost.recent).toBeLessThanOrEqual(3);
        if (!i) {
            expect([fourth.status, fourth.detail, fourth.remembered[0]]).toEqual([1, [true], []]);
            expect([fifth.status, fifth.detail, fifth.supports]).toEqual([3, [false], 3]);
            expect([eighth.status, eighth.detail, eighth.supports]).toEqual([3, [true], 5]);
            expect(eighth.source).toEqual(fourth.source);
            expect(eighth.remembered[0]).toEqual([]);
            expect(ps.reduce((n, p) => n + p.cost.retired, 0)).toBe(5);
        } else {
            // M495 checks absence at 4. The fresh unknown imprint at 4
            // can anchor a reconstruction at 5 despite eviction of 1.
            expect([fourth.status, fifth.status, fifth.detail, fifth.supports]).toEqual([0, 3, [false], 3]);
            expect(eighth.status).toBe(0);
            expect(ps.reduce((n, p) => n + p.cost.evicted, 0)).toBe(6);
            expect(eighth.remembered).toHaveLength(2);
        }
    }
    if (!collect) {
        expect(receipt.runs).toHaveLength(2);
        receipt.runs.forEach(verify);
        return;
    }
    function persist() {
        const bytes = gzipSync(JSON.stringify(receipt), { level: 9 });
        writeFileSync(file, bytes);
        expect(bytes.length).toBeLessThan(1048576);
    }
    try {
        for (const mode of plan) {
            const run = await execute(mode);
            receipt.runs.push(run);
            persist();
            verify(run, receipt.runs.length - 1);
            console.info('H5', mode, run.points.length, 'checkpoints');
        }
    } catch (e) {
        receipt.failure = String(e);
        persist();
        throw e;
    }
}, 580_000);
