import { expect, it, vi } from 'vitest';
// @ts-expect-error Native research evidence only.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Compressed comparisons.
import { gunzipSync, gzipSync } from 'node:zlib';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { prepareCharacterModel, characterModelIdentity, createCharacterRun, restorePreparedCharacterRun }
    from '../assembled/character';
import { decodeCognitive } from '../assembled/codecs';
import { dataRecord } from '../campaign2/canonicalData';
import { readBreadthManifest, loadBreadthArm, manifestHash } from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import baseline from '../ui/breadthBaseline.json';
import { minimum, version, decoder } from './fixtures/minimum';
import { controls } from './fixtures/minimumControls';
import { fields, traceCosts } from './fixtures/reductionObservation';
import { checkpoint, fingerprint, restore } from './fixtures/outputHistory';
import { sha } from './fixtures/pressureAlternative';

const path = (tag:string) => 'docs/planning/CHARACTER_REDUCTION_' + tag + '.json.gz';
const load = (tag:string) => JSON.parse(gunzipSync(readFileSync(path(tag))).toString('utf8'));
const write = (tag:string,data:unknown) => {
    const bytes = gzipSync(JSON.stringify(data));
    if (bytes.length > 5*1024*1024) throw Error('MVC evidence cap');
    writeFileSync(path(tag),bytes);
};
const I1 = load('I1'), A0 = load('CONTROLS'), cases = readBreadthManifest(manifest);
const legacy = load('MVC1');
const split = 12;
type Job = { id:string; arm:number; mode:string };
const plan: Job[] = [...cases.cases].sort((a,b) => Number(b.id === 'memory') - Number(a.id === 'memory'))
    .flatMap(c => [0,1].map(arm => ({ id:c.id, arm, mode:'primary' })));
for (const mode of ['repeat','restore']) plan.push({ id:'memory', arm:1, mode });
const matches = (job:Job) => (x:Job) => x.id === job.id && x.arm === job.arm;
const pin = (job:Job) => baseline.results.find(x => x.caseId === job.id && x.arm === job.arm)!;
const sum = (counts:Record<string,number>) => Object.values(counts).reduce((a,b) => a+b,0);
const sources = ['characterMinimum.test','fixtures/minimum','fixtures/minimumReaders','fixtures/minimumControls',
    'fixtures/minimumSchedule','fixtures/minimumState','fixtures/minimumCalendar'].map(s => 'src/test/'+s+'.ts');
const digest = (p:string) => sha(readFileSync(p,'utf8').replaceAll('\r\n','\n'));
let stage = '', partial: unknown[] = [];

async function execute(job:Job, resume?: Uint8Array) {
    stage = 'load';
    partial = [];
    const c = cases.cases.find(x => x.id === job.id)!, ref = pin(job);
    const a = A0.arms.find(matches(job)), integrated = I1.runs.find(matches(job));
    const { source,input } = await loadBreadthArm(cases,c,job.arm);
    const model = await prepareCharacterModel(source);
    expect([source.rulesVersion,sha(characterModelIdentity(model)),sha(input.initialState),
        sha(input.orderedInputs),sha(input.runSeed)]).toEqual(['rules/assembled-character/0.186-candidate',
        ref.model,c.arms[job.arm].input.initialState,c.arms[job.arm].input.orderedInputs,a.seed]);
    try {
        stage = 'bind';
        const adapter = minimum(version,c.endpoint);
        const run = resume ? await restorePreparedCharacterRun(model,{initialState:input.initialState,
            orderedInputs:input.orderedInputs,save:resume}) : await createCharacterRun(model,input);
        expect(sha(run.runIdentity())).toBe(ref.run);
        const replay = adapter.drain(), points = [];
        if (resume) {
            expect(sha(run.save())).toBe(sha(resume));
            expect(Number(run.snapshot().clock)).toBe(split);
        } else expect(replay.steps).toHaveLength(0);
        let continuation: Uint8Array | undefined;
        for (const [i,p] of ref.checkpoints.entries()) {
            if (resume && p.at <= split) continue;
            stage = 'advance ' + p.at;
            expect(await run.settleNextInstant()).toBe(true);
            const s = run.snapshot(), { work,steps,readers } = adapter.drain();
            const hashes = { at:Number(s.clock),state:sha(s.state),outputs:sha(s.outputs),trace:sha(s.trace),
                decisions:sha(run.decisionHistory()) };
            partial.push({ hashes, steps, readers, work });
            expect(hashes).toEqual(p);
            expect(steps).toHaveLength(1);
            const [step] = steps;
            expect(fields(s.state)).toEqual(a.points[i].fields);
            expect(work).toEqual(integrated.points[i].work);
            expect(step.state.full).toBe(sum(a.points[i].fields));
            expect(step.logical).toBe(integrated.costs[i].events);
            points.push({ hashes, step, readers });
            if (job.mode === 'repeat' && p.at === split) {
                const save = run.save(), cp = checkpoint(dataRecord(decodeCognitive(save),132n),adapter.journal);
                continuation = restore(cp,fingerprint(cp),ref.run);
                expect(sha(continuation)).toBe(sha(save));
            }
        }
        stage = 'end';
        const end = run.snapshot(), save = sha(run.save());
        expect(save).toBe(ref.save);
        const views = adapter.views(ref.run,end.state);
        expect([sha(views.history.bytes),sha(views.player.bytes),sha(run.decisionPresentation())])
            .toEqual([ref.checkpoints.at(-1)!.decisions,integrated.presentation,integrated.presentation]);
        const trace = await traceCosts(end.trace);
        for (const p of a.points) {
            const t = trace.get(p.at)!;
            expect([t.events,t.mutations,t.draws,t.otherDrawRecords]).toEqual([p.events,p.mutations,p.draws,p.otherDrawRecords]);
        }
        return { result:{ ...job, model:ref.model, run:ref.run, save, points, replay:replay.steps }, continuation };
    } finally { vi.restoreAllMocks(); }
}
type Result = Awaited<ReturnType<typeof execute>>['result'];
function verify(r:Result,i:number,runs:Result[]) {
    const job = plan[i], ref = pin(job);
    expect([r.id,r.arm,r.mode,r.model,r.run,r.save]).toEqual([job.id,job.arm,job.mode,ref.model,ref.run,ref.save]);
    const restored = job.mode === 'restore';
    expect(r.points.map(p => p.hashes)).toEqual(ref.checkpoints.filter(p => !restored || p.at > split));
    const a = A0.arms.find(matches(r));
    const original = legacy.runs[i];
    for (const [j,{ step:s,hashes,readers }] of r.points.entries()) {
        const old = original.points[j], next = r.points[j+1]?.step;
        const schedule = ({ at,from,lane,joined,dispatches,logical,queue }:typeof s) =>
            [at,from,lane,joined,dispatches,logical,queue];
        expect([hashes,readers,schedule(s)]).toEqual([old.hashes,old.readers,schedule(old.step)]);
        const { bound,cursor,scheduled,pending,wake } = s.calendar;
        expect(scheduled + cursor).toBe(bound);
        if (next) expect([wake,scheduled+pending]).toEqual([next.at,next.queue]);
        const c = s.state, p = a.points.find((x:{at:number}) => x.at === s.at);
        expect([hashes.at,s.logical,c.full,c.records]).toEqual([p.at,sum(p.events),sum(p.fields),
            c.full-c.routes-c.files+c.masks]);
        expect(s.dispatches + Math.max(0,s.joined-1)).toBe(s.logical);
    }
    if (job.mode !== 'primary') {
        const primary = runs.find(matches(job))!;
        expect(r.points).toEqual(primary.points.filter(p => !restored || p.step.at > split));
        expect(r.replay).toEqual(restored ? primary.points.filter(p => p.step.at <= split).map(p => p.step) : []);
    }
}

it('MVC2 compact character across the pinned pairs',async () => {
    const header = { version,decoder,split,integrated:sha(readFileSync(path('I1'))),
        controls:sha(readFileSync(path('CONTROLS'))),manifest:await manifestHash(cases),
        sources:sources.map(p => [p,digest(p)]) };
    expect([header.integrated,header.controls,header.manifest]).toEqual([
        '0cb38733caa653d0243124ad766054218fca1a71e3acc968ee9e7a87e65ea4fb',
        'a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349',baseline.manifest]);
    for (const [p,h] of I1.header.sources) expect(digest(p)).toBe(h);
    expect(sha(readFileSync(path('MVC1')))).toBe('0a9e043291d939de772d9c246eec80cc0a29152d9ea6ccdcbb41dda6daa81f70');
    expect(legacy.runs).toHaveLength(32);
    for (const r of legacy.runs.slice(0,30)) for (const p of r.points) expect(p.step.state.routes).toBe(0);
    const probes = await controls();
    const receipt: { header:typeof header; probes:typeof probes; runs: Result[] } =
        existsSync(path('MVC2')) ? load('MVC2') : { header, probes, runs:[] };
    expect(receipt.header).toEqual(header);
    expect(receipt.probes).toEqual(probes);
    const { runs } = receipt;
    runs.forEach(verify);
    if (process.env.CHARACTER_MINIMUM === 'collect') {
        let resume: Uint8Array | undefined;
        for (const job of plan.slice(runs.length)) {
            if (job.mode === 'restore' && !resume) throw Error('Missing continuation');
            try {
                const { result, continuation } = await execute(job,resume);
                stage = 'comparison';
                verify(result,runs.length,runs);
                resume = continuation;
                runs.push(result);
                write('MVC2',receipt);
                console.info('MVC2',runs.length,job.id,job.arm,job.mode);
            } catch (error) {
                const tag = Array.from({length:6},(_,i) => 'MVC2_failure'+(i+1)).find(t => !existsSync(path(t)));
                if (tag) write(tag,{ header,job,stage,partial,error:String(error),stack:(error as Error).stack });
                throw error;
            }
        }
    }
    expect(runs).toHaveLength(32);
    const primary = runs.slice(0,30).flatMap(r => r.points);
    expect(primary).toHaveLength(278);
    expect(primary.some(p => p.step.joined > 1)).toBe(true);
    expect(primary.some(p => p.step.state.routes > 0)).toBe(true);
    expect(primary.some(p => p.readers.visits < p.readers.fullVisits)).toBe(true);
},6000000);
