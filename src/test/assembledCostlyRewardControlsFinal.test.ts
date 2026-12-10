/** M484/M485: M384–M387 costly reward controls on final0.186 through finalRelief, and each package's correspondence. */
import {it,expect,afterEach} from 'vitest';
import {fixture,start,cases,rec,f,uint,items,key,decode,enc,list,text,q,C,type CanonicalValue} from './fixtures/assembledCostlyReward';
import {learned,capture,drawView} from './assembledCostlyReward.test';
import {safe} from './assembledIntoxicationCohort.test';
import {decisionHistoryView,decisionPresentationView} from '../assembled/decisionView';
import {restorePreparedCharacterRun} from '../assembled/character';
import {cachedMemory} from './fixtures/assembledCostlyReward';
import {finalRelief} from './fixtures/assembledHabitFinal';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
import {restoreAuthoritativeState} from '../substrate/state';
import {record} from '../substrate/canonicalEncoding';
import {sid} from '../assembled/skill';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless evidence.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error Package routing only.
const packageId=process.env.CHARACTER_MEMORY_PACKAGE==='M485'?'M485':'M484';
const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const unpack=(v:ReturnType<typeof pack>)=>{const b=new Uint8Array(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));expect(hash(b)).toBe(v.sha256);expect(b.length).toBe(v.length);return b;};
const PLAN:Record<string,string>={M484:'14875984',M485:'a7adf2af'},acceptedCache:Record<string,any>={};
const acceptedOf=(k:string)=>['noAcquisition','otherCue','unavailable','noBenefit','admissions'].includes(k)?'M384':['noGoal','harmless','failed','trueReports'].includes(k)?'M386':'M387';
const accepted=(k:string)=>{const n=acceptedOf(k);return (acceptedCache[n]??=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_'+n+'_EVIDENCE.json','utf8')))[k];};
const saved=()=>Object.assign({},...['M482','M484','M485'].map(n=>{const p='docs/planning/ASSEMBLED_CHARACTER_'+n+'_EVIDENCE.json';return existsSync(p)?JSON.parse(readFileSync(p,'utf8')):{};}));
const put=(k:string,v:unknown)=>{expect(saved()[k]).toBeUndefined();const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',production:'063bdd726b',plan:PLAN[packageId]};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
const receive=(name:typeof cases[number])=>{const n=finalRelief(fixture(name,7)),a=accepted(name);expect(hash(n.prior.registry)).toBe(a.registry);expect(hash(n.d.initialState)).toBe(a.initial);expect(hash(n.d.orderedInputs)).toBe(a.input);expect(hash(enc(n.header))).toBe(a.header);return n;};
type X=Awaited<ReturnType<typeof start<ReturnType<typeof receive>>>>;let active:X|undefined;
const tag=(v:CanonicalValue,s:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&key(v.items[0])===key(text(s));
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const s=active.r.snapshot();put('failure-'+Object.keys(saved()).filter(k=>k.startsWith('failure-')).length,{test:task.name,name:active.b.name,at:String(s.clock),state:pack(s.state),outputs:pack(s.outputs),trace:pack(s.trace),inputs:pack(active.b.d.orderedInputs)});}active=undefined;});
it('final costly five control admissions',async()=>{for(const name of ['noAcquisition','otherCue','unavailable','noGoal','noBenefit'] as const){const x=await start(finalRelief(fixture(name,7)));expect(x.r.snapshot().clock).toBe(0n);}put('admissions',{pass:true,cases:5});},100000);
it.each(cases.filter(n=>!['main','noLoad','withheld'].includes(n)))('final costly control %s',async(name)=>{
 const x=await start(receive(name));active=x;expect(learned(x).mean).toBe(null);
 const probes=[],prefixes=[];let peer:typeof x.r|undefined,restoredSuffixes=0;let acquired:ReturnType<typeof learned>|undefined,outputCount=0;
 for(let i=0;i<128;i++){
  const before=learned(x),more=await x.r.settleNextInstant(),n=Number(x.r.snapshot().clock);if(peer){expect(await peer.settleNextInstant()).toBe(more);expect(hash(peer.save())).toBe(hash(x.r.save()));restoredSuffixes++;}prefixes.push({at:n,more,save:hash(x.r.save())});if(!more)break;expect(i).toBeLessThan(127);
  if(n===8){acquired=learned(x);expect(acquired.harm).toHaveLength(name==='noAcquisition'?0:4);expect(acquired.mean).toBe(name==='noAcquisition'?null:name==='harmless'?'0/1':'1/4');expect(acquired.reward[0].mean).toBe(name==='noAcquisition'?null:name==='noBenefit'?'0':'1000');expect(acquired.reward[0].count).toBe(name==='noAcquisition'?0:4);outputCount=items(decode(x.r.snapshot().outputs),'list').length;}
  if(n>=9&&n<=16){
   expect(acquired).toBeDefined();const out=items(decode(x.r.snapshot().outputs),'list'),os=out.slice(outputCount),p=capture(x,n,os,before),after=learned(x);outputCount=out.length;
   const cs=items(os.find(v=>tag(v,'assembled-action-reward/candidates'))!,'list'),rows=items(cs[4],'list'),a=items(rows.find(v=>key(items(v,'list')[0])===key(x.b.actions[0]))!,'list');
   const candidate={h:key(a[3]),known:a[4],eligible:a[5],admitted:a[6]};
   if(['noAcquisition','noBenefit','unavailable'].includes(name)){expect(p.choice).not.toBe(0);expect(candidate.admitted).toBe(false);}
   if(name==='unavailable'){expect(candidate.known).toBe(false);expect(candidate.eligible).toBe(true);}
   if(['noAcquisition','noBenefit'].includes(name))expect(candidate.eligible).toBe(false);
   if(name==='otherCue'){expect(a[3]).toEqual(q(0,1));expect(candidate.eligible).toBe(true);expect(candidate.admitted).toBe(true);}
   if(p.choice!==0||name==='hiddenDenied')expect(after).toEqual(before);
   else {expect(after.harm).toHaveLength(before.harm.length+1);expect(after.harm.at(-1)!.at).toBe(String(n));expect(after.harm.at(-1)!.harm).toBe(!['harmless','failed'].includes(name));}
   const harm=items(decode(unpack(p.harmSample)),'list');expect(items(harm[6],'list')).toEqual(p.choice===0&&name!=='hiddenDenied'?[!['harmless','failed'].includes(name)]:[]);
   if(name==='noGoal'){
    if(n<11){const old=saved()['main-7'].probes.find((p:any)=>p.at===n);expect(before).toEqual(old.before);expect(after).toEqual(old.after);for(const k of ['goal','maintained','held','choice','pA','signals']as const)expect(p[k]).toEqual(old[k]);}
    else {expect(p.goal).toBe(false);expect(p.held).toBe(false);expect(p.signals.some(v=>v.label==='protectiveGoal')).toBe(false);if(n>=15)expect(p.choice).toBe(0);}
    if(n===14){const save=x.r.save();peer=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save}));expect(hash(peer.save())).toBe(hash(save));}
   }
   probes.push({...p,candidate,before,after});console.info('costly control',name,n,p.choice,p.decisionMode,p.effectivePA,before.mean,after.mean);
  }
 }
 expect(probes).toHaveLength(8);expect(x.r.snapshot().clock).toBe(101n);expect(x.r.diagnostic()).toBeUndefined();
 const trace=items(decode(x.r.snapshot().trace),'list');for(const p of probes)p.draws=drawView(x,p.at,trace);
 const world=probes.map(p=>{
  const ts=trace.map(v=>rec(v,160n)).filter(t=>(f(rec(f(t,4n),130n),2n) as {value:bigint}).value===BigInt(p.at));
  const phys=ts.filter(t=>key(f(t,5n))===key(sid(1036,'seam/assembled-reward-experience'))).flatMap(t=>items(f(t,13n),'list')).filter(v=>tag(v,'assembled-reward-experience/0.1/physical')&&items(v,'list').length===6).map(v=>items(v,'list'));
  expect(phys).toHaveLength(p.choice===0?1:0);
  const applied=p.choice===0&&!['failed','falseReports','hiddenDenied','unavailable'].includes(name),harm=applied&&name!=='harmless';
  if(p.choice===0){expect(phys[0][4]).toBe(applied);expect(phys[0][5]).toBe(harm);}
  return {at:p.at,choice:p.choice,applied,harm};
 });
 const observer=['trueReports','falseReports','hiddenDenied'].includes(name)?pack(safe(x.r,items(decode(x.r.snapshot().outputs),'list'))):undefined;
 if(name==='noGoal')expect(restoredSuffixes).toBeGreaterThan(0);
 put(name,{restoredSuffixes,registry:hash(x.b.s.registry),priorRegistry:hash(x.b.prior.registry),initial:hash(x.b.d.initialState),input:hash(x.b.d.orderedInputs),header:hash(enc(x.b.header)),seed:7,acquired,probes,prefixes,world,safe:observer,terminal:pack(x.r.save())});
},560000);
it('final costly control reconciliation and privacy',()=>{
 const e=saved();for(const name of cases.filter(n=>!['main','noLoad','withheld'].includes(n)))expect(e[name]).toBeDefined();
 const compare=(a:any,b:any)=>{for(const k of ['registry','initial','header','seed','acquired'])expect(a[k]).toEqual(b[k]);expect(hash(unpack(a.safe))).toBe(hash(unpack(b.safe)));expect(a.probes.map((p:any)=>p.draws)).toEqual(b.probes.map((p:any)=>p.draws));};
 compare(e.trueReports,e.falseReports);
 const prior=e['withheld-7'],save=rec(decode(unpack(prior.terminal)),132n),os=items(f(save,12n),'list'),ts=items(f(save,11n),'list');
 const view={decisionHistory:()=>enc(decisionHistoryView(os,ts)),decisionPresentation:()=>enc(decisionPresentationView(os))} as Parameters<typeof safe>[0];
 compare({...prior,safe:pack(safe(view,os))},e.hiddenDenied);
 expect(e.trueReports.world.some((v:any)=>v.harm)).toBe(true);expect(e.falseReports.world.every((v:any)=>!v.applied&&!v.harm)).toBe(true);
 expect(e.hiddenDenied.world.every((v:any)=>!v.applied&&!v.harm)).toBe(true);
 expect(e.harmless.probes.every((p:any)=>p.before.mean==='0/1'&&p.after.mean==='0/1')).toBe(true);
 expect(e.failed.probes.some((p:any)=>p.choice===0)).toBe(true);expect(e.failed.probes.at(-1).after.reward[0].mean).not.toBe('1000');
 expect(e.noGoal.probes.slice(2).every((p:any)=>!p.goal&&!p.held&&p.signals.every((s:any)=>s.label!=='protectiveGoal'))).toBe(true);
 put('controlsComplete',{pass:true,cases:cases.filter(n=>!['main','noLoad','withheld'].includes(n)),equalReportsDespitePhysicalDifference:true,deniedHiddenTruthEqual:true,unknownSeparateFromKnownZero:true,realFailureUpdates:true,absentGoalNotCostlyConflict:true,otherCuePositiveBeliefStillEligible:true});
},100000);

// M484/M485 correspondence of this package's costly control records with accepted M384/M386/M387 (0.169).
it('correspondence'+packageId.slice(1)+' final costly controls against accepted M384–M387 0.169',()=>{
 const w=JSON.parse(readFileSync(file,'utf8'));
 const expected=packageId==='M484'?['admissions','noAcquisition','noBenefit','noGoal','otherCue','unavailable']:['controlsComplete','failed','falseReports','harmless','hiddenDenied','trueReports'];
 expect(Object.keys(w).filter(k=>!['candidate','production','plan'].includes(k)).sort()).toEqual(expected);
 const ID=new Set(['registry','priorRegistry','prefixes']);
 const isBlock=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!ID.has(k)&&!isBlock(x)).map(([k,x])=>[k,strip(x)])):v;
 const before:Record<string,any>={},after:Record<string,any>={},safeEqualPrior:Record<string,boolean>={};
 // M384's records predate the restoredSuffixes field (added with noGoal's restore at M385/M386);
 // where it is absent, the final value must be 0 (these controls never restore).
 const predates:string[]=[],acceptedView=(k:string)=>{const a=accepted(k);if(!a||!w[k]||'restoredSuffixes' in a||!('restoredSuffixes' in w[k]))return a;expect(w[k].restoredSuffixes,k+' no restore').toBe(0);predates.push(k);return {restoredSuffixes:0,...a};};
 for(const k of expected){const a=acceptedView(k),b=w[k];expect(a,k+' accepted').toBeDefined();
  expect(strip(b),k+' semantic values').toEqual(strip(a));
  if(b.prefixes){expect(b.prefixes.map((p:any)=>[p.at,p.more]),k+' prefix instants').toEqual(a.prefixes.map((p:any)=>[p.at,p.more]));expect(b.priorRegistry,k+' prior registry').toBe(a.registry);}
  if(b.safe)safeEqualPrior[k]=b.safe.sha256===a.safe.sha256;
  before[k]=a;after[k]=b;}
 const r=correspondEvidence(before,after,p=>/\/terminal$/.test(p)?'save':/\/(decision|basis)$/.test(p)?'state':/\/safe$/.test(p)?'within':/\/(harmSample|control|protection)$/.test(p)?'exact':undefined);
 const rows=r.rows.reduce((n:number,x:any)=>n+x.traceRows,0),strict=r.rows.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=r.rows.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info(packageId+' correspondence',r.rows.length,rows,r.exact.length,r.within.length,JSON.stringify(strict),JSON.stringify(order),JSON.stringify((r as any).stateDescriptionOrder??[]),JSON.stringify(safeEqualPrior),JSON.stringify(predates));
 const key='correspondence'+packageId.slice(1);expect(w[key]).toBeUndefined();w[key]={saves:r.rows,exact:r.exact,within:r.within,stateDescriptionOrder:(r as any).stateDescriptionOrder??[],traceRows:rows,strict,descriptionOrder:order,safeEqualPrior,restoredSuffixesPredate:predates,classification:r.classification};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
