import {it,expect,vi} from 'vitest';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun,characterModelIdentity} from '../assembled/character';
import {receipt,hash,digest,pin,read,collecting} from './fixtures/researchReceipt';
import {install,review,version,decoder,veto} from './fixtures/reconsideration';
import {failureRank,full} from './fixtures/contextRank';
import {recent} from './fixtures/alternativeEvidence';
import {situation} from './fixtures/temptation';
import {traceCosts} from './fixtures/reductionObservation';

const native=collecting('R22')?await import('./fixtures/returnJourney'):undefined;
const files=['src/test/characterReconsideration.test.ts',...['reconsideration','habitAccess','combinedIntent',
    'alternativeEvidence','contextRank','routeSwitch','temptation','returnJourney'].map(n=>'src/test/fixtures/'+n+'.ts')];
const jobs=['rare','return','resume','denied','again','recent','high'] as const;
type Case=typeof jobs[number];
type Tick=ReturnType<ReturnType<typeof install>['drain']>;
type Point={at:number;outputs:string;state:string;trace:string;decisions:string};
type Trial={name:Case;identity:string;run:string;points:Point[];active:number[];checks:Tick['checks'];
    access:Tick['access'];guards:Tick['guards'];probes:Tick['probes'];events?:number;draws?:number;
    save?:string;player?:string;decoded?:boolean};
type Split={identity:string;hash:string;bytes:Uint8Array};
const routes=read('R19'),offers=read('R20'),access=read('R21');
const result={version,decoder,policy:veto,runs:[] as Trial[]};
const offer=(n:Case)=>n==='recent'||n==='high';
const ref=(name:Case)=>offer(name)?
    offers.data.runs.find((x:{experience:string;arm:number;mode:string})=>x.arm===0&&x.experience===name&&x.mode==='combined'):
    routes.data.runs.find((x:{name:string;policy:string;stage:string})=>x.name===(name==='resume'?'return':name)&&
        x.policy===veto&&x.stage===(name==='resume'?'resume':'primary'));

async function run(name:Case,prior?:Split){
    const {source,input}=name==='recent'||name==='high'?await situation(0,name):(()=>{
        const {s,d}=native!.inputs(name==='resume'?'return':name);
        return {source:s,input:d};
    })();
    const model=await prepareCharacterModel(source),key=hash(characterModelIdentity(model)),r=ref(name);
    const inputs=[input.initialState,input.orderedInputs,input.runSeed].map(hash);
    expect(inputs).toEqual(r.inputs.slice(-3));
    if(offer(name))expect(key).toBe(r.model);
    else expect([source.registry,source.content,source.parameters].map(hash)).toEqual(r.inputs.slice(0,3));
    const end=offer(name)?13:11;
    const identity=digest([key,inputs,version,veto,decoder,files.map(pin)]);
    const t:Trial={name,identity,run:'',points:[],active:[],checks:[],access:[],guards:[],probes:[]};
    result.runs.push(t);
    let split:Split|undefined;
    try{
        const adapter=install(version,source.registry,end,veto);
        if(prior&&(identity!==prior.identity||hash(prior.bytes)!==prior.hash))throw Error('foreign split');
        const actor=prior?await restorePreparedCharacterRun(model,{initialState:input.initialState,
            orderedInputs:input.orderedInputs,save:prior.bytes}):await createCharacterRun(model,input);
        if(prior)expect(hash(actor.save())).toBe(prior.hash);
        adapter.drain();
        t.run=hash(actor.runIdentity());
        for(const p of r.points){
            expect(await actor.settleNextInstant()).toBe(true);
            const s=actor.snapshot(),at=Number(s.clock);
            const point={at,state:hash(s.state),outputs:hash(s.outputs),trace:hash(s.trace),decisions:hash(actor.decisionHistory())};
            t.points.push(point);
            const delta=adapter.drain();
            expect(delta.steps).toHaveLength(1);
            expect(delta.checks.length).toBe(delta.work['E7.calls']??0);
            t.active.push(delta.steps[0].state.records);t.checks.push(...delta.checks);
            t.access.push(...delta.access);t.guards.push(...delta.guards);t.probes.push(...delta.probes);
            expect(point).toEqual({at:p.at,state:p.state,outputs:p.outputs,trace:p.trace,decisions:p.history??p.decisions});
            if(!offer(name))expect([hash(actor.save()),hash(actor.decisionPresentation())]).toEqual([p.save,p.player]);
            if(at===9&&name==='return'){
                const bytes=actor.save();
                split={identity,bytes,hash:hash(bytes)};
            }
        }
        expect(actor.diagnostic()).toBeUndefined();
        const s=actor.snapshot(),views=adapter.views(t.run,s.state);
        t.save=hash(actor.save());t.player=hash(actor.decisionPresentation());
        expect([hash(views.player.bytes),hash(views.history.bytes)]).toEqual([t.player,t.points.at(-1)!.decisions]);
        t.decoded=true;
        const costs=[...await traceCosts(s.trace)];
        t.events=costs.flatMap(([,c])=>Object.values(c.events)).reduce((a,b)=>a+b,0);
        const draws=costs.flatMap(([at,c])=>c.draws.map(d=>({at,...d})));
        if(offer(name))expect(draws).toEqual(r.draws);
        t.draws=draws.length;
    }finally{vi.restoreAllMocks();}
    return split;
}
function check(t:Trial,i:number){
    const name=jobs[i],r=ref(name),last=r.points.at(-1);
    expect([t.name,t.run,t.save,t.player,t.active,t.draws,t.events,t.decoded])
        .toEqual([name,r.run,r.save??last.save,r.player??last.player,r.active,offer(name)?r.draws.length:r.draws,r.events,true]);
    expect(t.points).toEqual(r.points.map((p:Point&{history?:string})=>({
        at:p.at,state:p.state,outputs:p.outputs,trace:p.trace,decisions:p.history??p.decisions})));
    expect(t.checks.filter(x=>x.review?.early)).toHaveLength(Number(name==='rare'));
    expect(t.checks.filter(x=>x.review?.blocked)).toHaveLength(Number(name==='return'||name==='resume'));
    if(offer(name)){
        const old=access.data.runs.find((x:{arm:number;experience:string})=>x.arm===0&&x.experience===name);
        expect(t.access).toEqual(old.access);
    }
}

it('R22 runs learned access and plan review under a single selection',async()=>{
    let tested=0;
    for(let n=0;n<=8;n++)for(let mask=0;mask<4**n;mask++){
        const rows=Array.from({length:n},(_,i)=>({at:BigInt(i+1),route:(mask>>(2*i))&1,success:!!(mask&(2<<(2*i)))}));
        for(const prior of [0,1]){
            const unusual=failureRank(full,prior,1n,rows)?.status==='unusual';
            const blocked=unusual&&recent(1-prior,rows).reject;
            const f=review(prior,1n,rows);
            if(unusual!==f.unusual||blocked!==f.blocked||f.early!==(unusual&&!blocked))throw Error('review mismatch');
            tested++;
        }
    }
    expect(tested).toBe(174762);
    expect([routes,offers,access].map(x=>digest(x.data))).toEqual([
        '09cd38672e1ce525e1bcad551ce7a49355b5daaff762368b43462b658e2cc9df',
        'e656a489f57eb64add82f6c483cdec479853cc421e3ab6f305bd9bc69129c354',
        '4d686fcb08fa34b54411d0d8e67f644867d501012bdc64476d3e92f5a77f5874']);
    for(const source of [routes,offers,access])for(const [p,h] of Object.entries(source.header.sources))expect(pin(p)).toBe(h);
    await receipt('R22',files,result,async()=>{
        let split:Split|undefined;
        for(const [i,name] of jobs.entries()){
            if(name==='resume'&&!split)throw Error('missing save');
            split=await run(name,name==='resume'?split:undefined);
            check(result.runs[i],i);
            console.info('R22',i+1,name);
        }
    },x=>{
        expect([x.version,x.decoder,x.policy,x.runs.length]).toEqual([version,decoder,veto,jobs.length]);
        x.runs.forEach(check);
    });
},1080000);
