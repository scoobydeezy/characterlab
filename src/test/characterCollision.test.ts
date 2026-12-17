import {it,expect,vi} from 'vitest';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun,characterModelIdentity} from '../assembled/character';
import * as performance from '../assembled/performance';
import {receipt,hash,digest,pin,read} from './fixtures/researchReceipt';
import {install,version,decoder,veto} from './fixtures/reconsideration';
import {routePolicy,variant,type Inspection} from './fixtures/adaptiveRoute';
import {recent} from './fixtures/alternativeEvidence';
import {contest,physical} from './fixtures/temptation';
import {traceCosts} from './fixtures/reductionObservation';
import {extract} from './fixtures/routeObservation';
import {scene,origins,cases,type Name} from './fixtures/collision';

const files=['src/test/characterCollision.test.ts',...['collision','routeObservation','reconsideration','temptation',
    'adaptiveRoute','alternativeEvidence','contextRank','reductionObservation'].map(n=>'src/test/fixtures/'+n+'.ts'),
    ...['performanceExecution','strategyExecution','actionReward','controlExecution'].map(n=>'src/assembled/'+n+'.ts')];
type Mode='native'|'full'|'combined'|'repeat'|'resume';
type Job={name:Name;mode:Mode};
type Work=ReturnType<ReturnType<typeof install>['drain']>;
type Point=ReturnType<typeof extract>&{level:number;contest?:ReturnType<typeof contest>;options?:ReturnType<typeof origins>};
type Costs={at:number;records:number;events:number;dispatches:number;checks:Work['checks'];guards:Work['guards'];
    access:Work['access'];probes:Work['probes'];work:Work['work']};
type Trial=Job&{inputs:string[];identity:string;run:string;points:Point[];costs:Costs[];full:Inspection[];
    draws?:{at:number;key:string;address:string;result:unknown;span:unknown}[];events?:number;decoded?:boolean};
type Split={identity:string;bytes:Uint8Array;save:string;offset:number};
const jobs:Job[]=[];
function job(name:Name,mode:Mode){jobs.push({name,mode});}
job('both','native');job('both','full');job('both','combined');
job('both','repeat');job('both','resume');
for(const n of ['neither','offer','setback','early','high','held'] as const){
    job(n,cases[n].feedback==='failure'?'full':'native');
    job(n,'combined');
}
job('success','combined');
const data={version,decoder,policy:veto,cases,runs:[] as Trial[]};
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
    const {source,input,target,reward,take}=await scene(cases[j.name]);
    const model=await prepareCharacterModel(source),fast=reduced(j.mode);
    const inputs=[characterModelIdentity(model),input.initialState,input.orderedInputs,input.runSeed].map(hash);
    const identity=digest([inputs,fast?[version,decoder,veto]:j.mode,files.map(pin)]);
    const t:Trial={...j,inputs,identity,run:'',points:[],costs:[],full:[]};
    data.runs.push(t);
    let split:Split|undefined;
    try{
        const adapter=fast?install(version,source.registry,13,veto):undefined;
        if(j.mode==='full')fullPolicy(t.full);
        if(prior&&(prior.identity!==identity||prior.save!==hash(prior.bytes)))throw Error('foreign split');
        const actor=prior?await restorePreparedCharacterRun(model,{initialState:input.initialState,
            orderedInputs:input.orderedInputs,save:prior.bytes}):await createCharacterRun(model,input);
        if(prior)expect(hash(actor.save())).toBe(prior.save);
        adapter?.drain();
        t.run=hash(actor.runIdentity());
        let offset=prior?.offset??0;
        for(let at=prior?9:1;at<=13;at++){
            expect(await actor.settleNextInstant()).toBe(true);
            const s=actor.snapshot();
            const point:Point={...extract(actor,offset,target),level:physical(s.state)};
            t.points.push(point);
            expect(point.at).toBe(at);
            if(point.choice)point.options=origins(s.outputs,offset,target,reward,take);
            if(at>=9)point.contest=contest(s.outputs,at);
            offset=point.total;
            if(adapter){
                const {steps,access,checks,guards,probes,work}=adapter.drain();
                expect(steps).toHaveLength(1);
                const step=steps[0];
                t.costs.push({at,records:step.state.records,events:step.logical,dispatches:step.dispatches,
                    checks,guards,access,probes,work});
            }
            if(at===8&&j.mode==='repeat')split={identity,bytes:actor.save(),save:point.save,offset};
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
const at=(t:Trial,n:number)=>t.points.find(p=>p.at===n)!;
const primary=(runs:Trial[],n:Name)=>runs.find(t=>t.name===n&&t.mode==='combined')!;
function check(t:Trial,i:number,all:Trial[]){
    expect(t).toMatchObject(jobs[i]);
    const spec=cases[t.name],resume=t.mode==='resume',fast=reduced(t.mode);
    const changed=spec.feedback==='failure'&&t.mode!=='native';
    expect(t.points.map(p=>p.at)).toEqual(resume?[9,10,11,12,13]:[1,2,3,4,5,6,7,8,9,10,11,12,13]);
    expect(t.points.filter(p=>p.choice).map(p=>p.at)).toEqual(resume?[9,10,11,12,13]:[4,5,6,7,9,10,11,12,13]);
    if(!resume){
        const training=[4,5,6,7].map(n=>at(t,n));
        expect(training.map(p=>p.choice?.heard)).toEqual([true,true,true,
            spec.feedback==='missing'?null:spec.feedback==='success']);
        for(const p of training)expect([p.choice?.route,p.choice?.body,p.level]).toEqual([0,'Applied',1000]);
    }
    const meeting=at(t,9),choice=meeting.choice!,c=meeting.contest!;
    expect([choice.switched,choice.route,choice.count]).toEqual([changed,Number(changed),Number(spec.feedback==='failure')]);
    expect([c.goal,c.maintained,c.offered,c.mean]).toEqual([true,true,spec.cue,t.name==='high'?800:200]);
    for(const p of t.points.filter(p=>p.at>=9)){
        const a=p.choice!,b=p.contest!;
        expect([a.body,a.mode,a.rolls,a.action]).toEqual([b.effect,b.mode,b.faces,b.took?'one':'two']);
        expect(b.goal).toBe(true);
        if(b.inhibited)expect(b.took).toBe(false);
    }
    if(t.mode==='full'){
        const native=all.find(a=>a.mode==='native'&&a.name===t.name);
        if(native){
            expect(t.points.slice(0,8)).toEqual(native.points.slice(0,8));
            expect([t.run,t.inputs]).toEqual([native.run,native.inputs]);
        }
        expect(t.full.filter(x=>x.early)).toHaveLength(1);
    }
    if(!fast)return;
    expect(t.decoded).toBe(true);
    expect(t.costs.flatMap(p=>p.checks).filter(h=>h.review?.early)).toHaveLength(Number(changed));
    expect(t.costs.find(p=>p.at===9)!.guards).toHaveLength(1);
    const control=all.find(a=>a.mode===(changed?'full':'native')&&a.name===t.name);
    if(t.name!=='success'){
        expect(control).toBeDefined();
        expect([t.run,t.inputs,t.points,t.draws,t.events]).toEqual([control!.run,control!.inputs,
            control!.points.slice(resume?8:0),control!.draws,control!.events]);
    }
    if(t.mode!=='combined'){
        const r=primary(all,t.name);
        expect([t.identity,t.costs]).toEqual([r.identity,r.costs.slice(resume?8:0)]);
    }
}
it('R23 resolves overlapping challenges at one opportunity',async()=>{
    const old=read('R22');
    expect(digest(old.data)).toBe('2681517133e86a2048821911013fe5ffa46272567a866e57fd4e70329eb418bf');
    for(const [p,h] of Object.entries(old.header.sources))expect(pin(p)).toBe(h);
    await receipt('R23',files,data,async()=>{
        let split:Split|undefined;
        for(const [i,j] of jobs.entries()){
            if(j.mode==='resume'&&!split)throw Error('missing checkpoint');
            split=await advance(j,j.mode==='resume'?split:undefined);
            const t=data.runs[i],p=at(t,9),c=p.contest!;
            console.info('R23',i+1,j.name,j.mode,p.choice?.route,c.offered,c.inhibited,c.odds,c.mode,c.effect);
            check(t,i,data.runs);
        }
    },x=>{
        expect({...x,runs:[]}).toEqual({...data,runs:[]});
        expect(x.runs).toHaveLength(jobs.length);
        x.runs.forEach(check);
        const first=primary(x.runs,'both');
        for(const a of x.runs)expect([a.inputs[0],a.inputs[1],a.inputs[3]]).toEqual([first.inputs[0],first.inputs[1],first.inputs[3]]);
    });
},2700000);
