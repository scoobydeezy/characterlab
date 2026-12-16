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
import { selectPass } from './fixtures/observationPass';
import { version,decoder } from './fixtures/observationRoutes';
import { controls } from './fixtures/observationPassControls';
import { corrected } from './fixtures/answerBinding';

const path = (name:string) => 'docs/planning/CHARACTER_REDUCTION_'+name+'.json.gz';
const load = (id:string) => JSON.parse(gunzipSync(readFileSync(path(id))).toString('utf8'));
const cases = readBreadthManifest(manifest), w3 = load('W3'), mvc = load('MVC2'), i1 = load('I1');
const original = load('CONTROLS').arms, split = 1;
type Job = { id:string; arm:number; mode:string };
const jobs:Job[] = ['attachment','relapse','sensing'].flatMap(id =>
    [0,1].map(arm => ({ id,arm,mode:'primary' })));
for (const mode of ['repeat','restore']) jobs.push({ id:'attachment',arm:1,mode });
const same = (j:Job) => (r:Job) => j.id === r.id && j.arm === r.arm;
const pin = (j:Job) => baseline.results.find(x => x.caseId === j.id && x.arm === j.arm)!;
const failureIds = [1,2,3,4].map(n=>'W4_failure'+n);
function write(id:string,data:unknown) {
    const bytes = gzipSync(JSON.stringify(data));
    const prior = failureIds.reduce((n,f)=>n+(existsSync(path(f)) ? readFileSync(path(f)).length : 0),0);
    if (bytes.length+prior > 5*1024*1024) throw Error('W4 evidence cap');
    writeFileSync(path(id),bytes);
}
let stage = '', partial:unknown[] = [];
async function collect(j:Job,save?:Uint8Array) {
    partial = [];
    stage = 'prepare';
    const c = cases.cases.find(x => x.id === j.id)!, ref = pin(j);
    const { source,input } = await loadBreadthArm(cases,c,j.arm), model = await prepareCharacterModel(source);
    const ids = { model:sha(characterModelIdentity(model)),initial:sha(input.initialState),
        inputs:sha(input.orderedInputs),seed:sha(input.runSeed) };
    expect(ids).toEqual({ model:ref.model,initial:c.arms[j.arm].input.initialState,
        inputs:c.arms[j.arm].input.orderedInputs,seed:original.find(same(j)).seed });
    expect(source.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    const compact = mvc.runs.find(same(j)), integrated = i1.runs.find(same(j)), prior = w3.runs.find(same(j));
    try {
        stage = 'bind';
        const adapter = selectPass(version,c.endpoint);
        const sim = save ? await restorePreparedCharacterRun(model,{ initialState:input.initialState,
            orderedInputs:input.orderedInputs,save }) : await createCharacterRun(model,input);
        const run = sha(sim.runIdentity()), replay = adapter.drain().passes;
        expect(run).toBe(ref.run);
        if (save) expect([Number(sim.snapshot().clock),sha(sim.save())]).toEqual([split,sha(save)]);
        const points = [];
        let continuation:Uint8Array|undefined;
        for (const [i,expected] of ref.checkpoints.entries()) {
            if (save && expected.at <= split) continue;
            stage = 'settle '+expected.at;
            expect(await sim.settleNextInstant()).toBe(true);
            const s = sim.snapshot(), step = adapter.drain();
            const hashes = { at:Number(s.clock),state:sha(s.state),outputs:sha(s.outputs),
                trace:sha(s.trace),decisions:sha(sim.decisionHistory()) };
            partial.push({ hashes,step });
            expect(hashes).toEqual(expected);
            expect(step.steps).toHaveLength(1);
            expect({ hashes,step:step.steps[0],readers:step.readers }).toEqual(compact.points[i]);
            expect(step.work).toEqual(integrated.points[i].work);
            if (prior) expect({ hashes,frame:step.activation[0],counts:step.counts[0] }).toEqual(prior.points[i]);
            points.push({ hashes,m:step.passes[0] });
            if (j.mode === 'repeat' && expected.at === split) continuation = sim.save();
        }
        stage = 'endpoint';
        const terminal = sha(sim.save()), player = sha(sim.decisionPresentation());
        expect([terminal,player]).toEqual([ref.save,integrated.presentation]);
        return { result:{ ...j,run,ids,terminal,player,points,replay },continuation };
    } finally { vi.restoreAllMocks(); }
}
type Run = Awaited<ReturnType<typeof collect>>['result'];
function verify(r:Run,index:number,runs:Run[]) {
    const j = jobs[index], ref = pin(j), restore = j.mode === 'restore', compact = mvc.runs.find(same(j));
    const c = cases.cases.find(x => x.id === j.id)!, control = original.find(same(j));
    expect([r.id,r.arm,r.mode,r.run,r.ids,r.terminal,r.player]).toEqual(
        [j.id,j.arm,j.mode,ref.run,{ model:ref.model,initial:c.arms[j.arm].input.initialState,
            inputs:c.arms[j.arm].input.orderedInputs,seed:control.seed },ref.save,i1.runs.find(same(j)).presentation]);
    expect(r.points.map(p => p.hashes)).toEqual(ref.checkpoints.filter(x => !restore || x.at > split));
    for (const { m,hashes } of r.points) {
        const i = ref.checkpoints.findIndex(x=>x.at === hashes.at), step = compact.points[i].step;
        const count = (name:string) => control.points[i].events[JSON.stringify([1001,'event/assembled-'+name])] ?? 0;
        const overlap = step.lane === 'body' ? Math.min(step.joined-1,2) : 0;
        expect(m.at).toBe(hashes.at);
        expect(m.ordinary + m.positions).toBe(step.dispatches);
        expect([m.body,m.person,m.sleep,m.current,m.consequence]).toEqual([
            2*count('body-tracking')-overlap,3*count('person-tracking'),3*count('sleep-11'),
            3*count('reward-11'),3*count('reward-121')]);
        expect(m.positions).toBe(m.body+m.person+m.sleep+m.current+m.consequence);
        expect(m.slots*3-m.body/2).toBe(m.positions);
        expect(m.passes).toBeLessThanOrEqual(m.positions);
        if (step.logical === 98) {
            expect(m.positions).toBe(17);
            expect(m.passes).toBeLessThan(m.positions);
            expect(m.social).toBeGreaterThan(0);
        }
    }
    if (index < 6) expect(r.replay).toEqual([]);
    else {
        const full = runs.find(same(j))!, n = restore ? 1 : 0;
        expect(r.replay).toEqual(full.points.slice(0,n).map(p=>p.m));
        expect(r.points).toEqual(full.points.slice(n));
    }
}

it('W4 passes preserve ordered evidence and distinct activation counts',async () => {
    const digest = (p:string) => sha(readFileSync(p,'utf8').replaceAll('\r\n','\n'));
    const header = { version,decoder,split,manifest:await manifestHash(cases),
        controls:['W3','MVC2','I1','CONTROLS'].map(id => sha(readFileSync(path(id)))),
        sources:['characterObservationPass.test','fixtures/observationPass','fixtures/observationRoutes',
            'fixtures/observationPassControls'].map(s => ['src/test/'+s+'.ts',digest('src/test/'+s+'.ts')]) };
    expect(header.manifest).toBe(baseline.manifest);
    expect(header.controls).toEqual(['f3db3a07328ca4a4476ff4549898e89dbc7341652eaf8889226ded3cfa7cab01',
        w3.header.controls[1],w3.header.controls[2],'a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349']);
    for (const [i,[p]] of w3.header.sources.entries()) expect(digest(p)).toBe(corrected[i]);
    for (const [p,h] of load('W2').header.sources) expect(digest(p)).toBe(h);
    const collectMode = process.env.CHARACTER_OBSERVATION_PASS === 'collect';
    const data:{ header:typeof header; probes:Awaited<ReturnType<typeof controls>>; runs:Run[] } =
        existsSync(path('W4')) ? load('W4') : { header,probes:await controls(),runs:[] };
    if (existsSync(path('W4'))) expect(data.probes).toEqual(await controls());
    expect(data.header).toEqual(header);
    const { runs } = data;
    runs.forEach(verify);
    if (collectMode) {
        let resume:Uint8Array|undefined;
        for (const j of jobs.slice(runs.length)) {
            if (j.mode === 'restore' && !resume) throw Error('Missing continuation');
            try {
                const { result,continuation } = await collect(j,resume);
                stage = 'compare';
                verify(result,runs.length,runs);
                runs.push(result);
                resume = continuation;
                write('W4',data);
                console.info('W4',runs.length,j.id,j.arm,j.mode);
            } catch (error) {
                const id = failureIds.find(k => !existsSync(path(k)));
                if (id) write(id,{ header,j,stage,partial,error:String(error),stack:(error as Error).stack });
                throw error;
            }
        }
    }
    expect(runs).toHaveLength(8);
    const points = runs.slice(0,6).flatMap(r => r.points);
    expect(points).toHaveLength(50);
    expect(points.some(p=>p.m.sleep && p.m.current && p.m.consequence)).toBe(true);
    expect(points.filter(p=>p.m.ordinary+p.m.positions === 98)).toHaveLength(2);
},3300000);
