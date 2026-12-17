import {it,expect,vi} from 'vitest';
import {install,version,decoder} from './fixtures/combinedIntent';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun,characterModelIdentity} from '../assembled/character';
import {hash,read,receipt,pin,digest} from './fixtures/researchReceipt';
import {contest,physical,situation,type Experience} from './fixtures/temptation';
import {traceCosts} from './fixtures/reductionObservation';

const files=['src/test/characterTemptation.test.ts','src/test/fixtures/temptation.ts',
    'src/test/fixtures/combinedIntent.ts','src/assembled/actionReward.ts','src/assembled/rewardExperience.ts',
    'src/assembled/controlExecution.ts','src/test/fixtures/reductionObservation.ts'];
type Job={arm:number;experience:Experience;mode:'full'|'combined'|'repeat'|'resume'};
type Point={at:number;state:string;outputs:string;decisions:string;trace:string};
type Marker=ReturnType<ReturnType<typeof install>['drain']>;
type Trial=Job&{identity:string;inputs:string[];model:string;run:string;points:Point[];levels:number[];
    choices:ReturnType<typeof contest>[];active:number[];work:Pick<Marker,'work'|'intent'>[];
    save?:string;player?:string;draws?:unknown[];events?:number;decoded?:boolean};
const jobs:Job[]=[];
for(const arm of [0,1])for(const experience of ['recent','high','none','early'] as const){
    if(experience!=='recent')jobs.push({arm,experience,mode:'full'});
    jobs.push({arm,experience,mode:'combined'});
}
for(const mode of ['repeat','resume'] as const)jobs.push({arm:0,experience:'high',mode});
const previous=read('R18');
const data={version,decoder,runs:[] as Trial[]};
const prior=(arm:number)=>previous.data.runs.find((r:{id:string;arm:number})=>r.id==='relapse'&&r.arm===arm);
type Checkpoint={identity:string;bytes:Uint8Array;save:string};

async function advance(j:Job,checkpoint?:Checkpoint){
    const {source,input}=await situation(j.arm,j.experience);
    const m=await prepareCharacterModel(source);
    const inputs=[input.initialState,input.orderedInputs,input.runSeed].map(hash);
    const model=hash(characterModelIdentity(m)),fast=j.mode!=='full';
    const identity=digest([model,inputs,fast?version:'native',decoder,files.map(pin)]);
    const t:Trial={...j,identity,inputs,model,run:'',points:[],choices:[],levels:[],active:[],work:[]};
    data.runs.push(t);
    const pinned=prior(j.arm);
    expect([model,inputs[0],inputs[2]]).toEqual([pinned.model,pinned.initial,pinned.seed]);
    let split:Checkpoint|undefined;
    try{
        const adapter=fast?install(version,source.registry,13):undefined;
        if(checkpoint&&(identity!==checkpoint.identity||hash(checkpoint.bytes)!==checkpoint.save))throw Error('foreign split');
        const actor=checkpoint?await restorePreparedCharacterRun(m,{initialState:input.initialState,
            orderedInputs:input.orderedInputs,save:checkpoint.bytes}):await createCharacterRun(m,input);
        if(checkpoint)expect(hash(actor.save())).toBe(checkpoint.save);
        adapter?.drain();
        t.run=hash(actor.runIdentity());
        while(actor.snapshot().clock<13n){
            expect(await actor.settleNextInstant()).toBe(true);
            const s=actor.snapshot(),at=Number(s.clock);
            const point={at,state:hash(s.state),outputs:hash(s.outputs),trace:hash(s.trace),decisions:hash(actor.decisionHistory())};
            t.points.push(point);t.levels.push(physical(s.state));
            if(at>=9)t.choices.push(contest(s.outputs,at));
            if(adapter){
                const {steps,work,intent}=adapter.drain();
                expect(steps).toHaveLength(1);
                t.active.push(steps[0].state.records);
                t.work.push({work,intent});
            }
            if(at===8&&j.mode==='repeat'){
                const bytes=actor.save();
                split={identity,bytes,save:hash(bytes)};
            }
        }
        expect(actor.diagnostic()).toBeUndefined();
        const end=actor.snapshot();
        t.save=hash(actor.save());
        t.player=hash(actor.decisionPresentation());
        if(adapter){
            const views=adapter.views(t.run,end.state);
            expect([hash(views.player.bytes),hash(views.history.bytes)]).toEqual([t.player,t.points.at(-1)!.decisions]);
            t.decoded=true;
        }
        const costs=[...await traceCosts(end.trace)];
        t.events=costs.flatMap(([,c])=>Object.values(c.events)).reduce((a,b)=>a+b,0);
        t.draws=costs.flatMap(([at,c])=>c.draws.map(d=>({at,...d})));
    }finally{vi.restoreAllMocks();}
    return split;
}
function check(t:Trial,i:number,all:Trial[]){
    expect(t).toMatchObject(jobs[i]);
    const pinned=prior(t.arm),offset=t.mode==='resume'?8:0;
    const native=t.mode==='full';
    if(!native)expect(t.decoded).toBe(true);
    expect(t.points).toHaveLength(13-offset);
    expect(t.choices.map(c=>c.at)).toEqual([9,10,11,12,13]);
    if(t.experience==='recent'){
        expect([t.run,t.inputs[1],t.points,t.save,t.player,t.active]).toEqual([pinned.run,pinned.inputs,
            pinned.points.map((p:{hashes:Point})=>p.hashes),pinned.save,pinned.presentation,
            pinned.points.map((p:{active:number})=>p.active)]);
    }else if(!native){
        const paired=(mode:Job['mode'])=>all.find(x=>x.arm===t.arm&&x.experience===t.experience&&x.mode===mode)!;
        const control=paired('full');
        expect([t.run,t.inputs,t.points,t.levels,t.choices,t.save,t.player,t.draws,t.events]).toEqual([
            control.run,control.inputs,control.points.slice(offset),control.levels.slice(offset),control.choices,
            control.save,control.player,control.draws,control.events]);
        if(t.mode!=='combined'){
            const other=paired('combined');
            expect([t.identity,t.active,t.work]).toEqual([other.identity,other.active.slice(offset),other.work.slice(offset)]);
        }
    }
    const origin=all.find(x=>x.arm===t.arm&&x.experience==='recent')!;
    if(!offset)expect(t.levels.slice(0,8)).toEqual(origin.levels.slice(0,8));
    for(const c of t.choices){
        // Four direct experiences plus the inherited zero report at 8.
        const practiced={recent:[0,0,0,1000],early:[1000,0,0,0],none:[0,0,0,0],high:[1000,1000,1000,1000]};
        expect(c.samples).toEqual([...practiced[t.experience],0]);
        expect(new Set(c.support).size).toBe(5);
        expect(c.samples.reduce((n,v)=>n+v,0)).toBe(5*c.mean);
        expect([c.demand,c.goal,c.inhibited]).toEqual(['1/1',true,t.arm===1||c.at!==12]);
        if(c.inhibited)expect([c.odds,c.took]).toEqual(['0/1',false]);
        expect(c.effect).toBe(c.took?'Applied':'Withheld');
    }
}
it('R20 takes a learned offer through inhibition, choice and execution',async()=>{
    expect(digest(previous.data)).toBe('ea6fe180e7b1b9c280e3344d3d76441aab8afc30b1f188fc76e265344b200ba3');
    for(const [file,sig] of Object.entries(previous.header.sources))expect(pin(file)).toBe(sig);
    await receipt('R20',files,data,async()=>{
        const prior=read('R20_failure1');
        expect(digest(prior.data)).toBe('6158d9f7abbcd49b77d500485f6045be8cbb42a69648dfeedf18ad9957466ad0');
        for(const [p,h] of Object.entries(prior.header.sources))
            if(!p.endsWith('characterTemptation.test.ts'))expect(pin(p)).toBe(h);
        data.runs.push(...prior.data.runs);
        data.runs.forEach(check);
        let split:Checkpoint|undefined;
        for(const [i,j] of jobs.entries()){
            if(i<data.runs.length)continue;
            if(j.mode==='resume'&&!split)throw Error('missing save');
            split=await advance(j,j.mode==='resume'?split:undefined);
            const t=data.runs[i];
            check(t,i,data.runs);
            const c=t.choices[3];
            console.info('R20',i+1,j.arm,j.experience,j.mode,c.mean,c.habit,c.odds,c.effect);
        }
    },x=>{
        expect([x.version,x.decoder,x.runs.length]).toEqual([version,decoder,jobs.length]);
        x.runs.forEach(check);
    });
},2400000);
