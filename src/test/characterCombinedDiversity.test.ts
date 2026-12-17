import {it,expect,vi} from 'vitest';
// @ts-expect-error Explicit local evidence collection only.
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
// @ts-expect-error Native receipts only.
import {gzipSync} from 'node:zlib';
import {hash,collecting,path,read,pin} from './fixtures/researchReceipt';
import {diverse,version,decoder,readiness} from './fixtures/diverse';
import {encodeArchive,decodeArchive} from './fixtures/diversePacket';
import {loadBreadthArm,manifestHash,readBreadthManifest} from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import baseline from '../ui/breadthBaseline.json';
import {characterModelIdentity,prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun} from '../assembled/character';
import {canonicalEncode as enc,list,text,typedIdentifier as id,unsigned as u} from '../substrate/canonicalEncoding';
import {informedExpectation,HABIT,OBSERVED_OBS,habitPath,rewardPath} from '../assembled/habit';
import {readiness as full,sleepValue,motorAssessment} from '../assembled/sleepControl';
import {traceCosts} from './fixtures/reductionObservation';

const cases=readBreadthManifest(manifest);
const I=read('I1'),M=read('MVC2'),A=read('CONTROLS');
const files=['characterCombinedDiversity.test','fixtures/diverse','fixtures/diversePacket','fixtures/researchReceipt']
    .map(p=>'src/test/'+p+'.ts');
type Job={id:string;arm:number;mode:string};
const split=8;
const priority=['relapse','attachment','person'];
const order=[...priority,...cases.cases.map(c=>c.id).filter(k=>!priority.includes(k))];
const jobs:Job[]=order.flatMap(id=>[0,1].map(arm=>({id,arm,mode:'primary'})));
for(const mode of ['repeat','restore'])jobs.push({id:'relapse',arm:1,mode});
const same=(job:Job)=>(x:Job)=>job.id===x.id&&job.arm===x.arm;
const original=(j:Job)=>baseline.results.find(x=>x.caseId===j.id&&x.arm===j.arm)!;
const sum=(x:Record<string,number>)=>Object.values(x).reduce((n,v)=>n+v,0);
const controls=['MVC2','I1','CONTROLS','R1b','R2','R3','R4','R5','R6'];
const header={version,decoder,split,reference:'205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',base:'c5af7340f',
    prior:M.header.version,manifest:baseline.manifest,sources:files.map(p=>[p,pin(p)]),
    controls:controls.map(x=>[x,hash(readFileSync(path(x)))])};

function probes(){
    const d=read('R3').data.result.law;
    let gates=0;
    for(const threshold of [0,750,800,850,1000])for(const load of [0,1,1000,undefined])
        for(const arousal of [300,400,700,800,undefined])for(const debt of [199,200,201]){
            const v=[debt,0,0,arousal],law={...d,threshold};
            expect(readiness(v,law,load)).toEqual(full(v,law,load));gates++;
        }
    const views=[400,800].map(a=>readiness([200,0,0,a],d,0).allowed);
    const motors=[100,101].map(clearance=>motorAssessment(sleepValue(9n,100,0,699,700),10n,{...d,clearance}).allowed);
    expect([views,motors]).toEqual([[true,false],[false,true]]);
    const subject=text('observer-one'),other=text('observer-two');
    const row=(n:number,practiced:boolean,amount:number)=>list([text(OBSERVED_OBS),id(1164,u(n)),u(n),list([true]),practiced,amount>0,u(amount)]);
    const trained=row(1,true,1),report=row(2,false,0);
    const practice={path:habitPath(subject),value:list([text(HABIT),list([trained])])};
    const learned={path:rewardPath(subject),value:informedExpectation([trained,report])};
    const heard={...learned,value:informedExpectation([row(1,false,1),report])};
    const foreign={...learned,path:rewardPath(other)};
    const trials=[[practice,learned],[learned,practice],[practice,heard],[practice,foreign],[heard],[practice],[learned]];
    const sizes=trials.map(entries=>{
        const x=encodeArchive(entries);
        expect(decodeArchive(structuredClone(x.packet)).packet).toEqual(entries);
        return x.packet.length;
    });
    expect(sizes).toEqual([1,1,2,2,1,1,1]);
    return {gates,views,motors,sizes};
}

type Extra=ReturnType<ReturnType<typeof diverse>['drain']>['extra'];
type Point={hashes:typeof baseline.results[number]['checkpoints'][number];mvc:number;original:number;
    active:number;events:number;dispatches:number;draws:number;outputs:number;traces:number;
    extra:Extra;work:Record<string,number>};
type Trial=Job&{model:string;run:string;seed:string;save:string;presentation:string;initial:string;inputs:string;
    points:Point[];setup:Extra;end:Extra};
const result={header,probes:probes(),runs:[] as Trial[]};
let pending:Partial<Trial>={},stage='';
function store(tag:string,obj:unknown,replace=false){
    const b=gzipSync(JSON.stringify(obj));
    if(b.length>=5*1024*1024)throw Error('receipt cap');
    writeFileSync(path(tag),b,{flag:replace?'w':'wx'});
}
const stable=(c:Record<string,number>)=>Object.fromEntries(Object.entries(c).filter(([k])=>!k.startsWith('H7.')));
async function run(job:Job,resume?:Uint8Array){
    stage='inputs';
    const c=cases.cases.find(x=>x.id===job.id)!,ref=original(job);
    const mvc=M.runs.find(same(job)),integrated=I.runs.find(same(job)),base=A.arms.find(same(job));
    const {source,input}=await loadBreadthArm(cases,c,job.arm);
    const model=await prepareCharacterModel(source);
    const trial:Trial={...job,model:hash(characterModelIdentity(model)),run:'',save:'',presentation:'',
        initial:hash(input.initialState),inputs:hash(input.orderedInputs),seed:hash(input.runSeed),points:[],
        setup:{counts:{},packets:[]},end:{counts:{},packets:[]}};
    pending=trial;
    expect([source.rulesVersion,trial.model,trial.initial,trial.inputs,trial.seed])
        .toEqual(['rules/assembled-character/0.186-candidate',ref.model,c.arms[job.arm].input.initialState,
            c.arms[job.arm].input.orderedInputs,base.seed]);
    try{
        stage='bind';
        const adapter=diverse(version,c.endpoint);
        const actor=resume?await restorePreparedCharacterRun(model,{initialState:input.initialState,
            orderedInputs:input.orderedInputs,save:resume}):await createCharacterRun(model,input);
        trial.run=hash(actor.runIdentity());
        expect(trial.run).toBe(ref.run);
        if(resume)expect(hash(actor.save())).toBe(hash(resume));
        trial.setup=adapter.drain().extra;
        let saved:Uint8Array|undefined;
        for(const [j,old] of ref.checkpoints.entries()){
            if(resume&&old.at<=split)continue;
            stage='settle '+old.at;
            expect(await actor.settleNextInstant()).toBe(true);
            const s=actor.snapshot();
            const hashes={at:Number(s.clock),state:hash(s.state),outputs:hash(s.outputs),trace:hash(s.trace),
                decisions:hash(actor.decisionHistory())};
            const {steps,readers,extra,work}=adapter.drain();
            const step=steps[0],previous=mvc.points[j],ic=integrated.costs[j];
            if(!step||steps.length!==1)throw Error('wrong step count');
            trial.points.push({hashes,mvc:previous.step.state.records,original:sum(base.points[j].fields),
                active:step.state.records,events:step.logical,dispatches:step.dispatches,draws:base.points[j].draws.length,
                outputs:ic.outputs,traces:ic.traces,extra,work});
            expect(hashes).toEqual(old);
            expect([hashes,readers]).toEqual([previous.hashes,previous.readers]);
            expect([step.logical,step.dispatches,step.calendar,step.state.full])
                .toEqual([previous.step.logical,previous.step.dispatches,previous.step.calendar,previous.step.state.full]);
            expect(stable(work)).toEqual(stable(integrated.points[j].work));
            expect(extra.packets).toHaveLength(1);
            if(job.mode==='repeat'&&old.at===split)saved=actor.save();
        }
        stage='endpoint';
        const end=actor.snapshot();
        trial.save=hash(actor.save());
        const views=adapter.views(ref.run,end.state);
        trial.presentation=hash(actor.decisionPresentation());
        trial.end=adapter.drain().extra;
        expect([trial.save,hash(views.history.bytes),hash(views.player.bytes),trial.presentation])
            .toEqual([ref.save,ref.checkpoints.at(-1)!.decisions,integrated.presentation,integrated.presentation]);
        const costs=await traceCosts(end.trace);
        for(const p of base.points){
            const cost=costs.get(p.at)!;
            expect([cost.events,cost.mutations,cost.draws,cost.otherDrawRecords])
                .toEqual([p.events,p.mutations,p.draws,p.otherDrawRecords]);
        }
        return {trial,saved};
    }finally{vi.restoreAllMocks();}
}

function verify(t:Trial,i:number,all:Trial[]){
    const job=jobs[i],ref=original(job),mvc=M.runs.find(same(job)),integrated=I.runs.find(same(job));
    const c=cases.cases.find(x=>x.id===job.id)!;
    expect([t.id,t.arm,t.mode,t.model,t.run,t.save,t.presentation,t.seed,t.initial,t.inputs])
        .toEqual([job.id,job.arm,job.mode,ref.model,ref.run,ref.save,integrated.presentation,A.arms.find(same(job)).seed,
            c.arms[job.arm].input.initialState,c.arms[job.arm].input.orderedInputs]);
    expect(t.points.map(p=>p.hashes)).toEqual(ref.checkpoints.filter(p=>job.mode!=='restore'||p.at>split));
    for(const p of t.points){
        const j=ref.checkpoints.findIndex(v=>v.at===p.hashes.at),m=mvc.points[j].step;
        const packet=p.extra.packets[0];
        expect([p.original,p.mvc,p.active,p.events,p.dispatches,p.draws])
            .toEqual([m.state.full,m.state.records,p.mvc-packet.pairs,m.logical,m.dispatches,integrated.costs[j].draws]);
        expect([packet.before,packet.after]).toEqual([p.mvc,p.active]);
        if(job.mode!=='primary'){
            const other=all.find(same(job))!.points.find(y=>y.hashes.at===p.hashes.at)!;
            expect(p.hashes).toEqual(other.hashes);
            expect(p.extra.packets).toEqual(other.extra.packets);
            expect(p.work).toEqual(other.work);
        }
    }
}
it('R7 combines the exact diversity-preserving readers and measures retained work',async()=>{
    expect(await manifestHash(cases)).toBe(header.manifest);
    expect(header.controls.slice(0,3).map(x=>x[1])).toEqual([
        '39f83929900893a427dbb76be1148451af89b7df015b9595dfce0f527dbafa3e',
        '0cb38733caa653d0243124ad766054218fca1a71e3acc968ee9e7a87e65ea4fb',
        'a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349']);
    for(const [p,h] of [...M.header.sources,...I.header.sources])expect(pin(p)).toBe(h);
    const data:typeof result=existsSync(path('R7'))?read('R7'):result;
    expect(data.header).toEqual(header);
    expect(data.probes).toEqual(result.probes);
    data.runs.forEach(verify);
    if(collecting('R7')){
        let resume:Uint8Array|undefined;
        for(const job of jobs.slice(data.runs.length)){
            pending=job;
            try{
                if(job.mode==='restore'&&!resume)throw Error('missing resume');
                const {trial,saved}=await run(job,resume);
                stage='verify';
                verify(trial,data.runs.length,data.runs);
                data.runs.push(trial);
                resume=saved;
                store('R7',data,true);
                console.info('R7',data.runs.length,job.id,job.arm,job.mode,trial.points.length);
            }catch(e){
                const tag=[1,2,3,4].map(n=>'R7_failure'+n).find(t=>!existsSync(path(t)));
                if(tag)store(tag,{header,stage,job,pending,error:String(e).slice(0,1000)});
                throw e;
            }
        }
    }
    expect(data.runs).toHaveLength(32);
    const primary=data.runs.slice(0,30).flatMap(t=>t.points);
    expect(primary).toHaveLength(278);
    const totals=(key:'original'|'mvc'|'events'|'dispatches'|'draws'|'outputs'|'traces')=>primary.reduce((n,p)=>n+p[key],0);
    expect([totals('original'),totals('mvc'),totals('events'),totals('dispatches'),totals('draws'),totals('outputs'),totals('traces')])
        .toEqual([13483,12681,8974,8656,50,11889,13003]);
    expect(primary.some(p=>p.active<p.mvc)).toBe(true);
    expect(primary.some(p=>p.extra.counts.ready)).toBe(true);
},6000000);
