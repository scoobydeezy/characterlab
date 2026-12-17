import {it,expect} from 'vitest';
import {counted,countedSource} from './fixtures/activityCount';
import {activity,dense,span,decoder,type Schedule,type Input,type Contract} from './fixtures/activitySpan';
import {digest,read,receipt,pin} from './fixtures/researchReceipt';

const R9='f8dbe3c3f60cf633b912eba5e5319ed020f025e9754a34978d51dc5de143c5e0';
const archives=['ec17f2425b6f8e296390000105efdf3ae897e697c1448cbbf7b1fbc250b939c9',
    'c7975ae07779a253f2fe990a6195104191014eb9654bbca848cd4cf06d372b15'];
type Run=ReturnType<typeof activity>;
const result=(x:Run)=>({log:x.log,reads:x.reads,state:x.state});
function same(a:unknown,b:unknown,where:string){
    if(JSON.stringify(a)!==JSON.stringify(b))throw Error('R10 '+where+': '+JSON.stringify([a,b]).slice(0,740));
}
const work={goal:'B/1',route:'work'};
const grant=(at:number,decision='new-'+at):Input=>({at,kind:'grant',...work,decision});
const look=(at:number,visible=true):Input=>({at,kind:'look',visible});
const pause=(at:number):Input=>({at,kind:'pause'});
const change=(at:number,value:number):Input=>({at,kind:'rate',value});
const orders=['workFirst','inputFirst'] as const;
const rules=['keep','restart'] as const;

function compare(s:Schedule,split?:number){
    const tick=activity(dense,s),jump=activity(span,s);
    same(result(jump),result(tick),'trajectory');
    if(split!==undefined){
        // An execution prefix is not handed the later interventions.
        const prefix={...s,inputs:s.inputs.filter(x=>x.at<=split)};
        for(const full of [tick,jump]){
            const first=activity(full.mode,prefix,split);
            const tail=activity(full.mode,{...s,inputs:s.inputs.filter(x=>x.at>split)},s.end,first.save);
            same({log:[...first.log,...tail.log],reads:[...first.reads,...tail.reads],save:tail.save},
                {log:full.log,reads:full.reads,save:full.save},'save split');
        }
    }
    return {dense:tick.cost,span:jump.cost,...result(jump)};
}
const completion=(run:ReturnType<typeof compare>)=>run.log.find(v=>v.kind==='complete')?.at??null;
function checks(){
    const base:Schedule={contract:{...work,quota:12,order:'workFirst',onPause:'keep',until:28},
        initial:'old',rate:2,inputs:[],end:30};
    const run=(inputs:Input[],config:Partial<Contract>={},split=4)=>
        compare({...base,contract:{...base.contract,...config},inputs},split);
    const hits=orders.map(order=>[5,6,7].map(at=>completion(run([{kind:'cancel',at}],{order}))));
    expect(hits).toEqual([[null,6,6],[null,null,6]]);
    const resume=[pause(3),look(4),grant(7)];
    const retained=run(resume),lost=run(resume,{onPause:'restart'});
    expect([completion(retained),completion(lost)]).toEqual([10,13]);
    const denied=[look(3,false),look(6,false)];
    const moving=run(denied),stalled=run([change(2,0),...denied,change(7,2)]);
    expect(moving.reads).toEqual(stalled.reads);
    expect([completion(moving),completion(stalled)]).toEqual([6,11]);
    const stale=run([pause(2),{...grant(3),goal:'B/2'} as Input,
        {...grant(4),route:'other'} as Input,look(5),grant(7)]);
    expect(stale.log.map(e=>e.kind)).toEqual(['pause','unbound','unbound','resume','complete']);
    expect(stale.reads[0].seen).toBe(4);
    const noGrant=run([pause(2),change(3,5),look(6)]);
    expect(noGrant.state.end).toBe('expire');
    expect(noGrant.reads[0].seen).toBe(4);
    const early=run([pause(2),grant(7)],{},1);
    expect(completion(early)).toBe(11);
    expect(()=>activity(span,base,30,activity(dense,base,3).save)).toThrow('Foreign');
    expect(()=>activity(span,{...base,contract:{...base.contract,goal:'B/2'}},30,activity(span,base,3).save)).toThrow('Foreign');
    // Same displayed progress, different speed. Same work and zero
    // movement, but a stalled permit can restart on physical recovery.
    const slow=run([look(3),change(3,1)]),fast=run([look(3),change(3,3)]);
    expect(slow.reads).toEqual(fast.reads);
    expect([completion(slow),completion(fast)]).toEqual([9,5]);
    return {hits,retained,lost,moving,stalled,stale,noGrant,early,slow,fast};
}
function finite(){
    const hashes:string[]=[];
    let shifts=0,offers=0,finishes=0;
    for(const quota of [7,12,19])for(const rate of [1,2,3,5])for(const next of [1,3,5])
    for(const onPause of rules)for(const order of orders)for(const offset of [-1,0,1]){
        const t=Math.ceil(quota/rate)+offset;
        const cases:Input[][]=[[pause(t),grant(t+3)],[{at:t,kind:'cancel'}],[],
            [change(t,0),change(t+3,next)],[change(t,next)],[pause(t),change(t+1,next)],
            [pause(t),grant(t),{kind:'cancel',at:t}]];
        for(const [index,signals] of cases.entries()){
            const contract={...work,quota,onPause,order,until:index===2?t:48};
            const inputs=[...signals,look(t),look(t+1,false),look(t+3)];
            const scenario={contract,rate,initial:'first',inputs,end:50};
            const x=compare(scenario,t+1);
            const success=x.log.filter(e=>e.kind==='complete');
            if(success.length>1||x.state.work>quota||x.state.end===null)throw Error('R10 lifecycle');
            finishes+=success.length;
            if(x.span.advances<x.dense.advances)shifts++;
            offers+=x.span.guards;
            hashes.push(digest([scenario,x]));
        }
    }
    return {pairs:hashes.length,hash:digest(hashes),finishes,shifts,offers};
}

// Trace-driven challenges to a separate motor experiment. Only consume
// time, current access and the native decision, never progress or future
// effects. A B decision renews the permit. The other action suspends it.
type Trial={name:string;ids:string[];points:{at:number;access:number[];
    decision?:{chosen:string;output:string;odds:Record<string,string>;mode:number}}[]};
function challenges(){
    const source=read('R9');
    expect(digest(source.data)).toBe(R9);
    const trials=source.data.trials as Trial[];
    return trials.filter(t=>['quiet','fast','missing','cue','hidden','both'].includes(t.name)).flatMap(t=>{
        const decisions=t.points.filter(p=>p.decision);
        expect(decisions.map(p=>p.at)).toEqual([2,4,5,6,7]);
        const first=decisions[0];
        expect([first.access,first.decision!.chosen]).toEqual([[2],'B']);
        const inputs=decisions.slice(1).map(p=>{
            const at=(p.at-2)*4,d=p.decision!;
            if(d.chosen!=='B')return pause(at);
            expect(p.access).toContain(2);
            return grant(at,d.output);
        });
        return rules.map(onPause=>{
            const s:Schedule={contract:{...work,quota:15,onPause,order:'workFirst',until:24},
                inputs,rate:1,initial:first.decision!.output,end:24};
            const run=compare(s,9);
            same(compare(s),run,'repeat');
            return {name:t.name,onPause,source:t.ids[6],commands:inputs,finish:completion(run),run};
        });
    });
}
function costs(){
    return [0,1,6,119].map(n=>{
        const inputs:Input[]=Array.from({length:n},(_,i)=>look(Math.floor((i+1)*120/(n+1))));
        const s:Schedule={contract:{...work,quota:120,order:'workFirst',onPause:'keep',until:120},
            rate:1,initial:'read',inputs,end:120};
        const x=compare(s,61);
        expect(x.reads.map(v=>v.seen)).toEqual(inputs.map(i=>i.at));
        expect(completion(x)).toBe(120);
        const a=activity(span,s,61),b=activity(span,s,120,a.save);
        return {looks:n,dense:x.dense,span:x.span,history:x.log.length,
            splitAdvances:a.cost.advances+b.cost.advances,splitWakes:a.cost.wakes+b.cost.wakes};
    });
}
const data={dense,span,decoder,source:R9,archives,step:'init',
    native:[] as ReturnType<typeof counted>,controls:undefined as ReturnType<typeof checks>|undefined,
    grid:undefined as ReturnType<typeof finite>|undefined,challenge:[] as ReturnType<typeof challenges>,
    cost:[] as ReturnType<typeof costs>};
function verify(r:typeof data){
    expect([r.dense,r.span,r.decoder,r.source,r.archives]).toEqual([dense,span,decoder,R9,archives]);
    const sample=(name:string)=>r.native.find(x=>x.name===name)!;
    expect(r.native).toHaveLength(9);
    expect(sample('main').end[1]).toEqual({status:'Fulfilled',known:3,physical:3});
    expect(sample('shortWeak').views.map(v=>v[1]?.received)).toEqual([0,1,2,2,3,3,3,3]);
    for(const [p,q] of [['trueReceipt','falseReceipt'],['missingReceipt','hiddenBlocked']]){
        expect(sample(p).known).toBe(sample(q).known);
        expect(sample(p).end[1].physical).not.toBe(sample(q).end[1].physical);
    }
    expect(sample('cancelLong').end[1].status).toBe('Cancelled');
    expect(sample('deniedAdoption').views.flat().every(v=>v===null)).toBe(true);
    expect(sample('blockedLong').end[1].status).toBe('DeadlineMissed');
    expect(r.grid?.pairs).toBe(3024);
    expect(r.controls?.hits).toEqual([[null,6,6],[null,null,6]]);
    expect(r.challenge).toHaveLength(12);
    for(const x of r.challenge){
        const interrupted=['missing','cue','both'].includes(x.name);
        expect(x.finish).toBe(interrupted?x.onPause==='keep'?19:null:15);
        expect(x.run.log.some(e=>e.kind==='pause')).toBe(interrupted);
    }
    expect(r.cost.map(x=>x.span.advances)).toEqual([1,2,7,120]);
    expect(r.cost.every(x=>x.dense.advances===120&&x.history===1)).toBe(true);
    expect(r.step).toBe('done');
}
it('R10 ongoing intention, earned progress and interruption boundaries',async()=>{
    await receipt('R10',['src/test/characterOngoingActivity.test.ts',
        'src/test/fixtures/activitySpan.ts','src/test/fixtures/activityCount.ts',
        'src/assembled/countedGoal.ts','src/assembled/countedGoalExecution.ts',
        'src/assembled/codecs.ts','src/test/characterSustainedWork.test.ts'],data,async()=>{
        data.step='native';
        expect([527,528].map(i=>pin(countedSource(i)))).toEqual(archives);
        data.native=counted();
        data.step='boundaries';
        data.controls=checks();
        data.step='grid';
        data.grid=finite();
        data.step='challenges';
        data.challenge=challenges();
        data.step='costs';
        data.cost=costs();
        data.step='done';
        verify(data);
    },verify);
},240000);
