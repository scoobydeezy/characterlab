import { expect, it } from 'vitest';
// @ts-expect-error Native evidence only.
import { readFileSync,writeFileSync,existsSync } from 'node:fs';
// @ts-expect-error Compressed receipts.
import { gunzipSync,gzipSync } from 'node:zlib';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { prepareCharacterModel,characterModelIdentity,createCharacterRun } from '../assembled/character';
import { readBreadthManifest,loadBreadthArm,manifestHash } from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import baseline from '../ui/breadthBaseline.json';
import { access,byTime,demand } from './fixtures/wakeCensus';
import { sha } from './fixtures/pressureAlternative';

const path = (id:string) => 'docs/planning/CHARACTER_REDUCTION_'+id+'.json.gz';
const load = (id:string) => JSON.parse(gunzipSync(readFileSync(path(id))).toString('utf8'));
const write = (id:string,x:unknown) => {
    const bytes = gzipSync(JSON.stringify(x));
    if (bytes.length > 5*1024*1024) throw Error('Census receipt cap');
    writeFileSync(path(id),bytes);
};
const cases = readBreadthManifest(manifest), arms = load('CONTROLS').arms;
const prior = load('MVC2').runs.slice(0,30), integrated = load('I1').runs.slice(0,30);
type Job = { id:string; arm:number };
const jobs = ['attachment','memory','longitudinal'].flatMap(id => [0,1].map(arm => ({ id,arm })));
const same = (j:Job) => (a:Job) => j.id === a.id && j.arm === a.arm;
const pin = (j:Job) => baseline.results.find(x => x.caseId === j.id && x.arm === j.arm)!;
const total = (o:Record<string,number>) => Object.values(o).reduce((s,n) => s+n,0);
const broad = arms.map((j:Job) => {
    const a = arms.find(same(j)), mvc = prior.find(same(j)), original = integrated.find(same(j));
    return { id:j.id,arm:j.arm,points:a.points.map((p:Parameters<typeof demand>[0],i:number) => {
        const step = mvc.points[i].step, c = original.costs[i], q = demand(p);
        expect([q.at,q.events,q.traces,q.outputs,q.changes,q.draws]).toEqual(
            [step.at,step.logical,c.traces,c.outputs,total(a.points[i].mutations),c.draws]);
        return { ...q,dispatches:step.dispatches };
    }) };
});
let stage = '', progress:unknown[] = [];
async function collect(j:Job) {
    stage = 'start';
    progress = [];
    const ref = pin(j), sourceCase = cases.cases.find(c => c.id === j.id)!;
    const { source,input } = await loadBreadthArm(cases,sourceCase,j.arm);
    const model = await prepareCharacterModel(source), sim = await createCharacterRun(model,input);
    const modelId = sha(characterModelIdentity(model)), run = sha(sim.runIdentity()), seed = sha(input.runSeed);
    expect([source.rulesVersion,modelId,run,seed]).toEqual(['rules/assembled-character/0.186-candidate',
        ref.model,ref.run,arms.find(same(j)).seed]);
    const states = [sim.snapshot().state], hashes = [];
    for (const expected of ref.checkpoints) {
        stage = 'advance '+expected.at;
        expect(await sim.settleNextInstant()).toBe(true);
        const s = sim.snapshot(), h = { at:Number(s.clock),state:sha(s.state),trace:sha(s.trace),
            outputs:sha(s.outputs),decisions:sha(sim.decisionHistory()) };
        progress.push(h);
        expect(h).toEqual(expected);
        states.push(s.state);
        hashes.push(h);
    }
    stage = 'end';
    const save = sha(sim.save());
    expect(save).toBe(ref.save);
    const groups = byTime(sim.snapshot().trace);
    expect(groups.size).toBe(hashes.length);
    const points = hashes.map((h,i) => {
        stage = 'measure '+h.at;
        const point = { ...h, ...access(states[i],states[i+1],groups.get(h.at)!) };
        progress.push(point);
        return point;
    });
    return { ...j,modelId,run,seed,save,points };
}
type Run = Awaited<ReturnType<typeof collect>>;
function verify(r:Run,index:number) {
    const j = jobs[index], ref = pin(j), a = arms.find(same(j));
    expect([r.id,r.arm,r.modelId,r.run,r.seed,r.save]).toEqual([j.id,j.arm,ref.model,ref.run,a.seed,ref.save]);
    expect(r.points).toHaveLength(ref.checkpoints.length);
    for (const [i,t] of r.points.entries()) {
        const p = demand(a.points[i]);
        expect(t).toMatchObject(ref.checkpoints[i]);
        expect([t.start,t.end,t.events,t.traces,t.diffs,t.drawRecords]).toEqual([
            total(i ? a.points[i-1].fields : a.initial),total(a.points[i].fields),p.events,p.traces,p.changes,p.draws+p.other]);
        expect(total(t.kinds)).toBe(t.events);
        expect(total(t.byName)).toBe(t.kinds.neither ?? 0);
        expect(t.read.absent+t.read.fromStart+t.read.different).toBe(t.read.primary+t.read.derived);
        expect(t.readPrior <= t.unionPrior && t.writePrior <= t.unionPrior &&
            t.unionPrior <= t.familyPrior && t.familyPrior <= t.start).toBe(true);
    }
}

it('W1 measures event dependencies without changing the character',async () => {
    const header = { reference:'205bd30db',manifest:await manifestHash(cases),
        controls:['CONTROLS','I1','MVC2'].map(tag => sha(readFileSync(path(tag)))),
        sources:['src/test/characterWakeCensus.test.ts','src/test/fixtures/wakeCensus.ts'].map(p =>
            [p,sha(readFileSync(p,'utf8').replaceAll('\r\n','\n'))]) };
    expect(header.manifest).toEqual(baseline.manifest);
    expect(header.controls).toEqual(['a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349',
        '0cb38733caa653d0243124ad766054218fca1a71e3acc968ee9e7a87e65ea4fb',
        '39f83929900893a427dbb76be1148451af89b7df015b9595dfce0f527dbafa3e']);
    const data:{ header:typeof header; broad:typeof broad; runs:Run[] } =
        existsSync(path('W1')) ? load('W1') : { header,broad,runs:[] };
    expect(data.header).toEqual(header);
    expect(data.broad).toEqual(broad);
    expect(broad.flatMap((r:{ points:unknown[] }) => r.points)).toHaveLength(278);
    data.runs.forEach(verify);
    if (process.env.CHARACTER_WAKE_CENSUS === 'collect') for (const j of jobs.slice(data.runs.length)) {
        let r;
        try {
            r = await collect(j);
            stage = 'compare';
            verify(r,data.runs.length);
            data.runs.push(r);
            write('W1',data);
            console.info('W1',j.id,j.arm);
        } catch (error) {
            const failure = [1,2,3].map(i => 'W1_failure'+i).find(t => !existsSync(path(t)));
            if (failure) write(failure,{ header,j,stage,progress,r,error:String(error),stack:(error as Error).stack });
            throw error;
        }
    }
    expect(data.runs).toHaveLength(jobs.length);
    expect(data.runs.flatMap(r => r.points)).toHaveLength(86);
},2400000);
