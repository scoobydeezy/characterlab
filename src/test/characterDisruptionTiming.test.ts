import {it,expect,vi} from 'vitest';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun,characterModelIdentity} from '../assembled/character';
import * as performance from '../assembled/performance';
import {receipt,hash,digest,pin,read} from './fixtures/researchReceipt';
import {install,version,decoder} from './fixtures/inhibitedOffer';
import {veto} from './fixtures/reconsideration';
import {routePolicy,variant,type Inspection} from './fixtures/adaptiveRoute';
import {recent} from './fixtures/alternativeEvidence';
import {contest,physical} from './fixtures/temptation';
import {traceCosts} from './fixtures/reductionObservation';
import {extract} from './fixtures/routeObservation';
import {origins} from './fixtures/collision';
import {situation,timing,schedules,type Name} from './fixtures/disruptionTiming';

const files=['src/test/characterDisruptionTiming.test.ts',...['disruptionTiming','inhibitedOffer','collision','routeObservation','reconsideration','temptation',
    'adaptiveRoute','alternativeEvidence','contextRank','reductionObservation'].map(n=>'src/test/fixtures/'+n+'.ts'),
    ...['performanceExecution','strategyExecution','actionReward','controlExecution'].map(n=>'src/assembled/'+n+'.ts')];
type Mode='native'|'full'|'combined'|'resume';
type Job={name:Name;mode:Mode};
type Work=ReturnType<ReturnType<typeof install>['drain']>;
type Point=ReturnType<typeof extract>&{level:number;timing:ReturnType<typeof timing>;contest?:ReturnType<typeof contest>;options?:ReturnType<typeof origins>};
type Costs={at:number;records:number;events:number;dispatches:number;checks:Work['checks'];
    calls:Work['calls'];guards:Work['guards'];access:Work['access']};
type Trial=Job&{inputs:string[];identity:string;run:string;points:Point[];costs:Costs[];full:Inspection[];
    draws?:{at:number;key:string;address:string;result:unknown;span:unknown}[];events?:number;decoded?:boolean};
type Split={identity:string;bytes:Uint8Array;save:string;offset:number};
const jobs:Job[]=[];
function job(name:Name,mode:Mode){jobs.push({name,mode});}
for(const n of Object.keys(schedules) as Name[]){
    job(n,'notice' in schedules[n]?'native':'full');
    job(n,'combined');
    if(n==='afterAction')job(n,'resume');
}
const data={version,decoder,policy:veto,schedules,runs:[] as Trial[]};
const reduced=(mode:Mode)=>mode!=='native'&&mode!=='full';

// Independent two-pass reference: the original monitor, full rank
// against prior experience, then R19's check on the proposed route.
function fullPolicy(log:Inspection[]){
    const scan=routePolicy(variant,false,log,performance.monitorRoute);
    vi.spyOn(performance,'monitorRoute').mockImplementation((...args)=>{
        const choice=scan(...args);
        if(choice.switched&&choice.count===1&&recent(choice.selected,args[4]).reject)
            return {...choice,selected:args[0],switched:false};
        return choice;
    });
}

async function advance(j:Job,prior?:Split){
    const {source,input,target,reward,take}=await situation(j.name);
    const model=await prepareCharacterModel(source),fast=reduced(j.mode);
    const inputs=[characterModelIdentity(model),input.initialState,input.orderedInputs,input.runSeed].map(hash);
    const identity=digest([inputs,fast?[version,decoder,veto]:j.mode,files.map(pin)]);
    const t:Trial={...j,inputs,identity,run:'',points:[],costs:[],full:[]};
    data.runs.push(t);
    let split:Split|undefined;
    try{
        const adapter=fast?install(version,source.registry,13):undefined;
        if(j.mode==='full')fullPolicy(t.full);
        if(prior&&(prior.identity!==identity||prior.save!==hash(prior.bytes)))throw Error('foreign split');
        const actor=prior?await restorePreparedCharacterRun(model,{initialState:input.initialState,
            orderedInputs:input.orderedInputs,save:prior.bytes}):await createCharacterRun(model,input);
        if(prior)expect(hash(actor.save())).toBe(prior.save);
        adapter?.drain();
        t.run=hash(actor.runIdentity());
        let offset=prior?.offset??0;
        for(let at=prior?10:1;at<=13;at++){
            expect(await actor.settleNextInstant()).toBe(true);
            const s=actor.snapshot();
            const point:Point={...extract(actor,offset,target),level:physical(s.state),timing:timing(s.outputs,offset,target)};
            t.points.push(point);
            expect(point.at).toBe(at);
            if(point.choice)point.options=origins(s.outputs,offset,target,reward,take);
            if(at>=9)point.contest=contest(s.outputs,at);
            offset=point.total;
            if(adapter){
                const {steps,access,checks,guards,calls}=adapter.drain();
                expect(steps).toHaveLength(1);
                const step=steps[0];
                t.costs.push({at,records:step.state.records,events:step.logical,dispatches:step.dispatches,
                    checks,guards,access,calls});
            }
            if(at===9&&j.name==='afterAction'&&j.mode==='combined')split={identity,bytes:actor.save(),save:point.save,offset};
        }
        expect(actor.diagnostic()).toBeUndefined();
        const s=actor.snapshot();
        if(adapter){
            const views=adapter.views(t.run,s.state);
            expect([hash(views.player.bytes),hash(views.history.bytes)])
                .toEqual([hash(actor.decisionPresentation()),hash(actor.decisionHistory())]);
            t.decoded=true;
        }
        const costs=[...await traceCosts(s.trace)];
        t.events=costs.flatMap(([,c])=>Object.values(c.events)).reduce((a,b)=>a+b,0);
        t.draws=costs.flatMap(([at,c])=>c.draws.map(d=>({at,...d})));
    }finally{vi.restoreAllMocks();}
    return split;
}
const old=read('R23');
const at=(t:Trial,n:number)=>t.points.find(p=>p.at===n)!;
const reference=(name:string):Trial=>old.data.runs.find((x:Trial)=>x.name===name&&x.mode==='combined');
const primary=(a:Trial[],n:Name)=>a.find(t=>t.name===n&&t.mode==='combined')!;

// Across different input histories compare behavioral channels only.
// The matched implementation inside each arm has no such exclusions.
function observable(p:Point){
    const c=p.choice!,d=p.contest!;
    return [c.route,c.switched,c.action,c.body,c.mode,c.rolls,p.level,p.options,d.goal,d.maintained,
        d.inhibited,d.mean,d.habit,d.offered,d.signals,d.odds,d.took];
}
function check(t:Trial,i:number,all:Trial[]){
    expect(t).toMatchObject(jobs[i]);
    const spec=schedules[t.name],resume=t.mode==='resume',fast=reduced(t.mode);
    const p9=at(t,9),p10=at(t,10),p12=at(t,12);
    expect(t.points.map(p=>p.at)).toEqual(resume?[10,11,12,13]:[1,2,3,4,5,6,7,8,9,10,11,12,13]);
    expect(t.points.filter(p=>p.choice).map(p=>p.at)).toEqual(resume?[10,11,12,13]:[4,5,6,7,9,10,11,12,13]);
    for(const p of t.points.filter(p=>p.at>=9)){
        const c=p.contest!,a=p.choice!;
        expect([a.body,a.mode,a.rolls,a.action]).toEqual([c.effect,c.mode,c.faces,c.took?'one':'two']);
        expect([c.goal,c.maintained,c.mean]).toEqual([true,true,200]);
        if(c.inhibited)expect(c.took).toBe(false);
    }
    if('notice' in spec){
        const seen=t.points.flatMap(p=>p.timing.seen);
        const update=seen.filter(x=>x.receipt===3);
        expect(update.map(x=>[x.issued,x.received,x.available])).toEqual(spec.notice?[[8,spec.notice,false]]:[]);
        const original=seen.find(x=>x.receipt===1)!;
        for(const p of t.points.filter(p=>p.at>=9)){
            const active=!!spec.notice&&p.at>spec.notice;
            const plan=p.timing.plan!;
            expect([plan.source,plan.knowledge,p.choice!.route]).toEqual(active?
                [update[0].source,'KnownUnavailable',1]:[original.source,'KnownAvailable',0]);
        }
        if(spec.notice!==8)expect(observable(p9)).toEqual(observable(at(reference('offer'),9)));
        if(spec.notice===9)expect(observable(p10)).toEqual(observable(at(primary(all,'before'),10)));
    }else if('feedback' in spec){
        if(!resume){
            expect(observable(p9)).toEqual(observable(at(reference('offer'),9)));
            expect([p9.choice!.heard,p9.choice!.body,p9.choice!.switched]).toEqual([false,'Applied',false]);
            expect(p9.timing.plan!.feedback.map(x=>x.at)).toEqual([4,5,6]);
        }
        expect(p10.timing.plan!.feedback.at(-1)).toEqual({at:9,success:false});
        expect([p10.choice!.route,p10.choice!.switched,p10.contest!.inhibited]).toEqual([1,true,true]);
        expect(observable(p12)).toEqual(observable(at(reference('both'),12)));
    }else{
        expect(t.points.filter(p=>p.contest?.offered).map(p=>p.at)).toEqual([spec.pulse]);
        expect(observable(p9)).toEqual(observable(at(reference(spec.pulse===9?'both':'setback'),9)));
        expect([p10.contest!.inhibited,p12.contest!.inhibited,p12.contest!.offered]).toEqual([true,false,false]);
        expect(t.draws!.filter(d=>d.at===12)).toHaveLength(0);
    }
    if(t.mode==='full')expect(t.full.filter(x=>x.early)).toHaveLength(1);
    if(!fast)return;
    expect(t.decoded).toBe(true);
    const change=t.costs.filter(p=>p.checks.some(x=>x.review?.early)).map(p=>p.at);
    expect(change).toEqual('notice' in spec?[]:[t.name==='afterAction'?10:9]);
    const control=all.find(a=>a.name===t.name&&!reduced(a.mode))!;
    expect([t.run,t.inputs,t.points,t.draws,t.events]).toEqual([control.run,control.inputs,
        control.points.slice(resume?9:0),control.draws,control.events]);
    if(resume){
        const combined=primary(all,t.name);
        expect([t.identity,t.costs]).toEqual([combined.identity,combined.costs.slice(9)]);
    }
}
it('R25 separates received cues, later knowledge and post-action feedback',async()=>{
    const prior=read('R24');
    expect([digest(old.data),digest(prior.data)]).toEqual([
        '2b59e25964667a25f67928dec6be700653a8d92ba5317f9fb8fd716e8517fbf0',
        '74cc62163dcef01f9dcfe0e296fa4eb5a5cef917cb5e8f1aba28aa6957a29042']);
    for(const r of [old,prior])for(const [p,h] of Object.entries(r.header.sources))expect(pin(p)).toBe(h);
    await receipt('R25',files,data,async()=>{
        let split:Split|undefined;
        for(const [i,j] of jobs.entries()){
            if(j.mode==='resume'&&!split)throw Error('missing checkpoint');
            split=await advance(j,j.mode==='resume'?split:undefined);
            const t=data.runs[i];
            console.info('R25',i+1,j.name,j.mode,t.points.filter(p=>p.contest).map(p=>
                [p.at,p.choice!.route,p.contest!.odds,p.choice!.body].join('/')).join(' '));
            check(t,i,data.runs);
        }
    },x=>{
        expect({...x,runs:[]}).toEqual({...data,runs:[]});
        expect(x.runs).toHaveLength(jobs.length);
        x.runs.forEach(check);
        const first=reference('both');
        for(const a of x.runs)expect([a.inputs[0],a.inputs[1],a.inputs[3]]).toEqual([first.inputs[0],first.inputs[1],first.inputs[3]]);
    });
},2100000);
