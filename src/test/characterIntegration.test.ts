import { expect, it, vi } from 'vitest';
// @ts-expect-error Native research evidence.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Lossless research evidence.
import { gunzipSync, gzipSync } from 'node:zlib';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { characterModelIdentity, prepareCharacterModel, createCharacterRun, restorePreparedCharacterRun }
    from '../assembled/character';
import { decodeCognitive } from '../assembled/codecs';
import { dataRecord } from '../campaign2/canonicalData';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { readBreadthManifest, loadBreadthArm, manifestHash } from '../ui/breadthRunner';
import baseline from '../ui/breadthBaseline.json';
import manifest from '../ui/breadth.json';
import { sha } from './fixtures/pressureAlternative';
import { traceCosts, fields } from './fixtures/reductionObservation';
import { select, version, decoder, registry } from './fixtures/integrated';
import { checkpoint, fingerprint, restore } from './fixtures/outputHistory';

const prefix = 'docs/planning/CHARACTER_REDUCTION_', file = prefix + 'I1.json.gz';
const controls = prefix + 'CONTROLS.json.gz';
const read = (p: string) => JSON.parse(gunzipSync(readFileSync(p)).toString('utf8'));
const write = (p: string, data: unknown) => writeFileSync(p, gzipSync(JSON.stringify(data)));
const a0 = read(controls), cases = readBreadthManifest(manifest);
const plan = cases.cases.flatMap(c => [0, 1].map(arm => ({ id: c.id, arm, mode: 'primary' })));
const split = 2;
plan.push({ id: 'identity', arm: 1, mode: 'repeat' }, { id: 'identity', arm: 1, mode: 'restore' });
type Job = typeof plan[number];
const pin = (j: Job) => baseline.results.find(r => r.caseId === j.id && r.arm === j.arm)!;
const before = (j: Job) => a0.arms.find((r: Job) => r.id === j.id && r.arm === j.arm);
const scenario = (j: Job) => cases.cases.find(c => c.id === j.id)!;
const sources = ['src/test/characterIntegration.test.ts', 'src/ui/breadthBaseline.json', 'src/ui/breadthRunner.ts',
    ...('integrated integratedMemory pressureAlternative personEstimate skillAge rewardRead exposure cueStrength ' +
    'routeSwitch relationshipRead motorGap stressSense sleepDelivery valueProjection needProjection sharedAction ' +
    'liveReasonBridge liveReasons commitmentAlignment presentationMemory outputHistory selectiveHistory skillMemory ' +
    'habitRecall socialRecall associationRecall personalRecall prospectiveRecall reductionObservation')
        .split(' ').map(x => 'src/test/fixtures/' + x + '.ts')];
const count = (xs: Record<string, number>) => Object.values(xs).reduce((a,b) => a+b, 0);
let stage = '', partial: unknown[] = [];
async function execute(job: Job, resume?: Uint8Array) {
    partial = [];
    stage = 'load';
    const c = scenario(job), ref = pin(job), control = before(job);
    const { source, input } = await loadBreadthArm(cases, c, job.arm);
    expect(source.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    const model = await prepareCharacterModel(source);
    const binding = { model: sha(characterModelIdentity(model)), initial: sha(input.initialState),
        inputs: sha(input.orderedInputs), seed: sha(input.runSeed) };
    expect(binding).toEqual({ model: ref.model, initial: c.arms[job.arm].input.initialState,
        inputs: c.arms[job.arm].input.orderedInputs, seed: control.seed });
    try {
        stage = 'bind';
        const adapter = select(version, c.endpoint);
        const run = resume ? await restorePreparedCharacterRun(model, {
            initialState: input.initialState, orderedInputs: input.orderedInputs, save: resume
        }) : await createCharacterRun(model, input);
        expect(sha(run.runIdentity())).toBe(ref.run);
        const replay = adapter.drain();
        if (resume) {
            expect(Number(run.snapshot().clock)).toBe(split);
            expect(sha(run.save())).toBe(sha(resume));
        }
        const points = [];
        let continuation: Uint8Array | undefined;
        const archive = () => {
            const save = run.save(), packet = checkpoint(dataRecord(decodeCognitive(save), 132n), adapter.journal);
            const hash = fingerprint(packet), bytes = restore(packet, hash, ref.run);
            expect(sha(bytes)).toBe(sha(save));
            return { hash, bytes };
        };
        for (const p of ref.checkpoints.filter(x => !resume || x.at > split)) {
            stage = 'settle ' + p.at;
            expect(await run.settleNextInstant()).toBe(true);
            const s = run.snapshot(), at = Number(s.clock);
            const hashes = { at, state: sha(s.state), outputs: sha(s.outputs), trace: sha(s.trace),
                decisions: sha(run.decisionHistory()) };
            const work = adapter.drain();
            partial.push({ hashes, work });
            expect(hashes, job.id + '/' + job.arm + ' at ' + at).toEqual(p);
            points.push({ hashes, work });
            if (at === split && job.mode === 'repeat') continuation = archive().bytes;
        }
        stage = 'archive';
        const s = run.snapshot(), end = archive();
        expect(Number(s.clock)).toBe(c.endpoint);
        expect(sha(end.bytes)).toBe(ref.save);
        stage = 'selective views';
        const views = adapter.views(ref.run, s.state);
        const presentation = sha(views.player.bytes);
        expect([sha(views.history.bytes), presentation]).toEqual(
            [ref.checkpoints.at(-1)!.decisions, sha(run.decisionPresentation())]);
        stage = 'ledger';
        const trace = await traceCosts(s.trace);
        const costs = adapter.journal.costs.map((block,i) => {
            const t = trace.get(block.at)!, a = control.points[i];
            expect([block.at, block.outputs, t.events, t.draws, t.otherDrawRecords]).toEqual(
                [a.at, a.outputAdds, a.events, a.draws, a.otherDrawRecords]);
            return { ...block, traceEvents: count(t.events), draws: t.draws.length,
                other: t.otherDrawRecords, index: views.costs[i] };
        });
        const result = { ...job, ...binding, run: ref.run, replay, points, costs, presentation,
            historyRead: views.history.cost, playerRead: views.player.cost, state: fields(s.state),
            archive: end.hash, save: sha(end.bytes) };
        return { result, continuation };
    } finally { vi.restoreAllMocks(); }
}
type Result = Awaited<ReturnType<typeof execute>>['result'];
function verify(r: Result, i: number, runs: Result[]) {
    const job = plan[i], c = scenario(job), ref = pin(job), a = before(job);
    expect({ id: r.id, arm: r.arm, mode: r.mode }).toEqual(job);
    expect([r.initial, r.inputs, r.seed, r.model, r.run, r.save]).toEqual([
        c.arms[r.arm].input.initialState, c.arms[r.arm].input.orderedInputs, a.seed, ref.model, ref.run, ref.save]);
    expect(r.points.map(p => p.hashes)).toEqual(ref.checkpoints.filter(p => r.mode !== 'restore' || p.at > split));
    expect(r.costs.map(p => [p.at, p.outputs, p.traceEvents, p.draws, p.other])).toEqual(
        a.points.map((p: {at:number; outputAdds:number; events:Record<string,number>; draws:unknown[];
            otherDrawRecords:number}) => [p.at, p.outputAdds, count(p.events), p.draws.length, p.otherDrawRecords]));
    if (job.mode !== 'primary') {
        const original = runs.find(x => x.id === job.id && x.arm === job.arm)!;
        const restored = job.mode === 'restore';
        expect(r).toEqual({ ...original, mode: job.mode, replay: restored ? r.replay : original.replay,
            points: original.points.filter(p => !restored || p.hashes.at > split) });
    }
}

it('I1 integrates exact readers across the pinned 15 pairs', async () => {
    const header = { version, decoder, registry, split, manifest: await manifestHash(cases),
        revision: '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963', rng: RANDOM_ALGORITHM_VERSION,
        controls: sha(readFileSync(controls)), sources: sources.map(path =>
            [path, sha(readFileSync(path, 'utf8').replaceAll('\r\n','\n'))]) };
    expect(header.controls).toBe('a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349');
    expect([a0.revision, a0.rng, a0.manifest, baseline.manifest]).toEqual(
        [header.revision, header.rng, header.manifest, header.manifest]);
    expect(plan).toHaveLength(32);
    const receipt: { header: typeof header; runs: Result[] } = existsSync(file) ? read(file) : { header, runs: [] };
    expect(receipt.header).toEqual(header);
    const { runs } = receipt;
    runs.forEach(verify);
    if (process.env.CHARACTER_INTEGRATION === 'collect') {
        let resume: Uint8Array | undefined;
        for (const job of plan.slice(runs.length)) {
            if (job.mode === 'restore' && !resume) throw Error('Missing split save');
            try {
                const { result, continuation } = await execute(job, resume);
                stage = 'comparison';
                verify(result, runs.length, runs);
                runs.push(result);
                resume = continuation;
                write(file, receipt);
                console.info('I1', runs.length, job.id, job.arm, job.mode, result.points.length);
            } catch (error) {
                const path = Array.from({ length: 6 }, (_,i) => prefix + 'I1_failure' + (i+1) + '.json.gz')
                    .find(p => !existsSync(p));
                if (path) write(path, { header, job, stage, partial, error: String(error), stack: (error as Error).stack });
                throw error;
            }
        }
    }
    expect(runs).toHaveLength(plan.length);
    const primary = runs.slice(0,30).flatMap(r => r.points);
    expect(primary).toHaveLength(278);
    for (const k of ['S17.path.characterlab/liveReasons/1', 'E5.calls', 'H7.calls', 'H6.calls'])
        expect(primary.some(p => p.work[k] > 0), k).toBe(true);
}, 5400000);
