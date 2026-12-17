import {it,expect,vi} from 'vitest';
// @ts-expect-error Native research only.
import {readFileSync} from 'node:fs';
import {hash,receipt,path,read,pin} from './fixtures/researchReceipt';
import {install,version,decoder} from './fixtures/combinedIntent';
import {version as certain} from './fixtures/taskFocus';
import {version as direct} from './fixtures/interruptBands';
import {baseline as observe} from './fixtures/adaptiveRoute';
import {loadBreadthArm,manifestHash,readBreadthManifest} from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import baseline from '../ui/breadthBaseline.json';
import {characterModelIdentity,prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun} from '../assembled/character';
import {traceCosts} from './fixtures/reductionObservation';

const files=['characterCombinedIntent.test','fixtures/combinedIntent','fixtures/interruptBands',
    'fixtures/liveReasonBridge','fixtures/liveReasons','fixtures/taskFocus','fixtures/adaptiveRoute','fixtures/contextRank']
    .map(p=>'src/test/'+p+'.ts');
const cases=readBreadthManifest(manifest),prior=read('R7'),controls=read('CONTROLS');
const split=8;
type Job={id:string;arm:number;mode:string};
const jobs:Job[]=prior.runs.map(({id,arm,mode}:Job)=>({id,arm,mode}));
const same=(j:Job)=>(k:Job)=>k.id===j.id&&k.arm===j.arm;
const ref=(job:Job)=>baseline.results.find(x=>x.caseId===job.id&&x.arm===job.arm)!;
type Intent=ReturnType<ReturnType<typeof install>['drain']>['intent'];
type Point={hashes:typeof baseline.results[number]['checkpoints'][number];
    active:number;events:number;dispatches:number;intent:Intent;work:Record<string,number>};
type Run=Job&{model:string;run:string;save:string;presentation:string;seed:string;initial:string;inputs:string;
    points:Point[];setup?:Intent;endpoint?:Intent;draws?:number};
const data={version,decoder,split,manifest:baseline.manifest,reference:prior.header.reference,runs:[] as Run[]};
const stable=(work:Point['work'])=>Object.fromEntries(Object.entries(work).filter(([k])=>!k.startsWith('S17.')));

function check(t:Run,i:number,all:Run[]){
    const j=jobs[i],r=prior.runs[i],base=ref(j);
    expect([t.id,t.arm,t.mode,t.model,t.run,t.save,t.presentation,t.initial,t.inputs,t.seed,t.draws])
        .toEqual([j.id,j.arm,j.mode,base.model,base.run,base.save,r.presentation,r.initial,r.inputs,r.seed,
            controls.arms.find(same(j)).points.reduce((n:number,p:{draws:string[]})=>n+p.draws.length,0)]);
    expect(t.points.map(p=>p.hashes)).toEqual(base.checkpoints.filter(p=>j.mode!=='restore'||p.at>split));
    for(const [index,p] of t.points.entries()){
        const previous=r.points[index],{intent,work}=p;
        expect([p.hashes,p.active,p.events,p.dispatches,stable(work)])
            .toEqual([previous.hashes,previous.active,previous.events,previous.dispatches,stable(previous.work)]);
        expect(intent.policy).toBe(observe);
        expect(intent.reports.some(x=>x.early)).toBe(false);
        expect(intent.reports).toHaveLength(work['E7.calls']??0);
        const proofs=intent.guards.filter(x=>x.path===certain);
        expect(proofs.length+(work['S17.calls']??0)).toBe(previous.work['S17.calls']??0);
        expect(proofs.reduce((n,g)=>n+g.audit!,0)+(work['S17.auditReasons']??0)).toBe(previous.work['S17.auditReasons']??0);
        expect(intent.guards).toHaveLength(previous.work['S17.calls']??0);
        if(j.mode!=='primary')expect(p).toEqual(all.find(same(j))!.points.find(v=>v.hashes.at===p.hashes.at));
    }
}

async function collect(){
    let save:Uint8Array|undefined;
    for(const [i,j] of jobs.entries()){
        const c=cases.cases.find(x=>x.id===j.id)!,r=prior.runs[i],base=ref(j);
        const {source,input}=await loadBreadthArm(cases,c,j.arm);
        const model=await prepareCharacterModel(source);
        const t:Run={...j,model:hash(characterModelIdentity(model)),run:'',save:'',presentation:'',
            initial:hash(input.initialState),inputs:hash(input.orderedInputs),seed:hash(input.runSeed),points:[]};
        data.runs.push(t);
        expect([source.rulesVersion,t.model,t.initial,t.inputs,t.seed])
            .toEqual(['rules/assembled-character/0.186-candidate',base.model,r.initial,r.inputs,r.seed]);
        try{
            const a=install(version,source.registry,c.endpoint);
            if(j.mode==='restore'&&!save)throw Error('missing split');
            const actor=save?await restorePreparedCharacterRun(model,{initialState:input.initialState,
                orderedInputs:input.orderedInputs,save}):await createCharacterRun(model,input);
            t.run=hash(actor.runIdentity());
            expect(t.run).toBe(base.run);
            if(save)expect(hash(actor.save())).toBe(hash(save));
            t.setup=a.drain().intent;
            for(const old of base.checkpoints){
                if(j.mode==='restore'&&old.at<=split)continue;
                expect(await actor.settleNextInstant()).toBe(true);
                const s=actor.snapshot();
                const hashes={at:Number(s.clock),state:hash(s.state),outputs:hash(s.outputs),trace:hash(s.trace),
                    decisions:hash(actor.decisionHistory())};
                const {steps,work,intent}=a.drain();
                expect(steps).toHaveLength(1);
                const step=steps[0];
                t.points.push({hashes,active:step.state.records,events:step.logical,dispatches:step.dispatches,work,intent});
                expect(hashes).toEqual(old);
                if(j.mode==='repeat'&&old.at===split)save=actor.save();
            }
            const end=actor.snapshot();
            t.save=hash(actor.save());
            const views=a.views(base.run,end.state);
            t.presentation=hash(actor.decisionPresentation());
            t.endpoint=a.drain().intent;
            expect([t.save,hash(views.history.bytes),hash(views.player.bytes),t.presentation])
                .toEqual([base.save,base.checkpoints.at(-1)!.decisions,r.presentation,r.presentation]);
            const costs=await traceCosts(end.trace);
            t.draws=0;
            for(const p of controls.arms.find(same(j)).points){
                const cost=costs.get(p.at)!;
                expect([cost.events,cost.mutations,cost.draws,cost.otherDrawRecords])
                    .toEqual([p.events,p.mutations,p.draws,p.otherDrawRecords]);
                t.draws+=cost.draws.length;
            }
            check(t,i,data.runs);
            console.info('R18',i+1,j.id,j.arm,j.mode,t.points.length);
        }finally{vi.restoreAllMocks();}
    }
}

it('R18 composes certain, projected and contested decisions across all pinned pairs',async()=>{
    expect(await manifestHash(cases)).toBe(baseline.manifest);
    expect(hash(readFileSync(path('R7')))).toBe('69a990e5e641fa5412e860933ea13ec98509e1718dfd9df0b4e6e15e90a73790');
    expect(hash(readFileSync(path('CONTROLS')))).toBe('a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349');
    for(const [p,h] of prior.header.sources)expect(pin(p)).toBe(h);
    await receipt('R18',files,data,collect,result=>{
        expect({...result,runs:[]}).toEqual({...data,runs:[]});
        expect(result.runs).toHaveLength(32);
        result.runs.forEach(check);
        const points=result.runs.slice(0,30).flatMap(t=>t.points);
        expect(points).toHaveLength(278);
        expect(points.flatMap(p=>p.intent.guards)).toHaveLength(112);
        expect(points.some(p=>p.intent.guards.some(g=>g.path===certain))).toBe(true);
        expect(points.some(p=>p.work['S17.path.characterlab/liveReasons/1'])).toBe(true);
        expect(points.some(p=>p.work['S17.path.full'])).toBe(true);
        expect(points.flatMap(p=>p.intent.reports)).toHaveLength(270);
        for(const p of points)for(const probe of p.intent.probes)expect([direct,'S17']).toContain(probe.path);
    });
},3900000);
