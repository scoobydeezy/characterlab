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
import { selectRange,version,decoder } from './fixtures/orderedRange';
import { geometry,interruptions } from './fixtures/rangeControls';
import { revision } from './fixtures/directRevision';

const path = (name:string) => 'docs/planning/CHARACTER_REDUCTION_'+name+'.json.gz';
const load = (id:string) => JSON.parse(gunzipSync(readFileSync(path(id))).toString('utf8'));
const cases = readBreadthManifest(manifest), w5 = load('W5'), w4 = load('W4'), w3 = load('W3'), mvc = load('MVC2'), i1 = load('I1');
const original = load('CONTROLS').arms, split = 1;
type Job = { id:string; arm:number; mode:string };
const jobs:Job[] = ['attachment','relapse','sensing'].flatMap(id =>
    [0,1].map(arm => ({ id,arm,mode:'primary' })));
for (const mode of ['repeat','restore']) jobs.push({ id:'attachment',arm:1,mode });
const same = (j:Job) => (r:Job) => j.id === r.id && j.arm === r.arm;
const pin = (j:Job) => baseline.results.find(x => x.caseId === j.id && x.arm === j.arm)!;
const failureIds = [1,2,3,4].map(n=>'W6_failure'+n);
function write(id:string,data:unknown) {
    const bytes = gzipSync(JSON.stringify(data));
    const prior = failureIds.reduce((n,f)=>n+(existsSync(path(f)) ? readFileSync(path(f)).length : 0),0);
    if (bytes.length+prior > 5*1024*1024) throw Error('W6 evidence cap');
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
    const adapter = selectRange(version,c.endpoint);
    try {
        stage = 'bind';
        const sim = save ? await restorePreparedCharacterRun(model,{ initialState:input.initialState,
            orderedInputs:input.orderedInputs,save }) : await createCharacterRun(model,input);
        const run = sha(sim.runIdentity()), replay = adapter.drain().blocks;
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
            const delivery = step.delivery[0], agenda = w4.runs.find(same(j)).points[i].m;
            const range = step.blocks[0];
            expect(step.passes).toEqual([{ ...agenda,checks:agenda.checks-agenda.positions+agenda.passes-agenda.breaks }]);
            expect(delivery).toEqual(w5.runs.find(same(j)).points[i].delivery);
            const work = { ...integrated.points[i].work };
            if (delivery.sleep) {
                for (const k of ['markers','binds','consumes','decodedInputs','decodedChildren']) {
                    const name = 'S4.'+k;
                    expect(work[name]).toBeGreaterThan(delivery.sleep);
                    work[name] -= delivery.sleep;
                }
            }
            expect(step.work).toEqual(work);
            if (prior) {
                const { frame,counts } = prior.points[i], reward = delivery.current+delivery.consequence;
                expect(step.activation).toEqual([{ ...frame,uses:frame.uses-reward-delivery.person }]);
                expect(step.counts).toEqual([{ ...counts,checks:counts.checks-reward }]);
            }
            points.push({ hashes,delivery,range });
            if (j.mode === 'repeat' && expected.at === split) continuation = sim.save();
        }
        stage = 'endpoint';
        const terminal = sha(sim.save()), player = sha(sim.decisionPresentation());
        expect([terminal,player]).toEqual([ref.save,integrated.presentation]);
        return { result:{ ...j,run,ids,terminal,player,points,replay },continuation };
    } finally { adapter.close(); vi.restoreAllMocks(); }
}
type Run = Awaited<ReturnType<typeof collect>>['result'];
function verify(r:Run,index:number,runs:Run[]) {
    const prior = w5.runs[index], { points,replay,...identity } = r;
    const { points:originalPoints,replay:_,...expected } = prior;
    expect(identity).toEqual(expected);
    expect(points.map(({range,...p})=>p)).toEqual(originalPoints);
    for (const [i,p] of points.entries()) {
        const { m } = w4.runs[index].points[i], b = p.range;
        expect(b).toMatchObject({ at:m.at,scalar:0,allocations:m.passes,validations:m.passes,
            rows:m.positions,headChecks:m.checks-m.positions+m.passes-m.breaks });
        expect(b.lengths).toHaveLength(m.passes);
        expect(b.lengths.reduce((a,n)=>a+n,0)).toBe(m.positions);
        expect(Math.max(0,...b.lengths)).toBe(m.longest);
        expect(b.moves).toBeGreaterThanOrEqual(m.slots);
        expect(b.moves).toBeLessThanOrEqual(m.positions);
        if (m.ordinary+m.positions === 98) {
            expect(b.allocations).toBe(5);
            expect(b.moves).toBeLessThan(17);
        }
    }
    const full = index < 6 ? r : runs.find(same(jobs[index]))!, n = r.mode === 'restore' ? 1 : 0;
    expect(replay).toEqual(full.points.slice(0,n).map(p=>p.range));
    if (index >= 6) expect(r.points).toEqual(full.points.slice(n));
}

it('W6 skips scalar scheduling and preserves history and interruption',async () => {
    const digest = (p:string) => sha(readFileSync(p,'utf8').replaceAll('\r\n','\n'));
    const files = ['vitest.range.config.ts','src/test/characterOrderedRange.test.ts',
        ...['rangeMath','orderedRange','rangeControls','directRevision'].map(n=>'src/test/fixtures/'+n+'.ts'),
        'src/assembled/runtime.ts'];
    const header = { version,decoder,split,manifest:await manifestHash(cases),
        controls:['W5','W4','W3','MVC2','I1','CONTROLS'].map(id=>sha(readFileSync(path(id)))),
        sources:files.map(p=>[p,digest(p)]) };
    expect(header.manifest).toBe(baseline.manifest);
    expect(header.controls).toEqual(['f61744bd35290e004b5c8c3c81a6decef339a2a01afa2c3d64272f3f4a1f0064',
        ...w5.header.controls]);
    for (const [p,h] of w4.header.sources) expect(digest(p)).toBe(h);
    for (const [i,[p,h]] of w5.header.sources.entries())
        expect(digest(p)).toBe(revision.corrected[i-1] ?? h);
    const collectMode = process.env.CHARACTER_ORDERED_RANGE === 'collect';
    function retain(error:unknown,j?:Job) {
        const id = failureIds.find(k=>!existsSync(path(k)));
        if (collectMode && id) write(id,{ header,j,stage,partial,error:String(error),stack:(error as Error).stack });
    }
    stage = 'controls';
    type Receipt = { header:typeof header; math:ReturnType<typeof geometry>;
        failures:Awaited<ReturnType<typeof interruptions>>; runs:Run[] };
    let data:Receipt;
    try {
        const math = geometry();
        expect(math.partial).toBeGreaterThan(0);
        if (existsSync(path('W6'))) data = load('W6');
        else {
            if (!collectMode) throw Error('Missing W6 evidence');
            data = { header,math,failures:await interruptions(),runs:[] };
        }
        expect(data.header).toEqual(header);
        expect(data.math).toEqual(math);
        expect(data.failures).toHaveLength(14);
        expect(data.failures.slice(0,9).map(f=>f.event)).toEqual([10,11,12,13,14,15,16,17,18]);
    } catch (error) { retain(error); throw error; }
    const runs = data.runs;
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
                write('W6',data);
                console.info('W6',runs.length,j.id,j.arm,j.mode);
            } catch (error) { retain(error,j); throw error; }
        }
    }
    expect(runs).toHaveLength(8);
    const points = runs.slice(0,6).flatMap(r=>r.points);
    expect(points).toHaveLength(50);
    expect(points.reduce((n,p)=>n+p.delivery.decoded,0)).toBe(294);
},3300000);
