import {it,expect} from 'vitest';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun} from '../assembled/character';
import {receivingRecord as rec,decodeCognitive as decode} from '../assembled/codecs';
import {dataItems,dataField as f,dataUnsigned as uint,dataKey as key,dataText as txt,dataIdentity} from '../campaign2/canonicalData';
import {readQ} from '../campaign2/cognitiveMath';
import {ExactRational as Q} from '../substrate/exactMath';
import {type CanonicalValue as V,canonicalEncode as enc} from '../substrate/canonicalEncoding';
import {restoreAuthoritativeState} from '../substrate/state';
import {countStatus,countPath,countProgress,countWorld} from '../assembled/countedGoal';
import {NEED} from '../assembled/need';
import {WORK} from '../assembled/workMaintenance';
import {calibratedReserve,BODY_SELECTION_REPORT} from '../assembled/body';
import {materializeReserve,reserveBin,deficitPressure,replenishReserve} from '../campaign3/embodiedMath';
import {collecting,receipt,hash} from './fixtures/researchReceipt';
import {traceCosts} from './fixtures/reductionObservation';
import {inspect} from './fixtures/taskFocus';
import {firstPossible,decodeStatus,version,decoder,type Anchor} from './fixtures/pressureWake';
import type {Arm} from './fixtures/sustainedWork';

// Old source fixtures register tests. Only load when recording at collection time.
const native=collecting('R9')?await import('./fixtures/sustainedWork'):undefined;
const rows=(v:V)=>dataItems(v,'list');
const is=(v:V,type:bigint)=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===type;
const tag=(v:V)=>typeof v!=='boolean'&&v.kind==='list'&&typeof v.items[0]==='object'&&
    v.items[0].kind==='text'?v.items[0].value:'';
const ratio=(v:V)=>{const x=readQ(v);return x.numerator+'/'+x.denominator;};
const q=(n:number,d=1)=>Q.of(BigInt(n),BigInt(d));
function dense(a:Anchor,at:bigint){
    const x=materializeReserve(a.reserve,a.at,a.capacity,a.rate,at);
    const sensor=calibratedReserve(x,a.capacity,a.bias);
    const bin=reserveBin(sensor.level,a.capacity,a.width);
    return deficitPressure(bin.upper,a.threshold).numerator>0n;
}
function grid(){
    let anchors=0,observations=0,positive=0,splits=0;
    for(const reserve of [q(0),q(59),q(60),q(65),q(100)])
    for(const rate of [q(0),q(1,2),q(5,2),q(4,3)])
    for(const width of [q(1),q(5),q(25)])
    for(const threshold of [q(1),q(60),q(121,2),q(100)])
    for(const bias of [-1000n,-50n,0n,50n,1000n]){
        const a={at:0n,reserve,rate,width,capacity:q(100),threshold,bias};
        const first=firstPossible(version,a);
        anchors++;
        for(let at=0n;at<=16n;at++){
            const full=dense(a,at);
            if(full!==(first!==undefined&&first<=at))throw Error('R9 bin mismatch '+anchors+'/'+at);
            observations++;
            if(full)positive++;
        }
        const split=7n,after=firstPossible(version,{...a,at:split,
            reserve:materializeReserve(reserve,0n,a.capacity,rate,split)});
        expect(after).toBe(first!==undefined&&first<split?split:first);
        splits++;
    }
    const a={at:0n,reserve:q(65),capacity:q(100),width:q(1),rate:q(2),threshold:q(60),bias:0n};
    const first=firstPossible(version,a);
    expect([first,dense(a,3n),dense(a,4n)]).toEqual([4n,false,true]);
    const at=3n,level=materializeReserve(a.reserve,0n,a.capacity,a.rate,at);
    const fresh={...a,at,reserve:replenishReserve(level,a.capacity,q(6)).after};
    const delayed=firstPossible(version,fresh);
    expect([delayed,dense(fresh,4n),dense(fresh,7n)]).toEqual([7n,false,true]);
    return {anchors,observations,positive,splits,before:Number(first),after:Number(delayed)};
}
function action(v:V){
    const name=txt(dataIdentity(f(rec(v,395n),2n)).payload);
    if(name==='definition/protocol-contact-two')return 'B';
    if(name==='definition/protocol-contact-one')return 'A';
    throw Error('Unexpected action');
}
function goal(state:ReturnType<typeof restoreAuthoritativeState>,task:V){
    const entry=state.read(countStatus(task)).value;
    return {status:entry?Number(uint(f(rec(entry,372n),1n))):0,
        known:Number(countProgress(state.read(countPath(task)).value).count),
        actual:Number(countWorld(state.read(countPath(task,true)).value).count)};
}
function choice(v:V,dice:V,priorWork:boolean,need:string){
    const d=rec(v,409n),ctx=rec(f(d,3n),408n),raw=rec(f(ctx,2n),403n);
    // Only fresh admitted operands, prior acknowledged work and a still
    // accessible task may authorize continuation. Never read physical progress.
    const x=inspect(raw,dice),sure=x.proof?action(x.proof.actions[x.proof.owner]):undefined;
    const options=rows(f(rec(f(raw,2n),398n),3n));
    const route=options.length===1&&dataItems(f(rec(options[0],397n),2n),'set')
        .some(v=>key(f(rec(v,396n),1n))===key(native!.taskB));
    const carry=priorWork&&route&&need==='KnownZero'&&sure==='B';
    const outcome=rec(f(d,4n),419n),status=Number(uint(f(outcome,1n)));
    const data=status===3?rec(f(outcome,2n),420n):undefined;
    const odds:Record<string,string>={};
    if(data)for(const p of rows(f(data,2n))){
        const item=rec(p,421n);
        odds[action(f(item,1n))]=ratio(f(item,2n));
    }
    const chosen=data?action(f(data,1n)):'none',mode=data?Number(uint(f(data,8n))):0;
    const rolls=data?rows(f(data,9n)).length:0;
    if(sure)expect([chosen,mode,rolls,odds[sure]]).toEqual([sure,1,0,'1/1']);
    return {chosen,mode,rolls,odds,status,carry,route,sure,probe:x.path,visited:x.visited,
        descriptions:x.descriptions,reasons:rows(f(ctx,3n)).length,bodyReasons:rows(f(raw,7n)).length,
        context:hash(enc(ctx)),output:hash(enc(v))};
}

type Actor=Awaited<ReturnType<typeof createCharacterRun>>;
function point(actor:Actor,offset:number,first:bigint|undefined,dice:V,priorWork:boolean){
    const s=actor.snapshot(),at=Number(s.clock),out=rows(decode(s.outputs)),fresh=out.slice(offset);
    const state=restoreAuthoritativeState(decode(s.state));
    const selection=fresh.find(x=>tag(x)===BODY_SELECTION_REPORT),sample=fresh.find(x=>is(x,461n));
    const selected=!!selection&&txt(rows(selection)[4])==='Selected';
    const upper=sample?f(rec(f(rec(sample,461n),5n),462n),2n):undefined;
    const predicted=decodeStatus(decoder,first,s.clock,selected);
    if(selected){
        expect(upper).toBeDefined();
        expect(predicted).toBe(readQ(upper!).compare(q(60))<0?'Positive':'KnownZero');
    }
    const need=fresh.find(x=>tag(x)===NEED),status=need?txt(rows(need)[2]):'NoOpportunity';
    const w=fresh.find(x=>tag(x)===WORK&&rows(x).length===10);
    const access=w?rows(rows(w)[4]).map(i=>Number(uint(i))):[];
    const ds=fresh.filter(x=>is(x,409n));
    expect(ds.length).toBe(need?1:0);
    if(need)expect(status).toBe(predicted);
    const decision=ds.length?choice(ds[0],dice,priorWork,status):undefined;
    const A=goal(state,native!.taskA),B=goal(state,native!.taskB);
    return {at,A,B,access,selected,upper:upper?ratio(upper):null,predicted,status,
        pressure:status==='Positive'?ratio(rows(need!)[3]):null,decision,
        attempts:fresh.filter(x=>is(x,432n)).length,executions:fresh.filter(x=>is(x,433n)).length,
        outputs:out.length,hashes:[s.state,s.outputs,s.trace,actor.decisionHistory()].map(hash)};
}
type Point=ReturnType<typeof point>;
type Trial={name:Arm;points:Point[];restored:Point[];ids:string[];first:number;save?:string;end?:string;
    events?:number;draws?:number;trace?:number};
const arms:Arm[]=['quiet','fast','missing','cue','hidden','both','blocked','unheard'];
const data={version,decoder,trials:[] as Trial[],math:undefined as ReturnType<typeof grid>|undefined};
async function run(name:Arm){
    const b=native!.setup(name),{s,d,dice,anchor}=b;
    const first=firstPossible(version,anchor);
    const t:Trial={name,points:[],restored:[],first:Number(first),
        ids:[s.registry,s.content,s.parameters,d.initialState,d.orderedInputs,d.runSeed].map(hash)};
    data.trials.push(t);
    const model=await prepareCharacterModel(s),actor=await createCharacterRun(model,d);
    t.ids.push(hash(actor.runIdentity()));
    let split:Uint8Array|undefined;
    async function through(a:Actor,points:Point[],prior:Point[]){
        let offset=rows(decode(a.snapshot().outputs)).length;
        // A gap contains no phantom work. Carry only a received success,
        // until the next decision opportunity. This flag is diagnostic.
        const saved=restoreAuthoritativeState(decode(a.snapshot().state));
        const progress=countProgress(saved.read(countPath(native!.taskB)).value);
        let known=Number(progress.count);
        let acknowledged=known===1&&uint(rows(progress.receipts[0])[1])===2n&&
            uint(f(rec(saved.read(countStatus(native!.taskB)).value!,372n),1n))===1n;
        const source=saved.entries().find(e=>e.path.rootStateTypeId===455n&&e.path.fieldId===1n)!;
        const reserve=rec(source.value,454n),time=f(reserve,2n);
        if(typeof time==='boolean'||time.kind!=='signed')throw Error('Anchor time');
        const alarm=firstPossible(version,{...anchor,reserve:readQ(f(reserve,1n)),at:time.value});
        expect(alarm).toBe(first);
        for(let at=prior.length+1;at<=8;at++){
            expect(await a.settleNextInstant()).toBe(true);
            const p=point(a,offset,alarm,dice,acknowledged);
            points.push(p);
            expect(p.at).toBe(at);
            if(p.decision)acknowledged=p.decision.chosen==='B'&&p.B.known>known&&p.B.status===1;
            if(p.B.status!==1)acknowledged=false;
            known=p.B.known;
            offset=p.outputs;
            if(at===2)expect([p.B.known,p.B.actual,p.decision?.chosen,p.status]).toEqual([1,1,'B','KnownZero']);
            if(at===3&&name==='both'){split=a.save();t.save=hash(split);}
            if(prior.length)expect(p).toEqual(t.points[at-1]);
        }
        expect(a.diagnostic()).toBeUndefined();
    }
    await through(actor,t.points,[]);
    t.end=hash(actor.save());
    const trace=actor.snapshot().trace,costs=[...(await traceCosts(trace)).values()];
    t.trace=rows(decode(trace)).length;
    t.events=costs.flatMap(x=>Object.values(x.events)).reduce((a,b)=>a+b,0);
    t.draws=costs.reduce((n,c)=>n+c.draws.length+c.otherDrawRecords,0);
    if(split){
        const resume=await restorePreparedCharacterRun(model,{initialState:d.initialState,
            orderedInputs:d.orderedInputs,save:split});
        expect([hash(resume.runIdentity()),hash(resume.save())]).toEqual([t.ids.at(-1),t.save]);
        await through(resume,t.restored,t.points.slice(0,3));
        expect(hash(resume.save())).toBe(t.end);
    }
    console.info('R9',name,t.points.map(p=>[p.at,p.decision?.chosen,p.B.known,p.status].join('/')).join(' '));
}
function verify(r:typeof data){
    expect([r.version,r.decoder,r.trials.map(t=>t.name)]).toEqual([version,decoder,arms]);
    expect(r.math).toMatchObject({anchors:1200,observations:20400,splits:1200,before:4,after:7});
    const at=(name:Arm,n:number)=>r.trials.find(t=>t.name===name)!.points[n-1];
    for(const t of r.trials){
        expect(t.points).toHaveLength(8);
        expect(t.points.filter(p=>p.decision).map(p=>p.at)).toEqual([2,4,5,6,7]);
        const start=at(t.name,2),gap=at(t.name,3);
        expect([start.A.status,start.B.status,start.B.actual,start.B.known,start.access,start.status,
            start.decision?.chosen]).toEqual([1,1,1,1,[2],'KnownZero','B']);
        expect([gap.B,gap.attempts,gap.executions,gap.selected]).toEqual([start.B,0,0,true]);
        expect(t.points.filter(p=>p.decision).every(p=>p.attempts===p.executions&&
            p.attempts===Number(p.decision?.status===3))).toBe(true);
    }
    const both=r.trials.find(t=>t.name==='both')!;
    expect(both.restored).toEqual(both.points.slice(3));
    for(const name of ['quiet','fast','missing','cue','hidden','both','blocked','unheard'] as const){
        const p=at(name,4),fast=['fast','missing','both'].includes(name);
        expect(at(name,3).predicted).toBe(fast?'Positive':'KnownZero');
        expect(p.status).toBe(name==='missing'?'Unavailable':fast?'Positive':'KnownZero');
        expect(p.access).toEqual(['cue','both'].includes(name)?[1]:[2]);
        expect(p.decision?.bodyReasons).toBe(p.status==='Positive'?1:0);
    }
    expect(Object.keys(at('fast',4).decision!.odds).sort()).toEqual(['A','B']);
    expect(at('quiet',4).decision?.carry).toBe(true);
    expect(at('quiet',5).B).toEqual({actual:3,known:3,status:2});
    expect(at('quiet',6).decision?.chosen).toBe('none');
    expect(at('cue',4).decision?.chosen).toBe('A');
    expect(at('cue',5).decision?.chosen).toBe('B');
    expect(at('cue',6).B).toEqual({actual:3,known:3,status:2});
    expect(at('blocked',4).B).toEqual({status:1,actual:1,known:1});
    expect(at('unheard',4).B).toEqual({status:1,actual:2,known:1});
    for(const name of ['blocked','unheard','hidden'] as const){
        const p=at(name,4),base=at('quiet',4);
        expect([p.decision?.chosen,p.decision?.odds,p.access]).toEqual([base.decision?.chosen,base.decision?.odds,base.access]);
    }
}
it('R9 sustained counted work across a gap, pressure, interruption and return',async()=>{
    await receipt('R9',['src/test/characterSustainedWork.test.ts','src/test/temporalGoalFixtures.ts',
        ...['pressureWake','sustainedWork','taskFocus','assembledTemporalOriginal','assembledCountedGoal',
            'assembledProspectionCarry','assembledHabitFinal','reductionObservation'].map(n=>'src/test/fixtures/'+n+'.ts'),
        ...['execution','workMaintenance','need','countedGoal','body','model','reasons'].map(n=>'src/assembled/'+n+'.ts'),
        'src/campaign3/embodiedMath.ts'],data,async()=>{
        data.math=grid();
        for(const arm of arms)await run(arm);
        verify(data);
    },verify);
},3600000);
