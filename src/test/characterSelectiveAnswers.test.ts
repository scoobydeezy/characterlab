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
import { selectAnswers,version,decoder } from './fixtures/selectiveAnswers';
import { controls } from './fixtures/answerControls';
import { collected, corrected } from './fixtures/answerBinding';

const path = (name:string) => 'docs/planning/CHARACTER_REDUCTION_'+name+'.json.gz';
const load = (id:string) => JSON.parse(gunzipSync(readFileSync(path(id))).toString('utf8'));
function write(id:string,data:unknown) {
    const bytes = gzipSync(JSON.stringify(data));
    if (bytes.length > 5*1024*1024) throw Error('W3 evidence cap');
    writeFileSync(path(id),bytes);
}
const cases = readBreadthManifest(manifest), w2 = load('W2'), mvc = load('MVC2'), i1 = load('I1'), split = 12;
type Job = { id:string; arm:number; mode:string };
const jobs:Job[] = ['attachment','longitudinal','memory'].flatMap(id =>
    [0,1].map(arm => ({ id,arm,mode:'primary' })));
for (const mode of ['repeat','restore']) jobs.push({ id:'memory',arm:1,mode });
const same = (j:Job) => (r:Job) => j.id === r.id && j.arm === r.arm;
const pin = (j:Job) => baseline.results.find(x => x.caseId === j.id && x.arm === j.arm)!;
let stage = '', partial:unknown[] = [];
async function collect(j:Job,save?:Uint8Array) {
    partial = [];
    stage = 'prepare';
    const c = cases.cases.find(x => x.id === j.id)!, ref = pin(j);
    const { source,input } = await loadBreadthArm(cases,c,j.arm), model = await prepareCharacterModel(source);
    const ids = { model:sha(characterModelIdentity(model)),initial:sha(input.initialState),
        inputs:sha(input.orderedInputs),seed:sha(input.runSeed) };
    expect(ids).toEqual(w2.runs.find(same(j)).ids);
    expect([ids.model,source.rulesVersion]).toEqual([ref.model,'rules/assembled-character/0.186-candidate']);
    const compact = mvc.runs.find(same(j)), integrated = i1.runs.find(same(j));
    try {
        stage = 'bind';
        const adapter = selectAnswers(version,c.endpoint);
        const sim = save ? await restorePreparedCharacterRun(model,{ initialState:input.initialState,
            orderedInputs:input.orderedInputs,save }) : await createCharacterRun(model,input);
        const run = sha(sim.runIdentity()), initial = adapter.drain();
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
            points.push({ hashes,frame:step.activation[0],counts:step.counts[0] });
            if (j.mode === 'repeat' && expected.at === split) continuation = sim.save();
        }
        stage = 'endpoint';
        const terminal = sha(sim.save()), player = sha(sim.decisionPresentation());
        expect([terminal,player]).toEqual([ref.save,integrated.presentation]);
        return { result:{ ...j,run,ids,terminal,player,points,probes:adapter.probes(),
            replay:initial.activation,answers:initial.counts },continuation };
    } finally { vi.restoreAllMocks(); }
}
type Run = Awaited<ReturnType<typeof collect>>['result'];
function verify(r:Run,index:number,runs:Run[]) {
    const j = jobs[index], prior = w2.runs.find(same(j)), ref = pin(j), restore = j.mode === 'restore';
    expect([r.id,r.arm,r.mode,r.run,r.ids,r.terminal,r.player]).toEqual(
        [j.id,j.arm,j.mode,ref.run,prior.ids,ref.save,i1.runs.find(same(j)).presentation]);
    expect(r.points.map(p => p.hashes)).toEqual(ref.checkpoints.filter(x => !restore || x.at > split));
    for (const { frame,counts,hashes } of r.points) {
        const prev = prior.points.find((x:{ frame:{ at:number } }) => x.frame.at === frame.at);
        expect(hashes).toEqual(prev.hashes);
        const { uses,opens,idle,dormantSourceChecks,...rest } = frame;
        expect(prev.frame).toMatchObject(rest);
        expect(counts.at).toBe(frame.at);
        expect(uses+counts.context+counts.mitigation+counts.reward+counts.parents+counts.neutral).toBe(prev.frame.uses);
        expect(dormantSourceChecks).toBeGreaterThanOrEqual(prev.frame.dormantSourceChecks);
        expect([...Object.keys(opens),...idle].sort()).toEqual([...Object.keys(prev.frame.opens),...prev.frame.idle].sort());
        for (const name of Object.keys(opens)) expect(prev.frame.opens[name]).toBeDefined();
    }
    const original = index < 6 ? r : runs.find(same(j))!;
    const prefix = restore ? original.points.filter(p => p.frame.at <= split) : [];
    expect(r.replay).toEqual(prefix.map(p => p.frame));
    expect(r.answers).toEqual(prefix.map(p => p.counts));
    if (index >= 6) expect(r.points).toEqual(original.points.slice(prefix.length));
}

it('W3 empty replies with later full activation',async () => {
    const digest = (p:string) => sha(readFileSync(p,'utf8').replaceAll('\r\n','\n'));
    const header = { version,decoder,split,manifest:await manifestHash(cases),
        controls:['W2','MVC2','I1'].map(id => sha(readFileSync(path(id)))),
        sources:['characterSelectiveAnswers.test','fixtures/answerControls','fixtures/selectiveAnswers']
            .map(s => ['src/test/'+s+'.ts',digest('src/test/'+s+'.ts')]) };
    expect(header.manifest).toBe(baseline.manifest);
    expect(header.controls).toEqual(['4180ffd6de23b7a5615707dc22eb205c5464c681abb137f4dbb1e001bb2844c2',
        w2.header.controls[1],w2.header.controls[2]]);
    for (const [p,h] of w2.header.sources) expect(digest(p)).toBe(h);
    const probes = controls();
    const data:{ header:typeof header; probes:typeof probes; runs:Run[] } =
        existsSync(path('W3')) ? load('W3') : { header,probes,runs:[] };
    // The collected receipt retains the original, pre-typecheck digests.
    expect(header.sources.map(([,h]) => h)).toEqual(corrected);
    if (data.header.sources[0][1] === collected[0]) {
        expect(data.header).toEqual({ ...header, sources:header.sources.map(([p],i) => [p,collected[i]]) });
    } else expect(data.header).toEqual(header);
    expect(data.probes).toEqual(probes);
    const { runs } = data;
    runs.forEach(verify);
    if (process.env.CHARACTER_SELECTIVE_ANSWERS === 'collect') {
        let resume:Uint8Array|undefined;
        for (const j of jobs.slice(runs.length)) {
            if (j.mode === 'restore' && !resume) throw Error('Missing continuation');
            try {
                const { result,continuation } = await collect(j,resume);
                stage = 'compare';
                verify(result,runs.length,runs);
                runs.push(result);
                resume = continuation;
                write('W3',data);
                console.info('W3',runs.length,j.id,j.arm,j.mode);
            } catch (error) {
                const id = [4,5].map(n => 'W3_failure'+n).find(k => !existsSync(path(k)));
                if (id) write(id,{ header,j,stage,partial,error:String(error),stack:(error as Error).stack });
                throw error;
            }
        }
    }
    expect(runs).toHaveLength(8);
    const points = runs.slice(0,6).flatMap(r => r.points);
    expect(points).toHaveLength(86);
    expect(points.some(x => x.counts.neutral > 0 && x.frame.idle.includes('horizon'))).toBe(true);
    expect(points.some(x => x.counts.reward > 0 && x.frame.opens.reward)).toBe(true);
},3000000);
