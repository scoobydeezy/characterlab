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
import { version,decoder,LazyArchive,selectLazy } from './fixtures/lazyArchive';
import { gap } from './fixtures/lazyControls';
import { exercise } from './fixtures/lazyQueries';
import { checkpoint,fingerprint,restore } from './fixtures/outputHistory';
import { decodeCognitive } from '../assembled/codecs';
import { dataRecord } from '../campaign2/canonicalData';
import { revision } from './fixtures/directRevision';

const path = (name:string) => 'docs/planning/CHARACTER_REDUCTION_'+name+'.json.gz';
const load = (id:string) => JSON.parse(gunzipSync(readFileSync(path(id))).toString('utf8'));
const cases = readBreadthManifest(manifest), w7 = load('W7'), w6 = load('W6'), w5 = load('W5'), w4 = load('W4'), w3 = load('W3'), mvc = load('MVC2'), i1 = load('I1');
const original = load('CONTROLS').arms, split = 1;
type Job = { id:string; arm:number; mode:string };
const jobs:Job[] = ['attachment','relapse','sensing'].flatMap(id =>
    [0,1].map(arm => ({ id,arm,mode:'primary' })));
for (const mode of ['repeat','restore']) jobs.push({ id:'attachment',arm:1,mode });
const same = (j:Job) => (r:Job) => j.id === r.id && j.arm === r.arm;
const pin = (j:Job) => baseline.results.find(x => x.caseId === j.id && x.arm === j.arm)!;
const failureIds = [1,2,3,4].map(n=>'W8_failure'+n);
function write(id:string,data:unknown) {
    const bytes = gzipSync(JSON.stringify(data));
    const prior = failureIds.reduce((n,f)=>n+(existsSync(path(f)) ? readFileSync(path(f)).length : 0),0);
    if (bytes.length+prior > 5*1024*1024) throw Error('W8 evidence cap');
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
    const priorRun = w7.runs.find(same(j));
    const audit = {}, adapter = selectLazy(version,c.endpoint,ref.run,audit), { archive } = adapter;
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
            const before = { ...archive.exports }, at = BigInt(expected.at);
            expect(await sim.settleNextInstant()).toBe(true);
            const proof = adapter.proofs.at(-1)!;
            expect(archive.exports).toEqual(before);
            expect([archive.reads.builds,archive.reads.resident]).toEqual([0,0]);
            const { cost,requests } = priorRun.points[i];
            expect(proof).toMatchObject({ retained:cost.retained,marks:cost.marks,exceptions:cost.fix,
                terminals:requests.length,inspected:cost.marks ? cost.retained+cost.marks : 0 });
            stage = 'trace '+expected.at;
            const s = sim.snapshot(), step = adapter.drain();
            const hashes = { at:Number(s.clock),state:sha(s.state),outputs:sha(s.outputs),
                trace:sha(s.trace),decisions:sha(sim.decisionHistory()) };
            partial.push({ hashes,step,proof });
            expect(hashes).toEqual(expected);
            expect(adapter.journal.blocks.at(-1)!.trace).toHaveLength(cost.retained);
            expect(adapter.journal.costs.at(-1)!.traces).toBe(cost.retained+cost.marks);
            expect(step.steps).toHaveLength(1);
            expect({ hashes,step:step.steps[0],readers:step.readers }).toEqual(compact.points[i]);
            const delivery = step.delivery[0], agenda = w4.runs.find(same(j)).points[i].m;
            const range = step.blocks[0];
            expect(step.passes).toEqual([{ ...agenda,checks:agenda.checks-agenda.positions+agenda.passes-agenda.breaks }]);
            expect(delivery).toEqual({ ...w5.runs.find(same(j)).points[i].delivery,decoded:0 });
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
            points.push({ hashes,delivery,range,proof });
            if (j.mode === 'repeat' && expected.at === split) {
                stage = 'compact continuation';
                const save = sim.save(), cp = checkpoint(dataRecord(decodeCognitive(save),132n),adapter.journal);
                const { saved,stamp } = archive.save(audit), fresh = {};
                const restored = LazyArchive.open(saved,stamp,run,fresh);
                expect(restored.reads.builds).toBe(0);
                expect(sha(restored.chain(fresh,at,BigInt(requests[0].first)))).toBe(requests[0].hash);
                expect(restored.exports.calls).toBe(0);
                const pages = restored.full(fresh);
                cp.blocks.forEach((b,n)=>{ cp.blocks[n] = { packed:b.packed,trace:pages[n] }; });
                continuation = restore(cp,fingerprint(cp),run);
                expect(sha(continuation)).toBe(sha(save));
            }
        }
        stage = 'endpoint';
        const terminal = sha(sim.save()), player = sha(sim.decisionPresentation());
        expect([terminal,player]).toEqual([ref.save,integrated.presentation]);
        const end = sim.snapshot(), priorExports = { ...archive.exports };
        const views = adapter.views(run,end.state);
        expect(archive.exports).toEqual(priorExports);
        expect([archive.reads.builds,archive.reads.queries,archive.reads.resident]).toEqual([0,0,0]);
        const history = sha(views.history.bytes), presentation = sha(views.player.bytes);
        expect([history,presentation]).toEqual([points.at(-1)!.hashes.decisions,player]);
        stage = 'reopen';
        const queries = exercise(archive,audit,run,priorRun,sha(end.trace));
        const proof = { queries,history,presentation,protocol:views.history.cost.traces,
            playerTraces:views.player.cost.traces,indexed:views.costs.reduce((n,c)=>n+c.traces,0),
            forward:archive.reads,comparison:archive.exports };
        return { result:{ ...j,run,ids,terminal,player,points,replay,proof },continuation };
    } finally { adapter.close(); vi.restoreAllMocks(); }
}
type Run = Awaited<ReturnType<typeof collect>>['result'];
function verify(r:Run,index:number,runs:Run[]) {
    const prior = w7.runs[index], { points,proof,...identity } = r;
    const { points:originalPoints,proof:control,...expected } = prior;
    expect(identity).toEqual(expected);
    expect(points).toHaveLength(originalPoints.length);
    points.forEach(({ proof:p,...point },i)=>{
        const { cost,requests,...expectedPoint } = originalPoints[i];
        expect(point).toEqual(expectedPoint);
        expect([p.marks,p.retained,p.exceptions,p.terminals]).toEqual(
            [cost.marks,cost.retained,cost.fix,requests.length]);
        if (!p.marks) expect([p.inspected,p.children,p.identities,p.peakPending]).toEqual([0,0,0,0]);
    });
    const { queries,forward,comparison,...view } = proof;
    const { stamp,read,...reference } = control;
    expect(view).toEqual(reference);
    expect(queries.legacy).toBe(stamp);
    expect([forward.queries,forward.builds,forward.resident]).toEqual([0,0,0]);
    const p = w7.runs.find(same(jobs[index])).points as { requests:unknown[]; range:{ rows:number } }[];
    const active = p.filter(x=>x.requests.length);
    const chains = p.reduce((n,x)=>n+x.requests.length,0);
    const rows = p.reduce((n,x)=>n+x.range.rows,0);
    const { grouped,coldExport } = queries;
    expect([grouped.builds,grouped.hits,grouped.queries]).toEqual([active.length,chains,chains+active.length]);
    expect([coldExport.builds,coldExport.decoded]).toEqual([active.length,rows]);
    expect(comparison.decoded).toBeGreaterThanOrEqual(rows);
    if (index >= 6) {
        const full = runs.find(same(jobs[index]))!;
        expect(points).toEqual(full.points.slice(r.mode === 'restore' ? 1 : 0));
        expect(queries).toEqual(full.proof.queries);
    }
}

it('W8 validates at commit and indexes only a requested instant',async () => {
    const digest = (p:string) => sha(readFileSync(p,'utf8').replaceAll('\r\n','\n'));
    const files = ['vitest.lazy.config.ts','src/test/characterLazyHistory.test.ts',
        ...['lazyCommit','lazyArchive','lazyControls','lazyQueries'].map(n=>'src/test/fixtures/'+n+'.ts')];
    const header = { version,decoder,split,manifest:await manifestHash(cases),
        controls:['W7','W6','W5','W4','W3','MVC2','I1','CONTROLS'].map(id=>sha(readFileSync(path(id)))),
        sources:files.map(p=>[p,digest(p)]) };
    expect(header.manifest).toBe(baseline.manifest);
    expect(header.controls).toEqual(['908f63586e993d541ec8f8f199898cf872f9f15854167cb5ebceeb5920133306',
        ...w7.header.controls]);
    for (const [p,h] of w7.header.sources) expect(digest(p)).toBe(h);
    for (const [p,h] of w6.header.sources) expect(digest(p)).toBe(h);
    for (const [p,h] of w4.header.sources) expect(digest(p)).toBe(h);
    for (const [i,[p,h]] of w5.header.sources.entries())
        expect(digest(p)).toBe(revision.corrected[i-1] ?? h);
    const collectMode = process.env.CHARACTER_LAZY_HISTORY === 'collect';
    function retain(error:unknown,j?:Job) {
        const id = failureIds.find(k=>!existsSync(path(k)));
        if (collectMode && id) write(id,{ header,j,stage,partial,error:String(error),stack:(error as Error).stack });
    }
    stage = 'controls';
    type Receipt = { header:typeof header; gap:ReturnType<typeof gap>; runs:Run[] };
    let data:Receipt;
    try {
        const control = gap();
        if (existsSync(path('W8'))) data = load('W8');
        else {
            if (!collectMode) throw Error('Missing W8 evidence');
            data = { header,gap:control,runs:[] };
        }
        expect(data.header).toEqual(header);
        expect(data.gap).toEqual(control);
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
                write('W8',data);
                console.info('W8',runs.length,j.id,j.arm,j.mode);
            } catch (error) { retain(error,j); throw error; }
        }
    }
    expect(runs).toHaveLength(8);
    const points = runs.slice(0,6).flatMap(r=>r.points);
    expect(points).toHaveLength(50);
    expect(points.reduce((n,p)=>n+p.delivery.decoded,0)).toBe(0);
    expect(points.reduce((n,p)=>n+p.proof.marks,0)).toBe(294);
    expect(points.reduce((n,p)=>n+p.proof.terminals,0)).toBe(110);
},3300000);
