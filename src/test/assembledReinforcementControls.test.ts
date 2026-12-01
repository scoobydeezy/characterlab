import {it,expect,afterEach} from 'vitest';
import {start,fixture,through,rec,f,uint,items,key,decode,enc,list,at,cachedMemory,type ControlCase} from './fixtures/assembledReinforcementControls';
import {capture,learned,hash,exact,finish,fullProbability} from './assembledRewardReportSet.test';
import {observed} from './assembledReinforcementCurrent.test';
import {restorePreparedCharacterRun} from '../assembled/character';
import {roundEven} from '../substrate/exactMath';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Lossless evidence.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error Evidence package only.
import {env} from 'node:process';
const file='docs/planning/ASSEMBLED_CHARACTER_'+(env.CHARACTER_MEMORY_PACKAGE??'M365')+'_EVIDENCE.json';
const put=(k:string,v:unknown)=>{const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.167',production:'133043a5',plan:'ab4f839d'};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
const pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
type X=Awaited<ReturnType<typeof start>>;
let active:X[]=[];
async function begin(name:ControlCase){const x=await start(name);active.push(x);return x;}
afterEach(({task})=>{if(task.result?.state==='fail')for(const [i,x] of active.entries()){const s=x.run.snapshot();put('failed-'+task.name+'-'+i+'-'+hash(s.trace).slice(0,12),{name:x.b.controlCase,clock:String(s.clock),registry:pack(x.b.s.registry),initial:pack(x.b.d.initialState),inputs:pack(x.b.d.orderedInputs),state:pack(s.state),outputs:pack(s.outputs),trace:pack(s.trace)});}active=[];});
const source=(x:X)=>({registry:hash(x.b.s.registry),initial:hash(x.b.d.initialState),inputs:hash(x.b.d.orderedInputs),seed:hash(x.b.d.runSeed),header:hash(enc(x.b.header))});
it.each(['noDemand','unavailable','unseenTraining','noLearning'] as const)('reinforcement365 %s',async(name)=>{
 const x=await begin(name);expect(learned(x).map(v=>[v.count,v.mean])).toEqual([[0,null],[0,null]]);
 await through(x.run,4n);expect(learned(x).map(v=>[v.count,v.mean])).toEqual(name==='noLearning'?[[0,null],[0,null]]:[[0,'0'],[0,'0']]);
 await through(x.run,6n);expect([5,6].map(t=>capture(x,t).chosen)).toEqual([0,1]);
 const acquired=learned(x),expected=name==='unseenTraining'?[[0,'0'],[0,'0']]:name==='noLearning'?[[0,null],[0,null]]:[[1,'500'],[1,'500']];
 expect(acquired.map(v=>[v.count,v.mean])).toEqual(expected);
 const probes=[];for(const t of[7,8,9,10,11]){await through(x.run,BigInt(t));const p=capture(x,t,name!=='noDemand');expect(p.motive).toBe(name==='noDemand'?'0/1':'1/1');expect(p.chosen).toBe(-1);expect(p.effects).toEqual([]);expect(p.signals.filter(v=>v.role===1)).toEqual([]);expect(learned(x)).toEqual(acquired);probes.push(p);}
 await finish(x);put(name,{...source(x),acquired,probes,final:learned(x),clock:String(x.run.snapshot().clock),terminal:pack(x.run.save())});
 console.info('M365 NULL PASS',name,JSON.stringify({means:acquired.map(v=>v.mean),choices:probes.map(p=>p.chosen),motives:probes.map(p=>p.motive)}));
},560000);
it('reinforcement365 failure',async()=>{
 const x=await begin('failure'),prior=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M293_EVIDENCE.json','utf8'))['2-full'];
 await through(x.run,6n);const acquired=learned(x);expect(acquired.map(v=>[v.count,v.mean])).toEqual([[1,'500'],[1,'500']]);
 const totals=[2,2],probes=[];let restored:typeof x.run|undefined;
 for(const t of[7,8,9,10,11]){
  const before=learned(x);
  while(x.run.snapshot().clock<BigInt(t)){expect(await x.run.settleNextInstant()).toBe(true);if(restored){expect(await restored.settleNextInstant()).toBe(true);exact(x.run,restored);}}
  const p=capture(x,t),o=observed(x,t);expect(p.motive).toBe('1/1');expect(p.admitted).toEqual([true,true]);expect(p.chosen).toBeGreaterThanOrEqual(0);expect(p.effects).toEqual([{action:p.chosen,status:'Blocked'}]);
  expect(p.beliefs).toEqual(totals.map(n=>String(roundEven(1000n,BigInt(n)))));
  for(const b of p.signals.filter(v=>v.role===1))expect(b.supports.slice().sort()).toEqual(before[b.action].supports.slice().sort());
  totals[p.chosen]++;const after=learned(x);expect(after[p.chosen].samples.at(-1)).toEqual({at:t,attempted:true,amount:'0'});expect(after.map(v=>v.count)).toEqual(totals.map(n=>n-1));expect(after.map(v=>v.mean)).toEqual(totals.map(n=>String(roundEven(1000n,BigInt(n)))));
  probes.push({...p,...o,after});
  if(t===7){for(const k of['resolution','expression'] as const)expect(o[k]).toBe(prior.probes[0][k]);expect(o.draws).toEqual(prior.probes[0].draws);const saved=x.run.save();restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:saved}));exact(x.run,restored);}
 }
 const first=probes[0].chosen;expect(probes[1].beliefs[first]).toBe('333');
 expect(probes[1].signals.find(s=>s.role===1&&s.action===first)?.value).toBe('333/1000');
 // Preserved failed prediction: smaller Base remains inside the accepted d4 band.
 const os=items(decode(x.run.snapshot().outputs),'list');
 for(const p of probes){
  const d=rec(os.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n&&at(f(v,2n))===BigInt(p.at))!,409n),ctx=rec(f(d,3n),408n);
  expect(items(f(ctx,3n),'list').map(v=>uint(f(rec(v,407n),4n)))).toEqual([4n,4n]);
  expect(fullProbability(p.probabilities)).toEqual(['1/2','1/2']);
 }

 let done=false;for(let i=0;i<128;i++){const more=await x.run.settleNextInstant();expect(await restored!.settleNextInstant()).toBe(more);exact(x.run,restored!);if(!more){done=true;break;}}expect(done).toBe(true);expect(x.run.snapshot().clock).toBe(101n);expect(x.run.diagnostic()).toBeUndefined();
 put('failure',{...source(x),acquired,probes,final:learned(x),firstExpressionAndDrawsEqual:true,d4ProbabilityPlateau:true,restored7:true,clock:String(x.run.snapshot().clock),terminal:pack(x.run.save())});
 console.info('M365 FAILURE PASS',JSON.stringify({first,means:probes.map(p=>p.beliefs),probabilities:probes.map(p=>fullProbability(p.probabilities)),choices:probes.map(p=>p.chosen)}));
},560000);

it('reinforcement365 saved failure diagnosis',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),names=Object.keys(e).filter(k=>k.startsWith('failed-reinforcement365 failure-'));expect(names).toHaveLength(1);const failed=e[names[0]];
 const unpack=(p:{sha256:string;length:number;deflateBase64:string})=>{const b=inflateRawSync(Uint8Array.from(atob(p.deflateBase64),c=>c.charCodeAt(0)));expect(hash(b)).toBe(p.sha256);expect(b.length).toBe(p.length);return b;};
 const snap={state:unpack(failed.state),outputs:unpack(failed.outputs),trace:unpack(failed.trace)};
 // Decode actual committed failure records only: no new simulation or authored state.
 const x={b:fixture('failure'),run:{snapshot:()=>snap}} as unknown as Parameters<typeof capture>[0];
 const os=items(decode(snap.outputs),'list');const probes=[7,8,9,10,11].map(t=>{
  const p=capture(x,t),d=rec(os.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n&&at(f(v,2n))===BigInt(t))!,409n),ctx=rec(f(d,3n),408n);
  return {...p,nuclei:pack(enc(f(ctx,3n))),...observed(x as Parameters<typeof observed>[0],t)};
 });
 put('failureDiagnostic',{source:names[0],sourceTrace:failed.trace.sha256,probes});
 console.info('M365 SAVED DIAGNOSIS',JSON.stringify(probes.map(p=>({at:p.at,beliefs:p.beliefs,signals:p.signals.map(s=>({action:s.action,role:s.role,value:s.value})),probabilities:p.probabilities,chosen:p.chosen,spans:p.draws.map(d=>d.span)}))));
},100000);
