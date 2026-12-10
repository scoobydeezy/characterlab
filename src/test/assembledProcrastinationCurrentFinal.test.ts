/** M529 aca028cd: M348's procrastination, first histories and controls (Family12.7) on final0.186. Generated from assembledProcrastinationCurrentCarry.test.ts:
 * the exact0.167 current fixture passes through the accepted M461 finalHabit receiver; assertions unchanged except the
 * diagnosed final classifications marked below; the original
 * prior comparisons stay; correspondence529 compares every record with accepted M348. */
// M348 original first6 postponement histories on current0.167.
import {current as liftCurrent} from './fixtures/assembledProspectionCarry';
import {start} from './fixtures/assembledActivationNative';
import {finalHabit} from './fixtures/assembledHabitFinal';
import {correspondSave} from './fixtures/finalSaveCorrespondence';
import {RELIEF} from '../assembled/relief';
import {PERSON_INFERENCE} from '../assembled/personInference';
import {compareDisuseCarryFinal} from './fixtures/assembledProspectionDisuseFinal';
import {it,expect,afterEach,vi} from 'vitest';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Compression.
import {deflateSync,inflateSync,deflateRawSync} from 'node:zlib';
// @ts-expect-error Hash.
import {createHash} from 'node:crypto';
import {fixture as originalFixture,through,finish,rec,f,uint,items,key,decode,enc,list,text,u,signed,q,sid,C,taskA,taskB,countPath,countStatus,countProgress,countWorld,cachedMemory,restorePreparedCharacterRun,procrastinationCases,procrastinationInputs,actionA,actionB,type Run,type CanonicalValue} from './fixtures/assembledProcrastinationOriginal';
const fixture=(...args:Parameters<typeof originalFixture>)=>finalHabit(liftCurrent(originalFixture(...args)));
import {decodeProcrastination} from '../campaign3/procrastinationCodecs';
import {restoreAuthoritativeState,AuthoritativeState} from '../substrate/state';
import {PRIORITY_MOTIVE} from '../assembled/priority';
import {WORK,WORK_CUE,WORK_SOURCE,WORK_OBSERVE,workAccessPath,compileWorkMaintenance} from '../assembled/workMaintenance';
import {COUNT} from '../assembled/countedGoal';
import {HORIZON,HORIZON_DISPLAY,compileHorizon,compileHorizonScope} from '../assembled/horizon';
import {compileCharacterModel,HORIZON_POLICY_RULES,HORIZON_POLICY_REGISTRY} from '../assembled/model';
import {createCharacterRun} from '../assembled/character';
import {DeterministicScheduler} from '../substrate/scheduler';
import {scheduledEventValue} from '../substrate/persistence';
const plan=JSON.parse(readFileSync('docs/planning/PROCRASTINATION_PUBLIC_PLAN_REV2.json','utf8')) as {runs:{candidate:number;law:number;name:keyof ReturnType<typeof procrastinationCases>;orderedInputs:string}[]},views=JSON.parse(readFileSync('docs/planning/PROCRASTINATION_PUBLIC_VIEWS_REV2.json','utf8'));
// @ts-expect-error Explicit test package selection.
import {env} from 'node:process';
const package281=false;
const file='docs/planning/ASSEMBLED_CHARACTER_M529_EVIDENCE.json',acceptedFile='docs/planning/ASSEMBLED_CHARACTER_M348_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),zip=(b:Uint8Array)=>({hash:hash(b),bytes:b.length,deflate:deflateSync(b,{level:9}).toString('base64')});
const saved=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};
function put(k:string,v:unknown){const d=saved();if(d[k])expect(d[k]).toEqual(v);else{d[k]=v;writeFileSync(file,JSON.stringify(d,null,2)+'\n');}}
const unzip=(v:{hash:string;bytes:number;deflate:string})=>{const b=new Uint8Array(inflateSync(Uint8Array.from(atob(v.deflate),c=>c.charCodeAt(0))));expect(hash(b)).toBe(v.hash);expect(b.length).toBe(v.bytes);return b;};
const records=(vs:readonly CanonicalValue[],type:bigint)=>vs.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===type).map(v=>rec(v,type));
const reports=(vs:readonly CanonicalValue[],label:string)=>vs.filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&key(v.items[0])===key(text(label))).map(v=>items(v,'list'));
const fraction=(v:CanonicalValue)=>{if(typeof v==='boolean'||v.kind!=='rational')throw Error('rational');return String(v.numerator)+'/'+String(v.denominator);};
const actionIndex=(v:CanonicalValue)=>{if(typeof v==='boolean'||v.kind!=='typedIdentifier'||typeof v.payload==='boolean'||v.payload.kind!=='text')throw Error('action');return v.payload.value.endsWith('one')||v.payload.value.endsWith('/work')?0:1;};
const probabilities=(v:CanonicalValue)=>items(v,'list').map(v=>{const x=rec(v,421n);return {task:actionIndex(f(rec(f(x,1n),395n),2n)),p:fraction(f(x,2n))};}).sort((a,b)=>a.task-b.task);
function goal(r:Run){const s=restoreAuthoritativeState(decode(r.snapshot().state)),v=s.read(countStatus(taskA)).value;return {status:v?['Absent','Open','Fulfilled','DeadlineMissed','Cancelled'][Number(uint(f(rec(v,372n),1n))) ]:'Absent',progress:Number(countProgress(s.read(countPath(taskA)).value).count),physical:Number(countWorld(s.read(countPath(taskA,true)).value).count)};}
const decision=(v:CanonicalValue)=>{const d=rec(v,409n),c=rec(f(d,3n),408n),status=rec(f(d,4n),419n),kind=Number(uint(f(status,1n))),data=kind===3?rec(f(status,2n),420n):undefined;return {kind,nuclei:items(f(c,3n),'list').length,choice:data?actionIndex(f(rec(f(data,1n),395n),2n)):-1,probability:data?probabilities(f(data,2n)):[],bytes:hash(enc(d))};};
const horizons=(out:readonly CanonicalValue[])=>reports(out,PRIORITY_MOTIVE).flatMap(p=>items(p[2],'list').map(v=>items(v,'list')).map(v=>{expect(v[6],'live horizon report').toBeDefined();const h=items(v[6],'list');return {task:key(h[2])===key(taskA)?0:key(h[2])===key(taskB)?1:2,value:fraction(h[6]),factor:fraction(h[5])};}));
const fromHex=(s:string)=>decodeProcrastination(Uint8Array.from(s.match(/../g)!,x=>parseInt(x,16)));
function original(run:typeof plan.runs[number]){const all=items(fromHex(views.views.find((v:[string,unknown])=>v[0]===run.candidate+'/'+run.law+'/'+run.name)[1].outputs),'list'),evals=records(all,1360n),choices=records(all,1364n),updates=records(all,1361n),raw=records(all,1362n);return evals.map((e,i)=>{const g=rec(f(updates[i],2n),1356n),d=choices[i];return {at:i+1,active:f(e,2n),accessible:f(e,3n),immediate:f(e,4n),feasible:f(e,5n),value:fraction(f(rec(f(e,1n),1375n),5n)),forecast:Number(uint(f(e,9n))),choice:actionIndex(f(rec(f(d,7n),395n),2n)),probability:probabilities(f(d,4n)),raw:items(f(raw[i],3n),'list').length,after:{status:['Absent','Open','Fulfilled','Cancelled','DeadlineMissed'][Number(uint(f(g,2n)))],progress:Number(uint(f(g,4n)))}};});}
let active:Run|undefined;afterEach(ctx=>{if(ctx.task.result?.state==='fail'&&active){let capture;try{capture={save:zip(active.save())};}catch{capture={diagnostic:active.diagnostic()?zip(active.diagnostic()!):null};}put('failure-'+Object.keys(saved()).filter(k=>k.startsWith('failure')).length,{name:ctx.task.name,...capture});}active=undefined;});
const first=(r:typeof plan.runs[number])=>r.name==='main'||r.name==='noAccess'||r.name==='lostAccess';
for(const run of plan.runs.filter(r=>package281?!first(r):first(r)))it((package281?'postpone281 ':'final529 postpone348 ')+run.candidate+'/'+run.name,async()=>{
 const b=fixture(procrastinationCases()[run.name],run.candidate);expect(key(fromHex(run.orderedInputs))).toBe(key(decodeProcrastination(b.original)));const x=await start(b);active=x.r;const old=original(run),ticks=[];let offset=0,prior=goal(x.r);
 for(let t=1;t<=8;t++){
  const at=2*t-1;await through(x.r,at);const all=items(decode(x.r.snapshot().outputs),'list'),out=all.slice(offset);offset=all.length;const ds=records(out,409n).map(decision),hs=horizons(out),ws=records(out,381n).flatMap(v=>items(f(v,4n),'list').map(v=>key(f(rec(v,379n),1n))===key(taskA)?0:1)),receipts=reports(out,COUNT+'/observation').flatMap(v=>items(v[2],'list').map(v=>items(v,'list')[3]));
  if(t===6)await through(x.r,12);const after=goal(x.r);
  const work=hs.find(v=>v.task===0);if(ws.includes(0)){expect(work).toBeDefined();expect(work!.value).toBe(old[t-1].value);}
  if(run.name==='main'&&t===2){expect(prior.status).toBe('Open');expect(ws).toContain(0);expect(ds[0].nuclei).toBe(run.candidate===4?1:2);expect(work?.value).toBe(run.candidate===2?'1/1':'1/4');}
  if(run.name==='noAccess')expect(ws).not.toContain(0);
  if(run.name==='lostAccess'&&(t===3||t===4))expect(ws).not.toContain(0);
  if(run.name==='lostAccess'&&t===5)expect(ws).toContain(0);
  expect(after.progress-prior.progress).toBe(receipts.filter(v=>v===true&&prior.status==='Open').length);
  if(t>=6)expect(after.status).not.toBe('Open');
  ticks.push({step:t,nativeAt:at,before:prior,after,workspace:ws,horizon:hs,decisions:ds,receipts,original:old[t-1]});prior=after;
 }
 await finish(x.r);{const restored=await restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:x.r.save()});expect(restored.save()).toEqual(x.r.save());}put(run.candidate+'/'+run.name,{source:zip(b.d.orderedInputs),registry:zip(b.s.registry),original:zip(b.original),initial:hash(b.d.initialState),parameters:hash(b.s.parameters),ticks,save:zip(x.r.save()),terminalRestore:true});
 if(run.name==='main'&&run.candidate===1){const postponed=ticks.filter(v=>v.before.status==='Open'&&v.workspace.includes(0)&&v.decisions.some(d=>d.nuclei===2&&d.choice===1));expect(postponed.length,'actual live postponement').toBeGreaterThan(0);expect(ticks.some(v=>v.step>postponed[0].step&&v.decisions.some(d=>d.choice===0))).toBe(true);}
 if(run.candidate===4)expect(ticks[3].after).toMatchObject({status:'Fulfilled',progress:3});
 console.info('M348',run.candidate,run.name,JSON.stringify(ticks.map(v=>({step:v.step,choice:v.decisions[0]?.choice??-1,access:v.workspace.includes(0),goal:v.after}))));
},590000);

import {compileCharacterState} from '../assembled/state';
import {workKnowledgePath} from '../assembled/workMaintenance';
import {fixture as temporalFixture,start as temporalStart} from './fixtures/assembledTemporalOriginal';
import {temporalCases} from './temporalGoalFixtures';
if(!package281){
it('final529 postpone348 admission ownership and actual cue provenance',async()=>{
 const b=fixture(procrastinationCases().main),x=await start(b),model=await compileCharacterModel(b.s),component=await compileCharacterState(model),slots=[...items(decode(b.s.registry),'list')];
 expect(model.workMaintenance?.cue).toBe(true);expect(model.horizonScope).toEqual([taskA]);
 expect(()=>compileWorkMaintenance(slots[47],[taskA,taskB])).toThrow();
 for(const bindings of [[],[taskA,taskA],[sid(1030,'foreign')]])expect(()=>compileWorkMaintenance(list([text(WORK_CUE),list(bindings)]),[taskA,taskB],true)).toThrow();
 expect(()=>compileHorizon(list([text(HORIZON),u(3)]),true,true)).toThrow();
 for(const scope of [[],[taskA,taskA],[sid(1030,'foreign')]])expect(()=>compileHorizonScope(list([text(HORIZON),u(3),list(scope)]),[taskA,taskB])).toThrow();
 // M529 final classification (diagnosed after the retained failure, M527 class): the final registry's two later empty slots
 // are rejected earlier by the older rules (slot count); the original0.167 slots (finalHabit prior) still reject on 'work maintenance'.
 slots[14]=list([text(HORIZON)]);await expect(compileCharacterModel({...b.s,rulesVersion:HORIZON_POLICY_RULES,registrySchemaVersion:HORIZON_POLICY_REGISTRY,registry:enc(list(slots))})).rejects.toThrow();
 const priorSlots=[...items(decode(b.prior.registry),'list')];priorSlots[14]=list([text(HORIZON)]);await expect(compileCharacterModel({...(b.prior as typeof b.s),rulesVersion:HORIZON_POLICY_RULES,registrySchemaVersion:HORIZON_POLICY_REGISTRY,registry:enc(list(priorSlots))})).rejects.toThrow('work maintenance');
 const rows=items(decode(b.d.orderedInputs),'list'),badPhase=rows.map(v=>{const a=[...items(v,'list')];if(key(a[2])===key(WORK_SOURCE))a[1]=u(110);return list(a);});await expect(createCharacterRun(x.m,{...b.d,orderedInputs:enc(list(badPhase))})).rejects.toThrow('work source time/phase');
 const initial=restoreAuthoritativeState(decode(b.d.initialState)),access=list([text(WORK),u(1),list([u(1)])]);await expect(createCharacterRun(x.m,{...b.d,initialState:enc(new AuthoritativeState([...initial.entries(),{path:workAccessPath(C),value:access}]).canonicalValue())})).rejects.toThrow('initial control');
 expect(()=>component.stateModel.applyPatch(initial,{operations:[{kind:'set',path:workAccessPath(C),expected:{presence:false},newValue:access}]},sid(1025,'authority/strategy-knowledge'))).toThrow();
 for(const at of [6,7,8])expect(()=>fixture(procrastinationCases().main.map(v=>({...v,instruction:v.at===at?1:0})))).toThrow('adoption window');
 const main=rec(decode(unzip(saved()['1/main'].save)),132n),traces=items(f(main,11n),'list').map(v=>rec(v,160n));let consumed=0;
 for(const row of traces.filter(v=>key(f(v,5n))===key(sid(1036,'seam/assembled-work-maintenance'))&&uint(f(rec(f(v,4n),130n),3n))===40n)){
  const input=items(f(row,12n),'list'),obs=items(input[2],'list');expect(key(obs[0])).toBe(key(text(WORK_CUE)));expect(items(f(row,9n),'list')).toEqual([obs[1]]);expect(f(rec(f(row,4n),130n),2n)).toEqual(signed(Number(uint(obs[2]))));const producer=traces.find(v=>key(f(rec(f(v,4n),130n),5n))===key(WORK_OBSERVE)&&items(f(v,13n),'list').some(v=>key(v)===key(input[2])));expect(producer).toBeDefined();expect(uint(f(rec(f(producer!,4n),130n),3n))).toBe(20n);consumed++;
 }
 expect(consumed).toBeGreaterThan(0);put('admission-provenance',{consumed,versions:true,foreignScope:true,phase:true,initialAccess:true,owner:true,originalLateAdoption:true});
},590000);
it('final529 postpone348 repeat continuation and early-lane rollback',async()=>{
 const x=await start(fixture(procrastinationCases().main));active=x.r;await through(x.r,2);const checkpoint=x.r.save(),repeat=await start(x.b);await through(repeat.r,2);expect(repeat.r.save()).toEqual(checkpoint);
 const restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:checkpoint})),continuations=[];
 for(let i=0;i<128;i++){const a=await repeat.r.settleNextInstant(),b=await restored.settleNextInstant();expect(b).toBe(a);expect(restored.save()).toEqual(repeat.r.save());continuations.push({at:String(repeat.r.snapshot().clock),hash:hash(repeat.r.save())});if(!a)break;if(i===127)throw Error('continuation cap');}
 expect(repeat.r.save()).toEqual(unzip(saved()['1/main'].save));expect(continuations.some(v=>v.at==='11')).toBe(true);expect(continuations.some(v=>v.at==='12')).toBe(true);
 const faults=[];for(const target of ['observation','workspace','commit']){
  const r=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:checkpoint}));let reached=false;
  const regular=DeterministicScheduler.prototype.settleNextInstant,spy=vi.spyOn(DeterministicScheduler.prototype,'settleNextInstant').mockImplementation(async function(this:DeterministicScheduler<unknown>){const before=this.exportQuiescentSnapshot();if(before.queue[0]?.dueAt!==3n)return regular.call(this);try{return await this.settleNextInstantForConformance({onBoundary(boundary,event){if(target==='commit'?boundary==='before-commit':boundary==='after-trace-validation'&&!!event&&key(event.eventTypeId)===key(target==='observation'?WORK_OBSERVE:sid(1001,'event/deliberation-opportunity'))){reached=true;throw Error('M280 injected fault');}}});}finally{const after=this.exportQuiescentSnapshot();expect(reached,'fault boundary '+target).toBe(true);expect(enc((after.state as AuthoritativeState).canonicalValue())).toEqual(enc((before.state as AuthoritativeState).canonicalValue()));expect(after.allocators).toEqual(before.allocators);expect(after.queue.map(scheduledEventValue)).toEqual(before.queue.map(scheduledEventValue));expect(after.outputs).toEqual(before.outputs);expect(after.committedTrace).toEqual(before.committedTrace);expect(after.clock).toBe(before.clock);expect(after.status).toBe('Failed');}});
  try{await expect(r.settleNextInstant()).rejects.toThrow('M280 injected fault');expect(reached).toBe(true);faults.push({target,reached,diagnostic:hash(r.diagnostic()!)});}finally{spy.mockRestore();}
 }
 put('continuation',{checkpoint:zip(checkpoint),continuations,faults,terminal:hash(repeat.r.save())});
},590000);
it('final529 postpone348 hidden reminder and exact old temporal carry',async()=>{
 const runs=[];
 for(const reminder of [true,false]){const b=fixture(procrastinationCases().main.map(v=>({...v,board:false,reminder:v.at===2&&reminder}))),x=await start(b);active=x.r;await finish(x.r);runs.push(x);put('denied-reminder-'+reminder,{source:zip(b.d.orderedInputs),save:zip(x.r.save())});}
 expect(runs[0].r.snapshot().state).toEqual(runs[1].r.snapshot().state);expect(runs[0].r.snapshot().outputs).toEqual(runs[1].r.snapshot().outputs);expect(goal(runs[0].r)).toMatchObject({progress:0,status:'DeadlineMissed'});
 const prior=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M278_EVIDENCE.json','utf8')),carried=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M527_EVIDENCE.json','utf8'));
 expect(carried['current-correspondence'].rows.find((r:{name:string})=>r.name==='HorizonRelative/main').allOriginalTicksAndDecisionBytes).toBe(true);
 expect(unzip(carried['HorizonRelative/main'].source)).toEqual(unzip(prior['HorizonRelative/main'].source));expect(carried['HorizonRelative/main'].terminalRestore).toBe(true);
 const a=saved()['1/main'].ticks[1].decisions[0],b=saved()['2/main'].ticks[1].decisions[0];expect(a.nuclei).toBe(2);expect(b.nuclei).toBe(2);expect(a.probability).not.toEqual(b.probability);
 expect(saved()['4/main'].ticks[1].decisions[0].nuclei).toBe(1);
 put('privacy-carry',{wholeDeniedBoard:true,retainedOldTemporalSave:hash(unzip(prior['HorizonRelative/main'].save)),currentTemporalSave:hash(unzip(carried['HorizonRelative/main'].save)),actualProbability:[a.probability,b.probability],noImmediateGround:true});
},590000);

}

it('final529 postpone348 current source and procedural correspondence',()=>{
 const prior=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M280_EVIDENCE.json','utf8')),rows=[];
 for(const run of plan.runs.filter(first)){
  const name=run.candidate+'/'+run.name,a=saved()[name],b=prior[name];expect(a).toBeDefined();expect(b).toBeDefined();
  for(const field of ['initial','parameters'])expect(a[field]).toEqual(b[field]);
  for(const field of ['source','original'])expect(unzip(a[field])).toEqual(unzip(b[field]));/* M529 final classification (M527 class): the M280 slots exactly plus only the two empty final slots. */registryC(unzip(b.registry),unzip(a.registry));
  const old=rec(decode(unzip(b.save)),132n),out=items(f(old,12n),'list');
  for(let i=0;i<8;i++){const x=a.ticks[i],y=b.ticks[i];for(const field of ['step','nativeAt','before','after','workspace','horizon','receipts','original'])expect(x[field],name+'/'+i+'/'+field).toEqual(y[field]);
   expect(x.decisions).toEqual(records(out,409n).filter(v=>key(f(v,2n))===key(signed(x.nativeAt))).map(decision));
  }
  /* M529 final classification (diagnosed after the retained failure, M527 class): formation reports equal but moved; see fixture. */const disuse=compareDisuseCarryFinal(decode(unzip(a.save)),old);
  rows.push({name,originalInputsAndReceiving:true,allDecisionBytes:true,terminalRestore:a.terminalRestore,disuse});
 }
 put('current-correspondence',{rules:'0.167',rows,reference:'original M280 actual saved outputs; adopted disuse fully accounted for'});
});

// M529 correspondence helpers. Identity: rules strings. Saves -> shared final-save reader; registry blocks ->
// the accepted0.167 slots exactly plus only the empty RELIEF/PERSON_INFERENCE slots; every other block byte-exact.
const IDC=new Set(["rules", "terminal", "continuations", "diagnostic", "currentTemporalSave"]);
const SAVEC=new Set(["save", "checkpoint"]);
const isBlockC=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflate==='string';
const stripC=(v:any):any=>Array.isArray(v)?v.map(stripC):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!IDC.has(k)&&!isBlockC(x)).map(([k,x])=>[k,stripC(x)])):v;
const rawC=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
function registryC(old:Uint8Array,now:Uint8Array){const a=items(decode(old),'list'),b=items(decode(now),'list');expect(b).toHaveLength(a.length+2);
 expect(enc(list(b.slice(0,a.length)))).toEqual(old);expect(b.slice(a.length)).toEqual([list([text(RELIEF),list([])]),list([text(PERSON_INFERENCE),list([])])]);}
function blocksC(old:any,now:any,p:string,out:{saves:any[];registries:string[];exact:string[]}){
 if(!now||typeof now!=='object')return;
 for(const [k,v]of Object.entries(now)){
  const q=p+'/'+k;
  if(isBlockC(v)){expect(isBlockC(old?.[k]),'accepted block '+q).toBe(true);
   if(SAVEC.has(k))out.saves.push(correspondSave(rawC(unzip(old[k])),rawC(unzip(v as any)),q));
   else if(k==='registry'){registryC(unzip(old[k]),unzip(v as any));out.registries.push(q);}
   else{unzip(v as any);expect((v as any).hash,q+' byte-exact').toBe(old[k].hash);out.exact.push(q);}
   continue;}
  blocksC(old?.[k],v,q,out);
 }
}
it('correspondence529 final postpone348 against accepted M348 0.167',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),old=JSON.parse(readFileSync(acceptedFile,'utf8'));
 const names=Object.keys(old).filter(k=>!k.startsWith('failure-')&&k!=='_review'),retained=Object.keys(w).filter(k=>k.startsWith('failure-'));
 expect(Object.keys(w).filter(k=>k!=='correspondence529'&&!retained.includes(k)).sort()).toEqual([...names].sort());
 const out={saves:[] as any[],registries:[] as string[],exact:[] as string[]};
 for(const k of names){expect(stripC(w[k]),'M348 '+k+' semantic values').toEqual(stripC(old[k]));blocksC(old[k],w[k],'m348/'+k,out);}
 const rows=out.saves.reduce((n:number,x:any)=>n+x.traceRows,0),strict=out.saves.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=out.saves.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M529 correspondence',out.saves.length,out.registries.length,out.exact.length,rows,JSON.stringify(strict),JSON.stringify(order));
 expect(w.correspondence529).toBeUndefined();w.correspondence529={accepted:acceptedFile,...out,retainedFailures:retained.map(k=>({key:k,test:w[k].name})),traceRows:rows,strict,descriptionOrder:order,classification:'Every non-block value equal except identity (rules, terminal, continuations, diagnostic, currentTemporalSave); saves by the shared final-save reader; registries are the accepted0.167 slots plus only the empty RELIEF/PERSON_INFERENCE slots; every other block byte-exact.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
