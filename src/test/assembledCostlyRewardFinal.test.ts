/** M479–M483: M378–M383 costly reward cohort, restores, rollback, decision modes and cohort on final0.186 through finalRelief, and each package's correspondence. */
import * as traceProducer from '../substrate/trace';
import {fixture as oldFixture} from './fixtures/assembledRelapse';
import {sid} from '../assembled/skill';
import {record,set} from '../substrate/canonicalEncoding';
import {compileDescribedReasons} from '../assembled/reasons';
import {analyzeOptions} from '../assembled/configurationMath';
import {timeDomainVersion} from '../assembled/timeDomain';
import {PROTECTION_HARM_VERSION} from '../assembled/protectiveIdentity';
import {it,expect,afterEach,vi} from 'vitest';
import {fixture,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type Case,type CanonicalValue} from './fixtures/assembledCostlyReward';
import {finalRelief} from './fixtures/assembledHabitFinal';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
import {harmPath,harmRows,harmEstimate,HARM_SAMPLE} from '../assembled/harm';
import {habitPath,rewardPath,habitJournal,rewardValue,cueStrength} from '../assembled/habit';
import {actionRewardSubject} from '../assembled/actionReward';
import {readQ,ZERO,ONE,absolute,convolve,expectation,readDistribution} from '../campaign2/cognitiveMath';
import {CONTROL_VIEW} from '../assembled/control';
import {PROTECTION} from '../assembled/protectiveIdentity';
import {ACTION_BODY} from '../assembled/actionBody';
import {READINESS} from '../assembled/sleepControl';
import {restoreAuthoritativeState,statePathValue} from '../substrate/state';
import {createCharacterRun,restorePreparedCharacterRun} from '../assembled/character';
import {compileTimedComparison} from '../assembled/timedComparison';
import {comparisonAddress} from '../assembled/comparison';
import {coupledRandomKeyValue} from '../substrate/random';
import {randomDrawRecord} from '../assembled/codecs';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless evidence.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error Package routing only.
const packageId=((v:string|undefined)=>v&&['M480','M481','M482','M483'].includes(v)?v:'M479')(process.env.CHARACTER_MEMORY_PACKAGE);
const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const unpack=(v:ReturnType<typeof pack>)=>{const b=new Uint8Array(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));expect(b.length).toBe(v.length);expect(hash(b)).toBe(v.sha256);return b;};
const PLAN:Record<string,string>={M479:'c43934ac',M480:'828b3baa',M481:'PENDING',M482:'PENDING',M483:'PENDING'},acceptedCache:Record<string,any>={};
const acceptedOf=(k:string)=>k==='main-0-final'||k==='harmSafety'?'M378':/^(restore-|rollback|actualWorld)/.test(k)?'M379':k==='decisionModeClassification'?'M381':k==='completeCohort'?'M383':({'0':'M380','1':'M380','2':'M381','3':'M381','4':'M382','5':'M382','6':'M383','7':'M383'} as Record<string,string>)[k.split('-')[1]];
const accepted=(k:string)=>{const n=acceptedOf(k);return (acceptedCache[n]??=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_'+n+'_EVIDENCE.json','utf8')))[k];};
const saved=()=>Object.assign({},...['M479','M480','M481','M482','M483'].map(n=>{const p='docs/planning/ASSEMBLED_CHARACTER_'+n+'_EVIDENCE.json';return existsSync(p)?JSON.parse(readFileSync(p,'utf8')):{};}));
const put=(k:string,v:unknown)=>{expect(saved()[k]).toBeUndefined();const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',production:'063bdd726b',plan:PLAN[packageId]};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
const receive=(name:Case,seed:number)=>{const n=finalRelief(fixture(name,seed)),a=accepted(name==='main'&&seed===0?'main-0-final':name+'-'+seed);expect(hash(n.prior.registry)).toBe(a.registry);expect(hash(n.d.initialState)).toBe(a.initial);expect(hash(n.d.orderedInputs)).toBe(a.input);expect(hash(enc(n.header))).toBe(a.header);return n;};
type X=Awaited<ReturnType<typeof start<ReturnType<typeof receive>>>>;let active:X|undefined;
const tag=(v:CanonicalValue,s:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&key(v.items[0])===key(text(s));
const fraction=(v:CanonicalValue)=>{const a=readQ(v);return a.numerator+'/'+a.denominator;};
export function learned(x:X){const s=restoreAuthoritativeState(decode(x.r.snapshot().state)),h=harmRows(s.read(harmPath(C,x.b.actions[0])).value,C,x.b.actions[0],1000000n),mean=harmEstimate(h);return {harm:h.map(r=>{const a=items(r,'list'),sample=items(a[4],'list');return {at:String((a[2] as {value:bigint}).value),harm:items(sample[6],'list')[0],receipt:key(a[1]),observation:key(sample[1])};}),mean:mean?mean.numerator+'/'+mean.denominator:null,reward:x.b.actions.map(action=>{const subject=actionRewardSubject(C,action),j=habitJournal(s.read(habitPath(subject)).value,1000000n,'informed'),b=rewardValue(s.read(rewardPath(subject)).value,1000000n,'informed'),h=cueStrength(j,true,1,1000000n,'informed');return {count:j.length,mean:b?.mean===undefined?null:String(b.mean),strength:h.numerator+'/'+h.denominator,samples:b?.samples.map(v=>{const a=items(v,'list');return {at:String(uint(a[2])),performed:a[4],amount:String(uint(a[6]))};})??[]};})};}
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const s=active.r.snapshot();put('failure-'+Object.keys(saved()).filter(k=>k.startsWith('failure-')).length,{test:task.name,case:active.b.name,seed:active.b.seed,at:String(s.clock),state:pack(s.state),outputs:pack(s.outputs),trace:pack(s.trace),inputs:pack(active.b.d.orderedInputs)});}active=undefined;});
export function drawView(x:X,n:number,trace:readonly CanonicalValue[]){const map=compileTimedComparison(x.b.header);return trace.map(v=>rec(v,160n)).filter(t=>key(f(rec(f(t,4n),130n),2n))===key(signed(n))).flatMap(t=>items(f(t,14n),'list')).map(randomDrawRecord).map(d=>{const a=comparisonAddress(f(d,1n)),k=map.bind(BigInt(n),a.causalRootId).resolve(a);expect(k).toBeDefined();expect(f(d,2n)).toEqual(coupledRandomKeyValue(k!));return {key:key(f(d,2n)),span:String(uint(f(d,4n))),result:String(uint(f(d,3n))),firstCandidate:String(uint(f(rec(items(f(d,7n),'list')[0],410n),2n)))};});}
export function capture(x:X,n:number,os:readonly CanonicalValue[],before:ReturnType<typeof learned>){
 const cv=items(os.find(v=>tag(v,CONTROL_VIEW))!,'list'),pr=items(os.find(v=>tag(v,PROTECTION))!,'list'),ready=items(cv.find(v=>tag(v,READINESS))!,'list'),cs=items(os.find(v=>tag(v,'assembled-action-reward/candidates'))!,'list');
 const goal=x.b.name!=='noGoal'||n<11,held=goal&&(x.b.name==='noLoad'||n<11||n>14);
 expect(cv[2],'active goal').toBe(goal);expect(cv[3],'maintained goal').toBe(goal);expect(cv[9],'inhibition').toBe(held);expect(ready[1],'live readiness').toEqual(text('Known'));
 expect(fraction(cs[2]),'live reward task').toBe('1/1');expect(pr[1],'protective row live').toBe(goal);expect(fraction(pr[4])).toBe(goal?(before.mean??'0/1'):'0/1');
 const d=rec(os.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)!,409n),status=rec(f(d,4n),419n),chosen=uint(f(status,1n))===3n?rec(f(status,2n),420n):undefined,raw=rec(f(rec(f(d,3n),408n),2n),403n);
 const action=(v:CanonicalValue)=>x.b.actions.findIndex(a=>key(a)===key(f(rec(v,395n),2n))),choice=chosen?action(f(chosen,1n)):null,probabilities=chosen?items(f(chosen,2n),'list').map(v=>({action:action(f(rec(v,421n),1n)),p:fraction(f(rec(v,421n),2n))})):[];
 const signals=[...items(f(raw,6n),'list'),...(raw.schema.schemaVersion===4n?items(f(raw,7n),'list'):[])].map(v=>{const a=items(v,'list'),s=rec(a[2],402n),k=rec(f(s,1n),401n);return {label:(a[0] as {value:string}).value,action:action(f(k,1n)),criterion:key(f(k,2n)),role:String(uint(f(k,3n))),strength:fraction(f(s,2n)),basis:pack(enc(f(s,3n)))};});
 const protective=signals.filter(s=>s.label==='protectiveGoal');if(goal&&before.mean!==null&&before.mean!=='0/1'){expect(protective).toHaveLength(1);expect(protective[0].strength).toBe(before.mean);}else expect(protective).toHaveLength(0);
 const effect=os.find(v=>tag(v,ACTION_BODY)),e=effect?items(effect,'list'):undefined;if(held){expect(choice).toBe(1);expect(e?.[5]).toEqual(text('Withheld'));}
 const samples=os.filter(v=>tag(v,HARM_SAMPLE)).map(v=>items(v,'list'));expect(samples).toHaveLength(1);
 const decisionMode=chosen?Number(uint(f(chosen,8n))):0,effectivePA=decisionMode===1?(choice===0?'1/1':'0/1'):probabilities.find(v=>v.action===0)?.p??'0/1';
 return {decisionMode,effectivePA,at:n,goal,maintained:cv[3],held,choice,pA:probabilities.find(v=>v.action===0)?.p??'0/1',probabilities,signals,harmSample:pack(enc(list(samples[0]))),decision:pack(enc(d)),control:pack(enc(list(cv))),protection:pack(enc(list(pr))),effect:e?(e[5] as {value:string}).value:null,draws:[] as ReturnType<typeof drawView>};
}
for(const seed of [0,1,2,3,4,5,6,7])for(const name of ['main','noLoad','withheld'] as const)it('final costly '+name+' '+seed,async()=>{
 const x=await start(receive(name,seed));active=x;const probes=[],prefixes=[],boundaries:Record<string,ReturnType<typeof pack>>={};let outputCount=0,acquired:ReturnType<typeof learned>|undefined;
 expect(learned(x).mean).toBe(null);
 for(let i=0;i<128;i++){const before=learned(x),more=await x.r.settleNextInstant(),save=x.r.save(),n=Number(x.r.snapshot().clock);prefixes.push({at:n,more,save:hash(save)});if(!more)break;expect(i).toBeLessThan(127);
  if(n===8){acquired=learned(x);expect(acquired.mean).toBe('1/4');expect(acquired.reward.map(v=>v.count)).toEqual([4,0]);expect(acquired.reward.map(v=>v.mean)).toEqual(['1000',null]);outputCount=items(decode(x.r.snapshot().outputs),'list').length;}
  if(n>=9&&n<=16){expect(acquired).toBeDefined();const out=items(decode(x.r.snapshot().outputs),'list'),p=capture(x,n,out.slice(outputCount),before),after=learned(x);outputCount=out.length;
   if(p.choice!==0||name==='withheld')expect(after).toEqual(before);else {expect(after.harm).toHaveLength(before.harm.length+1);expect(after.harm.at(-1)!.harm).toBe(true);}
   probes.push({...p,before,after});console.info(packageId,name,seed,n,before.mean,p.pA,p.choice,after.mean);
  }
  if(name==='main'&&seed===0&&[8,11,16].includes(n))boundaries[String(n)]=pack(save);
 }
 expect(probes).toHaveLength(8);expect(x.r.snapshot().clock).toBe(101n);expect(x.r.diagnostic()).toBeUndefined();const trace=items(decode(x.r.snapshot().trace),'list');for(const p of probes)p.draws=drawView(x,p.at,trace);
 let resultKey=name==='main'&&seed===0?'main-0-final':name+'-'+seed;
 put(resultKey,{initial:hash(x.b.d.initialState),registry:hash(x.b.s.registry),priorRegistry:hash(x.b.prior.registry),input:hash(x.b.d.orderedInputs),header:hash(enc(x.b.header)),seed,acquired,probes,prefixes,boundaries,terminal:pack(x.r.save())});
},560000);

it.each([8,11,16])('final costly boundary restore %i',async(n)=>{
 const e=saved()['main-0-final'],b=receive('main',0),x=await start(b),bytes=unpack(e.boundaries[String(n)]),peer=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:bytes}));
 expect(hash(peer.save())).toBe(hash(bytes));let i=e.prefixes.findIndex((v:any)=>v.more&&v.at===n)+1;expect(i).toBeGreaterThan(0);let checks=0;
 for(;i<e.prefixes.length;i++){const p=e.prefixes[i];expect(await peer.settleNextInstant()).toBe(p.more);expect(Number(peer.snapshot().clock)).toBe(p.at);expect(hash(peer.save())).toBe(p.save);checks++;}
 expect(hash(peer.save())).toBe(e.terminal.sha256);put('restore-'+n,{pass:true,checkpoint:hash(bytes),suffixes:checks,terminal:hash(peer.save())});
},560000);
it('final costly rollback and snapshot isolation',async()=>{
 const x=await start(receive('main',0)),r=await createCharacterRun(x.m,x.b.d);
 const first=r.snapshot(),originalState=hash(first.state);first.state[0]^=255;expect(hash(r.snapshot().state)).toBe(originalState);
 while(r.snapshot().clock<3n)expect(await r.settleNextInstant()).toBe(true);
 const before=r.snapshot(),save=r.save(),original=traceProducer.traceRecordValue;let hit=false;
 const spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{const out=original(v);if(v.statePatch.operations.some(o=>o.path.rootStateTypeId===362n&&o.path.fieldId===4n)){hit=true;throw Error('M379 after harm patch');}return out;});
 try{await expect(r.settleNextInstant()).rejects.toThrow('M379 after harm patch');expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(r.snapshot()[k])).toBe(hash(before[k]));expect(r.snapshot().clock).toBe(before.clock);expect(()=>r.save()).toThrow('only an active quiescent run');}finally{spy.mockRestore();}
 const peer=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save})),e=saved()['main-0-final'];let i=e.prefixes.findIndex((v:any)=>v.more&&v.at===3)+1;
 for(;i<e.prefixes.length;i++){const p=e.prefixes[i];expect(await peer.settleNextInstant()).toBe(p.more);expect(hash(peer.save())).toBe(p.save);}
 expect(hash(peer.save())).toBe(e.terminal.sha256);put('rollback',{pass:true,afterMutation:true,clockStateOutputTraceUnchanged:true,faultedSaveRejected:true,snapshotIsolated:true,checkpoint:pack(save),completeContinuation:true});
},560000);
it('final costly actual harm and ordering records',()=>{
 const e=saved()['main-0-final'],terminal=rec(decode(unpack(e.terminal)),132n),trace=items(f(terminal,11n),'list').map(v=>rec(v,160n)),world=[];
 for(const p of e.probes){
  const ts=trace.filter(t=>(f(rec(f(t,4n),130n),2n) as {value:bigint}).value===BigInt(p.at));
  const physical=ts.filter(t=>key(f(t,5n))===key(sid(1036,'seam/assembled-reward-experience'))).flatMap(t=>items(f(t,13n),'list')).filter(v=>tag(v,'assembled-reward-experience/0.1/physical')&&items(v,'list').length===6).map(v=>items(v,'list'));
  expect(physical).toHaveLength(p.choice===0?1:0);
  if(p.choice===0){expect(physical[0][3]).toEqual(xAction(p.decision));expect(physical[0][4]).toBe(true);expect(physical[0][5]).toBe(true);}
  world.push({at:p.at,choice:p.choice,actualApplied:physical.length>0&&physical[0][4]===true,actualHarm:physical.length>0&&physical[0][5]===true,prior:p.before.mean,after:p.after.mean});
 }
 expect(world.filter(v=>v.actualApplied&&v.actualHarm)).toHaveLength(4);put('actualWorld',{pass:true,rows:world,diagnosticIsWorldOutput:true});
 function xAction(p:ReturnType<typeof pack>){const d=rec(decode(unpack(p)),409n),s=rec(f(d,4n),419n),c=rec(f(s,2n),420n);return f(rec(f(c,1n),395n),2n);}
});

it('final costly decision modes and ordinary reason classification',()=>{
 const all=saved(),b=receive('main',0),definitions=items(items(decode(b.s.registry),'list')[0],'set');
 const definition=(name:string)=>f(rec(definitions.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n&&key(f(v,1n))===key(sid(1027,'definition/'+name)))!,171n),4n);
 const dice=definition('task-reason-dice'),arb=rec(definition('task-arbitration'),440n);
 const analyze=(raw:CanonicalValue,nuclei:readonly CanonicalValue[])=>{
  const candidates=items(f(rec(f(rec(raw,403n),2n),398n),3n),'list').map(v=>f(rec(v,397n),1n));
  const options=candidates.map(candidate=>{let distribution=new Map([[0n,ONE]]),reasonMass=ZERO;
   for(const v of nuclei.filter(v=>key(f(rec(f(rec(v,407n),1n),404n),1n))===key(candidate))){const d=readDistribution(f(rec(v,407n),7n));distribution=convolve(distribution,d);reasonMass=reasonMass.add(absolute(expectation(d)));}
   return {key:candidate,distribution,reasonMass};});
  return analyzeOptions(options,readQ(f(arb,1n)),readQ(f(arb,2n)),3);
 };
 const rows:any[]=[];for(const seed of[0,1,2,3])for(const name of['main','noLoad','withheld']){
  const v=all[name==='main'&&seed===0?'main-0-final':name+'-'+seed];expect(v).toBeDefined();
  for(const p of v.probes){const decision=rec(decode(unpack(p.decision)),409n),context=rec(f(decision,3n),408n),raw=rec(f(context,2n),403n),data=rec(f(rec(f(decision,4n),419n),2n),420n);
   const compiled=compileDescribedReasons(raw,dice,3,'SourceCoverage',true,true);expect(key(list(compiled.nuclei))).toBe(key(f(context,3n)));
   const a=analyze(raw,compiled.nuclei),mode=Number(uint(f(data,8n))),expectedMode={Auto:1,QuietRoll:2,PlayerFacingRoll:3}[a.mode];
   expect(mode).toBe(expectedMode);expect(a.probabilities.map(v=>v.probability.numerator+'/'+v.probability.denominator)).toEqual(items(f(data,2n),'list').map(v=>fraction(f(rec(v,421n),2n))));
   if(mode===1){expect(items(f(data,9n),'list')).toHaveLength(0);expect(p.draws).toHaveLength(0);expect(key(f(data,1n))).toBe(key(a.ranked[0].key));}else expect(p.draws.length).toBeGreaterThan(0);
   rows.push({name,seed,at:p.at,mode:a.mode,analyticalPA:p.pA,effectivePA:mode===1?(p.choice===0?'1/1':'0/1'):p.pA,choice:p.choice,actualDraws:p.draws.length,contest:fraction(f(data,4n))});
  }
 }
 const ablations=[];for(const n of[11,13]){
  const p=all['main-0-final'].probes.find((v:any)=>v.at===n),d=rec(decode(unpack(p.decision)),409n),context=rec(f(d,3n),408n),raw=rec(f(context,2n),403n);
  const keep=(field:bigint)=>items(f(raw,field),'list').filter(v=>key(items(v,'list')[0])!==key(text('primary'))),task=keep(6n),need=raw.schema.schemaVersion===4n?keep(7n):[];
  expect(task.map(v=>items(v,'list')[0])).toContainEqual(text('learnedReward'));expect(task.map(v=>items(v,'list')[0])).toContainEqual(text('protectiveGoal'));
  const changed=record(raw.schema,new Map([...raw.fields].map(([k,v])=>[k,k===3n?set(task.filter(v=>key(items(v,'list')[1])===key(sid(1040,'Commitment'))).map(v=>items(v,'list')[2])):k===5n?set(task.filter(v=>key(items(v,'list')[1])===key(sid(1040,'Value'))).map(v=>items(v,'list')[2])):k===6n?list(task):k===7n?list(need):v])));
  const c=compileDescribedReasons(changed,dice,3,'SourceCoverage',true,true),a=analyze(changed,c.nuclei);
  ablations.push({at:n,removed:'primary descriptions only; captured learnedReward/protectiveGoal unchanged',input:pack(enc(changed)),nuclei:pack(enc(list(c.nuclei))),mode:a.mode,probabilities:a.probabilities.map(v=>v.probability.numerator+'/'+v.probability.denominator),contest:a.contest.numerator+'/'+a.contest.denominator});
 }
 expect(rows).toHaveLength(96);expect(rows.every(v=>v.mode==='Auto'&&v.actualDraws===0)).toBe(true);
 put('decisionModeClassification',{thetaRoll:fraction(f(arb,1n)),thetaPlayer:fraction(f(arb,2n)),rows,ablations,meaning:'analytical dice probabilities are not effective choice probabilities in Auto; zero actual draws is no paired-random claim'});
 console.info(packageId+' MODES',JSON.stringify({thetaRoll:fraction(f(arb,1n)),auto:rows.length,ablations:ablations.map(v=>({at:v.at,mode:v.mode,p:v.probabilities}))}));
});

it('final costly complete fixed cohort and actual consequences',()=>{
 const all=saved(),b=receive('main',0),rows:any[]=[],worldRows:any[]=[];let shared=0,auto=0,roll=0,analyticalChanged=0,effectiveChanged=0,sequenceChanged=0;
 for(const seed of[0,1,2,3,4,5,6,7]){
  const arms=['main','noLoad','withheld'].map(name=>({name,e:all[name==='main'&&seed===0?'main-0-final':name+'-'+seed]}));
  for(const {name,e} of arms){
   expect(e).toBeDefined();expect(e.seed).toBe(seed);for(const k of['initial','registry','header'])expect(e[k]).toBe(arms[0].e[k]);
   expect(e.input).toBe(all[name==='main'?'main-0-final':name+'-0'].input);
   expect(e.prefixes).toHaveLength(34);expect(e.prefixes.at(-1)).toMatchObject({at:101,more:false,save:e.terminal.sha256});expect(e.probes).toHaveLength(8);
   const terminal=rec(decode(unpack(e.terminal)),132n),trace=items(f(terminal,11n),'list').map(v=>rec(v,160n));let previous=e.acquired,costly=0;
   const effective:string[]=[],modes:number[]=[];
   for(const p of e.probes){
    expect(p.before).toEqual(previous);expect(p.goal).toBe(true);expect(p.maintained).toBe(true);
    const ts=trace.filter(t=>(f(rec(f(t,4n),130n),2n) as {value:bigint}).value===BigInt(p.at));
    const protect=ts.find(t=>key(f(t,5n))===key(sid(1036,'seam/assembled-protective-meaning')))!;
    const read=items(f(protect,11n),'list').map(v=>rec(v,147n)).find(v=>key(f(v,2n))===key(statePathValue(harmPath(C,b.actions[0]))))!;
    expect(read).toBeDefined();expect(f(read,3n)).toBe(true);
    const prior=harmRows(f(read,4n),C,b.actions[0],1000000n),mean=harmEstimate(prior)!;expect(mean.numerator+'/'+mean.denominator).toBe(p.before.mean);expect(prior).toHaveLength(p.before.harm.length);
    for(const v of prior)expect((items(v,'list')[2] as {value:bigint}).value).toBeLessThan(BigInt(p.at));
    expect(p.signals.filter((v:any)=>v.label==='protectiveGoal').map((v:any)=>v.strength)).toEqual([p.before.mean]);
    const d=rec(decode(unpack(p.decision)),409n),data=rec(f(rec(f(d,4n),419n),2n),420n),mode=Number(uint(f(data,8n))),actual=mode===1?(p.choice===0?'1/1':'0/1'):p.pA;
    if(mode===1){auto++;expect(p.draws).toHaveLength(0);expect(items(f(data,9n),'list')).toHaveLength(0);}else{roll++;expect(p.draws.length).toBeGreaterThan(0);}
    expect(ts.flatMap(t=>items(f(t,14n),'list'))).toHaveLength(p.draws.length);if(p.decisionMode!==undefined){expect(p.decisionMode).toBe(mode);expect(p.effectivePA).toBe(actual);}modes.push(mode);effective.push(actual);
    const physical=ts.filter(t=>key(f(t,5n))===key(sid(1036,'seam/assembled-reward-experience'))).flatMap(t=>items(f(t,13n),'list')).filter(v=>tag(v,'assembled-reward-experience/0.1/physical')&&items(v,'list').length===6).map(v=>items(v,'list'));
    expect(physical).toHaveLength(p.choice===0?1:0);if(p.choice===0){expect(physical[0][3]).toEqual(b.actions[0]);expect(physical[0][4]).toBe(true);expect(physical[0][5]).toBe(true);costly++;}
    if(p.choice===0&&name==='main'){expect(p.after.harm).toHaveLength(p.before.harm.length+1);expect(p.after.harm.at(-1)).toMatchObject({at:String(p.at),harm:true});const sample=items(decode(unpack(p.harmSample)),'list');expect(p.after.harm.at(-1).observation).toBe(key(sample[1]));}
    else expect(p.after).toEqual(p.before);
    expect(p.after.mean).toBe(fraction(q(p.after.harm.filter((v:any)=>v.harm).length,p.after.harm.length)));
    if(name==='noLoad'||p.at<11||p.at>14){expect(p.choice).toBe(1);expect(p.held).toBe(true);}else expect(p.held).toBe(false);
    worldRows.push({name,seed,at:p.at,choice:p.choice,actualApplied:physical.length>0,actualHarm:physical.length>0,prior:p.before.mean,after:p.after.mean});
    previous=p.after;
   }
   rows.push({name,seed,sequence:e.probes.map((p:any)=>'AB'[p.choice]).join(''),costly,finalMean:previous.mean,modes,effective,analytical:e.probes.map((p:any)=>p.pA),terminal:e.terminal.sha256});
  }
  const main=arms[0].e,withheld=arms[2].e;for(let i=0;i<8;i++){
   const a=main.probes[i],c=withheld.probes[i];for(const d of a.draws){const peer=c.draws.find((v:any)=>v.key===d.key);if(peer){shared++;expect(peer.firstCandidate).toBe(d.firstCandidate);if(peer.span===d.span)expect(peer.result).toBe(d.result);}}
  }
  const m=rows.find(r=>r.name==='main'&&r.seed===seed),w=rows.find(r=>r.name==='withheld'&&r.seed===seed);
  if(m.analytical.join()!==w.analytical.join())analyticalChanged++;if(m.effective.join()!==w.effective.join())effectiveChanged++;if(m.sequence!==w.sequence)sequenceChanged++;
 }
 const repeated=rows.filter(r=>r.name==='main'&&r.costly>=2);expect(repeated.length).toBeGreaterThan(0);expect(rows).toHaveLength(24);expect(worldRows).toHaveLength(192);
 put('completeCohort',{pass:true,rows,worldRows,auto,roll,sharedRawCandidates:shared,analyticalChangedSeeds:analyticalChanged,effectiveChangedSeeds:effectiveChanged,sequenceChangedSeeds:sequenceChanged,repeatedCostlySeeds:repeated.map(v=>v.seed),completeNativeRuns:24,wholeSavePrefixes:24*34,decisionModeMeaning:'Auto is deterministic; analytical dice probabilities are conditional calculations, not effective choice probabilities'});
 console.info(packageId+' COHORT',JSON.stringify({runs:rows.length,auto,roll,shared,analyticalChanged,effectiveChanged,sequenceChanged,repeated:repeated.length}));
},560000);

// M479–M483 correspondence of this package's costly records with accepted M378–M383 (0.169).
it('correspondence'+packageId.slice(1)+' final costly against accepted M378–M383 0.169',()=>{
 const w=JSON.parse(readFileSync(file,'utf8'));
 const arms=(...s:number[])=>s.flatMap(n=>['main','noLoad','withheld'].map(a=>a==='main'&&n===0?'main-0-final':a+'-'+n));
 const expected=({M479:arms(0,1),M480:[...arms(2,3),'decisionModeClassification'],M481:arms(4,5),M482:[...arms(6,7),'completeCohort'],M483:['actualWorld','harmSafety','restore-11','restore-16','restore-8','rollback']} as Record<string,string[]>)[packageId];
 expect(Object.keys(w).filter(k=>!['candidate','production','plan'].includes(k)).sort()).toEqual([...expected].sort());
 const ID=new Set(['registry','priorRegistry','prefixes','terminal','checkpoint']);
 const isBlock=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!ID.has(k)&&!isBlock(x)).map(([k,x])=>[k,strip(x)])):v;
 const before:Record<string,any>={},after:Record<string,any>={};
 // M381's reporting amendment added decisionMode/effectivePA to captures after M378/M380 ran;
 // where an accepted probe lacks them, compare with M381's decisionModeClassification of the same decision.
 const modes=accepted('decisionModeClassification').rows,modeId:Record<string,number>={Auto:1,QuietRoll:2,PlayerFacingRoll:3},amended:Record<string,number>={};
 const acceptedView=(k:string)=>{const a=accepted(k);if(!a?.probes||a.probes.every((p:any)=>p.decisionMode!==undefined))return a;const [name,seed]=[k.split('-')[0],Number(k.split('-')[1])];
  return {...a,probes:a.probes.map((p:any)=>{expect(p.decisionMode,k+' accepted pre-amendment').toBeUndefined();const row=modes.find((r:any)=>r.name===name&&r.seed===seed&&r.at===p.at);expect(row,k+' M381 classification row '+p.at).toBeDefined();expect(row.analyticalPA).toBe(p.pA);expect(row.choice).toBe(p.choice);amended[k]=(amended[k]??0)+1;return {...p,decisionMode:modeId[row.mode],effectivePA:row.effectivePA};})};};
 for(const k of expected){const a=acceptedView(k),b=w[k];expect(a,k+' accepted').toBeDefined();
  expect(strip(b),k+' semantic values').toEqual(strip(a));
  if(b.prefixes){expect(b.prefixes.map((p:any)=>[p.at,p.more]),k+' prefix instants').toEqual(a.prefixes.map((p:any)=>[p.at,p.more]));expect(b.priorRegistry,k+' prior registry').toBe(a.registry);}
  before[k]=a;after[k]=b;}
 const hasBlock=(v:any):boolean=>isBlock(v)||(!!v&&typeof v==='object'&&Object.values(v).some(hasBlock));
 const r=hasBlock(after)?correspondEvidence(before,after,p=>/\/(terminal|boundaries\/\d+|checkpoint)$/.test(p)?'save':/\/(decision|basis|input|nuclei)$/.test(p)?'state':/\/(harmSample|control|protection)$/.test(p)?'exact':undefined):{rows:[] as any[],exact:[] as string[],within:[] as string[],classification:'No compressed blocks; semantic values only.'};
 const rows=r.rows.reduce((n:number,x:any)=>n+x.traceRows,0),strict=r.rows.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=r.rows.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info(packageId+' correspondence',r.rows.length,rows,r.exact.length,r.within.length,JSON.stringify(strict),JSON.stringify(order),JSON.stringify((r as any).stateDescriptionOrder??[]),JSON.stringify(amended));
 const key='correspondence'+packageId.slice(1);expect(w[key]).toBeUndefined();w[key]={saves:r.rows,exact:r.exact,within:r.within,stateDescriptionOrder:(r as any).stateDescriptionOrder??[],traceRows:rows,strict,descriptionOrder:order,amendedDecisionModes:amended,classification:r.classification};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
