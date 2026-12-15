import { expect, it, vi } from 'vitest';
// @ts-expect-error Test-only evidence.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Test-only evidence.
import { gzipSync, gunzipSync } from 'node:zlib';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { prepareCharacterModel, createCharacterRun, characterModelIdentity, restorePreparedCharacterRun } from '../assembled/character';
import { decisionHistoryView, decisionPresentationView } from '../assembled/decisionView';
import { SELF_APPRAISAL } from '../assembled/selfBelief';
import { decodeCognitive as decode, receivingRecord as rec } from '../assembled/codecs';
import { isTimedComparison } from '../assembled/timedComparison';
import type { SchedulerConfiguration } from '../substrate/scheduler';
import { simInstant } from '../substrate/time';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { canonicalEncode as encode, list, text, typedIdentifier, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { dataItems, dataKey as key } from '../campaign2/canonicalData';
import { readBreadthManifest, manifestHash, loadBreadthArm } from '../ui/breadthRunner';
import baseline from '../ui/breadthBaseline.json';
import manifest from '../ui/breadth.json';
import { observeInstant, traceCosts, fields } from './fixtures/reductionObservation';
import { sha } from './fixtures/pressureAlternative';
import { session, detached, checkpoint, restore, fingerprint, pack, unpack, version, decoder, type Checkpoint } from './fixtures/outputHistory';

let active: ReturnType<typeof session> | undefined;
vi.mock('../substrate/scheduler', async original => {
    const actual = await original<typeof import('../substrate/scheduler')>();
    return { ...actual, DeterministicScheduler: function<S>(config: SchedulerConfiguration<S>) {
        return active ? detached(actual.DeterministicScheduler, config, active) : new actual.DeterministicScheduler(config);
    } };
});
const cases = readBreadthManifest(manifest);
const controls = 'docs/planning/CHARACTER_REDUCTION_CONTROLS.json.gz';
const read = (path: string) => JSON.parse(gunzipSync(readFileSync(path)).toString('utf8'));
const a0 = read(controls);
const rows = (v: V) => dataItems(v, 'list');
const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const pin = (id: string, arm: number) => baseline.results.find(x => x.caseId === id && x.arm === arm)!;
const control = (id: string, arm: number) => a0.arms.find((x: { id: string; arm: number }) => x.id === id && x.arm === arm);
const digest = (v: V) => sha(encode(v));

async function rollback() {
    const { DeterministicScheduler } = await vi.importActual<typeof import('../substrate/scheduler')>('../substrate/scheduler');
    const log = session(), eventTypeId = typedIdentifier(10030n, text('H3'));
    const runtime = detached(DeterministicScheduler, {
        initialState: 0, stateAdapter: { clone: x => x, canonicalValue: () => list([]), validate() {} },
        initialAllocators: { nextRuntimeId: 0n, nextEventId: 3n, nextEventSequence: 3n },
        initialQueue: [1n, 2n, 2n].map((at, i) => ({ dueAt: simInstant(at), phase: 10n,
            eventId: BigInt(i), eventSequence: BigInt(i), eventTypeId, payload: list([]),
            dependencies: list([]), causalParentEventIds: [] })),
        maxSettlementWorkPerSimulationInstant: 10n,
        handlers: new Map([[key(eventTypeId), ({ state }: { state: number }) => {
            if (state === 2) throw Error('H3 abort after staged publication');
            return { nextState: state + 1, outputs: [text(String(state))],
                traceContributions: [text('trace')], emittedEvents: [] };
        }]])
    }, log);
    await runtime.settleNextInstant();
    const before = runtime.exportQuiescentSnapshot();
    await expect(runtime.settleNextInstant()).rejects.toThrow('H3 abort after staged publication');
    expect(runtime.exportQuiescentSnapshot()).toEqual({ ...before, status: 'Failed' });
    expect(log.blocks).toHaveLength(1);
}

type Resume = { data: Checkpoint; hash: string; save: string };
type Mode = 'alternative' | 'repeat' | 'restore';
async function execute(id: string, arm: number, mode: Mode, resume?: Resume) {
    const c = cases.cases.find(x => x.id === id)!, ref = pin(id, arm);
    const { source, input } = await loadBreadthArm(cases, c, arm);
    expect(source.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    const model = await prepareCharacterModel(source);
    expect(sha(characterModelIdentity(model))).toBe(ref.model);
    const raw = rows(decode(input.orderedInputs)), first = raw[0];
    const mapped = typeof first !== 'boolean' && first?.kind === 'record' && first.schema.typeId === 116n;
    const inputs = mapped || isTimedComparison(first) ? raw.slice(1) : raw;
    active = session();
    const log = active;
    try {
        const run = resume ? await restorePreparedCharacterRun(model, { initialState: input.initialState,
            orderedInputs: input.orderedInputs, save: restore(resume.data, resume.hash, ref.run) })
            : await createCharacterRun(model, input);
        expect(sha(run.runIdentity())).toBe(ref.run);
        expect(log.bindings).toBe(1);
        if (resume) {
            expect(sha(run.save())).toBe(resume.save);
            expect(fingerprint(checkpoint(rec(decode(run.save()), 132n), log))).toBe(resume.hash);
        }
        const points = [];
        let split: Resume | undefined;
        for (const p of ref.checkpoints.filter(p => !resume || p.at > 3)) {
            const previous = log.exports;
            const pending = run.settleNextInstant();
            expect(() => run.save()).toThrow();
            expect(() => run.snapshot()).toThrow();
            expect(await pending).toBe(true);
            expect(log.exports).toBe(previous);
            const s = run.snapshot(), at = Number(s.clock), save = run.save();
            const hashes = { at, state: sha(s.state), outputs: sha(s.outputs), trace: sha(s.trace),
                decisions: sha(run.decisionHistory()) };
            expect(hashes).toEqual(p);
            const outputs = rows(decode(s.outputs)), trace = rows(decode(s.trace));
            const fresh = unpack(log.blocks.at(-1)!.packed);
            const cost = log.costs.at(-1)!;
            expect(cost.at).toBe(at);
            expect(cost.outputs).toBe(fresh.length);
            expect(digest(list(outputs.slice(-cost.outputs)))).toBe(digest(list(fresh)));
            const data = checkpoint(rec(decode(save), 132n), log), hash = fingerprint(data);
            expect(sha(restore(data, hash, ref.run))).toBe(sha(save));
            if (at === 3) {
                split = { data, hash, save: sha(save) };
                expect(() => restore(data, hash, pin(id, 1 - arm).run)).toThrow('binding');
                expect(() => restore({ ...data, blocks: data.blocks.slice(1) }, hash, ref.run)).toThrow('binding');
            }
            const presentation = sha(run.decisionPresentation());
            expect(digest(decisionPresentationView(outputs))).toBe(presentation);
            expect(digest(decisionHistoryView(outputs, trace))).toBe(hashes.decisions);
            expect(() => run.identityBeliefView(typedIdentifier(1000n, text('observer/H3-foreign')))).toThrow('unknown identity');
            const apps = outputs.filter(v => typeof v !== 'boolean' && v.kind === 'list' &&
                v.items.length === 8 && key(v.items[0]) === key(text(SELF_APPRAISAL)));
            const holders = new Map(apps.map(v => [key(rows(v)[1]), rows(v)[1]]));
            const views = [...holders.entries()].map(([k, holder]) => {
                const bytes = run.identityBeliefView(holder), view = rows(decode(bytes));
                const app = apps.filter(v => key(rows(v)[1]) === k).at(-1)!;
                expect(key(view[1])).toBe(k);
                expect(key(view[6])).toBe(key(app));
                expect(sha(run.identityBeliefView(holder))).toBe(sha(bytes));
                return { holder: digest(holder), view: sha(bytes), appraisal: digest(app),
                    adverse: digest(rows(app)[6]), evidence: rows(view[4]).length };
            });
            expect(sha(run.decisionPresentation())).toBe(presentation);
            expect(sha(run.decisionHistory())).toBe(hashes.decisions);
            expect(sha(run.save())).toBe(sha(save));
            if (at === 4) {
                // Reconstruct the earlier prefix after further learning with
                // only the later archive. Neither the current belief nor its
                // new decision can be substituted for the earlier evidence.
                const old = log.blocks.slice(0, 3), oldRows = old.flatMap(b => unpack(b.packed));
                const oldTrace = old.flatMap(b => b.trace), then = ref.checkpoints[2];
                expect([digest(list(oldRows)), digest(list(oldTrace)), digest(decisionHistoryView(oldRows, oldTrace))])
                    .toEqual([then.outputs, then.trace, then.decisions]);
                const changed = fresh.find(v => typeof v !== 'boolean' && v.kind === 'record' && v.schema.typeId === 408n);
                if (changed) {
                    const solo = pack([changed]);
                    expect(solo.cost.links).toEqual([]);
                    expect(key(unpack(solo.packed)[0])).toBe(key(changed));
                }
            }
            points.push({ at, hashes, save: sha(save), archive: hash, cost, views, presentation,
                outputAdds: fresh.length, fields: fields(s.state), ...observeInstant(fresh, inputs, at) });
        }
        const end = run.snapshot();
        expect(sha(run.save())).toBe(ref.save);
        const costs = await traceCosts(end.trace);
        return { split, result: plain({ id, arm, mode, version, decoder, model: ref.model, run: ref.run,
            initial: sha(input.initialState), inputs: sha(input.orderedInputs), seed: sha(input.runSeed),
            replay: log.costs.slice(0, resume ? 3 : 0), exports: log.exports,
            points: points.map(p => ({ ...p, ...costs.get(p.at)! })) }) };
    } finally { active = undefined; }
}

type Result = Awaited<ReturnType<typeof execute>>['result'];
const plan: [number, Mode][] = [[0, 'alternative'], [1, 'alternative'], [1, 'repeat'], [1, 'restore']];
for (const id of ['expression', 'identity']) it('H3 ' + id, async () => {
    const file = 'docs/planning/CHARACTER_REDUCTION_H3_' + id + '.json.gz';
    const collect = process.env.CHARACTER_H3 === 'collect';
    const header = { version, decoder, controls: sha(readFileSync(controls)), rng: RANDOM_ALGORITHM_VERSION,
        revision: '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963', manifest: await manifestHash(cases),
        sources: ['src/test/characterOutputHistory.test.ts', 'src/test/fixtures/outputHistory.ts',
            'src/test/fixtures/reductionObservation.ts', 'src/test/fixtures/pressureAlternative.ts',
            'src/assembled/character.ts', 'src/assembled/runtime.ts', 'src/assembled/decisionView.ts',
            'src/assembled/execution.ts', 'src/assembled/communication.ts', 'src/assembled/selfBelief.ts',
            'src/substrate/scheduler.ts', 'src/substrate/persistence.ts', 'src/ui/breadthBaseline.json']
            .map(p => [p, sha(readFileSync(p, 'utf8').replaceAll('\r\n', '\n'))]) };
    expect(header.controls).toBe('a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349');
    expect([a0.rng, a0.revision, a0.manifest, baseline.manifest]).toEqual(
        [header.rng, header.revision, header.manifest, header.manifest]);
    if (collect) expect(existsSync(file)).toBe(false);
    const receipt: { header: typeof header; runs: Result[]; failure?: string } = collect ? { header, runs: [] } : read(file);
    expect(receipt.header).toEqual(header);
    expect(receipt.failure).toBeUndefined();
    function verify(r: Result, i: number) {
        const [arm, mode] = plan[i], ref = pin(id, arm), base = control(id, arm);
        const source = cases.cases.find(x => x.id === id)!.arms[arm].input;
        const restored = mode === 'restore';
        expect([r.id, r.arm, r.mode, r.version, r.decoder, r.model, r.run, r.initial, r.inputs, r.seed])
            .toEqual([id, arm, mode, version, decoder, ref.model, ref.run, source.initialState, source.orderedInputs, base.seed]);
        expect(r.points.map(p => p.hashes)).toEqual(ref.checkpoints.filter(p => !restored || p.at > 3));
        expect(r.points.at(-1)!.save).toBe(ref.save);
        for (const { hashes, cost, views, presentation, archive, save, ...p } of r.points) {
            expect(p).toEqual(base.points.find((point: { at: number }) => point.at === p.at));
            expect([cost.priorOutputs, cost.priorTraces]).toEqual([0, 0]);
            expect(cost.outputs).toBe(p.outputAdds);
            expect(cost.stored).toBeLessThanOrEqual(cost.full);
            if (id === 'identity') expect(views.length).toBeGreaterThan(0);
        }
        if (!restored) {
            const links = r.points.flatMap(p => p.cost.links);
            expect(links).toEqual(expect.arrayContaining([408, 409, 425, 426, 431, 432, 433]));
            if (id === 'expression') expect(r.points.filter(p => p.speech).length).toBe(arm ? 2 : 3);
            else expect(r.points.flatMap(p => p.draws)).toHaveLength(arm ? 11 : 6);
        }
        if (i === 1 && id === 'identity') {
            const last = (x: Result) => x.points.at(-1)!.views.map(v => v.adverse);
            expect(last(r)).not.toEqual(last(receipt.runs[0]));
        }
        if (i >= 2) {
            const b = receipt.runs[1];
            expect(r.points).toEqual(b.points.filter(p => !restored || p.at > 3));
            expect(r.replay).toEqual(restored ? b.points.slice(0, 3).map(p => p.cost) : []);
        }
    }
    if (!collect) {
        expect(receipt.runs).toHaveLength(plan.length);
        receipt.runs.forEach(verify);
        return;
    }
    function persist() {
        const bytes = gzipSync(JSON.stringify(receipt), { level: 9 });
        writeFileSync(file, bytes);
        expect(bytes.length).toBeLessThan(1048576);
    }
    let resume: Resume | undefined;
    try {
        await rollback();
        for (const [arm, mode] of plan) {
            if (mode === 'restore') expect(resume).toBeDefined();
            const { result, split } = await execute(id, arm, mode, mode === 'restore' ? resume : undefined);
            resume = split;
            receipt.runs.push(result);
            persist();
            verify(result, receipt.runs.length - 1);
            console.info('H3', id, arm, mode, result.points.length, 'checkpoints');
        }
    } catch (error) {
        receipt.failure = String(error);
        persist();
        throw error;
    }
}, 580_000);
