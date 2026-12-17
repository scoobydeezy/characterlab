import {expect,it} from 'vitest';
// @ts-expect-error Native evidence IO.
import {readFileSync} from 'node:fs';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun} from '../assembled/character';
import {receivingRecord as rec,decodeCognitive as decode} from '../assembled/codecs';
import {dataField as f,dataItems,dataKey as key,dataUnsigned as uint,dataText as txt,dataIdentity} from '../campaign2/canonicalData';
import {readQ} from '../campaign2/cognitiveMath';
import {canonicalEncode as enc,list,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {restoreAuthoritativeState} from '../substrate/state';
import {countProgress,countWorld,countPath,countStatus} from '../assembled/countedGoal';
import {WORK} from '../assembled/workMaintenance';
import {NEED} from '../assembled/need';
import {PRIORITY_MOTIVE} from '../assembled/priority';
import {receipt,collecting,read,digest,hash,pin} from './fixtures/researchReceipt';
import {traceCosts} from './fixtures/reductionObservation';
import type {Arm} from './fixtures/interruptionTiming';

const native=collecting('R12')?await import('./fixtures/interruptionTiming'):undefined;
const source='7c66933f69a4f80e83b640bd8f35e64b218749ec7f803b144819f0da9e7a21b1';
const archive='docs/planning/ASSEMBLED_CHARACTER_M527_EVIDENCE.json';
const rows=(v:V)=>dataItems(v,'list');
const tag=(v:V)=>typeof v!=='boolean'&&v.kind==='list'&&typeof v.items[0]==='object'&&
    v.items[0].kind==='text'?v.items[0].value:'';
const is=(v:V,n:bigint)=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===n;
const ratio=(v:V)=>{const q=readQ(v);return q.numerator+'/'+q.denominator;};
const route=(v:V)=>{
    const id=txt(dataIdentity(f(rec(v,395n),2n)).payload);
    if(id==='definition/protocol-contact-one')return 'A';
    if(id==='definition/protocol-contact-two')return 'B';
    throw Error('unknown route');
};
function decision(v:V){
    const d=rec(v,409n),ctx=rec(f(d,3n),408n),out=rec(f(d,4n),419n);
    const result=uint(f(out,1n))===3n?rec(f(out,2n),420n):undefined;
    const options=rows(f(rec(f(rec(f(ctx,2n),403n),2n),398n),3n)).map(x=>f(rec(x,397n),1n));
    // Only a shadow comparison of the effective operands. A matching
    // profile cannot license copying a decision, support or outcome.
    const dice=rows(f(ctx,3n)).map(x=>{
        const n=rec(x,407n);
        return list([1n,4n,5n,6n,8n,9n,10n].map(i=>f(n,i)));
    });
    const profile=hash(enc(list([list(options),list(dice)])));
    const odds:Record<string,string>={};
    if(result)for(const r of rows(f(result,2n))){
        const row=rec(r,421n);
        odds[route(f(row,1n))]=ratio(f(row,2n));
    }
    return {profile,options:options.map(route),odds,chosen:result?route(f(result,1n)):'none',
        mode:result?Number(uint(f(result,8n))):0,rolls:result?rows(f(result,9n)).length:0,
        reasons:dice.map(x=>route(f(rec(rows(x)[0],404n),1n))),output:hash(enc(v))};
}
type Actor=Awaited<ReturnType<typeof createCharacterRun>>;
function point(a:Actor,offset:number){
    const s=a.snapshot(),os=rows(decode(s.outputs)),out=os.slice(offset);
    const state=restoreAuthoritativeState(decode(s.state));
    const goal=(k:V)=>{
        const status=state.read(countStatus(k)).value;
        return {status:status?Number(uint(f(rec(status,372n),1n))):0,
            known:Number(countProgress(state.read(countPath(k)).value).count),
            actual:Number(countWorld(state.read(countPath(k,true)).value).count)};
    };
    const report=(name:string)=>out.filter(x=>tag(x)===name).map(rows);
    const need=report(NEED)[0],p=report(PRIORITY_MOTIVE)[0];
    const motives=p?rows(p[2]).map(x=>{
        const row=rows(x),urgency=rows(row[2])[0];
        return {task:key(row[0])===key(native!.taskA)?'A':'B',urgency:urgency?ratio(urgency):null,
            value:ratio(row[3])};
    }):[];
    const w=report(WORK).find(x=>x.length===10);
    const d=out.find(x=>is(x,409n));
    return {at:Number(s.clock),A:goal(native!.taskA),B:goal(native!.taskB),motives,
        pressure:need?(txt(need[2])==='Positive'?ratio(need[3]):txt(need[2])):null,
        access:w?rows(w[4]).map(x=>Number(uint(x))):[],choice:d?decision(d):undefined,
        outputs:os.length,hashes:[s.state,s.outputs,s.trace,a.decisionHistory()].map(hash)};
}

type Point=ReturnType<typeof point>;
type Trial={name:Arm;ids:string[];points:Point[];save?:string;restored:Point[];split?:string;
    draws?:{at:number;entries:unknown[]}[];events?:number;traces?:number;repeats:number[];wrong:number[]};
const data={source,trials:[] as Trial[],baseline:[] as {at:number;known:number;pressure:string|null;
    choice?:{chosen:string;odds:Record<string,string>}}[],ids:[] as string[]};
const names:Arm[]=['before','normal','zero','unknown'];
async function run(name:Arm){
    const {s,d}=native!.prepare(name);
    const t:Trial={name,ids:[s.registry,s.content,s.parameters,d.initialState,d.orderedInputs,d.runSeed].map(hash),
        points:[],restored:[],repeats:[],wrong:[]};
    data.trials.push(t);
    const m=await prepareCharacterModel(s);
    const actor=await createCharacterRun(m,d);
    t.ids.push(hash(actor.runIdentity()));
    let split:Uint8Array|undefined;
    async function through(a:Actor,start:number){
        let offset=rows(decode(a.snapshot().outputs)).length;
        for(let at=start;at<=8;at++){
            expect(await a.settleNextInstant()).toBe(true);
            const p=point(a,offset);
            expect(p.at).toBe(at);
            offset=p.outputs;
            if(start===1){
                t.points.push(p);
                if(at===3&&name==='unknown'){split=a.save();t.split=hash(split);}
            }else{
                t.restored.push(p);
                expect(p).toEqual(t.points[at-1]);
            }
        }
        expect(a.diagnostic()).toBeUndefined();
    }
    await through(actor,1);
    t.save=hash(actor.save());
    if(name==='normal'){
        const original=JSON.parse(readFileSync(archive,'utf8'))['HorizonRelative/shortWeak'];
        expect([t.ids[0],t.ids[4]]).toEqual([original.registry.hash,original.source.hash]);
        for(const [i,p] of t.points.entries()){
            const old=original.ticks[i];
            expect(p.choice?.output).toEqual(old.decisions[0]?.bytes);
            expect([p.A.known,p.B.known]).toEqual(old.after.map((x:{progress:number})=>x.progress));
        }
    }
    const trace=actor.snapshot().trace,costs=[...(await traceCosts(trace))];
    t.traces=rows(decode(trace)).length;
    t.events=costs.flatMap(([,c])=>Object.values(c.events)).reduce((a,b)=>a+b,0);
    t.draws=costs.filter(([,c])=>c.draws.length).map(([at,c])=>({at:Number(at),entries:c.draws}));
    if(split){
        const resume=await restorePreparedCharacterRun(m,{initialState:d.initialState,orderedInputs:d.orderedInputs,save:split});
        expect([hash(resume.runIdentity()),hash(resume.save())]).toEqual([t.ids[6],t.split]);
        await through(resume,4);
        expect(hash(resume.save())).toBe(t.save);
    }
    let prior:Point['choice'];
    for(const p of t.points)if(p.choice){
        const x=p.choice;
        if(prior&&prior.chosen!=='none'&&prior.profile===x.profile){
            t.repeats.push(p.at);
            if(prior.chosen!==x.chosen)t.wrong.push(p.at);
        }
        prior=x;
    }
    console.info('R12',name,t.points.map(p=>[p.at,p.choice?.chosen,p.B.known,p.choice?.odds.B].join('/')).join(' '),t.wrong);
}
function verify(r:typeof data){
    expect(r.source).toBe(source);
    expect(r.trials.map(x=>x.name)).toEqual(names);
    const [pre,normal,zero,unknown]=r.trials;
    expect(pre.ids.slice(0,4)).toEqual(r.ids.slice(0,4));
    expect(pre.ids[5]).toBe(r.ids[5]);
    expect(pre.ids[4]).not.toBe(r.ids[4]);
    expect([pre.points[3].pressure,r.baseline[3].pressure]).toEqual(['Unavailable','Unavailable']);
    expect([pre.points[3].B.known,r.baseline[3].known]).toEqual([2,2]);
    expect([pre.points[4].pressure,r.baseline[4].pressure]).toEqual(['KnownZero','7/60']);
    expect([pre.points[4].choice?.chosen,r.baseline[4].choice?.chosen]).toEqual(['B','A']);
    expect([pre.points[4].B.known,r.baseline[4].known,r.baseline[5].known]).toEqual([3,2,3]);
    expect([pre.points[6].pressure,r.baseline[6].pressure]).toEqual(['1/20','1/20']);
    for(const t of [normal,zero,unknown]){
        expect([t.ids[0],t.ids[3],t.ids[5]]).toEqual([normal.ids[0],normal.ids[3],normal.ids[5]]);
        expect(t.points.slice(1,3).map(p=>p.choice?.chosen)).toEqual(['B','B']);
        const before=t.points[2],p=t.points[3];
        expect([before.A.status,before.B.status,before.B.known]).toEqual([1,1,2]);
        expect(p.access).toEqual([1,2]);
        expect(p.motives.map(x=>x.task).sort()).toEqual(['A','B']);
        expect(p.motives.find(x=>x.task==='B')?.value).toBe('1/4');
        expect(p.choice?.reasons).toContain('B');
    }
    expect([normal,zero,unknown].map(t=>t.points[3].motives.find(m=>m.task==='A'))).toEqual([
        {task:'A',urgency:'1/1',value:'1/4'},{task:'A',urgency:'0/1',value:'1/8'},
        {task:'A',urgency:null,value:'0/1'}]);
    for(const t of [normal,zero]){
        expect(t.points[3].choice?.reasons).toContain('A');
        expect(t.points[3].choice?.chosen).toBe('A');
        expect(t.points[4].B.known).toBe(3);
        expect(t.points[3].A.status).toBe(2);
    }
    expect(unknown.points[3].choice?.reasons).not.toContain('A');
    expect(unknown.points[3].choice?.chosen).toBe('B');
    expect([unknown.points[3].B.known,unknown.points[4].A.status]).toEqual([3,3]);
    expect(unknown.restored).toEqual(unknown.points.slice(3));
}
it('R12 first actual interruption and retained competition',async()=>{
    await receipt('R12',['src/test/characterInterruptionTiming.test.ts','src/test/temporalGoalFixtures.ts',
        ...['interruptionTiming','interruptScenario','sustainedWork','assembledTemporalOriginal','assembledHabitFinal',
            'assembledProspectionCarry','reductionObservation'].map(n=>'src/test/fixtures/'+n+'.ts'),
        ...['priorityExecution','priority','countedGoalExecution','body','execution','arbitration','random']
            .map(n=>'src/assembled/'+n+'.ts')],data,async()=>{
        expect(pin(archive)).toBe('ec17f2425b6f8e296390000105efdf3ae897e697c1448cbbf7b1fbc250b939c9');
        const old=read('R11').data;
        expect(digest(old)).toBe(source);
        const earlier=old.trials.find((t:{mode:string;name:string})=>t.mode==='full'&&t.name==='early').run;
        data.ids=earlier.ids;
        data.baseline=earlier.points.map((p:typeof data.baseline[number])=>({
            at:p.at,known:p.known,pressure:p.pressure,choice:p.choice&&{chosen:p.choice.chosen,odds:p.choice.odds}}));
        for(const name of names)await run(name);
        verify(data);
    },verify);
},2400000);
