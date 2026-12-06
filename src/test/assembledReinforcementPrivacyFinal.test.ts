/** M465: M366 reinforcement privacy on final0.186, and correspondence465 with accepted M365/M366. */
import {it,expect,afterEach} from 'vitest';
import {start,through,rec,f,uint,items,key,decode,enc,list,at,type ControlCase} from './fixtures/assembledReinforcementControlsFinal';
import {capture,learned,hash,finish,fullProbability} from './assembledRewardReportSet.test';
import {observed} from './assembledReinforcementCurrent.test';
import {safe} from './assembledIntoxicationCohort.test';
import {decisionHistoryView,decisionPresentationView} from '../assembled/decisionView';
import {roundEven} from '../substrate/exactMath';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
// @ts-expect-error Lossless evidence.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M465_EVIDENCE.json',group='m366',accepted=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M366_EVIDENCE.json','utf8'));
const put=(k:string,v:unknown)=>{const w=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',plan:'51beb580'},e=(w[group]??={});expect(e[k],'no overwrite '+k).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(w,null,2)+'\n');};
const pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const unpack=(p:ReturnType<typeof pack>)=>{const b=inflateRawSync(Uint8Array.from(atob(p.deflateBase64),c=>c.charCodeAt(0)));expect(b.length).toBe(p.length);expect(hash(b)).toBe(p.sha256);return b;};
const same=(a:Uint8Array,b:Uint8Array)=>expect(a.length===b.length&&a.every((v,i)=>v===b[i])).toBe(true);
type X=Awaited<ReturnType<typeof start>>;
let active:X[]=[];
afterEach(({task})=>{if(task.result?.state==='fail')for(const [i,x] of active.entries()){const s=x.run.snapshot();put('failed-'+task.name+'-'+i+'-'+hash(s.trace).slice(0,12),{name:x.b.controlCase,clock:String(s.clock),registry:pack(x.b.s.registry),initial:pack(x.b.d.initialState),inputs:pack(x.b.d.orderedInputs),state:pack(s.state),outputs:pack(s.outputs),trace:pack(s.trace)});}active=[];});
function savedSafe(bytes:Uint8Array){
 const root=rec(decode(bytes),132n),outputs=items(f(root,12n),'list'),traces=items(f(root,11n),'list');
 // Render actual committed saved records through the existing production views.
 const view={decisionHistory:()=>enc(decisionHistoryView(outputs,traces)),decisionPresentation:()=>enc(decisionPresentationView(outputs))} as unknown as Parameters<typeof safe>[0];
 return safe(view,outputs);
}
it.each(['falseSuccess','trueSuccess','hiddenFailure'] as const)('final465 m366 %s',async(name)=>{
 const x=await start(name);active.push(x);{const a=accepted[name];expect(hash(x.b.prior.registry)).toBe(a.registry);expect(hash(x.b.d.initialState)).toBe(a.initial);expect(hash(x.b.d.orderedInputs)).toBe(a.inputs);}const denied=name==='hiddenFailure',blocked=name!=='trueSuccess';
 // Within-version seed2 reference: M463's final records (equal to M293 in every semantic value).
 const oldBytes=readFileSync('docs/planning/ASSEMBLED_CHARACTER_M463_EVIDENCE.json'),old=JSON.parse(oldBytes.toString()).m293,prior=old[denied?'2-withheld':'2-full'];
 expect(hash(x.b.s.registry)).toBe(prior.registry);expect(hash(x.b.d.initialState)).toBe(prior.initial);expect(hash(enc(x.b.header))).toBe(prior.header.sha256);
 expect(learned(x).map(v=>[v.count,v.mean])).toEqual([[0,null],[0,null]]);
 await through(x.run,6n);expect([5,6].map(t=>capture(x,t).chosen)).toEqual([0,1]);const acquired=learned(x);
 expect(acquired).toEqual(prior.acquired);const counts=[1,1],probes=[];
 for(const t of[7,8,9,10,11]){
  const before=learned(x);await through(x.run,BigInt(t));const p=capture(x,t),o=observed(x,t);
  expect(p.motive).toBe('1/1');expect(p.admitted).toEqual([true,true]);expect(p.chosen).toBeGreaterThanOrEqual(0);expect(p.effects).toEqual([{action:p.chosen,status:blocked?'Blocked':'Applied'}]);
  expect(p.beliefs).toEqual(counts.map(c=>String(roundEven(BigInt(c)*1000n,BigInt(c+1)))));
  for(const b of p.signals.filter(v=>v.role===1))expect(b.supports.slice().sort()).toEqual(before[b.action].supports.slice().sort());
  const after=learned(x);
  if(denied)expect(after).toEqual(acquired);else{counts[p.chosen]++;expect(after[p.chosen].samples.at(-1)).toEqual({at:t,attempted:true,amount:'1000'});}
  expect(after.map(v=>v.count)).toEqual(counts);expect(after.map(v=>v.mean)).toEqual(counts.map(c=>String(roundEven(BigInt(c)*1000n,BigInt(c+1)))));
  const row={...p,...o,after};probes.push(row);
  if(t===7){expect(o.resolution).toBe(prior.probes[0].resolution);expect(o.expression).toBe(prior.probes[0].expression);expect(o.draws).toEqual(prior.probes[0].draws);}
  if(denied)for(const field of['origins','reasonActions','motive','beliefs','habit','admitted','chosen','probabilities','signals','raw','resolution','expression','draws','after'] as const)expect(row[field]).toEqual(prior.probes[t-7][field]);
 }
 if(!denied){const first=probes[0].chosen;expect(probes[1].beliefs[first]).toBe('667');expect(fullProbability(probes[1].probabilities)[first]).toBe('2/3');}
 await finish(x);expect(x.run.diagnostic()).toBeUndefined();
 const terminal=x.run.save(),observer=safe(x.run,items(decode(x.run.snapshot().outputs),'list'));same(observer,savedSafe(terminal));
 if(denied)same(observer,savedSafe(unpack(prior.terminal)));
 put(name,{registry:hash(x.b.s.registry),priorRegistry:hash(x.b.prior.registry),initial:hash(x.b.d.initialState),inputs:hash(x.b.d.orderedInputs),seed:hash(x.b.d.runSeed),header:hash(enc(x.b.header)),acquired,probes,final:learned(x),terminal:pack(terminal),safe:pack(observer),clock:String(x.run.snapshot().clock),savedViewMatchesPublic:true,...(denied?{hiddenTruthSafeEqual:true,priorEvidenceSha256:hash(oldBytes),priorTerminalSha256:prior.terminal.sha256}:{})});
 console.info('M465 M366 PRIVACY',name,JSON.stringify({choices:probes.map(p=>p.chosen),means:probes.map(p=>p.beliefs),effects:probes.map(p=>p.effects[0].status),safeBytes:observer.length}));
},560000);
it('final465 m366 false success comparison',()=>{
 const e=JSON.parse(readFileSync(file,'utf8'))[group],a=e.falseSuccess,b=e.trueSuccess;expect(a).toBeDefined();expect(b).toBeDefined();
 for(const k of['registry','initial','seed','header','acquired','final','clock'] as const)expect(a[k]).toEqual(b[k]);
 same(unpack(a.safe),unpack(b.safe));
 for(let i=0;i<5;i++){
  for(const k of['origins','reasonActions','motive','beliefs','habit','admitted','chosen','probabilities','signals','raw','resolution','expression','draws','after'] as const)expect(a.probes[i][k]).toEqual(b.probes[i][k]);
  expect(a.probes[i].effects).toEqual([{action:a.probes[i].chosen,status:'Blocked'}]);expect(b.probes[i].effects).toEqual([{action:b.probes[i].chosen,status:'Applied'}]);
 }
 put('falseSuccessComparison',{completeSafeBytesEqual:true,safeSha256:a.safe.sha256,safeBytes:a.safe.length,allFiveLearningChoicesExpressionsDrawsEqual:true,physicalDeliveryDifferent:true});
 console.info('M465 M366 COMPLETE FALSE-SUCCESS SAFE PAIR PASS');
},100000);
it('correspondence465 final reinforcement controls against accepted M365/M366 0.167',()=>{
 const oldFiles=[365,366].map(n=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json'),oldBytes=oldFiles.map(p=>readFileSync(p));
 const old={m365:JSON.parse(oldBytes[0]),m366:JSON.parse(oldBytes[1])},now=JSON.parse(readFileSync(file,'utf8'));
 expect(Object.keys(now)).toEqual(['candidate','plan','m365','m366']);
 for(const g of ['m365','m366'])expect(Object.keys(now[g]).filter(k=>k.startsWith('failed-')),g+' failures').toEqual([]);
 // Every non-block value is equal except version-identity hashes and the within-version prior pointers.
 // safeSha256/safeBytes describe the within-version observer-safe view (classified within); both versions' values are recorded.
 const identity=['registry','priorRegistry','priorEvidenceSha256','priorTerminalSha256','safeSha256','safeBytes'];
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?(typeof v.deflateBase64==='string'?'block':Object.fromEntries(Object.entries(v).filter(([k])=>!identity.includes(k)).map(([k,x])=>[k,strip(x)]))):v;
 const groups=[['m365',['noDemand','unavailable','unseenTraining','noLearning','failure']],['m366',['falseSuccess','trueSuccess','falseSuccessComparison','hiddenFailure']]] as const;
 const safeEqualPrior:Record<string,boolean>={};
 for(const [g,names] of groups){expect(Object.keys(now[g]).sort()).toEqual([...names].sort());for(const n of names){
  expect(strip(now[g][n]),g+' '+n+' semantic values').toEqual(strip(old[g][n]));
  if(now[g][n].initial)expect(now[g][n].priorRegistry).toBe(old[g][n].registry);
  if(now[g][n].safe)safeEqualPrior[g+'/'+n]=now[g][n].safe.sha256===old[g][n].safe.sha256;
 }}
 const classify=(p:string)=>/\/terminal$/.test(p)?'save' as const:/\/safe$/.test(p)?'within' as const:undefined;
 const c=correspondEvidence(old,now,classify);
 now.correspondence={prior:[365,366],priorEvidence:Object.fromEntries(oldFiles.map((p,i)=>[p,hash(oldBytes[i])])),candidate:'0.186',semanticValuesEqual:true,identityHashes:identity,safeEqualPrior,safeComparisonValues:{prior:{sha256:old.m366.falseSuccessComparison.safeSha256,bytes:old.m366.falseSuccessComparison.safeBytes},final:{sha256:now.m366.falseSuccessComparison.safeSha256,bytes:now.m366.falseSuccessComparison.safeBytes}},...c};
 writeFileSync(file,JSON.stringify(now,null,2)+'\n');
 console.info('M465 correspondence',c.rows.length,c.rows.reduce((n:number,r:any)=>n+r.traceRows,0),c.exact.length,c.within.length,c.rows.filter((r:any)=>r.positiveFormation).map((r:any)=>r.path),JSON.stringify(safeEqualPrior));
},300000);
