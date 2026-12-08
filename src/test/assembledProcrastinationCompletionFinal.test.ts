/** M530 89268f3d: M349's procrastination, remaining histories and completion (Family12.7) on final0.186. Generated from assembledProcrastinationCompletionCarry.test.ts:
 * the exact0.167 current fixture passes through the accepted M461 finalHabit receiver; assertions unchanged except the
 * diagnosed final classifications marked below; the original
 * prior comparisons stay; correspondence530 compares every record with accepted M349. */
// M349 current remaining14 histories and full160 decision correspondences.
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
const package281=true;
const file='docs/planning/ASSEMBLED_CHARACTER_M530_EVIDENCE.json',acceptedFile='docs/planning/ASSEMBLED_CHARACTER_M349_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),zip=(b:Uint8Array)=>({hash:hash(b),bytes:b.length,deflate:deflateSync(b,{level:9}).toString('base64')});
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
for(const run of plan.runs.filter(r=>package281?!first(r):first(r)))it((package281?'final530 postpone349 ':'postpone280 ')+run.candidate+'/'+run.name,async()=>{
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
 await finish(x.r);if(package281){const restored=await restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:x.r.save()});expect(restored.save()).toEqual(x.r.save());}put(run.candidate+'/'+run.name,{source:zip(b.d.orderedInputs),registry:zip(b.s.registry),original:zip(b.original),initial:hash(b.d.initialState),parameters:hash(b.s.parameters),ticks,save:zip(x.r.save()),terminalRestore:true});
 if(run.name==='main'&&run.candidate===1){const postponed=ticks.filter(v=>v.before.status==='Open'&&v.workspace.includes(0)&&v.decisions.some(d=>d.nuclei===2&&d.choice===1));expect(postponed.length,'actual live postponement').toBeGreaterThan(0);expect(ticks.some(v=>v.step>postponed[0].step&&v.decisions.some(d=>d.choice===0))).toBe(true);}
 if(run.candidate===4)expect(ticks[3].after).toMatchObject({status:'Fulfilled',progress:3});
 console.info('M349',run.candidate,run.name,JSON.stringify(ticks.map(v=>({step:v.step,choice:v.decisions[0]?.choice??-1,access:v.workspace.includes(0),goal:v.after}))));
},590000);

import {compileCharacterState} from '../assembled/state';
import {workKnowledgePath} from '../assembled/workMaintenance';
import {fixture as temporalFixture,start as temporalStart} from './fixtures/assembledTemporalOriginal';
import {temporalCases} from './temporalGoalFixtures';
function nucleusList(v:CanonicalValue){return items(v,'list').map(v=>{const n=rec(v,407n),k=rec(f(n,1n),404n),r=rec(f(n,2n),406n),sn=(v:CanonicalValue)=>{if(typeof v==='boolean'||v.kind!=='signed')throw Error('signed');return Number(v.value);};return {task:actionIndex(f(rec(f(k,1n),395n),2n)),base:fraction(f(r,1n)),standing:fraction(f(r,2n)),situation:fraction(f(r,3n)),die:Number(uint(f(n,4n))),standingModifier:sn(f(n,5n)),situationModifier:sn(f(n,6n))};}).sort((a,b)=>a.task-b.task);}
const prior280=()=>JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M529_EVIDENCE.json','utf8'));
if(package281){
it('final530 postpone349 retained current first-six terminal restores',()=>{
 const d=prior280();for(const run of plan.runs.filter(first))expect(d[run.candidate+'/'+run.name].terminalRestore).toBe(true);
 put('earlier-terminal-restores',{source:'M348',restores:6,noRerun:true});
});
it('final530 postpone349 complete correspondence and privacy',()=>{
 const d={...prior280(),...saved()},mapped:Array<{name:string;ticks:any[]}>=[],findings:unknown[]=[];
 const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a,rat=(a:number,b:number)=>{const g=gcd(a,b);return (a/g)+'/'+(b/g);};
 let checked=0;
 for(const run of plan.runs){
  const name=run.candidate+'/'+run.name,row=d[name];expect(row,name).toBeDefined();
  const save=rec(decode(unzip(row.save)),132n),out=items(f(save,12n),'list'),ds=records(out,409n);
  const originals=items(fromHex(views.views.find((v:[string,unknown])=>v[0]===run.candidate+'/'+run.law+'/'+run.name)[1].outputs),'list'),ods=records(originals,1364n);
  const ticks=row.ticks.map((t:any,i:number)=>{
   const v=ds.find(v=>key(f(v,2n))===key(signed(t.nativeAt))),n=v?nucleusList(f(rec(f(v,3n),408n),3n)):[],o=nucleusList(f(rec(f(ods[i],3n),1363n),3n)),actual=v?decision(v):{kind:1,nuclei:0,choice:-1,probability:[],bytes:''};
   if(v)expect(actual.bytes).toBe(t.decisions[0].bytes);
   expect(n.length).toBeLessThanOrEqual(2);
   for(const x of n){expect(x.standingModifier).toBe(0);expect(x.situationModifier).toBe(0);const old=o.find(v=>v.task===x.task);if(old){expect(x.base,name+' base '+t.step).toBe(old.base);expect(x.standing).toBe(old.standing);expect(x.situation).toBe(old.situation);}}
   const p=n.map((x,i)=>{if(n.length===1)return {task:x.task,p:'1/1'};let wins=0;const y=n[1-i];for(let a=1;a<=x.die;a++)for(let b=1;b<=y.die;b++)wins+=a>b?2:a===b?1:0;return {task:x.task,p:rat(wins,2*x.die*y.die)};});
   expect(actual.probability.filter(v=>v.p!=='0/1'),name+' enumerated '+t.step).toEqual(p);for(const z of actual.probability.filter(v=>v.p==='0/1'))expect(n.some(v=>v.task===z.task)).toBe(false);checked++;
   const source=procrastinationCases()[run.name][i];
   if(actual.choice===0){expect(t.workspace).toContain(0);expect(t.before.status).toBe('Open');expect(source.cue??true).toBe(true);expect(source.board??true).toBe(true);}
   const oldp=t.original.probability.filter((v:{p:string})=>v.p!=='0/1');
   const changes={probability:JSON.stringify(p)!==JSON.stringify(oldp),choice:actual.choice!==t.original.choice,status:t.after.status!==t.original.after.status,progress:t.after.progress!==t.original.after.progress};
   if(Object.values(changes).some(Boolean))findings.push({name,step:t.step,changes,nativeNuclei:n,originalNuclei:o,native:actual,original:t.original,before:t.before,after:t.after});
   return {...t,native:actual,nativeNuclei:n,originalNuclei:o};
  });mapped.push({name,ticks});
 }
 expect(checked).toBe(160);
 const safe=(name:string)=>{const s=rec(decode(unzip(d[name].save)),132n);return {state:restoreAuthoritativeState(f(s,5n)).entries().filter(e=>e.path.rootStateTypeId!==1611n),outputs:items(f(s,12n),'list').filter(v=>!(typeof v!=='boolean'&&v.kind==='record'&&[433n,307n].includes(v.schema.typeId)))};};
 put('correspondence',{mapped,findings,checkedConditionalDistributions:checked});
 // M282: unequal motor engagement legitimately changes procedural/physical state.
 // Current physically matched and read-owner proof remains required in M350.
 expect(safe('1/unknown'),'denied forecast whole cognition').toEqual(safe('1/denied'));
 const get=(name:string)=>mapped.find(r=>r.name===name)!.ticks;
 expect(get('1/falseUnitOutcome').at(-1).after).toMatchObject({status:'Fulfilled',progress:3,physical:0});
 for(const name of ['1/deniedExecution','1/hiddenPhysical'])expect(get(name).at(-1).after).toMatchObject({status:'DeadlineMissed',progress:0});
 for(const t of get('1/unavailableNow').filter(t=>t.step<6))expect(t.native.choice).not.toBe(0);
 expect(get('1/noGoal').every(t=>t.after.status==='Absent')).toBe(true);
 expect(get('1/cancelled').slice(2).every(t=>t.after.status==='Cancelled')).toBe(true);
 expect(get('1/falseForecast').at(-1).after.status).toBe('DeadlineMissed');
 const value=(name:string,t:number)=>get(name)[t-1].horizon.find((v:{task:number})=>v.task===0)?.value;
 expect(value('1/corrected',3)).toBe('1/4');expect(value('1/corrected',4)).toBe('1/1');
 expect(value('3/unknown',2)).toBe('1/4');expect(value('1/unknown',2)).toBe('1/1');
 put('semantic-gates',{unequalEngagementPrivacyPendingM350:true,deniedForecast:true,falseReceipt:true,absence:true,cancellation:true,wrongForecast:true,correction:true,presentFocused:true});
},590000);

it('final530 postpone349 classified findings',()=>{
 const c=saved().correspondence,findings:unknown[]=[];let ticks=0;
 for(const run of c.mapped){
  let originalBefore={status:'Absent',progress:0},priorChoiceDifference=false;
  for(const t of run.ticks){
   ticks++;const now=t.nativeNuclei as ReturnType<typeof nucleusList>,old=t.originalNuclei as ReturnType<typeof nucleusList>,causes:string[]=[];
   const positiveOld=t.original.probability.filter((v:{p:string})=>v.p!=='0/1'),sameGrounds=JSON.stringify(now.map(v=>v.task))===JSON.stringify(old.map(v=>v.task)),sameP=JSON.stringify(t.native.probability.filter((v:{p:string})=>v.p!=='0/1'))===JSON.stringify(positiveOld);
   if(!now.length&&!old.length){expect(t.native.choice).toBe(-1);expect(t.original.choice).toBe(1);causes.push('Equivalent unmotivated idle: shared ZeroBase NoReasons versus historical defer fallback; no postponement claim.');}
   else if(sameGrounds){
    for(let i=0;i<now.length;i++){expect(now[i].base).toBe(old[i].base);expect(now[i].standing).toBe(old[i].standing);expect(now[i].situation).toBe(old[i].situation);}
    if(!sameP){causes.push('Interaction with adopted global dice calibration on identical source-role operands; exact captured dice enumeration retained.');}
    if(t.native.choice!==t.original.choice){causes.push('Equivalent admitted stochastic choice domain; no cross-model coupling. Actual differently sampled choice is preserved.');priorChoiceDifference=true;}
   }else{
    expect(priorChoiceDifference,'earlier causal divergence '+run.name+'/'+t.step).toBe(true);
    expect(t.before.status,'eligible-ground change has actual goal state '+run.name+'/'+t.step).not.toBe(originalBefore.status);
    causes.push('Interaction: earlier sampled action -> actual admitted receipt -> own goal lifecycle -> later eligible ground set.');
   }
   const differentAfter=t.after.status!==t.original.after.status||t.after.progress!==t.original.after.progress;
   if(differentAfter){
    if(run.name==='1/cancelled'&&t.step===3){expect(t.after.status).toBe('Cancelled');expect(t.original.after.status).toBe('Cancelled');causes.push('Interaction: shared counted-goal0.2 preserves admitted partial receipt before cancellation; historical cancellation-first skips that update.');}
    else {expect(priorChoiceDifference,'count difference has earlier actual choice '+run.name+'/'+t.step).toBe(true);causes.push('Interaction: accumulated admitted work follows the preserved sampled choices; no cross-goal retirement or hidden completion.');}
   }
   if(causes.length)findings.push({name:run.name,step:t.step,causes,nativeGrounds:now,originalGrounds:old,actualProbability:t.native.probability,originalProbability:positiveOld,nativeBefore:t.before,originalBefore,nativeAfter:t.after,originalAfter:t.original.after});
   originalBefore=t.original.after;
  }
 }
 expect(ticks).toBe(160);put('classified-findings',{ticks,findings,remaining:'none',noCrossModelCoupling:true,referenceRequiredPhenomenon:'Actual live postponement and later received completion in1/main; all predeclared epistemic/lifecycle controls remain.'});
});

}

it('final530 postpone349 current source and procedural correspondence',()=>{
 const prior=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M281_EVIDENCE.json','utf8')),rows=[];
 for(const run of plan.runs.filter(r=>!first(r))){
  const name=run.candidate+'/'+run.name,a=saved()[name],b=prior[name];expect(a).toBeDefined();expect(b).toBeDefined();
  for(const field of ['initial','parameters'])expect(a[field]).toEqual(b[field]);
  for(const field of ['source','original'])expect(unzip(a[field])).toEqual(unzip(b[field]));/* M530 final classification declared before code (identical M529 assertion, M527 class): the M281 slots exactly plus only the two empty final slots. */registryC(unzip(b.registry),unzip(a.registry));
  const old=rec(decode(unzip(b.save)),132n),out=items(f(old,12n),'list');
  for(let i=0;i<8;i++){const x=a.ticks[i],y=b.ticks[i];for(const field of ['step','nativeAt','before','after','workspace','horizon','receipts','original'])expect(x[field],name+'/'+i+'/'+field).toEqual(y[field]);
   expect(x.decisions).toEqual(records(out,409n).filter(v=>key(f(v,2n))===key(signed(x.nativeAt))).map(decision));
  }
  /* M530 final classification declared before code (identical M529 assertion, M527 class): formation reports equal but moved; see fixture. */const disuse=compareDisuseCarryFinal(decode(unzip(a.save)),old);
  rows.push({name,originalInputsAndReceiving:true,allDecisionBytes:true,terminalRestore:a.terminalRestore,disuse});
 }
 put('current-correspondence',{rules:'0.167',rows,reference:'original M281 actual saved outputs; adopted disuse fully accounted for'});
});

// M530 correspondence helpers. Identity: rules strings. Saves -> shared final-save reader; registry blocks ->
// the accepted0.167 slots exactly plus only the empty RELIEF/PERSON_INFERENCE slots; every other block byte-exact.
const IDC=new Set(["rules", "terminal", "continuations", "diagnostic"]);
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
it('correspondence530 final postpone349 against accepted M349 0.167',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),old=JSON.parse(readFileSync(acceptedFile,'utf8'));
 const names=Object.keys(old).filter(k=>!k.startsWith('failure-')&&k!=='_review'),retained=Object.keys(w).filter(k=>k.startsWith('failure-'));
 expect(Object.keys(w).filter(k=>k!=='correspondence530'&&!retained.includes(k)).sort()).toEqual([...names].sort());
 const out={saves:[] as any[],registries:[] as string[],exact:[] as string[]};
 for(const k of names){expect(stripC(w[k]),'M349 '+k+' semantic values').toEqual(stripC(old[k]));blocksC(old[k],w[k],'m349/'+k,out);}
 const rows=out.saves.reduce((n:number,x:any)=>n+x.traceRows,0),strict=out.saves.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=out.saves.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M530 correspondence',out.saves.length,out.registries.length,out.exact.length,rows,JSON.stringify(strict),JSON.stringify(order));
 expect(w.correspondence530).toBeUndefined();w.correspondence530={accepted:acceptedFile,...out,retainedFailures:retained.map(k=>({key:k,test:w[k].name})),traceRows:rows,strict,descriptionOrder:order,classification:'Every non-block value equal except identity (rules, terminal, continuations, diagnostic); saves by the shared final-save reader; registries are the accepted0.167 slots plus only the empty RELIEF/PERSON_INFERENCE slots; every other block byte-exact.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
