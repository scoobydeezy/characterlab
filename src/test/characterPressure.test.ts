import { expect, it, vi } from 'vitest';
// @ts-expect-error Native research receipt I/O.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Lossless bounded evidence.
import { gunzipSync, gzipSync } from 'node:zlib';
// @ts-expect-error Explicit one-time collection only.
import process from 'node:process';
import { createCharacterRun, prepareCharacterModel, restorePreparedCharacterRun, characterModelIdentity } from '../assembled/character';
import { GENERAL_HABIT_REGISTRY, GENERAL_HABIT_RULES } from '../assembled/model';
import { BENEFIT } from '../assembled/delayedBenefit';
import { COUNT } from '../assembled/countedGoal';
import { NEED, NEED_MOTIVE } from '../assembled/need';
import { readQ } from '../campaign2/cognitiveMath';
import { dataText, dataField as f, dataItems as items, dataKey as key, dataUnsigned as uint } from '../campaign2/canonicalData';
import { canonicalEncode as enc, list, text, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { receivingRecord as rec, decodeCognitive as decode } from '../assembled/codecs';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import type { Options } from './fixtures/assembledNeedCurrent';
import { alternative, decoder, installPressure, sha } from './fixtures/pressureAlternative';
import { fields, observeInstant, traceCosts } from './fixtures/reductionObservation';

// M517's fixture graph also registers legacy tests. Never load it on receipt
// readback. Collect with -t "^E1 shares pressure" in an isolated Vitest worker.
const group = process.env.CHARACTER_E1;
const collecting = group === 'joint' || group === 'boundaries';
const native = collecting ? await import('./fixtures/assembledNeedCurrent') : undefined;
const activation = collecting ? await import('./fixtures/assembledActivationNative') : undefined;
const final = collecting ? await import('./fixtures/assembledHabitFinal') : undefined;
const at = (v: V) => {
    if (typeof v === 'boolean' || v.kind !== 'signed') throw Error('Missing instant');
    return v.value;
};
const file = 'docs/planning/CHARACTER_REDUCTION_E1.json.gz';
const anchor = 'docs/planning/ASSEMBLED_CHARACTER_M517_NEED_EVIDENCE.json';
const normalized = (file: string): string => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
const sourceHash = (path: string) => sha(new TextEncoder().encode(normalized(path)));
const accepted = JSON.parse(normalized(anchor));
const header = {
    alternative, decoder, revision: '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',
    rng: RANDOM_ALGORITHM_VERSION, baseline: sourceHash(anchor),
    sources: ['characterPressure.test.ts', 'fixtures/pressureAlternative.ts', 'fixtures/reductionObservation.ts',
        'fixtures/assembledNeedCurrent.ts', 'fixtures/assembledActivationNative.ts', 'fixtures/assembledHabitFinal.ts']
        .map(name => [name, sourceHash('src/test/' + name)])
};
const names = ['joint', 'commitment', 'zero', 'unknown', 'alias11', 'alias19'] as const;
type Name = typeof names[number];
const options: Record<Name, Options> = {
    joint: { goals: true }, commitment: { goals: true, responses: 0 },
    zero: { reserve: 100 }, unknown: { permitted: false },
    alias11: { reserve: 11, width: 10 }, alias19: { reserve: 19, width: 10 }
};
const endpoint = (name: Name) => options[name].goals ? 3 : 2;

// Same lift as M517. Nonsocial B, seed 7, capacity 100, rate 0, threshold
// 60, no acquired starting state. Preserve the original sensor permissions.
async function prepare(name: Name) {
    const base = activation!.lift(native!.fixture(options[name]));
    const slots = items(decode(base.s.registry), 'list');
    const b = final!.finalHabit({ ...base, s: { ...base.s, rulesVersion: GENERAL_HABIT_RULES,
        registrySchemaVersion: GENERAL_HABIT_REGISTRY, registry: enc(list([...slots,
            list([text(BENEFIT), list([])]), list([text(COUNT), list([])])])) } });
    const ref = accepted[name];
    expect([b.s.rulesVersion, sha(b.s.registry), sha(b.d.initialState), sha(b.d.orderedInputs), endpoint(name)])
        .toEqual([ref.rules, ref.registry, ref.initial, ref.inputs, Number(ref.clock)]);
    return { name, b, model: await prepareCharacterModel(b.s) };
}

function decision(outputs: readonly V[], clock: number) {
    const report = outputs.find(v => typeof v !== 'boolean' && v.kind === 'list' && v.items.length > 1 &&
        key(v.items[0]) === key(text(NEED)) && at(v.items[1]) === BigInt(clock));
    const d = outputs.find(v => typeof v !== 'boolean' && v.kind === 'record' && v.schema.typeId === 409n &&
        at(f(v, 2n)) === BigInt(clock));
    if (!report || !d) throw Error('Missing E1 decision or pressure report');
    const r = items(report, 'list'), row = rec(d, 409n);
    const context = rec(f(row, 3n), 408n), raw = rec(f(context, 2n), 403n), status = rec(f(row, 4n), 419n);
    const nuclei = items(f(context, 3n), 'list').map(n => rec(f(rec(n, 407n), 1n), 404n));
    const bodily = nuclei.filter(n => key(f(n, 2n)) === key(NEED_MOTIVE));
    const sameAction = bodily.some(n => nuclei.some(m => key(f(m, 2n)) !== key(NEED_MOTIVE) &&
        key(f(n, 1n)) === key(f(m, 1n)) && key(f(n, 3n)) !== key(f(m, 3n))));
    const probs = uint(f(status, 1n)) === 3n ? items(f(rec(f(status, 2n), 420n), 2n), 'list')
        .map(v => f(rec(v, 421n), 2n)) : [];
    return { status: dataText(r[2]), report: sha(enc(report)), need: items(f(raw, 7n), 'list').length,
        tasks: items(f(raw, 3n), 'set').length, reasons: sha(enc(f(context, 3n))), sameAction,
        probabilities: probs.map(v => { const q = readQ(v); return q.numerator + '/' + q.denominator; }),
        encoded: probs.map(key) };
}

type Mode = 'full' | 'candidate' | 'repeat' | 'restore';
type Bytes = Record<'state' | 'trace' | 'outputs' | 'decisions' | 'save', Uint8Array>;
type Checkpoint = { at: number; bytes: Bytes };
const hashes = (bytes: Bytes) => Object.fromEntries(Object.entries(bytes).map(([k, v]) => [k, sha(v)]));

async function execute({ name, b, model }: Awaited<ReturnType<typeof prepare>>, mode: Mode,
    compare?: Checkpoint[], resume?: Uint8Array) {
    const path = mode === 'full' ? 'full' : alternative;
    const probe = installPressure(path);
    const snapshots: Checkpoint[] = [], points = [];
    try {
        const run = resume ? await restorePreparedCharacterRun(model, {
            initialState: b.d.initialState, orderedInputs: b.d.orderedInputs, save: resume
        }) : await createCharacterRun(model, b.d);
        const replay = probe.decode();
        probe.clear();
        const inputs = items(decode(b.d.orderedInputs), 'list').filter(v => typeof v !== 'boolean' && v.kind === 'list');
        let offset = 0;
        if (resume) {
            const start = run.snapshot();
            expect(start.clock).toBe(1n);
            expect(sha(run.save())).toBe(sha(resume));
            offset = items(decode(start.outputs), 'list').length;
        }
        for (let i = 0; i < endpoint(name); i++) {
            try { expect(await run.settleNextInstant()).toBe(true); }
            finally { probe.clear(); }
            const pressure = probe.decode(), s = run.snapshot(), clock = Number(s.clock);
            const bytes = { state: s.state, trace: s.trace, outputs: s.outputs,
                decisions: run.decisionHistory(), save: run.save() };
            const fresh = items(decode(s.outputs), 'list').slice(offset);
            offset += fresh.length;
            const point = { at: clock, digests: hashes(bytes), pressure, fields: fields(s.state),
                outputAdds: fresh.length, ...observeInstant(fresh, inputs, clock),
                costs: (await traceCosts(s.trace)).get(clock)! };
            points.push(point);
            if (compare) {
                const target = compare[snapshots.length];
                expect(clock).toBe(target.at);
                for (const k of Object.keys(bytes) as (keyof Bytes)[]) {
                    const x = bytes[k], y = target.bytes[k];
                    if (x.length !== y.length || !x.every((value, j) => value === y[j]))
                        throw Error(JSON.stringify({ name, mode, clock, k, expected: sha(y), actual: sha(x), pressure }));
                }
            }
            snapshots.push({ at: clock, bytes });
            if (clock >= endpoint(name)) break;
        }
        const last = snapshots[snapshots.length - 1];
        const result = { name, mode, path, decoder: path === 'full' ? '0.186' : decoder,
            model: sha(characterModelIdentity(model)), run: sha(run.runIdentity()), seed: Array.from(b.d.runSeed),
            registry: sha(b.s.registry), initial: sha(b.d.initialState), inputs: sha(b.d.orderedInputs),
            replay, points, decision: decision(items(decode(last.bytes.outputs), 'list'), last.at) };
        return { result, snapshots };
    } finally {
        probe.clear();
        vi.restoreAllMocks();
    }
}

type Result = Awaited<ReturnType<typeof execute>>['result'];
const common = (r: Result) => ({ model: r.model, run: r.run, seed: r.seed, registry: r.registry,
    initial: r.initial, inputs: r.inputs, decision: r.decision,
    points: r.points.map(({ pressure, ...p }) => ({ ...p, reads: pressure.reads.map(({ path, ...a }) => a) })) });

function check(r: Result) {
    const { name, mode, points, decision: d } = r, ref = accepted[name];
    const last = points[points.length - 1];
    expect([r.path, r.decoder]).toEqual(mode === 'full' ? ['full', '0.186'] : [alternative, decoder]);
    expect([r.initial, r.inputs, r.registry, last.at]).toEqual([ref.initial, ref.inputs, ref.registry, endpoint(name)]);
    expect([last.digests.state, last.digests.outputs, last.digests.trace, last.digests.save])
        .toEqual([ref.state.hash, ref.outputs.hash, ref.trace.hash, ref.save]);
    expect([d.need, d.tasks, d.encoded]).toEqual([ref.need, ref.tasks, ref.prob]);
    expect(d.status).toBe(name === 'unknown' ? 'Unavailable' : name === 'zero' ? 'KnownZero' : 'Positive');
    if (name === 'joint') {
        expect(d.sameAction).toBe(true);
        expect(d.probabilities).toEqual(['377/432', '55/432']);
    }
    if (name === 'commitment') expect(d.probabilities).toEqual(['1/1']);
    if (options[name].goals) expect(last.actions.some(a => a.attempt !== null)).toBe(true);
    for (const p of points) {
        expect(p.costs).toBeDefined();
        const { reads, evaluations, hits, fallbacks } = p.pressure;
        if (!reads.length && p !== last) continue;
        expect(reads.map(a => a.reader)).toEqual(['context', 'offer', 'reason']);
        expect(reads.every(a => a.at === p.at)).toBe(true);
        const [first] = reads;
        if (p === last) expect(!!first.sample).toBe(name !== 'unknown');
        expect(fallbacks).toBe(0);
        if (!first.sample) {
            expect(reads.map(a => a.path)).toEqual(['missing', 'missing', 'missing']);
            expect(evaluations).toBe(0);
            continue;
        }
        expect(first.event && first.selection && first.upper && first.threshold && first.pressure).toBeTruthy();
        expect(new Set(reads.map(({ reader, path, ...v }) => JSON.stringify(v))).size).toBe(1);
        expect(reads.map(a => a.path)).toEqual(mode === 'full'
            ? ['reference', 'reference', 'reference'] : ['publish', 'reuse', 'reuse']);
        expect([evaluations, hits]).toEqual(mode === 'full' ? [3, 0] : [1, 2]);
    }
}

it('E1 shares pressure only for the same selected current evidence', async () => {
    expect(header.baseline).toBe('ed955b54e3c06f6de3d6473db355d8d2dcb201d0d093eebdc2b2eab56478c0b5');
    const firstGroup = group === 'joint';
    const receipt: { header: typeof header; runs: Result[]; failure?: string } = firstGroup
        ? { header, runs: [] } : JSON.parse(gunzipSync(readFileSync(file)).toString('utf8'));
    expect(receipt.header).toEqual(header);
    expect(receipt.failure).toBeUndefined();
    if (firstGroup) expect(existsSync(file), 'retain the original E1 evidence').toBe(false);
    if (group === 'boundaries') expect(receipt.runs).toHaveLength(6);
    const persist = () => {
        const bytes = gzipSync(JSON.stringify(receipt), { level: 9 });
        writeFileSync(file, bytes);
        expect(bytes.length).toBeLessThanOrEqual(1048576);
    };
    try {
        let cursor = 0;
        for (const name of names) {
            const jointPair = !!options[name].goals;
            if (firstGroup && !jointPair) break;
            const source = collecting && firstGroup === jointPair ? await prepare(name) : undefined;
            let original: Checkpoint[] = [], candidate: Checkpoint[] = [];
            for (const mode of (name === 'joint' ? ['full', 'candidate', 'repeat', 'restore'] : ['full', 'candidate']) as Mode[]) {
                if (source) {
                    const target = mode === 'full' ? undefined : mode === 'candidate' ? original :
                        mode === 'restore' ? candidate.filter(p => p.at > 1) : candidate;
                    const { result, snapshots } = await execute(source, mode, target,
                        mode === 'restore' ? candidate.find(p => p.at === 1)!.bytes.save : undefined);
                    if (mode === 'full') original = snapshots;
                    if (mode === 'candidate') candidate = snapshots;
                    receipt.runs.push(result);
                    persist();
                    console.info('E1', name, mode, result.points.map(p => p.pressure.evaluations));
                }
                const r = receipt.runs[cursor++];
                expect([r.name, r.mode]).toEqual([name, mode]);
                check(r);
                if (mode === 'candidate') expect(common(r)).toEqual(common(receipt.runs[cursor - 2]));
                if (mode === 'repeat' || mode === 'restore') {
                    const first = receipt.runs[1];
                    expect({ ...r, mode: first.mode, replay: first.replay }).toEqual({ ...first,
                        points: first.points.filter(p => mode !== 'restore' || p.at > 1) });
                    if (mode === 'restore') expect(r.replay.reads).toEqual(first.points[0].pressure.reads);
                }
            }
        }
        if (firstGroup) {
            expect(receipt.runs).toHaveLength(6);
            return;
        }
        for (const mode of ['full', 'candidate']) {
            const arms = receipt.runs.filter(r => r.mode === mode);
            expect(arms[4].initial).not.toEqual(arms[5].initial);
            expect(arms[4].decision).toEqual(arms[5].decision);
        }
        expect(receipt.runs).toHaveLength(14);
        expect(receipt.failure).toBeUndefined();
    } catch (e) {
        if (collecting) { receipt.failure = String(e); persist(); }
        throw e;
    }
}, 580_000);
