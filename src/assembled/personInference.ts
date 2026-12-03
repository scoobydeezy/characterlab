/** Observer-local person estimates. One PERSON owner; no private target operand. */
import {list,text,unsigned as u,type CanonicalValue} from '../substrate/canonicalEncoding';
import {dataItems as items,dataKey as key,dataText as txt,dataUnsigned as uint,dataIdentity as id,dataField as f,dataRecord as rec,invalidModel} from '../campaign2/canonicalData';
import {ExactRational as Q} from '../substrate/exactMath';
import {qValue} from '../campaign2/cognitiveMath';
import type {StatePath} from '../substrate/state';
import type {Strategy} from './strategy';
import type {TimeLimit} from './timeDomain';
import {BODY_OBSERVER} from './body';
import {sid} from './skill';
export const PERSON_INFERENCE='assembled-person-inference/0.1',PERSON_INFERENCE_VERSION=PERSON_INFERENCE+'-candidate';
export const PERSON_SOURCE=sid(1001,'event/assembled-person-evidence-source');
const require=(b:boolean,m:string)=>{if(!b)invalidModel('person inference '+m);};
const eq=(a:CanonicalValue,b:CanonicalValue)=>key(a)===key(b);
export type PersonFactor='disposition'|'intention';
export function compilePersonInference(v:CanonicalValue,targets:readonly CanonicalValue[],strategy:Strategy){
 const a=items(v,'list');require(a.length===2&&txt(a[0])===PERSON_INFERENCE,'declaration');const rows=items(a[1],'list');require(rows.length<=1,'one controlled participant');if(!rows.length)return undefined;
 const r=items(rows[0],'list');require(r.length===2&&targets.some(t=>eq(t,r[0])),'existing local target');
 const tasks=items(r[1],'list').map(v=>{const x=items(v,'list');require(x.length===3&&strategy.some(t=>eq(t.task,x[0]))&&['disposition','intention'].includes(txt(x[1]))&&typeof x[2]==='boolean','task factor');
 return {task:x[0],factor:txt(x[1]) as PersonFactor,desired:x[2]===true};});
 require(tasks.length>0&&new Set(tasks.map(t=>key(t.task))).size===tasks.length,'unique task factors');
 return {target:r[0],tasks};
}
export type PersonInference=NonNullable<ReturnType<typeof compilePersonInference>>;
export function personSource(v:CanonicalValue){
 const a=items(v,'list');require(a.length===6&&txt(a[0])===PERSON_INFERENCE&&[1,2,3,5].every(i=>typeof a[i]==='boolean'),'source');
 const cue=items(a[4],'list');require(cue.length<=1&&cue.every(x=>typeof x==='boolean'),'fallible current cue');
 return {actualIntent:a[1]===true,executed:a[2]===true,conductAccess:a[3]===true,cue:a[5]===true?cue:[]};
}
export const personInferencePath=(C:CanonicalValue,target:CanonicalValue):StatePath=>({rootStateTypeId:810n,fieldId:2n,selectors:[{kind:'mapKey',key:list([C,target])}]});
export function personInferenceHistory(v:CanonicalValue|undefined,C:CanonicalValue,d:PersonInference,timeLimit:TimeLimit){
 if(v===undefined)return [] as CanonicalValue[];const a=items(v,'list');require(a.length===2&&txt(a[0])===PERSON_INFERENCE,'state');
 const rows=items(a[1],'list');require(rows.length>0&&rows.length<=32,'history capacity');let last=0n;const seen=new Set<string>();
 for(const row of rows){const r=items(row,'list');require(r.length===2,'row');const s=items(r[0],'list');require(s.length===7&&eq(s[0],text(PERSON_INFERENCE+'/observation'))&&eq(s[2],C)&&eq(s[3],d.target),'holder/target');
 const obs=id(s[1]),at=uint(s[4]);require(obs.namespaceId===1115n&&!seen.has(key(obs))&&at>last&&at<=timeLimit,'observation identity/time');seen.add(key(obs));last=at;
 for(const n of [5,6]){const x=items(s[n],'list');require(x.length<=1&&x.every(x=>typeof x==='boolean'),'evidence grammar');}
 const e=rec(r[1],227n),support=items(f(e,8n),'set');require(eq(f(e,2n),BODY_OBSERVER)&&uint(f(e,3n))===at&&[4n,5n,6n,7n].every(n=>items(f(e,n),'set').length===0)&&support.length===1&&eq(f(rec(support[0],216n),1n),BODY_OBSERVER)&&eq(f(rec(support[0],216n),2n),obs),'experience association');
 }return [...rows];
}
export function personEstimates(rows:readonly CanonicalValue[],current:CanonicalValue|undefined){
 const samples=rows.flatMap(v=>items(items(items(v,'list')[0],'list')[5],'list'));
 const cue=current?items(items(current,'list')[6],'list'):[];
 return {disposition:samples.length?Q.of(BigInt(samples.filter(x=>x===true).length),BigInt(samples.length)):undefined,intention:cue.length?Q.of(cue[0]===true?1n:0n):undefined};
}
export const optionalEstimate=(v:Q|undefined)=>list(v===undefined?[]:[qValue(v)]);
