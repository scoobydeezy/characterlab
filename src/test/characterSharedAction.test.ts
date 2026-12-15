import { expect, it, vi } from 'vitest';
// @ts-expect-error Node-only evidence.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Node-only evidence.
import { deflateRawSync, inflateRawSync, inflateSync, gzipSync, gunzipSync } from 'node:zlib';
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
import {version,decoder,installShared,detached} from './fixtures/sharedAction';

import { GENERAL_HABIT_REGISTRY, GENERAL_HABIT_RULES } from '../assembled/model';
import { BENEFIT } from '../assembled/delayedBenefit';
import { COUNT } from '../assembled/countedGoal';
import { NEED } from '../assembled/need';

const collect=process.env.CHARACTER_S15==='collect';
const modules=collect?{
    native:await import('./fixtures/assembledNeedCurrent'),
    activation:await import('./fixtures/assembledActivationNative'),
    final:await import('./fixtures/assembledHabitFinal'),
    values:await import('./fixtures/assembledValueProvenance'),
    reference:await import('./fixtures/assembledReasonReference'),
    current:await import('./fixtures/assembledAttentionRolesFinal')
}:undefined;
const dir='docs/planning/',file=dir+'CHARACTER_REDUCTION_S15.json.gz';
const archive=dir+'ASSEMBLED_CHARACTER_M517_NEED_EVIDENCE.json',early=dir+'CHARACTER_REDUCTION_E1.json.gz';
const previous=dir+'CHARACTER_REDUCTION_S9.json.gz';
const source=(p:string):string=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const pin=(p:string)=>[p,sha(new TextEncoder().encode(source(p)))];
const header={reference:'205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',version,decoder,rng:RANDOM_ALGORITHM_VERSION,
    controls:[sha(readFileSync(previous)),sha(readFileSync(early)),pin(archive)[1]],
    sources:['src/test/characterSharedAction.test.ts',
        ...['sharedAction','assembledNeedCurrent','assembledActivationNative','assembledHabitFinal',
            'assembledValueProvenance','assembledReasonReference','assembledAttentionRolesFinal',
            'assembledReasonEvidence','assembledFinalCandidate','assembledSkillCarry','pressureAlternative',
            'reductionObservation'].map(n=>'src/test/fixtures/'+n+'.ts'),
        'src/campaign2/cognitiveTransforms.ts','src/campaign2/cognitiveMath.ts',
        ...['runtime','need','values','valueReceiving','timeDomain','arbitration','configurationMath','random','decisionView','reasons','standingRounding','character',
            'execution','codecs'].map(n=>'src/assembled/'+n+'.ts')].map(pin)};
const arms=['joint','commitment','linked','unlinked'] as const;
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

type Packed={deflate:string;hash:string;bytes:number};
type BodyArchive={state:Packed;outputs:Packed;trace:Packed;save:string;rules:string;registry:string;initial:string;inputs:string};
type Pins={model:string;run:string;registry:string;initial:string;inputs:string;points:PointPin[];
    body?:BodyArchive;terminal?:string;dice?:string};
type E1={name:string;mode:string;points:{at:number;digests:Required<Omit<PointPin,'at'|'history'>> & {decisions:string}}[]} & Omit<Pins,'points'>;
function controls() {
    expect(header.controls).toEqual(['a677b874f12fc8ffd40e470739d71023334770a8395029f9604726837e56360a',
        'c9f2af0810704995487e052d14342332ee9ff92b6d5d0f20d34488b71252e1bc',
        'ed955b54e3c06f6de3d6473db355d8d2dcb201d0d093eebdc2b2eab56478c0b5']);
    const e1:E1[]=JSON.parse(gunzipSync(readFileSync(early))).runs;
    const m517=JSON.parse(source(archive));
    const s9=JSON.parse(gunzipSync(readFileSync(previous))).runs;
    const refs={} as Record<Arm,Pins>;
    for (const arm of arms) {
        if (arm==='joint'||arm==='commitment') {
            const c=e1.find(x=>x.name===arm&&x.mode==='full')!;
            refs[arm]={...c,body:m517[arm],points:c.points.map(({at,digests:d})=>({at,...d,history:d.decisions}))};
        } else {
            const s=s9.find((x:{mode:string;ids:{arm:string}})=>x.mode==='full'&&x.ids.arm===arm)!;
            refs[arm]={...s.ids,run:s.run,terminal:s.terminal,points:s.points};
        }
    }
    return refs;
}
function inflate(p:Packed) {
    const b=new Uint8Array(inflateSync(Buffer.from(p.deflate,'base64')));
    expect([b.length,sha(b)]).toEqual([p.bytes,p.hash]);
    return b;
}
const bodily=(arm:Arm)=>arm==='joint'||arm==='commitment';
function witness(v:V) {
    const d=rec(v,409n),ctx=rec(f(d,3n),408n),result=rec(f(d,4n),419n);
    const ns=rows(f(ctx,3n)).map(n=>rec(n,407n));
    const reasons=ns.map(n=>{
        const k=rec(f(n,1n),404n);
        return {nucleus:hash(n),action:hash(f(k,1n)),motive:hash(f(k,2n)),referent:hash(f(k,3n)),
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
    if (bodily(arm)) {
        const joint=arm==='joint';
        expect(ds.map(d=>d.at)).toEqual(resume?[3]:[2,3]);
        for (const d of ds) {
            const motives=d.reasons.map(n=>n.motive);
            const count=(name:string)=>motives.filter(k=>k===hash(typedIdentifier(1040,text(name)))).length;
            expect([count('Commitment'),count('EmbodiedFuelDeficit')]).toEqual([d.at===3?1:0,joint?2:0]);
            if (!joint&&d.at===2) {
                expect([d.status,d.choice]).toEqual([1,null]);
                continue;
            }
            expect(d.choice!.odds).toEqual(joint?(d.at===2?['1/2','1/2']:['377/432','55/432']):['1/1']);
            expect(d.choice!.faces).toBe(d.at===2?2:0);
            if (joint&&d.at===3) {
                const [a,b,c]=d.reasons;
                expect(a.action).toBe(b.action);
                expect(a.referent).not.toBe(b.referent);
                expect(c.action).not.toBe(b.action);
            }
        }
        return;
    }
    expect(ds.map(d=>d.at)).toEqual(resume?[12]:[10,12]);
    for (const {status,reasons,at,choice} of ds) {
        const value=at===12&&arm==='linked';
        expect(status).toBe(3);
        const c=choice!;
        expect([c.odds[0],c.metrics[4],c.mode,c.faces,c.tie]).toEqual([value?'379/384':'55/64',value?'25/1344':'45/224',1,0,false]);
        expect(reasons).toHaveLength(value?3:2);
        expect(new Set(reasons.map(r=>r.action)).size).toBe(2);
        expect(reasons.every(r=>r.threshold===0)).toBe(true);
        if (value) {
            const v=reasons.find(r=>r.motive===hash(typedIdentifier(1040,text('Value'))))!;
            expect(reasons.some(r=>r.action===v.action && r.referent===v.referent && r.motive!==v.motive)).toBe(true);
        }
    }
}

function lift(arm:Arm) {
    const {native,activation,final,reference,current,values}=modules!;
    if (!bodily(arm)) return current.receiveRoles(reference.promote(values.fixture(arm==='linked')));
    const b=activation.lift(native.fixture(arm==='joint'?{goals:true}:{goals:true,responses:0}));
    const slots=rows(decode(b.s.registry));
    return final.finalHabit({...b,s:{...b.s,rulesVersion:GENERAL_HABIT_RULES,
        registrySchemaVersion:GENERAL_HABIT_REGISTRY,registry:enc(list([...slots,
            list([text(BENEFIT),list([])]),list([text(COUNT),list([])])]))}});
}
async function prepare(arm:Arm,c:Pins) {
    const {s,d}=lift(arm);
    expect(s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    expect(Array.from(d.runSeed)).toEqual(Array(32).fill(c.body?7:0));
    const model=await prepareCharacterModel(s);
    const ids={arm,model:sha(characterModelIdentity(model)),run:c.run,registry:sha(s.registry),
        inputs:sha(d.orderedInputs),initial:sha(d.initialState),seed:sha(d.runSeed)};
    expect([ids.model,ids.registry,ids.initial,ids.inputs]).toEqual([c.model,c.registry,c.initial,c.inputs]);
    const terminal=c.terminal?unpack(c.terminal):undefined;
    const saved=terminal?rec(decode(terminal),132n):undefined;
    const last=c.points.at(-1)!;
    if (c.body) {
        const b=c.body;
        expect([b.rules,b.registry,b.initial,b.inputs,b.save,b.state.hash,b.trace.hash,b.outputs.hash]).toEqual(
            [s.rulesVersion,c.registry,c.initial,c.inputs,last.save,last.state,last.trace,last.outputs]);
    } else {
        expect([hash(modules!.reference.definition(s)),sha(terminal!),hash(f(saved!,2n)),hash(f(saved!,3n))])
            .toEqual([c.dice,last.save,c.model,c.run]);
    }
    const outputs=rows(saved?f(saved,12n):decode(inflate(c.body!.outputs)));
    const trace=rows(saved?f(saved,11n):decode(inflate(c.body!.trace)));
    const state=c.body?inflate(c.body.state):undefined;
    const timeline=trace.map(t=>time(f(rec(f(rec(t,160n),4n),130n),2n)));
    const decisions=outputs.filter(v=>is(v,409n)).map(witness);
    qualify(arm,decisions);
    const tagged=(v:V,name:string)=>typeof v!=='boolean' && v.kind==='list' && v.items.length &&
        key(v.items[0])===key(text(name));
    if (c.body) {
        expect(outputs.filter(v=>tagged(v,NEED)).map(v=>ratio(rows(v)[3]))).toEqual(['49/60','49/60']);
    } else {
        const learned=outputs.filter(v=>tagged(v,'assembled-values/0.1')).map(rows);
        expect(learned).toHaveLength(1);
        const [observation,link]=rows(learned[0][2]);
        expect([time(learned[0][1]),time(rows(observation)[2]),rows(observation)[6],link,
            outputs.some(v=>key(v)===key(observation))]).toEqual([10,10,true,arm==='linked',true]);
    }
    const costs=await traceCosts(enc(list(trace)));
    return {ids,model,d,pins:c.points,terminal,state,outputs,trace,timeline,decisions,costs};
}
type Setup=Awaited<ReturnType<typeof prepare>>;
type Work=ReturnType<ReturnType<typeof installShared>['drain']>;
type Point={at:number;save:string;state:string;outputs:string;trace:string;history:string;player:string;
    work:Work;fields:ReturnType<typeof fields>;added:number;costs?:unknown;decisions:Decision[]};
type Trial={ids:Setup['ids'];mode:Mode;setup:Work;points:Point[]};
const report={header,checks:undefined as ReturnType<typeof detached>|undefined,starts:[] as Trial[],
    failure:'',failedSave:'',split:{} as Partial<Record<Arm,string>>,pending:[] as Work};
const split=(arm:Arm)=>bodily(arm)?2:12;
function checkPoint(p:Point,pin:PointPin,arm:Arm) {
    expect([p.at,p.save,p.state,p.outputs,p.trace,p.history])
        .toEqual([pin.at,pin.save,pin.state,pin.outputs,pin.trace,pin.history]);
    expect(p.work.length).toBe(p.decisions.length);
    for (const w of p.work) {
        const taskOnly=arm==='commitment',n=taskOnly?(p.at===2?0:1):2;
        expect([w.at,w.task,w.value,w.need,w.options,w.origins,w.pressure,w.valueMatches,w.needMatches])
            .toEqual([p.at,version,decoder,decoder,n,bodily(arm)?(p.at===2?0:1):2,
                bodily(arm)?'Positive':'KnownZero',arm==='linked'&&p.at===12?1:0,arm==='joint'?2:0]);
    }
}

async function execute(s:Setup,mode:Mode,prior?:Uint8Array[]) {
    if (report.starts.length>=8) throw Error('Start cap');
    const {ids,pins,model,d}=s,arm=ids.arm,k=split(arm);
    const first=report.starts.find(t=>t.ids.arm===arm);
    const resume=mode==='restore'?unpack(report.split[arm]!):undefined;
    const trial:Trial={ids,mode,setup:[],points:[]},saved:Uint8Array[]=[];
    const {drain,example}=installShared();
    report.starts.push(trial);
    console.info('S15 start',arm,mode);
    let latest:Uint8Array|undefined;
    try {
        const run=resume?await restorePreparedCharacterRun(model,
            {initialState:d.initialState,orderedInputs:d.orderedInputs,save:resume}):await createCharacterRun(model,d);
        trial.setup=drain();
        expect(sha(run.runIdentity())).toBe(ids.run);
        let offset=0;
        if (resume) {
            expect(same(run.save(),resume)&&same(resume,prior![k-1])).toBe(true);
            expect(trial.setup).toEqual(first!.points.slice(0,k).flatMap(p=>p.work));
            offset=rows(decode(run.snapshot().outputs)).length;
        } else expect(trial.setup).toEqual([]);
        for (let i=resume?k:0;i<pins.length;i++) {
            if (pins[i].at!==0) expect(await run.settleNextInstant()).toBe(true);
            const bytes=run.save(),snap=run.snapshot(),at=Number(snap.clock);
            latest=bytes;
            const history=run.decisionHistory(),player=run.decisionPresentation(),work=drain();
            const os=rows(decode(snap.outputs)),fresh=os.slice(offset);
            const decisions=fresh.filter(v=>is(v,409n)).map(witness);
            const point:Point={at,work,save:sha(bytes),outputs:sha(snap.outputs),state:sha(snap.state),trace:sha(snap.trace),
                history:sha(history),player:sha(player),fields:fields(snap.state),added:fresh.length,costs:s.costs.get(at),decisions};
            trial.points.push(point);
            checkPoint(point,pins[i],arm);
            if (i===pins.length-1) {
                if (s.terminal) expect(same(bytes,s.terminal)).toBe(true);
                if (s.state) expect(same(snap.state,s.state)).toBe(true);
            }
            const outputs=s.outputs.slice(0,os.length),trace=s.trace.filter((_,j)=>s.timeline[j]<=at);
            expect(same(snap.outputs,enc(list(outputs)))&&same(snap.trace,enc(list(trace)))).toBe(true);
            expect(same(history,enc(decisionHistoryView(outputs,trace)))).toBe(true);
            expect(same(player,enc(decisionPresentationView(outputs)))).toBe(true);
            if (prior) {
                expect(same(bytes,prior[i])).toBe(true);
                expect(point).toEqual(first!.points[i]);
            }
            if ((arm==='joint'||arm==='linked')&&mode==='candidate') {
                saved.push(bytes);
                if (i===k-1) report.split[arm]=pack(bytes);
            }
            offset=os.length;
        }
        expect(run.diagnostic()).toBeUndefined();
        qualify(arm,trial.points.flatMap(p=>p.decisions),!!resume);
        if (arm==='linked'&&mode==='candidate') report.checks=detached(example()!);
        console.info('S15 matched',arm,mode,trial.points.length);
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
    expect(data.checks!.standing).toBe('full');
    expect(data.checks!.pressure).toEqual(['KnownZero','Unavailable']);
    expect(data.starts.map(t=>[t.ids.arm,t.mode])).toEqual([...arms.map(a=>[a,'candidate']),
        ['joint','repeat'],['joint','restore'],['linked','repeat'],['linked','restore']]);
    for (const t of data.starts) {
        const arm=t.ids.arm,resume=t.mode==='restore',k=split(arm);
        const first=data.starts.find(r=>r.ids.arm===arm)!;
        const c=refs[arm],pins=c.points;
        expect([t.ids.run,t.ids.model,t.ids.registry,t.ids.initial,t.ids.inputs])
            .toEqual([c.run,c.model,c.registry,c.initial,c.inputs]);
        if (resume) expect(sha(unpack(data.split[arm]!))).toBe(pins[k-1].save);
        expect(t.setup).toEqual(resume?first.points.slice(0,k).flatMap(p=>p.work):[]);
        expect(t.points.length).toBe(pins.length-(resume?k:0));
        t.points.forEach((p,i)=>checkPoint(p,pins[i+(resume?k:0)],arm));
        qualify(arm,t.points.flatMap(p=>p.decisions),resume);
        if (t.mode!=='candidate') expect(t.points).toEqual(first.points.slice(resume?k:0));
    }
}

async function collectPairs() {
    const refs=controls(),setups:Setup[]=[];
    for (const arm of arms) setups.push(await prepare(arm,refs[arm]));
    const [joint,commitment,linked,unlinked]=setups;
    const commitments=(s:Setup)=>s.decisions.flatMap(d=>d.reasons.filter(r=>
        r.motive===hash(typedIdentifier(1040,text('Commitment')))).map(r=>r.nucleus));
    expect(commitments(joint)).toEqual(commitments(commitment));
    expect(commitments(linked)).toEqual(commitments(unlinked));
    console.info('S15 both control pairs qualified');
    const a=await execute(joint,'candidate');
    await execute(commitment,'candidate');
    const b=await execute(linked,'candidate');
    await execute(unlinked,'candidate');
    await execute(joint,'repeat',a);
    await execute(joint,'restore',a);
    await execute(linked,'repeat',b);
    await execute(linked,'restore',b);
}

function persist(path:string) {
    const bytes=gzipSync(JSON.stringify(report),{level:9});
    if (bytes.length>5*1024*1024) throw Error('S15 evidence cap');
    writeFileSync(path,bytes,{flag:'wx'});
}
const failure=file.replace('.json.gz','_FAILURE.json.gz');

it('S15 shared action',async()=>{
    if (!collect) return checkSaved(JSON.parse(gunzipSync(readFileSync(file))));
    if (existsSync(file)||existsSync(failure)) throw Error('S15 evidence already present');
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
