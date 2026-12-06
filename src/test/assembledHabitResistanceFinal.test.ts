/** M462: M368 resistance gates on final0.186, and correspondence462 with accepted M367/M368. */
import {it,expect,afterEach} from 'vitest';
import {fixture,start,cases,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type Case,type CanonicalValue} from './fixtures/assembledHabitResistance';
import {brief,through,finish,outputs,rows,projections,fraction} from './assembledGeneralHabit.test';
import {hash,exact} from './assembledRewardReportSet.test';
import {safe} from './assembledIntoxicationCohort.test';
import {observed} from './assembledReinforcementCurrent.test';
import {CONTROL_VIEW,CONTROL_OPTIONS,controlGoalPath,maintenancePath,controlValue} from '../assembled/control';
import {ACTION_BODY} from '../assembled/actionBody';
import {READINESS} from '../assembled/sleepControl';
import {restoreAuthoritativeState,statePathValue} from '../substrate/state';
import {restorePreparedCharacterRun} from '../assembled/character';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
// @ts-expect-error Lossless evidence.
import {deflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M462_EVIDENCE.json',group='m368',accepted=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M368_EVIDENCE.json','utf8'));
const pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const all=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',plan:'495d6022'},saved=()=>all()[group]??{};
import {finalHabit} from './fixtures/assembledHabitFinal';
const receive=<B extends Parameters<typeof finalHabit>[0]&{name:string}>(b:B)=>{const n=finalHabit(b),a=accepted[b.name];expect(hash(n.prior.registry)).toBe(a.registry);expect(hash(n.d.initialState)).toBe(a.initial);expect(hash(n.d.orderedInputs)).toBe(a.inputs);return n;};

const put=(k:string,v:unknown)=>{const w=all(),e=(w[group]??={});expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(w,null,2)+'\n');};
type X=Awaited<ReturnType<typeof start<ReturnType<typeof finalHabit<ReturnType<typeof fixture>>>>>>;
let active:X|undefined;
const learnedView=(x:X)=>brief({...x,b:{...x.b,name:'recent' as const}});
const tag=(v:CanonicalValue,s:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&key(v.items[0])===key(text(s));
afterEach(({task})=>{try{if(task.result?.state==='fail'&&active){const s=active.r.snapshot();put('failed-'+Object.keys(existsSync(file)?saved():{}).filter(k=>k.startsWith('failed-')).length,{test:task.name,name:active.b.name,clock:String(s.clock),inputs:pack(active.b.d.orderedInputs),state:pack(s.state),outputs:pack(s.outputs),trace:pack(s.trace)});}}finally{active=undefined;}});
async function open(name:Case){const x=await start(receive(fixture(name)));active=x;return x;}
function capture(x:X,n:number){
 const os=outputs(x.r,n),cv=items(os.find(v=>tag(v,CONTROL_VIEW))!,'list'),co=items(os.find(v=>tag(v,CONTROL_OPTIONS))!,'list'),cs=items(os.find(v=>tag(v,'assembled-action-reward/candidates'))!,'list');
 const maintained=x.b.name==='supported'||x.b.name==='disabled'||n===11||x.b.name==='lost'&&n===9,held=maintained&&x.b.name!=='disabled';
 expect(cv[2],'retained/adopted goal live').toBe(true);expect(cv[3],'maintained access').toBe(maintained);expect(cv[9],'inhibition').toBe(held);
 const ready=items(cv.find(v=>tag(v,READINESS))!,'list');expect(ready[1]).toEqual(text((x.b.name==='hidden'||x.b.name==='absent')&&n===9?'Unavailable':'Known'));
 expect(items(co[3],'list')).toHaveLength(held?1:0);expect(fraction(cs[2])).toBe('1/1');expect(items(cs[4],'list').map(v=>items(v,'list')[6])).toEqual([true,true]);
 const controlTrace=rows(x.r,n).find(t=>projections(t).some(v=>key(v)===key(list(co))))!;expect(controlTrace).toBeDefined();
 const before=rec(items(f(controlTrace,12n),'list')[0],398n);expect(items(f(before,3n),'list').some(v=>key(f(rec(f(rec(v,397n),1n),395n),2n))===key(x.b.actions[0]))).toBe(true);
 const workspaceTrace=rows(x.r,n).find(t=>projections(t).some(v=>key(v)===key(list(cv))))!;expect(workspaceTrace).toBeDefined();
 const reads=items(f(workspaceTrace,11n),'list').map(v=>f(rec(v,147n),2n));for(const p of[controlGoalPath(C),maintenancePath(C)])expect(reads).toContainEqual(statePathValue(p));
 const st=restoreAuthoritativeState(decode(x.r.snapshot().state));expect(controlValue(st.read(controlGoalPath(C)).value,true,1000000n).active).toBe(true);expect(controlValue(st.read(maintenancePath(C)).value,false,1000000n).maintained).toBe(maintained);
 const d=rec(os.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)!,409n),status=rec(f(d,4n),419n);expect(uint(f(status,1n))).toBe(3n);
 const c=rec(f(status,2n),420n),action=(v:CanonicalValue)=>x.b.actions.findIndex(a=>key(a)===key(f(rec(v,395n),2n))),choice=action(f(c,1n)),probabilities=items(f(c,2n),'list').map(v=>({action:action(f(rec(v,421n),1n)),value:fraction(f(rec(v,421n),2n))})),pA=probabilities.find(v=>v.action===0)?.value??'0/1';
 expect(pA).toBe(held?'0/1':'55/144');if(held)expect(choice).toBe(1);
 const effect=items(os.find(v=>tag(v,ACTION_BODY))!,'list');expect(effect[3]).toEqual(x.b.actions[choice]);expect(effect[5]).toEqual(text('Applied'));
 const o=uint(f(c,8n))===1n?{draws:[],resolution:hash(enc(d))}:observed({b:x.b,run:x.r} as unknown as Parameters<typeof observed>[0],n);
 return {at:n,active:true,maintained,inhibit:held,spare:String(uint(cv[8])),motive:'1/1',rewardAdmitted:[true,true],preFilterTarget:true,pA,probabilities,choice,effect:'Applied',control:pack(enc(controlTrace)),...o};
}
it.each(cases)('final462 m368 %s',async(name)=>{
 const x=await open(name);expect(learnedView(x).map(v=>v.count)).toEqual([0,0]);await through(x.r,8);const learned=learnedView(x);expect(learned.map(v=>v.mean)).toEqual(['200','1000']);expect(learned[0].strength).toBe('1/2');
 const probes=[];let restored:typeof x.r|undefined,prefix:Uint8Array|undefined;
 for(const n of[9,10,11]){await through(x.r,n,restored);probes.push(capture(x,n));expect(learnedView(x)).toEqual(learned);if(n===9){prefix=x.r.save();if(name==='lost'){restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:prefix}));exact(x.r,restored);}}}
 await finish(x.r,restored);expect(x.r.snapshot().clock).toBe(101n);
 const observer=name==='hidden'||name==='absent'?pack(safe(x.r,items(decode(x.r.snapshot().outputs),'list'))):undefined;
 put(name,{registry:hash(x.b.s.registry),priorRegistry:hash(x.b.prior.registry),initial:hash(x.b.d.initialState),inputs:hash(x.b.d.orderedInputs),seed:hash(x.b.d.runSeed),header:hash(enc(x.b.header)),learned,probes,prefix9:pack(prefix!),terminal:pack(x.r.save()),restored:!!restored,observer});
 console.info('M462 M368 PASS',name,JSON.stringify(probes.map(v=>({at:v.at,maintained:v.maintained,pA:v.pA,choice:v.choice}))));
},560000);
it('final462 m368 comparisons',()=>{
 const e=saved();for(const n of cases)for(const f of ['initial','seed','header'])expect(e[n][f]).toBe(e.supported[f]);for(const n of cases.filter(n=>n!=='disabled'))expect(e[n].registry).toBe(e.supported.registry);expect(e.disabled.registry).not.toBe(e.supported.registry);expect(e.disabled.inputs).toBe(e.supported.inputs);expect(e.disabled.probes.map((v:any)=>[v.maintained,v.inhibit,v.pA])).toEqual(Array(3).fill([true,false,'55/144']));
 for(const n of cases)expect(e[n].learned).toEqual(e.supported.learned);
 expect(e.hidden.observer.sha256).toBe(e.absent.observer.sha256);expect(e.hidden.observer.length).toBe(e.absent.observer.length);
 expect(e.lost.probes.map((v:any)=>v.pA)).toEqual(['0/1','55/144','0/1']);
 const draws=e.hidden.probes.flatMap((v:any)=>v.draws),map=new Map<string,any>(e.absent.probes.flatMap((v:any)=>v.draws).map((v:any)=>[v.key,v]));expect(draws.length).toBeGreaterThan(0);
 for(const d of draws){const b=map.get(d.key);expect(b).toBeDefined();expect(d.firstCandidate).toBe(b.firstCandidate);expect(d.span).toBe(b.span);expect(d.result).toBe(b.result);}
 put('comparison',{pass:true,privacy:true,sharedDraws:draws.length,liveProbabilityChange:true,restore:e.lost.restored,repeat:'kept at M368'});
});
it('correspondence462 final habit saves against accepted M367/M368 0.167',()=>{
 const oldFiles=[367,368].map(n=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json'),oldBytes=oldFiles.map(p=>readFileSync(p));
 const old={m367:JSON.parse(oldBytes[0]),m368:JSON.parse(oldBytes[1])},now=all();
 expect(Object.keys(now)).toEqual(['candidate','plan','m367','m368']);
 for(const g of ['m367','m368'])expect(Object.keys(now[g]).filter(k=>k.startsWith('failed-')),g+' failures').toEqual([]);
 // Every non-block value is equal except hashes that embed model identity (registry, trace rows) and the dropped repeat.
 const identity=['registry','priorRegistry','resolution','candidateTrace','repeat'];
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?(typeof v.deflateBase64==='string'?'block':Object.fromEntries(Object.entries(v).filter(([k])=>!identity.includes(k)).map(([k,x])=>[k,strip(x)]))):v;
 const groups=[['m367',['recent','remote','other-cue','controlled','comparison']],['m368',['supported','lost','hidden','absent','disabled','comparison']]] as const;
 const resolutions:Record<string,{equal:number;total:number}>={},observers:Record<string,boolean>={};
 for(const [g,names] of groups){expect(Object.keys(now[g]).sort()).toEqual([...names].sort());for(const n of names){
  expect(strip(now[g][n]),g+' '+n+' semantic values').toEqual(strip(old[g][n]));
  const r=(e:any)=>(e.probes??[]).map((p:any)=>p.resolution);const a=r(old[g][n]),z=r(now[g][n]);if(a.length)resolutions[g+'/'+n]={equal:a.filter((h:string,i:number)=>h!==undefined&&h===z[i]).length,total:a.filter((h:string)=>h!==undefined).length};
  if(now[g][n].initial)expect(now[g][n].priorRegistry).toBe(old[g][n].registry);
  if(now[g][n].observer)observers[g+'/'+n]=now[g][n].observer.sha256===old[g][n].observer.sha256;
 }}
 const classify=(p:string)=>/\/(prefix8|prefix9|terminal)$/.test(p)?'save' as const:/\/header$/.test(p)?'exact' as const:/\/(control|observer)$/.test(p)?'within' as const:undefined;
 const c=correspondEvidence(old,now,classify);
 now.correspondence={prior:[367,368],priorEvidence:Object.fromEntries(oldFiles.map((p,i)=>[p,hash(oldBytes[i])])),candidate:'0.186',semanticValuesEqual:true,identityHashes:identity,resolutions,observerViewsEqualPrior:observers,...c};
 writeFileSync(file,JSON.stringify(now,null,2)+'\n');
 console.info('M462 correspondence',c.rows.length,c.rows.reduce((n:number,r:any)=>n+r.traceRows,0),c.exact.length,c.within.length,c.rows.filter((r:any)=>r.positiveFormation).map((r:any)=>r.path),JSON.stringify(resolutions),JSON.stringify(observers));
},300000);
