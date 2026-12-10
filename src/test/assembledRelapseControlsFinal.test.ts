/** M477/M478: the ten M377 relapse controls on final0.186 through finalRelief, and each package's correspondence. */
import {it,expect,afterEach} from 'vitest';
import {fixture,start,cases,rec,f,uint,items,key,decode,enc,list,text,signed,C,type ControlCase,type CanonicalValue} from './fixtures/assembledRelapseControls';
import {finalRelief} from './fixtures/assembledHabitFinal';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
import {habitPath,rewardPath,habitJournal,rewardValue,cueStrength} from '../assembled/habit';
import {actionRewardSubject} from '../assembled/actionReward';
import {readQ} from '../campaign2/cognitiveMath';
import {CONTROL_VIEW} from '../assembled/control';
import {PROTECTION} from '../assembled/protectiveIdentity';
import {ACTION_BODY} from '../assembled/actionBody';
import {READINESS} from '../assembled/sleepControl';
import {restoreAuthoritativeState} from '../substrate/state';
import {compileTimedComparison} from '../assembled/timedComparison';
import {comparisonAddress} from '../assembled/comparison';
import {coupledRandomKeyValue} from '../substrate/random';
import {randomDrawRecord} from '../assembled/codecs';
import {safe} from './assembledIntoxicationCohort.test';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless evidence.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error Package routing only.
const packageId=process.env.CHARACTER_MEMORY_PACKAGE==='M478'?'M478':'M477';
const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const unpack=(v:ReturnType<typeof pack>)=>{const b=new Uint8Array(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));expect(b.length).toBe(v.length);expect(hash(b)).toBe(v.sha256);return b;};
const PLAN:Record<string,string>={M477:'b744a097',M478:'ca6a1986'},accepted377=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M377_EVIDENCE.json','utf8'));
const saved=()=>Object.assign({},...['M477','M478'].map(n=>{const p='docs/planning/ASSEMBLED_CHARACTER_'+n+'_EVIDENCE.json';return existsSync(p)?JSON.parse(readFileSync(p,'utf8')):{};}));
const put=(k:string,v:unknown)=>{expect(saved()[k]).toBeUndefined();const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',production:'063bdd726b',plan:PLAN[packageId]};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
const receive=(name:ControlCase)=>{const n=finalRelief(fixture(name)),a=accepted377[name];expect(hash(n.prior.registry)).toBe(a.registry);expect(hash(n.d.initialState)).toBe(a.initial);expect(hash(n.d.orderedInputs)).toBe(a.input);expect(hash(enc(n.header))).toBe(a.header);return n;};
type X=Awaited<ReturnType<typeof start<ReturnType<typeof receive>>>>;let active:X|undefined;
const tag=(v:CanonicalValue,s:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&key(v.items[0])===key(text(s));
const fraction=(v:CanonicalValue)=>{const a=readQ(v);return a.numerator+'/'+a.denominator;};
function learned(x:X){const s=restoreAuthoritativeState(decode(x.r.snapshot().state));return x.b.actions.map(action=>{const subject=actionRewardSubject(C,action),j=habitJournal(s.read(habitPath(subject)).value,1000000n,'informed'),b=rewardValue(s.read(rewardPath(subject)).value,1000000n,'informed'),h=cueStrength(j,true,1,1000000n,'informed');return {count:j.length,mean:b?.mean===undefined?null:String(b.mean),strength:h.numerator+'/'+h.denominator,samples:b?.samples.map(v=>{const a=items(v,'list');return {at:String(uint(a[2])),performed:a[4],amount:String(uint(a[6]))};})??[]};});}
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const s=active.r.snapshot();put('failure-'+Object.keys(saved()).filter(k=>k.startsWith('failure-')).length,{test:task.name,case:active.b.controlCase,at:String(s.clock),state:pack(s.state),outputs:pack(s.outputs),trace:pack(s.trace),inputs:pack(active.b.d.orderedInputs)});}active=undefined;});
function drawView(x:X,n:number,trace:readonly CanonicalValue[]){const map=compileTimedComparison(x.b.header);return trace.map(v=>rec(v,160n)).filter(t=>key(f(rec(f(t,4n),130n),2n))===key(signed(n))).flatMap(t=>items(f(t,14n),'list')).map(randomDrawRecord).map(d=>{const a=comparisonAddress(f(d,1n)),k=map.bind(BigInt(n),a.causalRootId).resolve(a);expect(k).toBeDefined();expect(f(d,2n)).toEqual(coupledRandomKeyValue(k!));return {key:key(f(d,2n)),span:String(uint(f(d,4n))),result:String(uint(f(d,3n))),firstCandidate:String(uint(f(rec(items(f(d,7n),'list')[0],410n),2n)))};});}
function decisionView(x:X,d:CanonicalValue){
 const r=rec(d,409n),status=rec(f(r,4n),419n);expect(uint(f(status,1n)),'actual chosen action').toBe(3n);
 const c=rec(f(status,2n),420n),raw=rec(f(rec(f(r,3n),408n),2n),403n),action=(v:CanonicalValue)=>x.b.actions.findIndex(a=>key(a)===key(f(rec(v,395n),2n))),choice=action(f(c,1n));
 const probabilities=items(f(c,2n),'list').map(v=>({action:action(f(rec(v,421n),1n)),p:fraction(f(rec(v,421n),2n))}));
 const origins=items(f(rec(f(raw,2n),398n),3n),'list').map(v=>{const o=rec(v,397n);return {action:action(f(o,1n)),tasks:items(f(o,2n),'set').map(v=>key(f(rec(v,396n),1n)))};});
 const signals=[...items(f(raw,6n),'list'),...(raw.schema.schemaVersion===4n?items(f(raw,7n),'list'):[])].map(v=>{const a=items(v,'list'),s=rec(a[2],402n),k=rec(f(s,1n),401n);return {label:(a[0] as {value:string}).value,action:action(f(k,1n)),criterion:key(f(k,2n)),role:String(uint(f(k,3n))),strength:fraction(f(s,2n))};});
 return {choice,probabilities,pA:probabilities.find(v=>v.action===0)?.p??'0/1',origins,signals,raw:pack(enc(raw)),decision:pack(enc(d))};
}
function capture(x:X,n:number,os:readonly CanonicalValue[]){
 const name=x.b.controlCase,cv=items(os.find(v=>tag(v,CONTROL_VIEW))!,'list'),pr=items(os.find(v=>tag(v,PROTECTION))!,'list'),cs=items(os.find(v=>tag(v,'assembled-action-reward/candidates'))!,'list'),ready=items(cv.find(v=>tag(v,READINESS))!,'list');
 const active=name!=='noGoal'&&!(name==='retired'&&n>=11),maintained=active&&!(name==='lost'&&n===12),held=maintained&&n!==12;
 expect(cv[2],'known goal state').toBe(active);expect(cv[3],'maintenance state').toBe(maintained);expect(cv[9],'temporary inhibition').toBe(held);
 expect(fraction(cs[2]),'live reward task').toBe('1/1');expect(pr[1],'protective reason liveness').toBe(maintained);expect(fraction(pr[4])).toBe(maintained?'3/5':'0/1');
 expect(ready[1]).toEqual(text((name==='deniedCard'||name==='absentUnknown')&&n===12?'Unavailable':'Known'));
 const d=os.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)!;expect(d).toBeDefined();const decision=decisionView(x,d);
 if(held||name==='unseenTraining'){expect(decision.choice).toBe(1);expect(decision.pA).toBe('0/1');}
 const effect=items(os.find(v=>tag(v,ACTION_BODY))!,'list');expect(effect[3]).toEqual(x.b.actions[decision.choice]);expect(effect[5]).toEqual(text(decision.choice===1?'Withheld':name==='hiddenBlocked'?'Blocked':'Applied'));
 const appraisal=os.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===384n);expect(appraisal).toHaveLength(1);
 const reward=items(cs[4],'list').map(v=>{const a=items(v,'list');return {action:x.b.actions.findIndex(z=>key(z)===key(a[0])),h:fraction(a[3]),known:a[4],eligible:a[5],admitted:a[6]};});
 return {at:n,active,maintained,held,inhibit:cv[9],card:cv[4],spare:String(uint(cv[8])),readiness:(ready[1] as {value:string}).value,reward,...decision,effect:(effect[5] as {value:string}).value,appraisal:pack(enc(appraisal[0])),control:pack(enc(list(cv))),protection:pack(enc(list(pr))),draws:[] as ReturnType<typeof drawView>};
}
it.each(cases)('final relapse control %s',async(name)=>{
 const x=await start(receive(name));active=x;expect(learned(x).map(v=>v.count)).toEqual([0,0]);let acquired:ReturnType<typeof learned>|undefined,outputCount=0;const probes=[],prefixes=[];
 for(let i=0;i<128;i++){const before=learned(x),more=await x.r.settleNextInstant(),n=Number(x.r.snapshot().clock);prefixes.push({at:n,more,save:hash(x.r.save())});if(!more)break;expect(i).toBeLessThan(127);
  if(n===8){acquired=learned(x);expect(acquired.map(v=>v.count)).toEqual(name==='unseenTraining'?[0,0]:[4,0]);expect(acquired.map(v=>v.mean)).toEqual(name==='unseenTraining'?[null,null]:['200',null]);outputCount=items(decode(x.r.snapshot().outputs),'list').length;}
  if(n>=9&&n<=13){expect(acquired).toBeDefined();const out=items(decode(x.r.snapshot().outputs),'list'),p=capture(x,n,out.slice(outputCount)),after=learned(x);outputCount=out.length;
   if(name==='negativeBelief'){expect(before[0].mean).toBe(n<=11?'200':'167');expect(after[0].mean).toBe(n<11?'200':'167');expect(after[0].count).toBe(4);expect(after[0].strength).toBe('1/2');expect(after[0].samples.length).toBe(n<11?5:6);
    const reward=p.signals.find(v=>v.label==='learnedReward'&&v.action===0);if(n===12){expect(reward).toBeDefined();expect(reward!.strength).toBe('167/1000');}
   }else expect(after).toEqual(acquired);
   if(name==='otherCue'&&n===12){expect(p.reward[0].h).toBe('0/1');expect(p.reward[0].eligible).toBe(true);}
   probes.push({...p,before,after});console.info(packageId+' probe',name,n,p.active,p.maintained,p.pA,p.choice,p.effect);
  }
 }
 expect(probes).toHaveLength(5);expect(x.r.snapshot().clock).toBe(101n);expect(x.r.diagnostic()).toBeUndefined();const trace=items(decode(x.r.snapshot().trace),'list');for(const p of probes)p.draws=drawView(x,p.at,trace);
 const observer=['deniedCard','absentUnknown','hiddenAllowed','hiddenBlocked'].includes(name)?pack(safe(x.r,items(decode(x.r.snapshot().outputs),'list'))):undefined;
 put(name,{registry:hash(x.b.s.registry),priorRegistry:hash(x.b.prior.registry),initial:hash(x.b.d.initialState),input:hash(x.b.d.orderedInputs),header:hash(enc(x.b.header)),seed:x.b.seed,changed:x.b.changed,acquired,probes,prefixes,safe:observer,terminal:pack(x.r.save())});
 console.info(packageId+' complete',name,probes.map(p=>p.choice),probes.map(p=>p.pA));
},560000);
it('final relapse controls complete',()=>{
 const e=saved();for(const name of cases)expect(e[name]).toBeDefined();
 for(const [a,b] of [['deniedCard','absentUnknown'],['hiddenAllowed','hiddenBlocked']]as const){
  for(const k of ['registry','initial','header','seed','acquired'])expect(e[a][k]).toEqual(e[b][k]);expect((()=>{const x=unpack(e[a].safe),y=unpack(e[b].safe);return x.length===y.length&&x.every((v,i)=>v===y[i]);})(),'complete safe bytes').toBe(true);expect(e[a].probes.map((p:any)=>p.draws)).toEqual(e[b].probes.map((p:any)=>p.draws));
 }
 expect(e.hiddenAllowed.probes[3].choice).toBe(0);expect(e.hiddenBlocked.probes[3].choice).toBe(0);expect(e.hiddenAllowed.probes[3].effect).toBe('Applied');expect(e.hiddenBlocked.probes[3].effect).toBe('Blocked');
 const prior=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M475_EVIDENCE.json','utf8'))['main-7'],baseRaw=rec(decode(unpack(prior.probes[3].decision)),409n),raw=rec(f(rec(f(baseRaw,3n),408n),2n),403n),originCount=items(f(rec(f(raw,2n),398n),3n),'list').reduce((n,v)=>n+items(f(rec(v,397n),2n),'set').length,0),now=e.otherCue.probes[3];
 expect(now.origins.reduce((n:number,v:any)=>n+v.tasks.length,0)).toBeLessThan(originCount);expect(now.appraisal.sha256).toBe(prior.probes[3].appraisal.sha256);
 expect(e.lost.probes.map((p:any)=>p.maintained)).toEqual([true,true,true,false,true]);expect(e.retired.probes.map((p:any)=>p.active)).toEqual([true,true,false,false,false]);
 put('comparison',{pass:true,allCases:[...cases],otherCueRemovesHabitOrigins:true,unknownAcquisition:true,negativeInformationMean167:true,retirementSeparate:true,lostMaintenanceRecovers:true,hiddenCardEqual:true,hiddenPhysicalOutcomeEqual:true});
});

// M477/M478 correspondence of this package's control records with accepted M377 (0.168).
it('correspondence'+packageId.slice(1)+' final relapse controls against accepted M377 0.168',()=>{
 const w=JSON.parse(readFileSync(file,'utf8'));
 const expected=packageId==='M477'?['negativeBelief','noGoal','otherCue','retired','unseenTraining']:['absentUnknown','comparison','deniedCard','hiddenAllowed','hiddenBlocked','lost'];
 expect(Object.keys(w).filter(k=>!['candidate','production','plan'].includes(k)).sort()).toEqual(expected);
 const ID=new Set(['registry','priorRegistry','prefixes']);
 const isBlock=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!ID.has(k)&&!isBlock(x)).map(([k,x])=>[k,strip(x)])):v;
 const before:Record<string,any>={},after:Record<string,any>={},safeEqualPrior:Record<string,boolean>={};
 // M377 saved the corrected reason reads of five controls separately (reasonReaderCorrection),
 // keeping their original empty signal views; compare those cases' signals to the corrected reads.
 const corrections=accepted377.reasonReaderCorrection.corrections,corrected:Record<string,number>={};
 const acceptedView=(k:string)=>{const a=accepted377[k],c=corrections[k];if(!c)return a;expect(c).toHaveLength(a.probes.length);
  return {...a,probes:a.probes.map((p:any,i:number)=>{expect(p.signals,k+' accepted original view empty').toEqual([]);expect(c[i].at).toBe(p.at);expect(c[i].decisionSha256).toBe(p.decision.sha256);corrected[k]=(corrected[k]??0)+1;return {...p,signals:c[i].signals};})};};
 for(const k of expected){const a=acceptedView(k),b=w[k];expect(a,k+' accepted').toBeDefined();
  expect(strip(b),k+' semantic values').toEqual(strip(a));
  if(b.prefixes){expect(b.prefixes.map((p:any)=>[p.at,p.more]),k+' prefix instants').toEqual(a.prefixes.map((p:any)=>[p.at,p.more]));expect(b.priorRegistry,k+' prior registry').toBe(a.registry);}
  if(b.safe)safeEqualPrior[k]=b.safe.sha256===a.safe.sha256;
  before[k]=a;after[k]=b;}
 const r=correspondEvidence(before,after,p=>/\/terminal$/.test(p)?'save':/\/(decision|raw)$/.test(p)?'state':/\/safe$/.test(p)?'within':/\/(appraisal|control|protection)$/.test(p)?'exact':undefined);
 const rows=r.rows.reduce((n:number,x:any)=>n+x.traceRows,0),strict=r.rows.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=r.rows.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info(packageId+' correspondence',r.rows.length,rows,r.exact.length,r.within.length,JSON.stringify(strict),JSON.stringify(order),JSON.stringify((r as any).stateDescriptionOrder??[]),JSON.stringify(safeEqualPrior),JSON.stringify(corrected));
 const key='correspondence'+packageId.slice(1);expect(w[key]).toBeUndefined();w[key]={saves:r.rows,exact:r.exact,within:r.within,stateDescriptionOrder:(r as any).stateDescriptionOrder??[],traceRows:rows,strict,descriptionOrder:order,safeEqualPrior,correctedReasonReads:corrected,classification:r.classification};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
