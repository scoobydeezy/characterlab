import { expect,it,vi } from 'vitest';
// @ts-expect-error Native evidence only.
import { existsSync,readFileSync,writeFileSync } from 'node:fs';
// @ts-expect-error Compressed receipts.
import { gunzipSync,gzipSync } from 'node:zlib';
// @ts-expect-error Explicit collection.
import process from 'node:process';
import { prepareCharacterModel,characterModelIdentity,createCharacterRun,restorePreparedCharacterRun }
    from '../assembled/character';
import { readBreadthManifest,loadBreadthArm,manifestHash } from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import baseline from '../ui/breadthBaseline.json';
import { sha } from './fixtures/pressureAlternative';
import { selective,version,decoder } from './fixtures/selective';
import { controls } from './fixtures/selectiveControls';
import { traceCosts } from './fixtures/reductionObservation';
import { decodeCognitive } from '../assembled/codecs';
import { dataRecord } from '../campaign2/canonicalData';
import { checkpoint,fingerprint,restore } from './fixtures/outputHistory';

const path = (name:string) => 'docs/planning/CHARACTER_REDUCTION_'+name+'.json.gz';
const load = (id:string) => JSON.parse(gunzipSync(readFileSync(path(id))).toString('utf8'));
function write(id:string,data:unknown) {
    const bytes = gzipSync(JSON.stringify(data));
    if (bytes.length > 5*1024*1024) throw Error('W2 evidence cap');
    writeFileSync(path(id),bytes);
}
const sources = ['characterSelective.test','fixtures/selective','fixtures/selectiveControls',
    'fixtures/selectiveGate','fixtures/selectivePages'].map(p => 'src/test/'+p+'.ts');
const digest = (p:string) => sha(readFileSync(p,'utf8').replaceAll('\r\n','\n'));
const cases = readBreadthManifest(manifest), mvc = load('MVC2'), w1 = load('W1');
const a0 = load('CONTROLS').arms, integrated = load('I1').runs, split = 23;
type Job = { id:string; arm:number; mode:string };
const jobs:Job[] = ['attachment','memory','longitudinal'].flatMap(id =>
    [0,1].map(arm => ({ id,arm,mode:'primary' })));
for (const mode of ['repeat','restore']) jobs.push({ id:'longitudinal',arm:1,mode });
const same = (j:Job) => (r:Job) => j.id === r.id && j.arm === r.arm;
const pin = (j:Job) => baseline.results.find(x => x.caseId === j.id && x.arm === j.arm)!;

let stage = '', partial:unknown[] = [];
async function run(job:Job,resume?:Uint8Array) {
    stage = 'prepare';
    partial = [];
    const c = cases.cases.find(x => x.id === job.id)!, ref = pin(job), original = a0.find(same(job));
    const full = integrated.find(same(job)), compact = mvc.runs.find(same(job));
    const { source,input } = await loadBreadthArm(cases,c,job.arm);
    const model = await prepareCharacterModel(source);
    const ids = { model:sha(characterModelIdentity(model)),initial:sha(input.initialState),
        inputs:sha(input.orderedInputs),seed:sha(input.runSeed) };
    expect(source.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    expect(ids).toEqual({ model:ref.model,initial:c.arms[job.arm].input.initialState,
        inputs:c.arms[job.arm].input.orderedInputs,seed:original.seed });
    try {
        stage = 'bind';
        const adapter = selective(version,c.endpoint);
        const sim = resume ? await restorePreparedCharacterRun(model,{ initialState:input.initialState,
            orderedInputs:input.orderedInputs,save:resume }) : await createCharacterRun(model,input);
        const identity = sha(sim.runIdentity()), bootstrap = adapter.bootstrap();
        expect(identity).toBe(ref.run);
        const replay = adapter.drain().activation, points = [];
        if (resume) expect([Number(sim.snapshot().clock),sha(sim.save())]).toEqual([split,sha(resume)]);
        let continuation:Uint8Array|undefined;
        for (const [i,p] of ref.checkpoints.entries()) {
            if (resume && p.at <= split) continue;
            stage = 'settle '+p.at;
            expect(await sim.settleNextInstant()).toBe(true);
            const s = sim.snapshot(), { activation,steps,readers,work } = adapter.drain();
            const hashes = { at:Number(s.clock),state:sha(s.state),outputs:sha(s.outputs),
                trace:sha(s.trace),decisions:sha(sim.decisionHistory()) };
            partial.push({ hashes,activation,steps,readers,work });
            expect(hashes).toEqual(p);
            expect(steps).toHaveLength(1);
            expect({ hashes,step:steps[0],readers }).toEqual(compact.points[i]);
            expect(work).toEqual(full.points[i].work);
            expect(activation[0].directorySize).toBe(original.points[i].fields['346/1'] ?? 0);
            points.push({ hashes,frame:activation[0] });
            if (job.mode === 'repeat' && p.at === split) {
                const save = sim.save(), cp = checkpoint(dataRecord(decodeCognitive(save),132n),adapter.journal);
                continuation = restore(cp,fingerprint(cp),identity);
                expect(sha(continuation)).toBe(sha(save));
            }
        }
        stage = 'endpoint';
        const end = sim.snapshot(), save = sha(sim.save()), views = adapter.views(identity,end.state);
        expect([save,sha(views.history.bytes),sha(views.player.bytes),sha(sim.decisionPresentation())]).toEqual(
            [ref.save,ref.checkpoints.at(-1)!.decisions,full.presentation,full.presentation]);
        const costs = await traceCosts(end.trace);
        for (const p of original.points) {
            const t = costs.get(p.at)!;
            expect([t.events,t.mutations,t.draws,t.otherDrawRecords]).toEqual(
                [p.events,p.mutations,p.draws,p.otherDrawRecords]);
        }
        return { result:{ ...job,ids,identity,bootstrap,replay,points,save },continuation };
    } finally { vi.restoreAllMocks(); }
}
type Run = Awaited<ReturnType<typeof run>>['result'];
function verify(r:Run,index:number,runs:Run[]) {
    const j = jobs[index], ref = pin(j), resuming = j.mode === 'restore', census = w1.runs.find(same(j));
    expect([r.id,r.arm,r.mode,r.ids.model,r.identity,r.save]).toEqual([j.id,j.arm,j.mode,ref.model,ref.run,ref.save]);
    expect(r.points.map(p => p.hashes)).toEqual(ref.checkpoints.filter(x => !resuming || x.at > split));
    for (const { frame:f,hashes:h } of r.points) {
        const c = census.points.find((p:{at:number}) => p.at === h.at);
        expect(f.at).toBe(h.at);
        expect(f.full).toBe(f.idle.length+Object.keys(f.opens).length);
        expect(f.eligible).toBeLessThanOrEqual(f.inspected);
        if (j.id === 'longitudinal') {
            if ([5,7].includes(f.at)) expect(f.stress).toBe(1);
            if ([21,22,23,24,26].includes(f.at))
                expect([f.recallPages,f.associations]).toEqual([1,Number(f.at <= 23)]);
        }
        if (j.id === 'attachment') {
            expect(f.itemReads).toBe(c.bySlot['1600/1']?.calls ?? 0);
            expect(f.itemWrites).toBe(c.bySlot['1600/1']?.writes ?? 0);
        }
    }
    if (j.mode !== 'primary') {
        const primary = runs.find(same(j))!;
        expect(r.bootstrap).toEqual(primary.bootstrap);
        expect(r.points).toEqual(primary.points.filter(p => !resuming || p.frame.at > split));
        expect(r.replay).toEqual(resuming ? primary.points.filter(p => p.frame.at <= split).map(p => p.frame) : []);
    } else expect(r.replay).toEqual([]);
}

it('W2 selectively activates owners without consulting the census',async () => {
    const header = { version,decoder,split,manifest:await manifestHash(cases),
        controls:['W1','MVC2','I1','CONTROLS'].map(id => sha(readFileSync(path(id)))),
        sources:sources.map(p => [p,digest(p)]) };
    expect(header.manifest).toBe(baseline.manifest);
    expect(header.controls).toEqual(['c420589403f83447ad033cf3748100763d13dd15c62177ea9a39600d1f89115c',
        '39f83929900893a427dbb76be1148451af89b7df015b9595dfce0f527dbafa3e',
        '0cb38733caa653d0243124ad766054218fca1a71e3acc968ee9e7a87e65ea4fb',
        'a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349']);
    for (const [p,h] of mvc.header.sources) expect(digest(p)).toBe(h);
    const probes = controls();
    const receipt:{ header:typeof header; probes:typeof probes; runs:Run[] } =
        existsSync(path('W2')) ? load('W2') : { header,probes,runs:[] };
    expect(receipt.header).toEqual(header);
    expect(receipt.probes).toEqual(probes);
    const { runs } = receipt;
    runs.forEach(verify);
    if (process.env.CHARACTER_SELECTIVE === 'collect') {
        let resume:Uint8Array|undefined;
        for (const job of jobs.slice(runs.length)) {
            if (job.mode === 'restore' && !resume) throw Error('Missing continuation');
            try {
                const { result,continuation } = await run(job,resume);
                stage = 'compare';
                verify(result,runs.length,runs);
                runs.push(result);
                resume = continuation;
                write('W2',receipt);
                console.info('W2',runs.length,job.id,job.arm,job.mode);
            } catch (error) {
                const id = [1,2,3,4].map(n => 'W2_failure'+n).find(k => !existsSync(path(k)));
                if (id) write(id,{ header,job,stage,partial,error:String(error),stack:(error as Error).stack });
                throw error;
            }
        }
    }
    expect(runs).toHaveLength(8);
    const frames = runs.slice(0,6).flatMap(r => r.points.map(p => p.frame));
    expect(frames).toHaveLength(86);
    expect(frames.some(f => f.idle.length > 0)).toBe(true);
    expect(frames.some(f => f.itemWrites > 0)).toBe(true);
    expect(frames.some(f => f.itemChecks && !f.itemReads)).toBe(true);
},3600000);
