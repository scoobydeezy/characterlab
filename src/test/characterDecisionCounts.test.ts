import { expect, it, vi } from 'vitest';
// @ts-expect-error Node-only evidence.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Node-only evidence.
import { deflateRawSync, inflateRawSync, gzipSync, gunzipSync } from 'node:zlib';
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
import {version,decoder,installCounts,detached,type Probe} from './fixtures/decisionCounts';

const collect=process.env.CHARACTER_S11==='collect';
const modules=collect?{
    craving:await import('./fixtures/assembledCraving'),
    final:await import('./fixtures/assembledHabitFinal'),
    values:await import('./fixtures/assembledValueProvenance'),
    reference:await import('./fixtures/assembledReasonReference'),
    current:await import('./fixtures/assembledAttentionRolesFinal')
}:undefined;
const dir='docs/planning/',file=dir+'CHARACTER_REDUCTION_S11.json.gz';
const archive=dir+'ASSEMBLED_CHARACTER_M470_EVIDENCE.json',previous=dir+'CHARACTER_REDUCTION_S9.json.gz';
const source=(p:string):string=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const pin=(p:string)=>[p,sha(new TextEncoder().encode(source(p)))];
const header={reference:'205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',version,decoder,rng:RANDOM_ALGORITHM_VERSION,
    controls:[pin(archive)[1],sha(readFileSync(previous))],
    sources:['src/test/characterDecisionCounts.test.ts','src/test/cravingFixtures.ts',
        ...['decisionCounts','assembledCraving','assembledHabitFinal','assembledGeneralHabit',
            'assembledValueProvenance','assembledReasonReference','assembledAttentionRolesFinal',
            'assembledReasonEvidence','assembledFinalCandidate','assembledSkillCarry','pressureAlternative',
            'reductionObservation'].map(n=>'src/test/fixtures/'+n+'.ts'),
        ...['arbitration','configurationMath','random','decisionView','reasons','standingRounding','character',
            'execution','codecs'].map(n=>'src/assembled/'+n+'.ts')].map(pin)};
const arms=['mixed','reliable','unlinked','linked'] as const;
type Arm=typeof arms[number];
type Mode='candidate'|'repeat'|'restore';
const rows=(v:V)=>dataItems(v,'list');
const hash=(v:V)=>sha(enc(v));
const same=(a:Uint8Array,b:Uint8Array)=>a.length===b.length && a.every((v,i)=>v===b[i]);
const pack=(bytes:Uint8Array):string=>deflateRawSync(bytes).toString('base64');
const unpack=(s:string)=>new Uint8Array(inflateRawSync(Buffer.from(s,'base64')));
const ratio=(v:V)=>{const q=readQ(v);return q.numerator+'/'+q.denominator;};
const is=(v:V,t:bigint)=>typeof v!=='boolean' && v.kind==='record' && v.schema.typeId===t;

const time=(x:V)=>Number((x as {value:bigint}).value);
type PointPin={at:number;save:string;state?:string;history?:string;outputs?:string;trace?:string};
type Packed={length:number;sha256:string;deflateBase64:string};
function packed(p:Packed) {
    const bytes=unpack(p.deflateBase64);
    expect([bytes.length,sha(bytes)]).toEqual([p.length,p.sha256]);
    return bytes;
}
type NeedControl={registry:string;priorRegistry:string;initial:string;inputs:string;header:string;
    prefixes:{at:string;save:string}[];terminal:Packed;save2:Packed};
type ValueControl={ids:{arm:string;model:string;registry:string;initial:string;inputs:string;dice:string};
    mode:string;points:PointPin[];terminal:string;run:string};
function controls() {
    expect(header.controls).toEqual(['7b9f84abf690fb8179d397aa94010d485c1a77a7673bb66359b96ef5c44f7ae1',
        'a677b874f12fc8ffd40e470739d71023334770a8395029f9604726837e56360a']);
    const need:Record<'mixed'|'reliable',NeedControl>=JSON.parse(source(archive)).m370;
    const values:ValueControl[]=JSON.parse(gunzipSync(readFileSync(previous))).runs.slice(0,2);
    expect(values.map(v=>[v.mode,v.ids.arm])).toEqual([['full','unlinked'],['full','linked']]);
    return {need,values};
}
function declared(registry:Uint8Array,name:string) {
    const id=key(typedIdentifier(1027,text('definition/'+name)));
    const def=dataItems(rows(decode(registry))[0],'set').find(v=>is(v,171n)&&key(f(rec(v,171n),1n))===id);
    return f(rec(def!,171n),4n);
}

function witness(v:V) {
    const d=rec(v,409n),ctx=rec(f(d,3n),408n),result=rec(f(d,4n),419n);
    const ns=rows(f(ctx,3n)).map(n=>rec(n,407n));
    const reasons=ns.map(n=>{
        const k=rec(f(n,1n),404n);
        return {action:hash(f(k,1n)),motive:hash(f(k,2n)),referent:hash(f(k,3n)),
            die:Number(uint(f(n,4n))),threshold:Number(uint(f(n,10n)))};
    });
    const base={at:time(f(d,2n)),context:hash(ctx),output:hash(d),status:Number(uint(f(result,1n))),reasons};
    if (base.status!==3) return {...base,choice:null};
    const data=rec(f(result,2n),420n);
    return {...base,choice:{mode:Number(uint(f(data,8n))),chosen:hash(f(data,1n)),
        odds:rows(f(data,2n)).map(p=>ratio(f(rec(p,421n),2n))),
        metrics:[3n,4n,5n,6n,7n].map(k=>ratio(f(data,k))),faces:rows(f(data,9n)).length,
        tie:uint(f(rec(f(data,10n),423n),1n))===2n}};
}
type Decision=ReturnType<typeof witness>;
function qualify(arm:Arm,ds:Decision[],resume=false) {
    const need=arm==='mixed'||arm==='reliable';
    expect(ds.map(d=>d.at)).toEqual(need?(resume?[4]:[1,2,3,4]):[10,12]);
    for (const {status,reasons,at,choice} of ds) {
        if (at<3) {
            expect([status,reasons.length,choice]).toEqual([1,0,null]);
            continue;
        }
        const mixed=at===3&&arm==='mixed',value=at===12&&arm==='linked';
        expect(status).toBe(3);
        const c=choice!;
        expect([c.odds[0],c.metrics[4],c.mode,c.faces,c.tie]).toEqual(need?
            [mixed?'1/3':'1/2',mixed?'10/21':at===4?'5/7':'7/9',mixed?2:3,2,false]:
            [value?'379/384':'55/64',value?'25/1344':'45/224',1,0,false]);
        expect(reasons).toHaveLength(value?3:2);
        expect(new Set(reasons.map(r=>r.action)).size).toBe(2);
        expect(reasons.every(r=>r.threshold===0)).toBe(true);
        if (value) {
            const v=reasons.find(r=>r.motive===hash(typedIdentifier(1040,text('Value'))))!;
            expect(reasons.some(r=>r.action===v.action && r.referent===v.referent && r.motive!==v.motive)).toBe(true);
        }
    }
}
async function prepare(arm:Arm,refs:ReturnType<typeof controls>) {
    const {craving,final,reference,current,values}=modules!;
    const setup=(()=>{
        if (arm==='mixed'||arm==='reliable') {
            const {s,d,header:coupling,prior}=final.finalRelief(craving.fixture(arm)),c=refs.need[arm];
            expect([sha(s.registry),sha(prior.registry),sha(d.initialState),sha(d.orderedInputs),hash(coupling)])
                .toEqual([c.registry,c.priorRegistry,c.initial,c.inputs,c.header]);
            const pins:PointPin[]=c.prefixes.map(p=>({at:Number(p.at),save:p.save}));
            const two=packed(c.save2);
            expect(sha(two)).toBe(pins[2].save);
            return {s,d,pins,terminal:packed(c.terminal),two};
        }
        const {s,d}=current.receiveRoles(reference.promote(values.fixture(arm==='linked')));
        const c=refs.values.find(x=>x.ids.arm===arm)!;
        expect([sha(s.registry),sha(d.initialState),sha(d.orderedInputs),hash(reference.definition(s))])
            .toEqual([c.ids.registry,c.ids.initial,c.ids.inputs,c.ids.dice]);
        return {s,d,pins:c.points,terminal:unpack(c.terminal),prior:c};
    })();
    const {s,d,pins,terminal,two,prior}=setup;
    expect(s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    expect(Array.from(d.runSeed)).toEqual(Array(32).fill(0));
    const definition=declared(s.registry,'task-arbitration'),model=await prepareCharacterModel(s);
    const saved=rec(decode(terminal),132n),runId=enc(f(saved,3n));
    expect(sha(terminal)).toBe(pins.at(-1)!.save);
    expect(same(characterModelIdentity(model),enc(f(saved,2n)))).toBe(true);
    const ids={arm,model:sha(characterModelIdentity(model)),run:sha(runId),registry:sha(s.registry),
        inputs:sha(d.orderedInputs),initial:sha(d.initialState),seed:sha(d.runSeed),definition:hash(definition)};
    if (prior) expect([ids.model,ids.run]).toEqual([prior.ids.model,prior.run]);
    const outputs=rows(f(saved,12n)),trace=rows(f(saved,11n));
    const timeline=trace.map(t=>time(f(rec(f(rec(t,160n),4n),130n),2n)));
    const decisions=outputs.filter(v=>is(v,409n));
    qualify(arm,decisions.map(witness));
    const costs=await traceCosts(enc(f(saved,11n)));
    return {ids,model,d,definition,pins,terminal,two,outputs,trace,timeline,decisions,costs};
}

type Setup=Awaited<ReturnType<typeof prepare>>;
type Work=ReturnType<ReturnType<typeof installCounts>>;
type Point={at:number;save:string;state:string;outputs:string;trace:string;history:string;player:string;
    work:Work;fields:ReturnType<typeof fields>;added:number;costs?:unknown;decisions:Decision[]};
type Trial={ids:Setup['ids'];mode:Mode;setup:Work;points:Point[]};
const report={header,checks:[] as Probe[],starts:[] as Trial[],failure:'',failedSave:'',split:'',pending:[] as Work};
function checkPoint(p:Point,pin:PointPin,ids:Setup['ids']) {
    expect([p.at,p.save]).toEqual([pin.at,pin.save]);
    if (pin.state) expect([p.state,p.outputs,p.trace,p.history]).toEqual([pin.state,pin.outputs,pin.trace,pin.history]);
    expect(p.work.length).toBe(p.decisions.length);
    p.decisions.forEach((d,i)=>{
        const w=p.work[i],ok=d.status===3;
        expect([w.at,w.context,w.definition,w.output,w.path,w.decoder]).toEqual([
            p.at,d.context,ids.definition,d.output,ok?version:'full',ok?decoder:'full']);
        if (ok) expect([w.midpoints,w.terms,w.validated,w.products,w.joint]).toEqual([
            d.reasons.length,1<<d.reasons.length,w.referenceEntries,0,0]);
    });
}

async function execute(s:Setup,mode:Mode,prior?:Uint8Array[]) {
    if (report.starts.length>=6) throw Error('Start cap');
    const {ids,pins,model,d}=s;
    const resume=mode==='restore'?unpack(report.split):undefined;
    const trial:Trial={ids,mode,setup:[],points:[]},saved:Uint8Array[]=[];
    const drain=installCounts();
    report.starts.push(trial);
    console.info('S11 start',ids.arm,mode);
    let latest:Uint8Array|undefined;
    try {
        const run=resume?await restorePreparedCharacterRun(model,
            {initialState:d.initialState,orderedInputs:d.orderedInputs,save:resume}):await createCharacterRun(model,d);
        trial.setup=drain();
        expect(sha(run.runIdentity())).toBe(ids.run);
        let offset=0;
        if (resume) {
            expect(same(run.save(),resume)&&same(resume,prior![3])).toBe(true);
            expect(trial.setup).toEqual(report.starts[0].points.slice(0,4).flatMap(p=>p.work));
            offset=rows(decode(run.snapshot().outputs)).length;
        } else expect(trial.setup).toEqual([]);
        for (let i=resume?4:0;i<pins.length;i++) {
            if (i) expect(await run.settleNextInstant()).toBe(true);
            const bytes=run.save(),snap=run.snapshot(),at=Number(snap.clock);
            latest=bytes;
            const history=run.decisionHistory(),player=run.decisionPresentation(),work=drain();
            const os=rows(decode(snap.outputs)),fresh=os.slice(offset);
            const decisions=fresh.filter(v=>is(v,409n)).map(witness);
            const point:Point={at,work,save:sha(bytes),outputs:sha(snap.outputs),state:sha(snap.state),trace:sha(snap.trace),
                history:sha(history),player:sha(player),fields:fields(snap.state),added:fresh.length,costs:s.costs.get(at),decisions};
            trial.points.push(point);
            checkPoint(point,pins[i],ids);
            if (at===2&&s.two) expect(same(bytes,s.two)).toBe(true);
            if (at===101) expect(same(bytes,s.terminal)).toBe(true);
            const outputs=s.outputs.slice(0,os.length),trace=s.trace.filter((_,j)=>s.timeline[j]<=at);
            expect(same(snap.outputs,enc(list(outputs)))&&same(snap.trace,enc(list(trace)))).toBe(true);
            expect(same(history,enc(decisionHistoryView(outputs,trace)))).toBe(true);
            expect(same(player,enc(decisionPresentationView(outputs)))).toBe(true);
            if (prior) {
                expect(same(bytes,prior[i])).toBe(true);
                expect(point).toEqual(report.starts[0].points[i]);
            }
            if (ids.arm==='mixed'&&mode==='candidate') {
                saved.push(bytes);
                if (at===3) report.split=pack(bytes);
            }
            offset=os.length;
        }
        expect(trial.points.at(-1)?.at).toBe(101);
        expect(run.diagnostic()).toBeUndefined();
        qualify(ids.arm,trial.points.flatMap(p=>p.decisions),!!resume);
        console.info('S11 matched',ids.arm,mode,trial.points.length,
            trial.points.flatMap(p=>p.decisions.map(d=>[d.at,d.choice?.odds[0],d.choice?.mode])));
        return saved;
    } catch (e) {
        report.pending=drain();
        if (latest) report.failedSave=pack(latest);
        throw e;
    } finally { vi.restoreAllMocks(); }
}

function checkSaved(data:typeof report) {
    const refs=controls();
    expect(data.header).toEqual(header);
    expect(data.failure).toBe('');
    expect(data.checks.map(c=>c.name)).toEqual(['tie first','tie second','roll equality','player equality',
        'negative shift','fractional standing','third option','unopposed']);
    expect(data.checks.map(c=>c.path)).toEqual([...Array(5).fill(version),...Array(3).fill('full')]);
    expect(data.checks[0].chosen).not.toBe(data.checks[1].chosen);
    expect(data.starts.map(t=>[t.ids.arm,t.mode])).toEqual([...arms.map(a=>[a,'candidate']),
        ['mixed','repeat'],['mixed','restore']]);
    const first=data.starts[0];
    expect(sha(unpack(data.split))).toBe(first.points[3].save);
    for (const t of data.starts) {
        const arm=t.ids.arm,resume=t.mode==='restore';
        const pins:PointPin[]=arm==='mixed'||arm==='reliable'?refs.need[arm].prefixes.map(p=>({at:Number(p.at),save:p.save})):
            refs.values.find(r=>r.ids.arm===arm)!.points;
        expect(t.setup).toEqual(resume?first.points.slice(0,4).flatMap(p=>p.work):[]);
        expect(t.points.length).toBe(pins.length-(resume?4:0));
        t.points.forEach((p,i)=>checkPoint(p,pins[i+(resume?4:0)],t.ids));
        qualify(arm,t.points.flatMap(p=>p.decisions),resume);
        if (t.mode!=='candidate') {
            expect(t.ids).toEqual(first.ids);
            expect(t.points).toEqual(first.points.slice(resume?4:0));
        }
    }
}

async function collectPairs() {
    const refs=controls(),setups:Setup[]=[];
    for (const arm of arms) setups.push(await prepare(arm,refs));
    const [mixed,reliable,unlinked,linked]=setups;
    console.info('S11 four archived controls qualified');
    await detached(mixed.decisions[2],mixed.decisions[3],mixed.definition,report.checks);
    console.info('S11 detached',report.checks.map(c=>[c.name,c.path,c.mode]));
    const prior=await execute(mixed,'candidate');
    for (const setup of [reliable,unlinked,linked]) await execute(setup,'candidate');
    await execute(mixed,'repeat',prior);
    await execute(mixed,'restore',prior);
}

function persist(path:string) {
    const bytes=gzipSync(JSON.stringify(report),{level:9});
    if (bytes.length>5*1024*1024) throw Error('S11 evidence cap');
    writeFileSync(path,bytes,{flag:'wx'});
}
const failure=file.replace('.json.gz','_FAILURE.json.gz');

it('S11 decision counts',async()=>{
    if (!collect) return checkSaved(JSON.parse(gunzipSync(readFileSync(file))));
    if (existsSync(file)||existsSync(failure)) throw Error('S11 evidence already present');
    try {
        await collectPairs();
        checkSaved(JSON.parse(JSON.stringify(report)));
        persist(file);
    } catch (error) {
        report.failure=String(error).slice(0,1800);
        persist(failure);
        throw error;
    }
},540000);
