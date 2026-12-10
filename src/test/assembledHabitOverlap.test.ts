import {it,expect,afterEach} from 'vitest';
import {fixture,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type Case,type CanonicalValue} from './fixtures/assembledHabitOverlap';
import {brief,through,finish,outputs,rows,projections,fraction} from './assembledGeneralHabit.test';
import {observed} from './assembledReinforcementCurrent.test';
import {hash,exact} from './assembledRewardReportSet.test';
import {rewardMotive,actionRewardSubject} from '../assembled/actionReward';
import {habitPath} from '../assembled/habit';
import {statePathValue} from '../substrate/state';
import {STRATEGY_EVAL} from '../assembled/strategy';
import {CONTROL_OPTIONS} from '../assembled/control';
import {READINESS} from '../assembled/sleepControl';
import {ACTION_BODY} from '../assembled/actionBody';
import {restorePreparedCharacterRun} from '../assembled/character';
import {ExactRational as Q} from '../substrate/exactMath';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Lossless evidence.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M367_EVIDENCE.json';
const pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const saved=()=>JSON.parse(readFileSync(file,'utf8'));
const put=(k:string,v:unknown)=>{const e=existsSync(file)?saved():{candidate:'0.167',production:'133043a5',plan:'7c6c240b'};if(k.startsWith('failed-')&&e[k]!==undefined){expect(JSON.stringify(e[k])===JSON.stringify(v),'identical failure snapshot already preserved').toBe(true);return;}expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;
let active:X[]=[];
async function open(name:Case):Promise<X>{const x=await start(fixture(name));active.push(x);return x;}
afterEach(({task})=>{if(task.result?.state==='fail')for(const [i,x] of active.entries()){const s=x.r.snapshot();put('failed-'+task.name+'-'+i+'-'+hash(s.trace).slice(0,12),{name:x.b.name,clock:String(s.clock),registry:pack(x.b.s.registry),initial:pack(x.b.d.initialState),inputs:pack(x.b.d.orderedInputs),state:pack(s.state),outputs:pack(s.outputs),trace:pack(s.trace)});}active=[];});
const tag=(v:CanonicalValue,label:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&key(v.items[0])===key(text(label));
const equal=(a:CanonicalValue,b:CanonicalValue)=>key(a)===key(b);
function taskLabel(x:X,t:CanonicalValue){
 if(equal(t,x.b.task))return 'reward';if(equal(t,x.b.other))return 'other';
 const r=rec(t,371n);expect(f(r,1n)).toEqual(C);let v=f(r,2n);
 for(let i=0;i<4&&typeof v!=='boolean'&&v.kind==='typedIdentifier';i++)v=v.payload;
 expect(v).toEqual(text('content/configurable-garden'));return 'background';
}

function capture(x:X,n:number){
 const os=outputs(x.r,n),cs=os.filter(v=>tag(v,'assembled-action-reward/candidates'));expect(cs).toHaveLength(1);
 const c=items(cs[0],'list'),planner=os.find(v=>tag(v,STRATEGY_EVAL))!,pr=items(items(planner,'list')[3],'list').map(v=>items(v,'list')).find(v=>equal(v[0],x.b.other));
 expect(pr,'live other-task planner').toBeDefined();expect(uint(pr![1])).toBe(1n);
 expect(items(pr![2],'list').map(v=>key(items(v,'list')[0]))).toEqual([key(text('KnownAvailable')),key(text('KnownAvailable'))]);
 const ct=rows(x.r,n).find(t=>projections(t).some(v=>equal(v,cs[0])))!,input=items(f(ct,12n),'list')[0],m=rewardMotive(input,x.b.other);
 expect(fraction(q(m.numerator,m.denominator))).toBe('1/1');expect(fraction(c[2])).toBe('1/1');
 expect(items(c[4],'list').map(v=>items(v,'list')[6])).toEqual([true,true]);
 const hasHabit=x.b.name!=='remote'&&x.b.name!=='other-cue',offers=items(items(c[5],'list')[1],'list');expect(offers).toHaveLength(hasHabit?1:0);
 if(hasHabit){const o=items(offers[0],'list');expect(o[0]).toEqual(x.b.actions[0]);expect(o[1]).toEqual(x.b.other);expect(o[3]).toBe(true);}
 const reads=items(f(ct,11n),'list').map(v=>f(rec(v,147n),2n));for(const a of x.b.actions)expect(reads).toContainEqual(statePathValue(habitPath(actionRewardSubject(C,a))));
 const co=os.filter(v=>tag(v,CONTROL_OPTIONS));expect(co).toHaveLength(1);const control=items(co[0],'list'),cv=items(control[2],'list'),held=x.b.name==='controlled'&&n<11;
 expect(cv[9]).toBe(held);expect(items(control[3],'list')).toHaveLength(held?1:0);
 const ready=items(cv.find(v=>tag(v,READINESS))!,'list');expect(ready[1]).toEqual(text('Known'));expect(ready[3]).toBe(true);
 const ds=os.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n);expect(ds).toHaveLength(1);const d=rec(ds[0],409n),status=rec(f(d,4n),419n);expect(uint(f(status,1n))).toBe(3n);
 const chosen=rec(f(status,2n),420n),ctx=rec(f(d,3n),408n),raw=rec(f(ctx,2n),403n),option=rec(f(raw,2n),398n);
 expect(items(f(ctx,3n),'list').length).toBeGreaterThan(0);
 const action=(v:CanonicalValue)=>x.b.actions.findIndex(a=>equal(a,v)),candidateAction=(v:CanonicalValue)=>action(f(rec(v,395n),2n));
 const origins=items(f(option,3n),'list').map(v=>{const o=rec(v,397n);return {action:candidateAction(f(o,1n)),tasks:items(f(o,2n),'set').map(v=>{const t=f(rec(v,396n),1n);return taskLabel(x,t);}).sort()};});
 expect(origins.find(v=>v.action===0)?.tasks??[]).toEqual(held?[]:hasHabit?['other','reward']:['reward']);expect(origins.find(v=>v.action===1)?.tasks).toEqual(['background','other','reward']);
 const signals=items(f(raw,3n),'set').map(v=>rec(v,402n)).filter(v=>uint(f(rec(f(v,1n),401n),3n))===1n).map(v=>{const k=rec(f(v,1n),401n);return {action:candidateAction(f(k,1n)),task:equal(f(k,2n),x.b.task)?'reward':equal(f(k,2n),x.b.other)?'other':key(f(k,2n)),value:fraction(f(v,2n)),basis:hash(enc(f(v,3n)))};});
 const motiveTasks=items(f(rec(f(option,2n),394n),3n),'list').map(v=>taskLabel(x,f(rec(v,393n),1n))).sort();expect(motiveTasks).toEqual(['other','reward']);
 const backgroundSignals=items(f(raw,3n),'set').map(v=>rec(v,402n)).filter(v=>taskLabel(x,f(rec(f(v,1n),401n),2n))==='background').map(v=>({role:String(uint(f(rec(f(v,1n),401n),3n))),value:fraction(f(v,2n))}));
 expect(backgroundSignals.length).toBeGreaterThan(0);expect(backgroundSignals.some(v=>v.role==='1')).toBe(false);
 const activeReferents=[x.b.task,x.b.other].map(t=>f(rec(t,371n),2n));
 for(const v of items(f(ctx,3n),'list'))expect(activeReferents.some(t=>equal(t,f(rec(f(rec(v,407n),1n),404n),3n))),'only the two live task referents produce nuclei').toBe(true);
 const reward=signals.filter(v=>v.task==='reward').sort((a,b)=>a.action-b.action),other=signals.filter(v=>v.task==='other').sort((a,b)=>a.action-b.action);
 expect(reward.map(v=>[v.action,v.value])).toEqual(held?[[1,'1/1']]:[[0,'1/5'],[1,'1/1']]);expect(other.map(v=>[v.action,v.value])).toEqual(hasHabit&&!held?[[0,'1/1'],[1,'1/1']]:[[1,'1/1']]);
 const probabilities=items(f(chosen,2n),'list').map(v=>({action:candidateAction(f(rec(v,421n),1n)),value:fraction(f(rec(v,421n),2n))})).sort((a,b)=>a.action-b.action),pA=probabilities.find(v=>v.action===0)?.value??'0/1',choice=candidateAction(f(chosen,1n));
 if(held)expect(pA).toBe('0/1');
 const effects=os.filter(v=>tag(v,ACTION_BODY)).map(v=>items(v,'list'));expect(effects).toHaveLength(1);expect(effects[0][3]).toEqual(x.b.actions[choice]);expect(effects[0][5]).toEqual(text('Applied'));
 // Existing reader observes only the real snapshot and declared header.
 const mode=Number(uint(f(chosen,8n)));
 const expression=os.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===426n)!;expect(expression).toBeDefined();
 const actualDraws=rows(x.r,n).filter(t=>uint(f(rec(f(t,4n),130n),3n))===80n).flatMap(t=>items(f(t,14n),'list'));
 const o=mode===1?{resolution:hash(enc(d)),expression:hash(enc(expression)),draws:[] as ReturnType<typeof observed>['draws']}:observed({b:x.b,run:x.r} as unknown as Parameters<typeof observed>[0],n);
 if(mode===1){expect(actualDraws).toHaveLength(0);expect(items(f(chosen,9n),'list')).toHaveLength(0);expect(probabilities.filter(v=>v.value==='1/1')).toHaveLength(1);}

 return {at:n,motives:['1/1','1/1'],rewardAdmitted:[true,true],offers:offers.length,held,origins,signals,backgroundSignals,backgroundInactive:true,probabilities,pA,choice,effect:'Applied',candidateTrace:hash(enc(ct)),raw:hash(enc(raw)),mode,...o};
}
it.each(['recent','remote','other-cue','controlled'] as const)('overlap367 %s',async(name)=>{
 const x=await open(name);expect(brief(x).map(v=>[v.count,v.mean])).toEqual([[0,null],[0,null]]);
 await through(x.r,8);const acquired=brief(x);expect(acquired.map(v=>v.mean)).toEqual(['200','1000']);expect(acquired.map(v=>v.count)).toEqual([4,0]);expect(acquired[0].strength).toBe(name==='remote'?'1/16':'1/2');
 expect(acquired[0].samples.map(v=>v.amount)).toEqual(name==='remote'?['1000','0','0','0','0']:['0','0','0','1000','0']);
 const prefix=x.r.save();let restored:typeof x.r|undefined;
 if(name==='controlled'){restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:prefix}));exact(x.r,restored);}
 const probes=[];for(const n of[9,10,11]){await through(x.r,n,restored);if(restored)exact(x.r,restored);probes.push(capture(x,n));expect(brief(x)).toEqual(acquired);}
 await finish(x.r,restored);expect(x.r.snapshot().clock).toBe(101n);if(restored)exact(x.r,restored);
 put(name,{registry:hash(x.b.s.registry),initial:hash(x.b.d.initialState),inputs:hash(x.b.d.orderedInputs),seed:hash(x.b.d.runSeed),header:pack(enc(x.b.header)),acquired,probes,prefix8:pack(prefix),terminal:pack(x.r.save()),restored:!!restored,clock:String(x.r.snapshot().clock)});
 console.info('M367 PASS',name,JSON.stringify(probes.map(p=>({at:p.at,pA:p.pA,choice:p.choice,offers:p.offers,origins:p.origins,draws:p.draws.length}))));
},560000);
it('overlap367 independent recent repeat',async()=>{
 const prior=saved().recent,x=await open('recent');await through(x.r,8);expect(hash(x.r.save())).toBe(prior.prefix8.sha256);await finish(x.r);expect(hash(x.r.save())).toBe(prior.terminal.sha256);put('repeat',{pass:true,prefix8:prior.prefix8.sha256,terminal:prior.terminal.sha256});
},560000);
it('overlap367 comparisons',()=>{
 const e=saved(),a=e.recent,b=e.remote,c=e['other-cue'],d=e.controlled;for(const v of[a,b,c,d]){expect(v.clock).toBe('101');for(const field of['registry','initial','seed'])expect(v[field]).toBe(a[field]);expect(v.header.sha256).toBe(a.header.sha256);expect(v.acquired.map((v:any)=>v.mean)).toEqual(['200','1000']);}
 const asQ=(v:string)=>{const[n,d]=v.split('/').map(BigInt);return Q.of(n,d);};let shared=0,deterministicPairs=0;
 for(let i=0;i<3;i++){
  expect(asQ(a.probes[i].pA).compare(asQ(b.probes[i].pA))).toBeGreaterThan(0);expect(c.probes[i].probabilities).toEqual(b.probes[i].probabilities);expect(d.probes[i].pA).toBe(i<2?'0/1':a.probes[i].pA);
  const map=new Map<string,any>(b.probes[i].draws.map((v:any)=>[v.key,v]));let count=0;for(const x of a.probes[i].draws){const y=map.get(x.key);if(!y)continue;count++;shared++;expect(x.firstCandidate).toBe(y.firstCandidate);if(x.span===y.span)expect(x.result).toBe(y.result);}if(b.probes[i].mode===1){expect(count).toBe(0);expect(b.probes[i].draws).toHaveLength(0);deterministicPairs++;}else expect(count).toBeGreaterThanOrEqual(2);
 }
 const released=new Map<string,any>(d.probes[2].draws.map((v:any)=>[v.key,v]));let releaseShared=0;for(const x of a.probes[2].draws){const y=released.get(x.key);if(!y)continue;releaseShared++;expect(x.firstCandidate).toBe(y.firstCandidate);if(x.span===y.span)expect(x.result).toBe(y.result);}expect(releaseShared).toBeGreaterThanOrEqual(2);
 put('comparison',{pass:true,sharedDraws:shared,deterministicPairs,releasedSharedDraws:releaseShared,recent:a.probes.map((v:any)=>v.pA),remote:b.probes.map((v:any)=>v.pA),cue:c.probes.map((v:any)=>v.pA),controlled:d.probes.map((v:any)=>v.pA),sameMeanBothTasksLive:true,bothRewardCandidatesAlreadyAdmitted:true,actualOtherGoalOriginsAndReasons:true,noRewardOnlyNecessityClaim:true});
 console.info('M367 COMPARISON PASS shared draws',shared);
});

it('overlap367 saved origin diagnosis',()=>{
 const e=saved(),result:any={};
 for(const name of ['recent','remote'] as const){
  const k=Object.keys(e).find(k=>k.startsWith('failed-overlap367 '+name+'-'))!;expect(k).toBeDefined();const a=e[k];
  const unpack=(p:ReturnType<typeof pack>)=>{const b=inflateRawSync(Uint8Array.from(atob(p.deflateBase64),c=>c.charCodeAt(0)));expect(hash(b)).toBe(p.sha256);expect(b.length).toBe(p.length);return b;};
  const snap={state:unpack(a.state),outputs:unpack(a.outputs),trace:unpack(a.trace)};
  const x={b:fixture(name),r:{snapshot:()=>snap}} as unknown as X;
  const os=outputs(x.r,9),d=rec(os.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)!,409n),ctx=rec(f(d,3n),408n),raw=rec(f(ctx,2n),403n),option=rec(f(raw,2n),398n);
  const label=(v:CanonicalValue)=>equal(v,x.b.task)?'reward':equal(v,x.b.other)?'other':key(v);
  const motives=items(f(rec(f(option,2n),394n),3n),'list').map(v=>({task:label(f(rec(v,393n),1n)),value:fraction(f(rec(v,393n),2n))}));
  const signals=items(f(raw,3n),'set').map(v=>{const s=rec(v,402n),k=rec(f(s,1n),401n);return {task:label(f(k,2n)),role:String(uint(f(k,3n))),value:fraction(f(s,2n))};});
  result[name]={failedSource:k,trace:a.trace.sha256,motives,signals,nuclei:pack(enc(f(ctx,3n)))};
 }
 put('originDiagnostic',result);console.info('M367 ACTUAL ORIGIN DIAGNOSIS',JSON.stringify(Object.fromEntries(Object.entries(result).map(([k,v]:[string,any])=>[k,{motives:v.motives,signals:v.signals}]))));
},100000);

it('overlap367 saved reader check',()=>{
 const e=saved(),probes:any={};
 for(const name of ['recent','remote'] as const){
  const k=Object.keys(e).find(k=>k.startsWith('failed-overlap367 '+name+'-'))!;expect(k).toBeDefined();const a=e[k];
  const unpack=(p:ReturnType<typeof pack>)=>{const b=inflateRawSync(Uint8Array.from(atob(p.deflateBase64),c=>c.charCodeAt(0)));expect(hash(b)).toBe(p.sha256);expect(b.length).toBe(p.length);return b;};
  const snap={state:unpack(a.state),outputs:unpack(a.outputs),trace:unpack(a.trace)};
  const x={b:fixture(name),r:{snapshot:()=>snap}} as unknown as X;probes[name]=capture(x,9);
 }
 put('readerCheck',{pass:true,probes});console.info('M367 SAVED READER PASS',JSON.stringify(Object.fromEntries(Object.entries(probes).map(([k,v]:[string,any])=>[k,{pA:v.pA,origins:v.origins,draws:v.draws.length}]))));
},100000);

it('overlap367 saved decision diagnosis',()=>{
 const e=saved(),result:any={};
 for(const name of ['recent','remote'] as const){
  const k=Object.keys(e).find(k=>k.startsWith('failed-overlap367 '+name+'-'))!,a=e[k];expect(a).toBeDefined();
  const unpack=(p:ReturnType<typeof pack>)=>{const b=inflateRawSync(Uint8Array.from(atob(p.deflateBase64),c=>c.charCodeAt(0)));expect(hash(b)).toBe(p.sha256);expect(b.length).toBe(p.length);return b;};
  const b=fixture(name),os=items(decode(unpack(a.outputs)),'list');
  const at=(v:CanonicalValue)=>(v as {value:bigint}).value;
  const d=rec(os.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n&&at(f(v,2n))===9n)!,409n),ctx=rec(f(d,3n),408n),raw=rec(f(ctx,2n),403n),status=rec(f(d,4n),419n),chosen=rec(f(status,2n),420n);
  const action=(v:CanonicalValue)=>b.actions.findIndex(a=>equal(a,f(rec(v,395n),2n)));
  const probabilities=items(f(chosen,2n),'list').map(v=>({action:action(f(rec(v,421n),1n)),value:fraction(f(rec(v,421n),2n))}));
  const nuclei=items(f(ctx,3n),'list').map(v=>{const n=rec(v,407n),k=rec(f(n,1n),404n),roles=rec(f(n,2n),406n);return {action:action(f(k,1n)),referent:key(f(k,3n)),base:fraction(f(roles,1n)),standing:fraction(f(roles,2n)),situation:fraction(f(roles,3n)),die:String(uint(f(n,4n)))};});
  result[name]={failedSource:k,probabilities,choice:action(f(chosen,1n)),nuclei,chosenFields:chosen.schema.fields.map(v=>({name:v.name,id:String(v.id)})),chosenRecord:pack(enc(chosen)),context:pack(enc(ctx)),meaning:pack(enc(f(raw,4n)))};
 }
 put('decisionDiagnostic',result);console.info('M367 ACTUAL DECISIONS',JSON.stringify(Object.fromEntries(Object.entries(result).map(([k,v]:[string,any])=>[k,{probabilities:v.probabilities,choice:v.choice,nuclei:v.nuclei,chosenFields:v.chosenFields}]))));
},100000);
