import {expect,it,vi} from 'vitest';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun} from '../assembled/character';
import {baseline,variant} from './fixtures/adaptiveRoute';
import {version} from './fixtures/combinedIntent';
import {recent,combined,veto,decoder} from './fixtures/alternativeEvidence';
import {extract} from './fixtures/routeObservation';
import {collecting,read,hash,digest,receipt,pin} from './fixtures/researchReceipt';
import {traceCosts} from './fixtures/reductionObservation';
import type {inputs} from './fixtures/returnJourney';
const native=collecting('R19')?await import('./fixtures/returnJourney'):undefined;
type Job={name:Parameters<typeof inputs>[0];policy:typeof baseline|typeof variant|typeof veto;stage:'primary'|'repeat'|'resume'};
type Work=ReturnType<ReturnType<typeof combined>['drain']>;
type Point=ReturnType<typeof extract>;
type Trial=Job&{identity:string;inputs:string[];run:string;points:Point[];checks:Pick<Work,'intent'|'reviews'|'work'>[];
    draws?:number;events?:number;decoded?:boolean;active:number[]};
type Checkpoint={identity:string;bytes:Uint8Array;hash:string;offset:number};
const jobs:Job[]=[];
function job(name:Job['name'],policy:Job['policy'],stage:Job['stage']='primary'){jobs.push({name,policy,stage});}
job('return',baseline);job('return',variant);job('return',veto);job('return',veto,'repeat');job('return',veto,'resume');
job('again',baseline);job('again',veto);
job('rare',veto);job('denied',veto);job('twice',veto);
const files=['src/test/characterRouteEvidence.test.ts',...['alternativeEvidence','routeObservation','returnJourney',
    'feedbackHistory','combinedIntent','adaptiveRoute','contextRank','routeSwitch'].map(n=>'src/test/fixtures/'+n+'.ts')];
const data={decoder,version,runs:[] as Trial[]};
const old=read('R17');
async function advance(j:Job,prior?:Checkpoint){
    const {s,d}=native!.inputs(j.name);
    const inputs=[s.registry,s.content,s.parameters,d.initialState,d.orderedInputs,d.runSeed].map(hash);
    const model=await prepareCharacterModel(s);
    const identity=digest([j.policy,version,decoder,inputs,files.map(pin)]);
    const t:Trial={...j,inputs,identity,run:'',points:[],checks:[],active:[]};
    data.runs.push(t);
    let split:Checkpoint|undefined;
    try{
        const adapter=j.policy===baseline?undefined:combined(j.policy,s.registry,11);
        if(prior&&(prior.identity!==identity||hash(prior.bytes)!==prior.hash))throw Error('foreign checkpoint');
        const actor=prior?await restorePreparedCharacterRun(model,{initialState:d.initialState,orderedInputs:d.orderedInputs,
            save:prior.bytes}):await createCharacterRun(model,d);
        t.run=hash(actor.runIdentity());
        adapter?.drain();
        if(prior)expect(hash(actor.save())).toBe(prior.hash);
        let offset=prior?.offset??0;
        while(actor.snapshot().clock<11n){
            expect(await actor.settleNextInstant()).toBe(true);
            const point=extract(actor,offset,native!.taskA);
            t.points.push(point);offset=point.total;
            if(adapter){
                const {steps,intent,reviews,work}=adapter.drain();
                expect(steps).toHaveLength(1);
                t.checks.push({intent,reviews,work});
                t.active.push(steps[0].state.records);
            }
            if(point.at===9&&j.stage==='repeat')split={identity,bytes:actor.save(),hash:point.save,offset};
        }
        expect(actor.diagnostic()).toBeUndefined();
        const end=actor.snapshot();
        if(adapter){
            const views=adapter.views(t.run,end.state);
            expect([hash(views.history.bytes),hash(views.player.bytes)])
                .toEqual([hash(actor.decisionHistory()),hash(actor.decisionPresentation())]);
            t.decoded=true;
        }
        const costs=[...(await traceCosts(end.trace)).values()];
        t.draws=costs.flatMap(c=>c.draws).length;
        t.events=costs.flatMap(c=>Object.values(c.events)).reduce((a,b)=>a+b,0);
    }finally{vi.restoreAllMocks();}
    return split;
}

function check(t:Trial,i:number,a:Trial[]){
    expect(t).toMatchObject(jobs[i]);
    expect(t.draws).toBe(0);
    const modified=t.policy!==baseline;
    if(modified)expect(t.decoded).toBe(true);
    const decisions=t.points.flatMap(p=>p.choice?[p.choice]:[]);
    const last=decisions.at(-1)!;
    for(const d of decisions)expect([d.action,d.mode,d.body]).toEqual([d.route===0?'one':'two',1,'Applied']);
    const reviews=t.checks.flatMap(p=>p.reviews);
    if(t.policy===veto&&['return','rare'].includes(t.name)){
        expect(reviews).toHaveLength(1);
        expect(reviews[0]).toMatchObject(t.name==='return'?{proposed:0,selected:1,reject:true,matched:2}:
            {proposed:1,selected:1,reject:false,matched:0});
    }else expect(reviews).toHaveLength(0);
    if(t.name!=='return'&&t.name!=='again'){
        const ref=old.data.runs.find((x:{name:string;policy:string})=>x.name===t.name&&x.policy===variant);
        expect([t.inputs,t.run,t.points]).toEqual([ref.inputs,ref.run,ref.points]);
        return;
    }
    const back=t.name==='again'||t.policy===variant;
    expect([last.route,last.count,last.switched,last.heard]).toEqual([back?0:1,t.name==='again'?2:1,back,true]);
    if(t.stage!=='resume'){
        expect(decisions.map(d=>d.route)).toEqual([0,0,1,1,1,1,back?0:1]);
        expect(decisions.map(d=>d.heard)).toEqual([false,false,true,true,t.name==='return',false,true]);
    }
    if(!modified)return;
    const ref=a.find(x=>x.name===t.name&&x.policy===baseline)!;
    expect([t.inputs,t.run]).toEqual([ref.inputs,ref.run]);
    const offset=t.stage==='resume'?ref.points.findIndex(p=>p.at>9):0;
    if(t.policy===variant){
        expect(t.points.slice(0,-1)).toEqual(ref.points.slice(0,-1));
        expect(last.expression).not.toBe(ref.points.at(-1)!.choice?.expression);
    }else expect(t.points).toEqual(ref.points.slice(offset));
    if(t.stage!=='primary'){
        const prior=a.find(x=>x.name===t.name&&x.policy===veto)!;
        expect([t.identity,t.checks,t.active]).toEqual([prior.identity,prior.checks.slice(offset),prior.active.slice(offset)]);
    }
}
it('R19 tests a proposed early switch against the known alternative',async()=>{
    let cases=0;
    for(let n=0;n<=8;n++)for(let mask=0;mask<4**n;mask++){
        const history=Array.from({length:n},(_,i)=>({at:BigInt(i+1),route:(mask>>(2*i))&1,
            success:!!(mask&(2<<(2*i)))}));
        for(const other of [0,1]){
            const pair=history.filter(x=>x.route===other).slice(-2);
            const ref=pair.length===2&&pair.every(x=>!x.success);
            if(recent(other,history).reject!==ref)throw Error('incorrect veto');
            cases++;
        }
    }
    expect(cases).toBe(174762);
    expect(digest(old.data)).toBe('3be587bf39487e9d9c82649d5537ec7095058703d38acdbd149263d11dbedddd');
    const control=read('R18');
    expect(digest(control.data)).toBe('ea6fe180e7b1b9c280e3344d3d76441aab8afc30b1f188fc76e265344b200ba3');
    for(const [file,sig] of Object.entries({...old.header.sources,...control.header.sources}))expect(pin(file)).toBe(sig);
    await receipt('R19',files,data,async()=>{
        let split:Checkpoint|undefined;
        for(const [i,j] of jobs.entries()){
            if(j.stage==='resume'&&!split)throw Error('missing save');
            split=await advance(j,j.stage==='resume'?split:undefined);
            check(data.runs[i],i,data.runs);
            console.info('R19',i+1,j.name,j.policy,j.stage);
        }
    },x=>{
        expect([x.decoder,x.version,x.runs.length]).toEqual([decoder,version,jobs.length]);
        x.runs.forEach(check);
    });
},1800000);
