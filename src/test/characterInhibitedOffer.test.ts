import {it,expect,vi} from 'vitest';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun,characterModelIdentity} from '../assembled/character';
import {receipt,hash,digest,pin,read} from './fixtures/researchReceipt';
import {scene,cases,type Name} from './fixtures/collision';
import {install,version,decoder,survivors} from './fixtures/inhibitedOffer';
import {traceCosts} from './fixtures/reductionObservation';
import {cognitiveRecord as r,decodeCognitive,receivingRecord as rec} from '../assembled/codecs';
import {dataItems,dataField as f} from '../campaign2/canonicalData';
import {list,set,text,typedIdentifier as id,type CanonicalValue as V} from '../substrate/canonicalEncoding';
// @ts-expect-error Pinned native candidate header.
import {inflateSync} from 'node:zlib';

const files=['src/test/characterInhibitedOffer.test.ts','src/test/fixtures/inhibitedOffer.ts',
    ...['execution','controlExecution','habitExecution','actionReward'].map(n=>'src/assembled/'+n+'.ts')];
const old=read('R23');
type Call=ReturnType<ReturnType<typeof install>['drain']>['calls'][number];
type Point={at:number;state:string;trace:string;outputs:string;history:string;save:string;player:string};
type Step={at:number;records:number;events:number;dispatches:number};
type Job={name:Name;resume:boolean};
type Trial=Job&{run:string;identity:string;points:Point[];steps:Step[];calls:Call[];
    events?:number;draws?:unknown[];decoded?:boolean};
type Reference={name:Name;mode:string;inputs:string[];run:string;events:number;draws:unknown[];
    points:(Point&{contest?:{inhibited:boolean}})[];costs:Step[]};
const ref=(n:Name):Reference=>old.data.runs.find((t:Reference)=>t.name===n&&t.mode==='combined');
const jobs:Job[]=(['held','held','both','neither','setback','early','high'] as const).map((name,i)=>({name,resume:i===1}));
const data={version,decoder,runs:[] as Trial[]};
type Split={identity:string;bytes:Uint8Array;hash:string};

// R15's admitted S6 packet supplies the header only. The task keys
// are the same pair as in the joint opportunity. No probe enters a run.
async function originCases(){
    const point=read('S6').runs[1].points.at(-1);
    const bytes=new Uint8Array(inflateSync(Uint8Array.from(atob(point.save),c=>c.charCodeAt(0))));
    expect(hash(bytes)).toBe(read('R4').data.result.source);
    const os=dataItems(f(rec(decodeCognitive(bytes),132n),12n),'list');
    const decision=os.filter(v=>typeof v==='object'&&v.kind==='record'&&v.schema.typeId===409n).at(-1)!;
    const raw=rec(f(rec(f(rec(decision,409n),3n),408n),2n),403n),header=rec(f(raw,2n),398n);
    const {target:other,reward,take:a,source}=await scene(cases.both);
    const actor=f(rec(reward,371n),1n);
    const b=dataItems(dataItems(decodeCognitive(source.registry),'list')[56],'list')[1];
    const instruction=id(1027,text('definition/task-instruction-two'));
    const x=r(396,[reward,instruction]),y=r(396,[other,instruction]);
    const option=(action:V,origins:V[])=>r(397,[r(395,[actor,action]),set(origins)]);
    const packet=(options:V[])=>r(398,[f(header,1n),f(header,2n),list(options)]);
    for(const hasTarget of [false,true])for(const prior of [[],[x],[y],[x,y]]){
        const inputs=[...hasTarget?[option(a,[x,y])]:[],option(b,prior)];
        const cost={options:0,origins:0,stripped:0,dropped:0};
        const live=survivors(packet(inputs),a,reward,cost);
        const expected=prior.length===0?[option(b,[])]:prior.includes(y)?[option(b,[y])]:[];
        expect(live).toEqual(packet(expected));
        expect(cost.dropped).toBe(Number(hasTarget));
    }
}
async function advance(j:Job,prior?:Split){
    const {source,input}=await scene(cases[j.name]),m=await prepareCharacterModel(source);
    const control=ref(j.name),inputs=[characterModelIdentity(m),input.initialState,input.orderedInputs,input.runSeed].map(hash);
    expect(inputs).toEqual(control.inputs);
    const identity=digest([inputs,version,decoder,old.digest,files.map(pin)]);
    const t:Trial={...j,identity,run:'',points:[],steps:[],calls:[]};
    data.runs.push(t);
    let split:Split|undefined;
    try{
        const adapter=install(version,source.registry,13);
        if(prior&&(identity!==prior.identity||hash(prior.bytes)!==prior.hash))throw Error('foreign split');
        const actor=prior?await restorePreparedCharacterRun(m,{initialState:input.initialState,
            orderedInputs:input.orderedInputs,save:prior.bytes}):await createCharacterRun(m,input);
        if(prior)expect(hash(actor.save())).toBe(prior.hash);
        adapter.drain();
        t.run=hash(actor.runIdentity());
        for(const p of control.points.slice(j.resume?8:0)){
            expect(await actor.settleNextInstant()).toBe(true);
            const s=actor.snapshot(),at=Number(s.clock);
            const point={at,state:hash(s.state),outputs:hash(s.outputs),trace:hash(s.trace),history:hash(actor.decisionHistory()),
                player:hash(actor.decisionPresentation()),save:hash(actor.save())};
            t.points.push(point);
            const delta=adapter.drain();
            t.calls.push(...delta.calls);
            expect(delta.steps).toHaveLength(1);
            const step=delta.steps[0];
            t.steps.push({at,records:step.state.records,events:step.logical,dispatches:step.dispatches});
            expect(p).toMatchObject(point);
            if(at===8&&j.name==='held')split={identity,bytes:actor.save(),hash:point.save};
        }
        expect(actor.diagnostic()).toBeUndefined();
        const s=actor.snapshot(),views=adapter.views(t.run,s.state);
        expect([hash(views.player.bytes),hash(views.history.bytes)]).toEqual([t.points.at(-1)!.player,t.points.at(-1)!.history]);
        t.decoded=true;
        const costs=[...await traceCosts(s.trace)];
        t.events=costs.flatMap(([,c])=>Object.values(c.events)).reduce((a,b)=>a+b,0);
        t.draws=costs.flatMap(([at,c])=>c.draws.map(d=>({at,...d})));
    }finally{vi.restoreAllMocks();}
    return split;
}
function check(t:Trial,i:number,all:Trial[]){
    const j=jobs[i],r=ref(j.name),offset=j.resume?8:0;
    expect(t).toMatchObject(j);
    expect([t.run,t.decoded,t.draws,t.events]).toEqual([r.run,true,r.draws,r.events]);
    expect(t.points).toEqual(r.points.slice(offset).map(({at,state,outputs,trace,history,player,save})=>
        ({at,state,outputs,trace,history,player,save})));
    expect(t.steps).toEqual(r.costs.slice(offset).map(({at,records,events,dispatches})=>({at,records,events,dispatches})));
    const controls=r.points.slice(offset).filter(p=>p.contest?.inhibited);
    const live=t.calls.filter(c=>c.path===version);
    expect(live.map(c=>c.at)).toEqual(controls.map(p=>p.at));
    expect(live.every(c=>c.decoder===decoder&&c.auditReads===2)).toBe(true);
    expect(t.calls.map(c=>c.at)).toEqual(j.resume?[9,10,11,12,13]:[4,5,6,7,9,10,11,12,13]);
    if(j.resume)expect([t.identity,t.calls]).toEqual([all[0].identity,all[0].calls.filter(c=>c.at>8)]);
}
it('R24 projects inhibited opportunities without losing surviving goals',async()=>{
    await originCases();
    expect(digest(old.data)).toBe('2b59e25964667a25f67928dec6be700653a8d92ba5317f9fb8fd716e8517fbf0');
    for(const [p,h] of Object.entries(old.header.sources))expect(pin(p)).toBe(h);
    await receipt('R24',files,data,async()=>{
        let split:Split|undefined;
        for(const [i,j] of jobs.entries()){
            if(j.resume&&!split)throw Error('missing checkpoint');
            split=await advance(j,j.resume?split:undefined);
            const t=data.runs[i];
            check(t,i,data.runs);
            console.info('R24',i+1,j.name,j.resume?'restore':'primary',t.calls.filter(c=>c.decoder).map(c=>c.at));
        }
    },x=>{
        expect([x.version,x.decoder,x.runs.length]).toEqual([version,decoder,jobs.length]);
        x.runs.forEach(check);
    });
},1320000);
