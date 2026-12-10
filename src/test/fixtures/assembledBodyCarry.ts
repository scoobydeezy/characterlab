/** M325 plan831c3f1f: current composition only, original scenarios unchanged. */
import {expect} from 'vitest';
// @ts-expect-error Node-only evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {candidate271} from './assembledActivationBody';
import {intox as oldIntox} from './assembledActivationEffects';
import {start as begin,capture,hash,decode,items,enc,list,text,type Run} from './assembledActivationNative';
import {GENERAL_HABIT_RULES,GENERAL_HABIT_REGISTRY} from '../../assembled/model';
import {BENEFIT} from '../../assembled/delayedBenefit';
import {COUNT} from '../../assembled/countedGoal';
export function currentBody<T extends Parameters<typeof candidate271>[0]>(source:T):T{
 const b=items(decode(source.s.registry),'list').length===58?candidate271(source,true):source,slots=items(decode(b.s.registry),'list');
 expect(slots).toHaveLength(61);
 const result={...b,s:{...b.s,rulesVersion:GENERAL_HABIT_RULES,registrySchemaVersion:GENERAL_HABIT_REGISTRY,registry:enc(list([...slots,list([text(BENEFIT),list([])]),list([text(COUNT),list([])])]))}};
 expect(enc(list(items(decode(result.s.registry),'list').slice(0,61)))).toEqual(b.s.registry);
 return result;
}
export function intox(...args:Parameters<typeof oldIntox>){
 const b=oldIntox(...args);if(args[2]===false)return b;
 const current=currentBody(b);return {...current,mapping:{...b.mapping,registry:hash(current.s.registry),delta:b.mapping.delta+'; empty BENEFIT/COUNT; current0.167'}};
}
export const file='docs/planning/ASSEMBLED_CHARACTER_M325_REWARD_EVIDENCE.json';
export const saved=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.167',production:'133043a5'};
export function put(k:string,v:unknown){
 v=JSON.parse(JSON.stringify(v,(_k,x)=>typeof x==='bigint'?String(x):x));const data=saved();expect(data[k],'never overwrite evidence').toBeUndefined();data[k]=v;writeFileSync(file,JSON.stringify(data,null,2)+'\n');
 if(k==='masked'||k==='zero-finding'||['masked-sober','masked-slow','zero-sober','zero-slow','zero159-slow'].includes(k)){
  const path='docs/planning/ASSEMBLED_CHARACTER_M268_EVIDENCE.json',bytes=readFileSync(path),old=JSON.parse(bytes.toString())[k],now=v as any;
  if(k==='masked')expect(now).toEqual(old);
  else if(k==='zero-finding')for(const field of ['kind','prob','nuclei','oldNuclei','oldProb','sources','sameProducedSemantics','wholeObserverEqual','privateAppliedBlocked','count','mean'])expect(now[field],k+'/'+field).toEqual(old[field]);
  else{for(const field of ['priorRegistry','oldInitial','inputs','seed','parameters'])expect(now.mapping[field],k+'/'+field).toEqual(old.mapping[field]);expect(now.learning).toEqual(old.learning);expect(now.physical).toEqual(old.physical);}
  data[k].correspondence={pass:true,path,hash:hash(bytes),candidate:'0.167'};writeFileSync(file,JSON.stringify(data,null,2)+'\n');
 }
}
let active:Run|undefined;
export function track<T extends {run:Run}>(x:T):T{active=x.run;return x;}
export async function start<T extends Parameters<typeof begin>[0]>(b:T){const x=await begin(b);active=x.r;return x;}
export function failed(test:string){if(active)put('failure-'+Object.keys(saved()).filter(k=>k.startsWith('failure-')).length,{test,...capture(active)});active=undefined;}
