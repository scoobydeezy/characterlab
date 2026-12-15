import { expect, it, vi } from 'vitest';
// @ts-expect-error Node-only evidence.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Node-only evidence.
import { inflateRawSync, gzipSync, gunzipSync } from 'node:zlib';
// @ts-expect-error Node-only evidence.
import { Buffer } from 'node:buffer';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { createCharacterRun, restorePreparedCharacterRun, prepareCharacterModel,
    characterModelIdentity } from '../assembled/character';
import { decodeCognitive as decode, receivingRecord as rec } from '../assembled/codecs';
import {decisionHistoryView,decisionPresentationView} from '../assembled/decisionView';
import { dataField as f, dataItems, dataKey as key, dataText, dataUnsigned as uint } from '../campaign2/canonicalData';
import { readQ } from '../campaign2/cognitiveMath';
import { canonicalEncode as enc, list, text, typedIdentifier, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { fields, traceCosts } from './fixtures/reductionObservation';
import { sha } from './fixtures/pressureAlternative';
import {harmPath,harmRows,harmEstimate} from '../assembled/harm';
import {restoreAuthoritativeState} from '../substrate/state';
import {version,decoder,installCertain,detached,type Probe} from './fixtures/certainChoice';

const collect=process.env.CHARACTER_S12==='collect';
const modules=collect?{
    costly:await import('./fixtures/assembledCostlyReward'),
    final:await import('./fixtures/assembledHabitFinal')
}:undefined;
const dir='docs/planning/',file=dir+'CHARACTER_REDUCTION_S12.json.gz';
const archive=dir+'ASSEMBLED_CHARACTER_M479_EVIDENCE.json';
const source=(p:string):string=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const pin=(p:string)=>[p,sha(new TextEncoder().encode(source(p)))];
const header={reference:'205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',version,decoder,rng:RANDOM_ALGORITHM_VERSION,
    sources:[archive,'src/test/characterCertainChoice.test.ts','src/test/assembledCostlyRewardFinal.test.ts',
        ...['certainChoice','assembledCostlyReward','assembledHabitFinal','assembledRelapse',
            'assembledHabitResistance','pressureAlternative','reductionObservation'].map(n=>'src/test/fixtures/'+n+'.ts'),
        ...['arbitration','configurationMath','random','decisionView','reasons','character','execution','harm','codecs']
            .map(n=>'src/assembled/'+n+'.ts')].map(pin)};
type Arm='main'|'noLoad';
type Mode='main'|'noLoad'|'repeat'|'restore';
const rows=(v:V)=>dataItems(v,'list');
const hash=(v:V)=>sha(enc(v));
const same=(a:Uint8Array,b:Uint8Array)=>a.length===b.length && a.every((v,i)=>v===b[i]);
const unpack=(s:string)=>new Uint8Array(inflateRawSync(Buffer.from(s,'base64')));
const ratio=(v:V)=>{const q=readQ(v);return q.numerator+'/'+q.denominator;};
const is=(v:V,t:bigint)=>typeof v!=='boolean' && v.kind==='record' && v.schema.typeId===t;

const time=(x:V)=>Number((x as {value:bigint}).value);
type Packed={length:number;sha256:string;deflateBase64:string};
function packed(p:Packed) {
    const bytes=unpack(p.deflateBase64);
    expect([bytes.length,sha(bytes)]).toEqual([p.length,p.sha256]);
    return bytes;
}
function declared(registry:Uint8Array,name:string) {
    const id=key(typedIdentifier(1027,text('definition/'+name)));
    const def=dataItems(rows(decode(registry))[0],'set').find(v=>is(v,171n)&&key(f(rec(v,171n),1n))===id);
    return f(rec(def!,171n),4n);
}

type Control={registry:string;initial:string;priorRegistry:string;input:string;header:string;seed:number;
    prefixes:{at:number;more:boolean;save:string}[];boundaries:Record<string,Packed>;terminal:Packed;
    probes:{at:number;pA:string;choice:number;decision:Packed;effect:string;before:{mean:string};after:{mean:string};
        control:Packed;harmSample:Packed;protection:Packed}[]};
function controls():Record<Arm,Control> {
    expect(header.sources[0][1]).toBe('8d94ad9d77408d92ca943dd6b45df731009fe60530d01126e88eac2b3e2fd945');
    const data=JSON.parse(source(archive));
    return {main:data['main-0-final'],noLoad:data['noLoad-0']};
}

function inspect(d:V,actions:readonly V[]) {
    const decision=rec(d,409n),ctx=rec(f(decision,3n),408n),raw=rec(f(ctx,2n),403n);
    const options=rows(f(rec(f(raw,2n),398n),3n));
    const data=rec(f(rec(f(decision,4n),419n),2n),420n);
    const action=(v:V)=>actions.findIndex(a=>key(a)===key(f(rec(v,395n),2n)));
    const probabilities=rows(f(data,2n)).map(p=>rec(p,421n)),first=probabilities.find(p=>action(f(p,1n))===0);
    return {at:time(f(decision,2n)),output:hash(d),context:hash(ctx),actions:options.length,
        reasons:rows(f(ctx,3n)).length,choice:action(f(data,1n)),pA:first?ratio(f(first,2n)):'0/1',
        mode:Number(uint(f(data,8n))),draws:rows(f(data,9n)).length,
        metrics:[3n,4n,5n,6n,7n].map(k=>ratio(f(data,k)))};
}
type Decision=ReturnType<typeof inspect>;
function qualify(arm:Arm,decisions:Decision[],c:Control) {
    expect(decisions.map(d=>d.at)).toEqual([4,5,6,7,9,10,11,12,13,14,15,16]);
    for (const d of decisions) {
        const lapse=arm==='main'&&d.at>=11&&d.at<=14;
        expect([d.mode,d.draws,d.actions,d.reasons]).toEqual([1,0,lapse||d.at<=7?2:1,lapse?3:1]);
        if (!lapse) expect(d.metrics).toEqual(['1/1','0/1','0/1','0/1','0/1']);
        if (d.at<=7) {
            expect(d.pA).toBe('1/1');
            continue;
        }
        const p=c.probes[d.at-9];
        const mean=arm==='noLoad'?'1/4':['1/4','1/4','2/5','1/2','4/7','5/8','5/8','5/8'][d.at-9];
        expect([d.output,d.choice,d.pA,p.effect,p.after.mean]).toEqual([
            p.decision.sha256,lapse?0:1,lapse?(d.at<13?'377/432':'73/96'):'0/1',
            lapse?'Applied':'Withheld',mean]);
    }
}
async function prepare(arm:Arm,c:Control) {
    const {costly,final}=modules!;
    const {s,d,actions,prior,header:coupling}=final.finalRelief(costly.fixture(arm,0));
    expect(s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    expect([sha(s.registry),sha(prior.registry),sha(d.initialState),sha(d.orderedInputs),hash(coupling)])
        .toEqual([c.registry,c.priorRegistry,c.initial,c.input,c.header]);
    expect([...d.runSeed]).toEqual(Array(32).fill(0));
    const definition=declared(s.registry,'task-arbitration'),model=await prepareCharacterModel(s);
    const terminal=packed(c.terminal),saved=rec(decode(terminal),132n);
    expect(c.prefixes.at(-1)).toEqual({at:101,more:false,save:sha(terminal)});
    expect(same(characterModelIdentity(model),enc(f(saved,2n)))).toBe(true);
    const ids={arm,model:sha(characterModelIdentity(model)),run:hash(f(saved,3n)),registry:sha(s.registry),
        inputs:sha(d.orderedInputs),initial:sha(d.initialState),seed:sha(d.runSeed),definition:hash(definition)};
    const outputs=f(saved,12n),trace=f(saved,11n),os=rows(outputs);
    const ds=os.filter(v=>is(v,409n)),decisions=ds.map(v=>inspect(v,actions));
    qualify(arm,decisions,c);
    for (const p of c.probes) expect(same(packed(p.decision),enc(ds.find(v=>time(f(rec(v,409n),2n))===p.at)!))).toBe(true);
    const costs=[...await traceCosts(enc(trace))];
    expect(costs.every(([,v])=>!v.draws.length&&!v.otherDrawRecords)).toBe(true);
    const views={outputs:enc(outputs),trace:enc(trace),history:enc(decisionHistoryView(os,rows(trace))),
        player:enc(decisionPresentationView(os))};
    return {ids,c,model,d,actions,definition,terminal,views,costs,decisions,probe:ds[0]};
}
type Setup=Awaited<ReturnType<typeof prepare>>;
type Work=ReturnType<ReturnType<typeof installCertain>>;
type Point={at:number;digest:string;fields:ReturnType<typeof fields>;added:number;work:Work;harm?:string};
type Trial={ids:Setup['ids'];mode:Mode;setup:Work;points:Point[];initial:ReturnType<typeof fields>;
    costs:Setup['costs'];end?:{save:string;history:string;player:string;trace:string;outputs:string}};
const report={header,checks:[] as Probe[],controls:[] as Decision[][],starts:[] as Trial[],
    failure:'',split:'',pending:[] as Work};
let split:Uint8Array|undefined;
function checkWork(work:Work,d:Decision|undefined,ids:Setup['ids']) {
    expect(work.length).toBe(d?1:0);
    if (!d) return;
    const w=work[0],hit=d.reasons===1;
    expect([w.at,w.output,w.context,w.definition,w.path,w.decoder,w.actions,w.reasons]).toEqual([
        d.at,d.output,d.context,ids.definition,hit?version:'full',hit?decoder:'full',d.actions,d.reasons]);
    if (hit) expect([w.products,w.joint,w.validated,w.tests]).toEqual([0,0,w.referenceEntries,
        d.actions===2?w.referenceEntries:0]);
}
function harm(s:Setup,state:Uint8Array) {
    const {C}=modules!.costly;
    const value=restoreAuthoritativeState(decode(state)).read(harmPath(C,s.actions[0])).value;
    const mean=harmEstimate(harmRows(value,C,s.actions[0],1000000n));
    return mean?mean.numerator+'/'+mean.denominator:undefined;
}

async function execute(s:Setup,mode:Mode) {
    if (report.starts.length>=4) throw Error('S12 start cap');
    const {ids,c,model,d}=s,resume=mode==='restore',prior=report.starts[0];
    const trial:Trial={ids,mode,setup:[],points:[],initial:fields(d.initialState),costs:s.costs};
    const drain=installCertain();
    report.starts.push(trial);
    console.info('S12 start',mode);
    try {
        const run=resume?await restorePreparedCharacterRun(model,
            {initialState:d.initialState,orderedInputs:d.orderedInputs,save:split!}):await createCharacterRun(model,d);
        trial.setup=drain();
        expect(sha(run.runIdentity())).toBe(ids.run);
        let offset=0;
        if (resume) {
            expect(same(run.save(),split!)&&same(split!,packed(c.boundaries['8']))).toBe(true);
            expect(trial.setup).toEqual(prior.points.filter(p=>p.at<=8).flatMap(p=>p.work));
            offset=rows(decode(run.snapshot().outputs)).length;
        } else expect(trial.setup).toEqual([]);
        for (const pin of c.prefixes) {
            if (resume&&pin.at<=8) continue;
            const more=await run.settleNextInstant(),save=run.save(),snap=run.snapshot(),at=Number(snap.clock);
            const digest=sha(save),work=drain();
            expect([at,more,digest]).toEqual([pin.at,pin.more,pin.save]);
            if (!more) {
                expect(work).toEqual([]);
                expect(same(save,s.terminal)).toBe(true);
                const history=run.decisionHistory(),player=run.decisionPresentation();
                expect(same(history,s.views.history)&&same(player,s.views.player)).toBe(true);
                expect(same(snap.outputs,s.views.outputs)&&same(snap.trace,s.views.trace)).toBe(true);
                trial.end={save:digest,history:sha(history),player:sha(player),
                    outputs:sha(snap.outputs),trace:sha(snap.trace)};
                break;
            }
            if (c.boundaries[at]) expect(same(save,packed(c.boundaries[at]))).toBe(true);
            if (at===8&&mode==='main') {
                split=save;
                report.split=digest;
            }
            const os=rows(decode(snap.outputs)),fresh=os.slice(offset);
            const point:Point={at,digest,fields:fields(snap.state),added:fresh.length,work};
            trial.points.push(point);
            offset=os.length;
            const decision=s.decisions.find(q=>q.at===at);
            checkWork(work,decision,ids);
            expect(fresh.filter(v=>is(v,409n)).map(hash)).toEqual(decision?[decision.output]:[]);
            if (at>=8&&at<=16) {
                point.harm=harm(s,snap.state);
                expect(point.harm).toBe(at===8?'1/4':c.probes[at-9].after.mean);
                if (at>8) {
                    const p=c.probes[at-9],digests=new Set(fresh.map(hash));
                    for (const v of [p.decision,p.control,p.protection,p.harmSample])
                        expect(digests.has(v.sha256)).toBe(true);
                }
            }
            if (mode==='repeat'||resume) expect(point).toEqual(prior.points.find(p=>p.at===at));
            if ([8,11,14,16,101].includes(at)) console.info('S12',mode,at,point.harm,work[0]?.path);
        }
        expect(trial.end?.save).toBe(c.terminal.sha256);
        expect(run.diagnostic()).toBeUndefined();
        console.info('S12 matched',mode,trial.points.length);
    } catch (e) {
        report.pending=drain();
        throw e;
    } finally {vi.restoreAllMocks();}
}

function checkSaved(data:typeof report) {
    const refs=controls();
    expect(data.header).toEqual(header);
    expect(data.failure).toBe('');
    expect(data.checks.map(c=>[c.shift,c.path,c.odds])).toEqual([[-1,'full','11/12'],[-3,'full','7/12']]);
    expect(data.starts.map(t=>[t.mode,t.ids.arm])).toEqual([['main','main'],['noLoad','noLoad'],
        ['repeat','main'],['restore','main']]);
    expect(data.split).toBe(refs.main.boundaries['8'].sha256);
    const first=data.starts[0];
    for (const trial of data.starts) {
        const {arm}=trial.ids,c=refs[arm],resume=trial.mode==='restore';
        const ds=data.controls[arm==='main'?0:1];
        qualify(arm,ds,c);
        expect(trial.setup).toEqual(resume?first.points.filter(p=>p.at<=8).flatMap(p=>p.work):[]);
        expect(trial.points.map(p=>[p.at,p.digest])).toEqual(c.prefixes.filter(p=>p.more&&(!resume||p.at>8))
            .map(p=>[p.at,p.save]));
        expect(trial.end?.save).toBe(c.terminal.sha256);
        for (const p of trial.points) {
            checkWork(p.work,ds.find(d=>d.at===p.at),trial.ids);
            if (p.at>=9&&p.at<=16) expect(p.harm).toBe(c.probes[p.at-9].after.mean);
        }
        if (resume||trial.mode==='repeat') {
            expect(trial.ids).toEqual(first.ids);
            expect(trial.end).toEqual(first.end);
            expect(trial.points).toEqual(first.points.filter(p=>!resume||p.at>8));
        }
    }
}

const failure=file.replace('.json.gz','_FAILURE.json.gz');
function persist(path:string) {
    const bytes=gzipSync(JSON.stringify(report),{level:9});
    if (bytes.length>5*1024*1024) throw Error('S12 evidence cap');
    writeFileSync(path,bytes,{flag:'wx'});
}

// One serial job, each trajectory has its own clock. The normal test reads
// the receipt only and cannot launch a run or load historical test fixtures.
if (collect) {
    let main:Setup,other:Setup;
    const start=Date.now();
    for (const mode of ['main','noLoad','repeat','restore'] as const) it.sequential('S12 certain '+mode,async()=>{
        if (existsSync(file)||existsSync(failure)) throw Error('S12 evidence already present');
        try {
            if (Date.now()-start>17*60*1000) throw Error('Insufficient verification budget for another start');
            if (mode==='main') {
                const refs=controls();
                main=await prepare('main',refs.main);
                other=await prepare('noLoad',refs.noLoad);
                report.controls.push(main.decisions,other.decisions);
                console.info('S12 both archived controls qualified');
                await detached(main.probe,main.definition,report.checks);
                console.info('S12 detached',report.checks.map(p=>[p.shift,p.odds,p.path]));
            }
            await execute(mode==='noLoad'?other:main,mode);
            if (mode==='restore') {
                checkSaved(JSON.parse(JSON.stringify(report)));
                persist(file);
            }
        } catch (error) {
            report.failure=String(error).slice(0,1800);
            persist(failure);
            throw error;
        }
    },540000);
} else it('S12 certain receipt',()=>checkSaved(JSON.parse(gunzipSync(readFileSync(file)))));
