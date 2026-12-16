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
import { version,decoder } from './fixtures/chainCodec';
import { Archive,selectChain } from './fixtures/chainArchive';
import { gap,checkSlice } from './fixtures/chainControls';
import { checkpoint,fingerprint,restore } from './fixtures/outputHistory';
import { decodeCognitive } from '../assembled/codecs';
import { dataItems,dataRecord } from '../campaign2/canonicalData';
import { revision } from './fixtures/directRevision';

const path = (name:string) => 'docs/planning/CHARACTER_REDUCTION_'+name+'.json.gz';
const load = (id:string) => JSON.parse(gunzipSync(readFileSync(path(id))).toString('utf8'));
const cases = readBreadthManifest(manifest), w6 = load('W6'), w5 = load('W5'), w4 = load('W4'), w3 = load('W3'), mvc = load('MVC2'), i1 = load('I1');
const original = load('CONTROLS').arms, split = 1;
type Job = { id:string; arm:number; mode:string };
const jobs:Job[] = ['attachment','relapse','sensing'].flatMap(id =>
    [0,1].map(arm => ({ id,arm,mode:'primary' })));
for (const mode of ['repeat','restore']) jobs.push({ id:'attachment',arm:1,mode });
const same = (j:Job) => (r:Job) => j.id === r.id && j.arm === r.arm;
const pin = (j:Job) => baseline.results.find(x => x.caseId === j.id && x.arm === j.arm)!;
const failureIds = [1,2,3,4].map(n=>'W7_failure'+n);
function write(id:string,data:unknown) {
    const bytes = gzipSync(JSON.stringify(data));
    const prior = failureIds.reduce((n,f)=>n+(existsSync(path(f)) ? readFileSync(path(f)).length : 0),0);
    if (bytes.length+prior > 5*1024*1024) throw Error('W7 evidence cap');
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
    const audit = {}, adapter = selectChain(version,c.endpoint,ref.run,audit), { archive } = adapter;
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
            const before = { ...archive.meter }, at = BigInt(expected.at);
            expect(await sim.settleNextInstant()).toBe(true);
            expect(archive.meter).toEqual(before);
            stage = 'lookup '+expected.at;
            const { keys,...cost } = archive.info(audit,at);
            const slices = keys.map(k=>archive.chain(audit,at,k));
            expect(archive.meter).toEqual({ full:before.full,queries:before.queries+keys.length,
                decoded:before.decoded+cost.marks });
            stage = 'trace '+expected.at;
            const s = sim.snapshot(), step = adapter.drain();
            const hashes = { at:Number(s.clock),state:sha(s.state),outputs:sha(s.outputs),
                trace:sha(s.trace),decisions:sha(sim.decisionHistory()) };
            partial.push({ hashes,step });
            expect(hashes).toEqual(expected);
            const all = dataItems(decodeCognitive(s.trace),'list');
            const requests = keys.map((k,n)=>checkSlice(all,k,slices[n]));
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
            points.push({ hashes,delivery,range,cost,requests });
            if (j.mode === 'repeat' && expected.at === split) {
                stage = 'compact continuation';
                const save = sim.save(), cp = checkpoint(dataRecord(decodeCognitive(save),132n),adapter.journal);
                const { saved,stamp } = archive.save(audit), fresh = {};
                const restored = Archive.open(saved,stamp,run,fresh);
                expect(sha(restored.chain(fresh,at,keys[0]))).toBe(requests[0].hash);
                expect(restored.meter.full).toBe(0);
                const pages = restored.full(fresh);
                cp.blocks.forEach((b,n)=>{ cp.blocks[n] = { packed:b.packed,trace:pages[n] }; });
                continuation = restore(cp,fingerprint(cp),run);
                expect(sha(continuation)).toBe(sha(save));
            }
        }
        stage = 'endpoint';
        const terminal = sha(sim.save()), player = sha(sim.decisionPresentation());
        expect([terminal,player]).toEqual([ref.save,integrated.presentation]);
        const end = sim.snapshot(), priorReads = { ...archive.meter };
        const views = adapter.views(run,end.state);
        expect(archive.meter).toEqual(priorReads);
        const history = sha(views.history.bytes), presentation = sha(views.player.bytes);
        expect([history,presentation]).toEqual([points.at(-1)!.hashes.decisions,player]);
        stage = 'reopen';
        const { saved,stamp } = archive.save(audit), fresh = {};
        expect(()=>Archive.open(saved,stamp,'foreign',fresh)).toThrow('binding');
        expect(()=>Archive.open({ run,blocks:saved.blocks.slice(1) },stamp,run,fresh)).toThrow('binding');
        expect(()=>Archive.open({ run,blocks:saved.blocks.slice().reverse() },stamp,run,fresh)).toThrow('binding');
        const opened = Archive.open(saved,stamp,run,fresh);
        expect(()=>opened.chain(audit,-1n,-1n)).toThrow('Private');
        expect(()=>opened.chain(fresh,-1n,-1n)).toThrow('Unknown');
        const first = points.find(p=>p.requests.length)!;
        const at = BigInt(first.hashes.at), key = BigInt(first.requests[0].first);
        expect(()=>opened.chain(fresh,at,-1n)).toThrow('Unknown');
        expect(()=>opened.chain(audit,at,key)).toThrow('Private');
        for (const p of points) for (const q of p.requests)
            expect(sha(opened.chain(fresh,BigInt(p.hashes.at),BigInt(q.first)))).toBe(q.hash);
        expect(opened.meter.full).toBe(0);
        const proof = { stamp,history,presentation,read:opened.meter,protocol:views.history.cost.traces,
            playerTraces:views.player.cost.traces,indexed:views.costs.reduce((n,c)=>n+c.traces,0) };
        return { result:{ ...j,run,ids,terminal,player,points,replay,proof },continuation };
    } finally { adapter.close(); vi.restoreAllMocks(); }
}
type Run = Awaited<ReturnType<typeof collect>>['result'];
function verify(r:Run,index:number,runs:Run[]) {
    const prior = w6.runs[index], { points,proof,...identity } = r;
    const { points:originalPoints,...expected } = prior;
    expect(identity).toEqual(expected);
    expect(points.map(({cost,requests,...p})=>p)).toEqual(originalPoints.map((p:Run['points'][number])=>
        ({ ...p,delivery:{ ...p.delivery,decoded:0 } })));
    for (const { cost,requests,delivery,range } of points) {
        expect(cost.marks).toBe(range.rows);
        expect(cost.pairs+cost.triples).toBe(delivery.issued);
        expect(requests).toHaveLength(delivery.issued);
        expect(requests.reduce((n,q)=>n+q.rows,0)).toBe(range.rows);
        expect(cost.indexFields).toBe(4*cost.pairs+5*cost.triples);
    }
    expect(proof.read).toEqual({ full:0,queries:points.reduce((n,p)=>n+p.requests.length,0),
        decoded:points.reduce((n,p)=>n+p.cost.marks,0) });
    expect([proof.playerTraces,proof.history,proof.presentation]).toEqual([0,points.at(-1)!.hashes.decisions,r.player]);
    if (index >= 6) {
        const full = runs.find(same(jobs[index]))!;
        expect(points).toEqual(full.points.slice(r.mode === 'restore' ? 1 : 0));
        expect(proof.stamp).toBe(full.proof.stamp);
    }
}

it('W7 reconstructs private observation history on demand',async () => {
    const digest = (p:string) => sha(readFileSync(p,'utf8').replaceAll('\r\n','\n'));
    const files = ['vitest.chain.config.ts','src/test/characterChainHistory.test.ts',
        ...['chainCodec','chainArchive','chainControls','outputHistory','selectiveHistory'].map(n=>'src/test/fixtures/'+n+'.ts')];
    const header = { version,decoder,split,manifest:await manifestHash(cases),
        controls:['W6','W5','W4','W3','MVC2','I1','CONTROLS'].map(id=>sha(readFileSync(path(id)))),
        sources:files.map(p=>[p,digest(p)]) };
    expect(header.manifest).toBe(baseline.manifest);
    expect(header.controls).toEqual(['2d469f759426ffc9546ae3a581c821c0838635983d3c7792dd68e4ccf6508ecf',
        ...w6.header.controls]);
    for (const [p,h] of w6.header.sources) expect(digest(p)).toBe(h);
    for (const [p,h] of w4.header.sources) expect(digest(p)).toBe(h);
    for (const [i,[p,h]] of w5.header.sources.entries())
        expect(digest(p)).toBe(revision.corrected[i-1] ?? h);
    const collectMode = process.env.CHARACTER_CHAIN_HISTORY === 'collect';
    function retain(error:unknown,j?:Job) {
        const id = failureIds.find(k=>!existsSync(path(k)));
        if (collectMode && id) write(id,{ header,j,stage,partial,error:String(error),stack:(error as Error).stack });
    }
    stage = 'controls';
    type Receipt = { header:typeof header; gap:ReturnType<typeof gap>; runs:Run[] };
    let data:Receipt;
    try {
        const control = gap();
        if (existsSync(path('W7'))) data = load('W7');
        else {
            if (!collectMode) throw Error('Missing W7 evidence');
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
                write('W7',data);
                console.info('W7',runs.length,j.id,j.arm,j.mode);
            } catch (error) { retain(error,j); throw error; }
        }
    }
    expect(runs).toHaveLength(8);
    const points = runs.slice(0,6).flatMap(r=>r.points);
    expect(points).toHaveLength(50);
    expect(points.reduce((n,p)=>n+p.delivery.decoded,0)).toBe(0);
    expect(points.reduce((n,p)=>n+p.cost.marks,0)).toBe(294);
    expect(points.reduce((n,p)=>n+p.requests.length,0)).toBe(110);
},3300000);
