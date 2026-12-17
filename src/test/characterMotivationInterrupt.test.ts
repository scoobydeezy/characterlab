import {expect,it,vi} from 'vitest';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun} from '../assembled/character';
import {receivingRecord as rec,decodeCognitive as decode} from '../assembled/codecs';
import {dataField as f,dataItems,dataKey as key,dataUnsigned as uint,dataText as txt,dataIdentity} from '../campaign2/canonicalData';
import {bounded,readQ} from '../campaign2/cognitiveMath';
import {ExactRational as Q} from '../substrate/exactMath';
import {canonicalEncode as enc,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {restoreAuthoritativeState} from '../substrate/state';
import {countProgress,countPath,countStatus} from '../assembled/countedGoal';
import {WORK} from '../assembled/workMaintenance';
import {NEED} from '../assembled/need';
import {PRIORITY_MOTIVE,optionalUnit,factoredPriority} from '../assembled/priority';
import {ACTION_BODY,ACTION_BODY_RECEIPT} from '../assembled/actionBody';
import {calibratedReserve,BODY_SELECTION_REPORT} from '../assembled/body';
import {deficitPressure,materializeReserve,reserveBin} from '../campaign3/embodiedMath';
import {receipt,collecting,read,digest,hash,pin} from './fixtures/researchReceipt';
import {traceCosts} from './fixtures/reductionObservation';
import {activity,dense,span,type Schedule,type Input} from './fixtures/activitySpan';
import {version,decoder,install,windows,band,priority,sides,supported} from './fixtures/interruptBands';
import type {Anchor} from './fixtures/pressureWake';
import type {Arm} from './fixtures/interruptScenario';

const native=collecting('R11')?await import('./fixtures/interruptScenario'):undefined;
const source='f8dbe3c3f60cf633b912eba5e5319ed020f025e9754a34978d51dc5de143c5e0';
const rows=(v:V)=>dataItems(v,'list');
const tag=(v:V)=>typeof v!=='boolean'&&v.kind==='list'&&typeof v.items[0]==='object'&&
    v.items[0].kind==='text'?v.items[0].value:'';
const is=(v:V,n:bigint)=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===n;
const q=(n:number,d=1)=>Q.of(BigInt(n),BigInt(d));
const ratio=(x:Q)=>x.numerator+'/'+x.denominator;
const time=(v:V)=>{if(typeof v==='boolean'||v.kind!=='signed')throw Error('time');return v.value;};
const action=(v:V)=>{
    const id=txt(dataIdentity(v).payload);
    if(id==='definition/protocol-contact-one')return 'A';
    if(id==='definition/protocol-contact-two')return 'B';
    throw Error('unknown route');
};
const candidate=(v:V)=>action(f(rec(v,395n),2n));
const exact=(raw:Q)=>{
    if(!raw.numerator)return 0;
    const base=bounded(raw);
    let d=4;
    for(let i=1;i<=5;i++)if(base.compare(q(i,5))>=0)d=2*i+2;
    return d;
};
function finite(){
    let profiles=0,observations=0,changes=0,splits=0,strong=0,priorities=0;
    for(const reserve of [q(0),q(20),q(21),q(65),q(100)])for(const rate of [q(0),q(1,2),q(5,2),q(4,3)])
    for(const width of [q(1),q(5),q(25)])for(const threshold of [q(1),q(60),q(121,2),q(100)])
    for(const bias of [-1000n,-50n,0n,50n,1000n]){
        const a={reserve,rate,width,threshold,bias,capacity:q(100),at:0n};
        const first=windows(a);
        profiles++;
        const saved=windows({...a,reserve:materializeReserve(reserve,0n,a.capacity,rate,7n),at:7n});
        for(let t=0n;t<=36n;t++){
            const level=materializeReserve(reserve,0n,a.capacity,rate,t);
            const sensor=calibratedReserve(level,a.capacity,bias);
            const upper=reserveBin(sensor.level,a.capacity,width).upper;
            const full=exact(deficitPressure(upper,threshold));
            if(full!==band(first,t))throw Error('R11 hunger '+profiles+'/'+t);
            if(t>=7n){
                if(full!==band(saved,t))throw Error('R11 split');
                splits++;
            }
            if(full===6)strong++;
            if(t&&band(first,t-1n)!==full)changes++;
            observations++;
        }
    }
    for(const I of [undefined,q(0),q(1,2),q(2,3),q(1)])for(const U of [undefined,q(0),q(33,100),q(1,3),q(1)])
    for(const H of [q(1),q(1,4)]){
        const raw=factoredPriority(I,U).multiply(H);
        expect(priority(I,U,H)).toBe(exact(raw));
        priorities++;
    }
    return {profiles,observations,changes,splits,strong,priorities};
}
function decision(v:V){
    const d=rec(v,409n),ctx=rec(f(d,3n),408n),out=rec(f(d,4n),419n);
    const data=uint(f(out,1n))===3n?rec(f(out,2n),420n):undefined;
    const odds:Record<string,string>={};
    if(data)for(const row of rows(f(data,2n))){
        const p=rec(row,421n);
        odds[candidate(f(p,1n))]=ratio(readQ(f(p,2n)));
    }
    const reasons=rows(f(ctx,3n)).map(v=>{
        const n=rec(v,407n),id=rec(f(n,1n),404n);
        return {action:candidate(f(id,1n)),motive:txt(dataIdentity(f(id,2n)).payload),
            die:Number(uint(f(n,4n))),base:ratio(readQ(f(rec(f(n,2n),406n),1n))),
            modifiers:[5n,6n,8n,9n].map(i=>Number(time(f(n,i)))),rounding:Number(uint(f(n,10n)))};
    });
    return {chosen:data?candidate(f(data,1n)):'none',odds,mode:data?Number(uint(f(data,8n))):0,
        reasons,rolls:data?rows(f(data,9n)).length:0,output:hash(enc(v))};
}
type Actor=Awaited<ReturnType<typeof createCharacterRun>>;
function clock(a:Actor,model:Anchor){
    const s=restoreAuthoritativeState(decode(a.snapshot().state));
    const e=s.entries().find(e=>e.path.rootStateTypeId===455n&&e.path.fieldId===1n)!;
    const body=rec(e.value,454n);
    return {...model,at:time(f(body,2n)),reserve:readQ(f(body,1n))};
}
function point(a:Actor,previous:number,alarm:ReturnType<typeof windows>){
    const s=a.snapshot(),at=Number(s.clock),os=rows(decode(s.outputs)),out=os.slice(previous);
    const state=restoreAuthoritativeState(decode(s.state)),B=native!.taskB;
    const known=Number(countProgress(state.read(countPath(B)).value).count);
    const lifecycle=state.read(countStatus(B)).value;
    const status=lifecycle?Number(uint(f(rec(lifecycle,372n),1n))):0;
    const report=(name:string)=>out.filter(x=>tag(x)===name).map(rows);
    const need=report(NEED)[0],sample=out.find(v=>is(v,461n)),select=report(BODY_SELECTION_REPORT)[0];
    const selected=!!select&&txt(select[4])==='Selected';
    const upper=sample?readQ(f(rec(f(rec(sample,461n),5n),462n),2n)):undefined;
    const expected=band(alarm,s.clock);
    if(selected)expect(expected).toBe(exact(deficitPressure(upper!,q(60))));
    const d=out.find(x=>is(x,409n)),choice=d?decision(d):undefined;
    const p=report(PRIORITY_MOTIVE)[0];
    const row=p&&rows(p[2]).map(rows).find(x=>key(x[0])===key(B));
    let task;
    if(row){
        const I=optionalUnit(row[1]),U=optionalUnit(row[2]),H=readQ(rows(row[6])[5]);
        const strength=readQ(row[3]),die=priority(I,U,H);
        expect(die).toBe(sides(strength));
        task={importance:I&&ratio(I),urgency:U&&ratio(U),horizon:ratio(H),strength:ratio(strength),die};
    }
    if(choice){
        expect(need).toBeDefined();
        expect(txt(need[2])).toBe(!selected?'Unavailable':expected?'Positive':'KnownZero');
        const hunger=choice.reasons.find(x=>x.motive==='EmbodiedFuelDeficit');
        expect(hunger?.die??0).toBe(selected?expected:0);
        const work=choice.reasons.find(x=>x.action==='B'&&x.motive==='Commitment');
        expect(work?.die??0).toBe(task?.die??0);
    }
    const effects=out.filter(v=>[ACTION_BODY,ACTION_BODY_RECEIPT].includes(tag(v))).map(v=>{
        const r=rows(v);
        return {action:action(r[3]),amount:ratio(readQ(r[4])),path:tag(v)===ACTION_BODY?txt(r[5]):'Receipt'};
    });
    const w=report(WORK).find(x=>x.length===10);
    return {at,status,known,outputCount:os.length,selected,upper:upper&&ratio(upper),
        pressure:need?(txt(need[2])==='Positive'?ratio(readQ(need[3])):txt(need[2])):null,
        access:w?rows(w[4]).map(v=>Number(uint(v))):[],task,choice,effects,
        active:alarm.active?.toString(),strong:alarm.strong?.toString(),
        hashes:[s.state,s.outputs,s.trace,a.decisionHistory()].map(hash)};
}

type Point=ReturnType<typeof point>;
type Pair={points:Point[];ids:string[];save?:string;split?:string;
    checks:ReturnType<ReturnType<typeof install>>[];rebuilds:number;
    events?:number;traces?:number;draws?:{at:number;entries:unknown[]}[]};
type Trial={name:Arm;mode:'full'|'switch'|'repeat'|'restore';run:Pair};
const arms:Arm[]=['none','now','early','late','edge','below'];
const carry='dc17c04a694fa7b45e98611d0f7b4a07c39a1471fdcf8079f34025f53c53e004';
const data={version,decoder,source,carry,grid:undefined as ReturnType<typeof finite>|undefined,
    trials:[] as Trial[],timed:[] as ReturnType<typeof timed>[],old:[] as unknown[]};
function timed(points:Point[],onPause:'keep'|'restart'){
    const first=points[1].choice!;
    expect(first.chosen).toBe('B');
    const binding={goal:'B/1',route:'work'};
    const inputs:Input[]=points.slice(2).filter(p=>p.choice).map(p=>{
        const at=(p.at-2)*4;
        if(p.choice!.chosen!=='B')return {kind:'pause',at};
        expect(p.access).toContain(2);
        return {kind:'grant',at,...binding,decision:p.choice!.output};
    });
    const s:Schedule={contract:{...binding,quota:15,until:24,order:'workFirst',onPause},
        initial:first.output,inputs,rate:1,end:24};
    const step=activity(dense,s),jump=activity(span,s);
    expect([jump.log,jump.state,jump.reads]).toEqual([step.log,step.state,step.reads]);
    const firstPart=activity(span,{...s,inputs:inputs.filter(v=>v.at<=13)},13);
    const tail=activity(span,{...s,inputs:inputs.filter(v=>v.at>13)},24,firstPart.save);
    expect([[...firstPart.log,...tail.log],tail.save]).toEqual([jump.log,jump.save]);
    return {onPause,events:jump.log,step:step.cost,jump:jump.cost};
}
function firstArm(name:Arm){
    return data.trials.find(t=>t.name===name&&t.mode==='switch')!.run;
}
type Prior={ids:string[];points:{at:number;hashes:string[]}[];end?:string};
async function group(name:Arm,old:Prior){
    const b=native!.scenario(name),{s,d}=b;
    expect(supported(b.dice)).toBe(true);
    const model=await prepareCharacterModel(s);
    let saved:Uint8Array|undefined;
    async function run(mode:Trial['mode'],baseline?:Prior){
        const trial:Pair={points:[],ids:[s.registry,s.content,s.parameters,d.initialState,d.orderedInputs,d.runSeed].map(hash),
            checks:[],rebuilds:0};
        data.trials.push({name,mode,run:trial});
        try{
            const drain=mode==='full'?undefined:install(version,b.dice);
            const resume=mode==='restore';
            const actor=resume?await restorePreparedCharacterRun(model,{initialState:d.initialState,
                orderedInputs:d.orderedInputs,save:saved!}):await createCharacterRun(model,d);
            trial.ids.push(hash(actor.runIdentity()));
            if(baseline)expect(trial.ids).toEqual(baseline.ids);
            if(resume){
                trial.split=hash(actor.save());
                expect(trial.split).toBe(hash(saved!));
            }
            if(drain)trial.checks.push(drain());
            let offset=rows(decode(actor.snapshot().outputs)).length;
            let anchor=clock(actor,b.anchor),alarm=windows(anchor);
            trial.rebuilds++;
            for(let at=resume?6:1;at<=8;at++){
                expect(await actor.settleNextInstant()).toBe(true);
                const p=point(actor,offset,alarm);
                trial.points.push(p);
                if(drain)trial.checks.push(drain());
                expect(p.at).toBe(at);
                if(baseline)expect(p.hashes).toEqual(baseline.points[at-1].hashes);
                if(at===2)expect([p.known,p.choice?.chosen,p.pressure]).toEqual([1,'B','KnownZero']);
                if(at===5&&mode==='switch'&&name==='late'){
                    saved=actor.save();
                    trial.split=hash(saved);
                }
                offset=p.outputCount;
                // Reset after phase 110, never in front of this instant's sample.
                const next=clock(actor,b.anchor);
                if(at<8&&(next.at!==anchor.at||!next.reserve.equals(anchor.reserve))){
                    anchor=next;
                    alarm=windows(anchor);
                    trial.rebuilds++;
                }
            }
            expect(actor.diagnostic()).toBeUndefined();
            trial.save=hash(actor.save());
            if(baseline)expect(trial.save).toBe(baseline.end);
            const trace=actor.snapshot().trace,costs=await traceCosts(trace);
            trial.traces=rows(decode(trace)).length;
            trial.events=[...costs.values()].flatMap(x=>Object.values(x.events)).reduce((a,b)=>a+b,0);
            trial.draws=[...costs].filter(([,x])=>x.draws.length).map(([at,x])=>({at:Number(at),entries:x.draws}));
            if(drain){
                const checks=trial.checks.flatMap(x=>x.probes);
                expect(checks.some(x=>x.path===version)).toBe(true);
                expect(trial.checks.flatMap(x=>x.calls).filter(x=>!resume||x.at>5).map(x=>x.output))
                    .toEqual(trial.points.flatMap(x=>x.choice?[x.choice.output]:[]));
            }
            console.info('R11',name,mode,trial.points.map(p=>[p.at,p.choice?.chosen,p.choice?.odds.B,p.pressure].join(':')).join(' '));
            return {...trial,end:trial.save};
        }finally{vi.restoreAllMocks();}
    }
    const ref=name==='none'?old:await run('full');
    const test=await run('switch',ref);
    for(const pause of ['keep','restart'] as const)data.timed.push(timed(test.points,pause));
    if(name==='now')await run('repeat',test);
    if(name==='late')await run('restore',test);
}

function verify(r:typeof data){
    expect([r.version,r.decoder,r.source]).toEqual([version,decoder,source]);
    expect(r.grid).toMatchObject({profiles:1200,observations:44400,splits:36000,priorities:50});
    const switched=r.trials.filter(t=>t.mode==='switch');
    expect(switched.map(t=>t.name)).toEqual(arms);
    expect(r.trials).toHaveLength(13);
    expect(r.timed).toHaveLength(12);
    const trial=(name:Arm)=>switched.find(t=>t.name===name)!.run;
    const p=(name:Arm,t:number)=>trial(name).points[t-1];
    for(const t of r.trials){
        const a=trial(t.name);
        expect(t.run.ids).toEqual(a.ids);
        expect(t.run.save).toBe(a.save);
        expect(t.run.points).toEqual(t.mode==='restore'?a.points.slice(5):a.points);
        expect(t.run.draws).toEqual(a.draws);
    }
    for(const name of arms){
        expect([p(name,3).upper,p(name,3).choice,p(name,4).selected,p(name,4).pressure])
            .toEqual(['58/1',undefined,false,'Unavailable']);
        const at=p(name,5);
        expect([at.access,at.upper,at.pressure,at.task?.importance,at.task?.horizon])
            .toEqual([[2],'53/1','7/60','1/1','1/1']);
        expect(at.choice?.reasons.map(x=>x.motive).sort()).toEqual(['Commitment','EmbodiedFuelDeficit']);
    }
    for(const name of ['none','now'] as const){
        const x=p(name,5);
        expect([x.choice?.chosen,x.known,x.choice?.odds.B,x.task?.urgency]).toEqual(['A',2,'2/3','1/1']);
        expect(trial(name).draws?.find(d=>d.at===5)).toEqual(trial('none').draws?.find(d=>d.at===5));
    }
    expect(p('now',5).effects).toContainEqual({action:'A',amount:'9/1',path:'Applied'});
    expect([p('none',6).upper,p('now',6).upper,p('now',6).pressure,p('now',6).choice?.odds.B])
        .toEqual(['51/1','54/1','1/10','2/3']);
    expect([p('early',6).upper,p('early',6).pressure,p('early',6).choice?.odds.B,p('early',6).known])
        .toEqual(['60/1','KnownZero','1/1',3]);
    expect([p('late',6).upper,p('late',6).pressure]).toEqual(['51/1','3/20']);
    for(const k of ['early','late'] as const)expect([p(k,7).upper,p(k,7).pressure])
        .toEqual(['57/1','1/20']);
    expect(p('early',7).choice?.chosen).toBe('A');
    const edge=p('edge',5),below=p('below',5);
    expect([edge.task?.urgency,below.task?.urgency,edge.task?.die,below.task?.die]).toEqual(['1/3','33/100',6,4]);
    expect(edge.choice?.odds.B).not.toBe(below.choice?.odds.B);
}
it('R11 interruption, urgency and the return of a competing need',async()=>{
    await receipt('R11',['src/test/characterMotivationInterrupt.test.ts',
        ...['interruptScenario','interruptBands','sustainedWork','pressureWake','liveReasons','liveReasonBridge',
            'activitySpan','reductionObservation'].map(n=>'src/test/fixtures/'+n+'.ts'),
        ...['priorityExecution','priority','horizon','need','body','actionBody','execution','reasons','arbitration',
            'countedGoalExecution','random'].map(n=>'src/assembled/'+n+'.ts'),'src/campaign3/embodiedMath.ts'],
        data,async()=>{
            data.grid=finite();
            const r9=read('R9');
            expect(digest(r9.data)).toBe(source);
            data.old=r9.data.trials.filter((x:{name:string})=>['quiet','fast'].includes(x.name))
                .map((x:{name:string;points:Point[]})=>({name:x.name,points:x.points.map(p=>[p.at,p.pressure,p.hashes])}));
            const old=r9.data.trials.find((x:{name:string})=>x.name==='missing');
            // Setup rejection preceded model creation for late. Carry the
            // complete, unchanged none and now controls without rerunning them.
            const prior=read('R11_failure1');
            expect(digest(prior.data)).toBe(carry);
            expect(prior.error).toContain('reward action/task/habit association');
            for(const [file,value] of Object.entries(prior.header.sources))
                if(!file.endsWith('interruptScenario.ts')&&!file.endsWith('characterMotivationInterrupt.test.ts'))
                    expect(pin(file)).toBe(value);
            expect(prior.data.grid).toEqual(data.grid);
            data.trials.push(...prior.data.trials);
            data.timed.push(...prior.data.timed);
            expect(data.trials.map(t=>[t.name,t.mode])).toEqual([
                ['none','switch'],['now','full'],['now','switch'],['now','repeat']]);
            for(const t of data.trials){
                const b=native!.scenario(t.name);
                expect(t.run.ids.slice(0,6)).toEqual([b.s.registry,b.s.content,b.s.parameters,
                    b.d.initialState,b.d.orderedInputs,b.d.runSeed].map(hash));
                if(t.name==='none')expect(t.run.save).toBe(old.end);
            }
            for(const name of arms.slice(2))await group(name,old);
            verify(data);
        },verify);
},3600000);
