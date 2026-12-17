import {expect,it,vi} from 'vitest';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun} from '../assembled/character';
import {receivingRecord as rec,decodeCognitive as decode} from '../assembled/codecs';
import {PERFORMANCE_OBS} from '../assembled/performance';
import {STRATEGY_EVAL} from '../assembled/strategy';
import {ACTION_BODY} from '../assembled/actionBody';
import {dataField as f,dataItems,dataKey as key,dataUnsigned as u,dataText,dataIdentity} from '../campaign2/canonicalData';
import {canonicalEncode as enc,text,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {baseline,variant,install,decoder,type Inspection,type Selection} from './fixtures/adaptiveRoute';
import {version as r7} from './fixtures/diverse';
import {traceCosts} from './fixtures/reductionObservation';
import {collecting,read,hash,digest,receipt,pin} from './fixtures/researchReceipt';
import type {History} from './fixtures/feedbackHistory';

const native=collecting('R17')?await import('./fixtures/feedbackHistory'):undefined;
const rows=(v:V)=>dataItems(v,'list');
type Run=Awaited<ReturnType<typeof createCharacterRun>>;
const is=(v:V,n:bigint)=>typeof v==='object'&&v.kind==='record'&&v.schema.typeId===n;
const short=(action:V)=>dataText(dataIdentity(action).payload).replace('definition/protocol-contact-','');
function extract(run:Run,offset:number){
    const s=run.snapshot(),at=Number(s.clock),os=rows(decode(s.outputs)),out=os.slice(offset);
    const reports=(tag:string)=>out.filter(v=>typeof v==='object'&&v.kind==='list'&&v.items.length&&
        key(v.items[0])===key(text(tag))).map(rows);
    const facts={at,total:os.length,state:hash(s.state),outputs:hash(s.outputs),trace:hash(s.trace),
        history:hash(run.decisionHistory()),player:hash(run.decisionPresentation()),save:hash(run.save())};
    const decision=out.find(v=>is(v,409n));
    if(!decision)return {...facts,choice:null};
    const data=rec(f(rec(f(rec(decision,409n),4n),419n),2n),420n);
    const selected=f(rec(f(data,1n),395n),2n);
    const world=rec(out.find(v=>is(v,433n))!,433n);
    const plan=rec(f(rec(f(world,2n),432n),2n),431n);
    const intent=rec(f(plan,2n),425n);
    expect(key(f(intent,2n))).toBe(key(decision));
    const expr=out.find(v=>is(v,426n))!;
    expect(key(f(rec(expr,426n),2n))).toBe(key(intent));
    const body=reports(ACTION_BODY).find(x=>key(x[1])===key(f(world,1n)))!;
    expect(key(body[3])).toBe(key(selected));
    const obs=reports(PERFORMANCE_OBS).find(x=>key(x[3])===key(native!.taskA));
    if(obs)expect(key(obs[5])).toBe(key(selected));
    const evals=reports(STRATEGY_EVAL);
    const task=rows(evals[0][3]).map(rows).find(x=>key(x[0])===key(native!.taskA))!;
    const audit=rows(task[3]);
    return {...facts,choice:{route:Number(u(task[1])),count:Number(u(audit[5])),switched:audit[6]===true,
        action:short(selected),mode:Number(u(f(data,8n))),rolls:rows(f(data,9n)).length,
        expression:hash(enc(expr)),body:dataText(body[5]),heard:obs?obs[6]===true:null}};
}
type Stage='primary'|'repeat'|'resume';
type Job={name:History;policy:Selection;fast:boolean;stage:Stage};
type Point=ReturnType<typeof extract>;
type Trial=Job&{inputs:string[];identity:string;run:string;checks:Inspection[][];points:Point[];
    draws?:number;events?:number;split?:string;decoded?:boolean;active:number[]};
type Checkpoint={identity:string;bytes:Uint8Array;hash:string};
const jobs:Job[]=[];
function job(name:History,policy:Selection,fast:boolean,stage:Stage='primary'){jobs.push({name,policy,fast,stage});}
job('rare',baseline,false);
job('rare',baseline,true);
job('rare',variant,false);
job('rare',variant,true);
job('rare',variant,true,'repeat');
job('rare',variant,true,'resume');
for(const name of ['earlier','denied','oneRoute','twice'] as const){
    job(name,baseline,false);
    job(name,variant,true);
}
const files=['src/test/characterAdaptiveRoute.test.ts',...['adaptiveRoute','contextRank','feedbackHistory',
    'diverse','routeSwitch','assembledWorkspaceFamily','assembledControlFinal'].map(n=>'src/test/fixtures/'+n+'.ts'),
    ...['performance','performanceExecution','strategyExecution','choice'].map(n=>'src/assembled/'+n+'.ts')];
const data={decoder,r7,runs:[] as Trial[]};
const controls=read('R7').header;
async function advance(j:Job,prior?:Checkpoint){
    const {s,d}=native!.feedback(j.name);
    const inputs=[s.registry,s.content,s.parameters,d.initialState,d.orderedInputs,d.runSeed].map(hash);
    const model=await prepareCharacterModel(s);
    const identity=digest([j.policy,j.fast?r7:'full',decoder,inputs,files.map(pin)]);
    const t:Trial={...j,inputs,identity,run:'',points:[],checks:[],active:[]};
    data.runs.push(t);
    let split:Checkpoint|undefined;
    try{
        const {adapter,take}=install(j.policy,j.fast,11);
        if(prior&&(prior.identity!==identity||hash(prior.bytes)!==prior.hash))throw Error('foreign checkpoint');
        const actor=prior?await restorePreparedCharacterRun(model,{initialState:d.initialState,orderedInputs:d.orderedInputs,
            save:prior.bytes}):await createCharacterRun(model,d);
        t.run=hash(actor.runIdentity());
        adapter?.drain();take();
        if(prior)expect(hash(actor.save())).toBe(prior.hash);
        let offset=rows(decode(actor.snapshot().outputs)).length;
        while(actor.snapshot().clock<11n){
            expect(await actor.settleNextInstant()).toBe(true);
            const point=extract(actor,offset);
            t.points.push(point);offset=point.total;t.checks.push(take());
            if(adapter){
                const steps=adapter.drain().steps;
                expect(steps).toHaveLength(1);
                t.active.push(steps[0].state.records);
            }
            if(point.at===9){
                t.split=point.save;
                if(j.stage==='repeat')split={identity,bytes:actor.save(),hash:point.save};
            }
        }
        expect(actor.diagnostic()).toBeUndefined();
        const end=actor.snapshot();
        if(adapter){
            const views=adapter.views(t.run,end.state);
            expect([hash(views.history.bytes),hash(views.player.bytes)])
                .toEqual([hash(actor.decisionHistory()),hash(actor.decisionPresentation())]);
            t.decoded=true;
        }
        const costs=[...(await traceCosts(end.trace)).values()];
        t.draws=costs.flatMap(c=>c.draws).length;
        t.events=costs.flatMap(c=>Object.values(c.events)).reduce((a,b)=>a+b,0);
    }finally{vi.restoreAllMocks();}
    return split;
}
function compare(t:Trial,prior:Trial[]){
    expect(t.draws).toBe(0);
    if(t.fast)expect(t.decoded).toBe(true);
    const ds=t.points.flatMap(p=>p.choice?[p.choice]:[]);
    expect(ds).toHaveLength(t.stage==='resume'?1:5);
    for(const c of ds){
        expect(c.action).toBe(c.route===0?'one':'two');
        expect(c.mode).toBe(1);
    }
    const last=ds.at(-1)!;
    const unusual=t.name==='rare'&&t.policy===variant;
    expect(last.route).toBe(unusual||t.name==='twice'?1:0);
    expect(last.switched).toBe(unusual||t.name==='twice');
    expect(t.checks.flat().filter(x=>x.early).length).toBe(Number(unusual));
    if(t.stage!=='resume'){
        expect(ds[3].heard).toBe(t.name==='denied'?null:false);
        expect(last.count).toBe(t.name==='twice'?2:t.name==='denied'?0:1);
        expect(last.heard).toBe(true);
    }
    const ref=prior.find(p=>p.name===t.name&&p.policy===baseline);
    if(!ref)return;
    expect([t.run,t.inputs]).toEqual([ref.run,ref.inputs]);
    if(!unusual)expect(t.points).toEqual(ref.points);
    else{
        const scan=prior.find(p=>p.name===t.name&&!p.fast&&p.policy===variant);
        const route=t.checks.at(-1)!.find(x=>x.early);
        expect(route).toMatchObject({rank:{n:3,most:0},rows:4,other:true,count:1,last:9});
        if(t.stage!=='resume'){
            expect(t.points.slice(0,-1)).toEqual(ref.points.slice(0,-1));
            expect(t.points.at(-1)!.choice?.expression).not.toBe(ref.points.at(-1)!.choice?.expression);
        }
        if(scan){
            const start=t.stage==='resume'?scan.points.findIndex(p=>p.at>9):0;
            expect(start).toBeGreaterThanOrEqual(0);
            expect(t.points).toEqual(scan.points.slice(start));
            expect(t.checks).toEqual(scan.checks.slice(start));
        }
    }
}
function verify(x:typeof data){
    expect([x.decoder,x.r7]).toEqual([decoder,r7]);
    expect(x.runs).toHaveLength(jobs.length);
    for(const [i,t] of x.runs.entries()){
        expect(t).toMatchObject(jobs[i]);compare(t,x.runs.slice(0,i));
    }
    expect(x.runs[2].identity).not.toBe(x.runs[0].identity);
    expect(x.runs[4].identity).toBe(x.runs[5].identity);
}
it('R17 learned surprise in the continuing character',async()=>{
    await receipt('R17',files,data,async()=>{
        expect(r7).toBe(controls.version);
        for(const [path,old] of controls.sources)expect(pin(path)).toBe(old);
        // The restored suffix contains an idle instant before the decision.
        // Preserve the completed prefix including that continuation.
        const previous=read('R17_failure1');
        expect(digest(previous.data)).toBe('e94fdd0960ccaa3f030de608527a2650a3538b574105649dfe964e1a7f54f7e2');
        for(const [file,sig] of Object.entries(previous.header.sources))
            if(!file.endsWith('characterAdaptiveRoute.test.ts'))expect(pin(file)).toBe(sig);
        for(const t of previous.data.runs){compare(t,data.runs);data.runs.push(t);}
        let split:Checkpoint|undefined;
        for(const [i,j] of jobs.entries()){
            if(i<data.runs.length)continue;
            if(j.stage==='resume'&&!split)throw Error('missing continuation');
            split=await advance(j,j.stage==='resume'?split:undefined);
            const t=data.runs[i];
            compare(t,data.runs.slice(0,i));
            console.info('R17',i+1,j.name,j.stage,t.points.map(p=>p.choice?.route).join(''));
        }
    },verify);
},2100000);
