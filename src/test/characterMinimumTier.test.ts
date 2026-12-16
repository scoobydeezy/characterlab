import { expect, it, vi } from 'vitest';
// @ts-expect-error Native research evidence only.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Compressed comparisons.
import { gunzipSync, gzipSync } from 'node:zlib';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { prepareCharacterModel, characterModelIdentity, createCharacterRun, restorePreparedCharacterRun }
    from '../assembled/character';
import { decodeCognitive as decode } from '../assembled/codecs';
import { STRATEGY_EVAL } from '../assembled/strategy';
import { dataField as f, dataItems, dataKey as key, dataRecord as rec, dataUnsigned as u,
    dataIdentity, dataText } from '../campaign2/canonicalData';
import { list, text, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { minimum, version as active } from './fixtures/minimum';
import { version, decoder, sleep, seal, wake, unfold } from './fixtures/minimumTier';
import { bindGoals, demote, resume } from './fixtures/boundTier';
import { setup } from './fixtures/integratedInputs';
import { sha } from './fixtures/pressureAlternative';

const path = (tag:string) => 'docs/planning/CHARACTER_REDUCTION_'+tag+'.json.gz';
const archive = 'evidence-archives/ASSEMBLED_CHARACTER_M447_EVIDENCE.json.gz';
const load = (file:string) => JSON.parse(gunzipSync(readFileSync(file)).toString('utf8'));
const write = (file:string,data:unknown) => {
    const bytes = gzipSync(JSON.stringify(data));
    if (bytes.length > 5*1024*1024) throw Error('MVC3 evidence cap');
    writeFileSync(file,bytes);
};
const collecting = process.env.CHARACTER_MINIMUM_TIER === 'collect';
const names = ['failure','success','wakeA','wakeB'] as const;
type Job = typeof names[number];
const M = load(archive), D = load(path('D2')), MVC = load(path('MVC2'));
const file = path('MVC3');
const previous = existsSync(file) ? load(file) : undefined;
const sources = ['characterMinimumTier.test','fixtures/minimumTier','fixtures/integratedInputs','fixtures/boundTier',
    'fixtures/assembledWorkspaceFamily','fixtures/assembledControlFinal'].map(s => 'src/test/'+s+'.ts');
const digest = (p:string) => sha(readFileSync(p,'utf8').replaceAll('\r\n','\n'));
const header = { version,decoder,active,controls:[archive,path('D2'),path('MVC2')].map(p => sha(readFileSync(p))),
    sources:sources.map(p => [p,digest(p)]) };

// Historical fixture modules register unrelated tests. Load before test
// collection, only in a process filtered to the one named collector.
const inputs = new Map<Job,Awaited<ReturnType<typeof setup>> & { task?:V }>();
if (collecting) {
    const { fixture,taskA } = await import('./fixtures/assembledWorkspaceFamily');
    const { current } = await import('./fixtures/assembledControlFinal');
    for (const job of names.slice(previous?.runs.length ?? 0)) {
        if (job === 'failure' || job === 'success') {
            const { s,d } = current(fixture(job));
            inputs.set(job,{ s,d,task:taskA });
        } else inputs.set(job,await setup(job));
    }
}

const rows = (v:V) => dataItems(v,'list');
const is = (v:V,t:bigint) => typeof v !== 'boolean' && v.kind === 'record' && v.schema.typeId === t;
const at = (v:V) => {
    if (typeof v !== 'boolean' && v.kind === 'signed') return Number(v.value);
    throw Error('Expected instant');
};
const ratio = (v:V) => {
    if (typeof v !== 'boolean' && v.kind === 'rational') return v.numerator+'/'+v.denominator;
    throw Error('Expected ratio');
};
function choice(out:readonly V[],t:number) {
    const d = rec(out.find(v => is(v,409n) && at(f(rec(v,409n),2n)) === t)!,409n);
    const result = rec(f(rec(f(d,4n),419n),2n),420n);
    return { d,result,action:f(rec(f(result,1n),395n),2n) };
}
function monitor(out:readonly V[],task:V,t:number) {
    const evals = out.filter(v => typeof v !== 'boolean' && v.kind === 'list' && v.items.length &&
        key(v.items[0]) === key(text(STRATEGY_EVAL))).map(rows);
    const report = evals.find(x => Number(u(x[2])) === t)!;
    const row = rows(report[3]).map(rows).find(x => key(x[0]) === key(task))!;
    const { d,action } = choice(out,t);
    // The intent must have reached actual execution.
    expect(out.some(v => {
        if (!is(v,433n)) return false;
        const plan = rec(f(rec(v,433n),2n),432n), expression = rec(f(plan,2n),431n);
        return key(f(rec(f(expression,2n),425n),2n)) === key(d);
    })).toBe(true);
    return { at:t,count:Number(u(rows(row[3])[5])),action:key(action) };
}
function contest(out:readonly V[],trace:readonly V[]) {
    const { result,action } = choice(out,7);
    const pair = rows(f(result,2n)).map(v => rec(v,421n)).find(v => key(f(rec(f(v,1n),395n),2n)) === key(action))!;
    const sample = rec(out.find(v => is(v,461n) && at(f(rec(v,461n),4n)) === 7)!,461n);
    const level = trace.map(v => rec(v,160n)).filter(v => at(f(rec(f(v,4n),130n),2n)) === 7)
        .flatMap(v => rows(f(v,15n))).find(v => is(v,484n))!;
    return { level:ratio(f(rec(level,484n),1n)),upper:ratio(f(rec(f(sample,5n),462n),2n)),
        odds:ratio(f(pair,2n)),chosen:dataText(dataIdentity(action).payload),mode:Number(u(f(result,8n))) };
}

type Live = Awaited<ReturnType<typeof createCharacterRun>>;
function capture(run:Live) {
    const s = run.snapshot();
    return { at:Number(s.clock),save:sha(run.save()),state:sha(s.state),outputs:sha(s.outputs),trace:sha(s.trace),
        history:sha(run.decisionHistory()),player:sha(run.decisionPresentation()) };
}
let stage = '', partial:unknown[] = [];
async function execute(job:Job) {
    stage = 'prepare';
    partial = [];
    const { s,d,tier,task } = inputs.get(job)!, arm = Number(job === 'wakeB');
    const model = await prepareCharacterModel(s), identity = sha(characterModelIdentity(model));
    expect(s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    const config = tier && { ...tier,model:identity }, horizon = tier ? 8 : 101;
    const observations:ReturnType<typeof monitor>[] = [];
    let contestAt7:ReturnType<typeof contest>|undefined, transition;
    try {
        stage = 'create';
        let adapter = minimum(active,horizon);
        let run = await createCharacterRun(model,d);
        const id = sha(run.runIdentity());
        const bound = config && bindGoals(run.save(),config);
        const work = adapter.drain();
        expect(work.steps).toHaveLength(0);
        let due:number|null = null;
        async function advance() {
            stage = 'advance to '+(due ?? 'initial wake');
            expect(await run.settleNextInstant()).toBe(true);
            const point = { ...capture(run), ...adapter.drain() };
            partial.push(point);
            expect(point.steps).toHaveLength(1);
            if (due !== null) expect(point.at).toBe(due);
            due = point.steps[0].calendar.wake;
            if (task && [3,5,7].includes(point.at)) observations.push(monitor(rows(decode(run.snapshot().outputs)),task,point.at));
            if (tier && point.at === 7) {
                const snapshot = run.snapshot();
                contestAt7 = contest(rows(decode(snapshot.outputs)),rows(decode(snapshot.trace)));
            }
            return point;
        }
        const points:Awaited<ReturnType<typeof advance>>[] = [];
        const split = config ? 3 : 5;
        do { points.push(await advance()); } while (points.at(-1)!.at < split);
        expect(points.at(-1)!.at).toBe(split);
        stage = 'store';
        let bytes = run.save();
        if (config && bound) {
            const quiet = demote(bound.binding,bytes);
            expect(quiet.gate).toEqual({ wake:7n,count:2 });
            expect(sha(demote(bound.binding,bytes).promote(4n).bytes)).toBe(D.starts[arm].points[3].save);
            bytes = quiet.save(5n).bytes;
            expect(sha(bytes)).toBe(D.probes[arm].seal);
        }
        const sleeping = sleep(bytes,adapter.journal,!!config);
        const stamp = seal(sleeping);
        expect(sleeping.cost.groups).toBeGreaterThan(0);
        const damaged = structuredClone(sleeping);
        damaged.prefix.push(text('foreign'));
        expect(() => wake(damaged,stamp,id)).toThrow('seal');
        expect(() => wake(sleeping,stamp,'foreign')).toThrow('binding');
        const recovered = wake(structuredClone(sleeping),stamp,id);
        expect(sha(recovered)).toBe(sha(bytes));
        let saved = recovered;
        if (config && bound) {
            const back = resume(config,id,{ bytes:recovered,digest:D.probes[arm].seal });
            expect(() => back.promote(7n)).toThrow('Full schedule');
            expect(() => back.promote(6n,1)).toThrow('Interrupted');
            const promotion = back.promote(6n);
            saved = promotion.bytes;
            expect(sha(saved)).toBe(D.starts[arm].points[4].save);
            transition = { visits:bound.visits, seal:sha(recovered), expiries:promotion.count };
        }
        vi.restoreAllMocks();
        stage = 'restore';
        adapter = minimum(active,horizon);
        run = await restorePreparedCharacterRun(model,{ initialState:d.initialState,orderedInputs:d.orderedInputs,save:saved });
        const replay = adapter.drain(), restored = capture(run);
        expect(restored.save).toBe(sha(saved));
        expect(sha(run.runIdentity())).toBe(id);
        expect(replay.steps.slice(0,points.length)).toEqual(points.flatMap(p => p.steps));
        due = replay.steps.at(-1)!.calendar.wake;
        if (tier) expect(due).toBe(7);
        else expect(due !== null && due > 5 && due <= 7).toBe(true);
        do { points.push(await advance()); } while (points.at(-1)!.at < horizon);
        const final = points.at(-1)!, views = adapter.views(id,run.snapshot().state);
        expect([sha(views.history.bytes),sha(views.player.bytes)]).toEqual([final.history,final.player]);
        return { job,id,identity,stamp,cost:sleeping.cost,transition,observations,contestAt7,points,restored,replay };
    } finally { vi.restoreAllMocks(); }
}
type Result = Awaited<ReturnType<typeof execute>>;
function verify(r:Result,i:number) {
    expect(r.job).toBe(names[i]);
    const { full,records,groups,joined } = r.cost;
    expect([records,groups > 0]).toEqual([full-joined+groups,true]);
    const gate = r.points.find(p => p.at === 7)!, last = r.points.at(-1)!;
    if (i < 2) {
        const ref = M['monitor-'+r.job+'-gate'], end = M['monitor-'+r.job+'-terminal'];
        expect(r.observations).toEqual(ref.rows);
        expect([gate.state,gate.outputs,gate.trace,gate.save]).toEqual(
            [ref.state.hash,ref.outputs.hash,ref.trace.hash,ref.save]);
        expect([last.at,last.save]).toEqual([Number(end.clock),end.save]);
        expect(r.restored.save).toBe(r.points.find(p => p.at === 5)!.save);
    } else {
        const ref = D.starts[i-2], q = ref.points[5], action = q.choice[0];
        expect([r.id,r.identity,r.transition?.seal,r.transition?.expiries]).toEqual(
            [ref.run,ref.ids.model,D.probes[i-2].seal,2]);
        expect(r.points.map(p => p.at)).toEqual([1,2,3,7,8]);
        for (const point of [...r.points,r.restored]) {
            const p = ref.points.find((x:{ at:number }) => x.at === point.at);
            expect(point).toMatchObject({ state:p.state,outputs:p.outputs,trace:p.trace,
                save:p.save,history:p.history,player:p.player });
        }
        expect(r.restored.at).toBe(6);
        expect(r.contestAt7).toEqual({ level:q.level,upper:q.upper,odds:action.odds[action.chosen],
            chosen:action.chosen,mode:action.mode });
    }
}

it('MVC3 compact return after experience and quiet deadlines',async () => {
    expect(header.controls).toEqual([
        '69562c003733da2ccbe63308ddb52e1a50d244c4bbb08c45ddc94c486bf395b0',
        '7d688f993def4774490e3f8e9b53af5abc90404bcac14ae356e10fb65b06e225',
        '39f83929900893a427dbb76be1148451af89b7df015b9595dfce0f527dbafa3e']);
    for (const [p,h] of MVC.header.sources) expect(digest(p)).toBe(h);
    expect(() => unfold(list([text(version),text('other')]))).toThrow('version');
    const receipt:{ header:typeof header; runs:Result[] } = previous ?? { header,runs:[] };
    expect(receipt.header).toEqual(header);
    receipt.runs.forEach(verify);
    if (collecting) for (const job of names.slice(receipt.runs.length)) {
        let result;
        try {
            result = await execute(job);
            stage = 'comparison';
            verify(result,receipt.runs.length);
            receipt.runs.push(result);
            write(file,receipt);
            console.info('MVC3',job);
        } catch (error) {
            const failure = Array.from({ length:4 },(_,i) => path('MVC3_failure'+(i+1))).find(p => !existsSync(p));
            if (failure) write(failure,{ header,job,stage,partial,result,error:String(error),stack:(error as Error).stack });
            throw error;
        }
    }
    expect(receipt.runs).toHaveLength(4);
},2700000);
