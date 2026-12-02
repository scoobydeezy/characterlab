/** M372: M368 acquired history; three actual withholds9..11, neutral card12,
 * recovery13. Social A retains perceived person evidence; B nonsocial.
 * Body10/rate0, rested, workspace6. Fixed seeds0..7; no post-training learning. */
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './assembledHabitResistance';
import {RELIEF_RULES,RELIEF_REGISTRY} from '../../assembled/model';
import {RELIEF} from '../../assembled/relief';
import {CONTROL,CONTROL_SOURCE} from '../../assembled/control';
import {PRACTICE_SETTING,sid} from '../../assembled/skill';
import {SLEEP_SOURCE} from '../../assembled/sleepControl';
import {REWARD_SOURCE} from '../../assembled/rewardExperience';
import {PROTECTION} from '../../assembled/protectiveIdentity';
import {replace} from './assembledCharacter';
import {set} from '../../substrate/canonicalEncoding';
import {cognitiveRecord as r} from '../../assembled/codecs';
import {timedComparisonValue,type TimedEntry} from '../../assembled/timedComparison';
import {dataIdentity as id} from '../../campaign2/canonicalData';
export type Case='main'|'noLoad';
let base:ReturnType<typeof prior>|undefined;
export function fixture(name:Case,seed=0){
 const b=base??(base=prior('supported')),slots=[...items(decode(b.s.registry),'list')];
 let definitions=0;slots[0]=set(items(slots[0],'set').map(v=>{if(typeof v==='boolean'||v.kind!=='record'||v.schema.typeId!==171n||key(f(v,1n))!==key(b.actions[1]))return v;definitions++;return replace(replace(v,3n,text('bounded-protocol-execution/0.2-candidate')),4n,r(391,[u(0)]));}));if(definitions!==1)throw Error('withholding definition');
 slots[56]=list([text(PROTECTION),b.actions[1],b.other,q(3,5)]);
 const reward=items(slots[57],'list');slots[57]=list(reward.map((v,i)=>i===1?list([b.actions[0]]):v));
 slots.push(list([text(RELIEF),list([])]));
 const source=items(decode(b.d.orderedInputs),'list').filter(v=>items(v,'list').length===5);
 const rows=[...source,...[12,13].flatMap(t=>source.filter(v=>(items(v,'list')[0] as {value:bigint}).value===11n).map(v=>list([signed(t),...items(v,'list').slice(1)])))].map(v=>{
  const a=[...items(v,'list')],t=Number((a[0] as {value:bigint}).value);
  if(key(a[2])===key(REWARD_SOURCE)){const p=[...items(a[3],'list')];p[5]=list(items(p[5],'list').filter(v=>key(items(v,'list')[0])===key(b.actions[0])));a[3]=list(p);}
  if(t===11&&key(a[2])===key(SLEEP_SOURCE)){const p=[...items(a[3],'list')];p[1]=true;a[3]=list(p);}
  if(t>=9&&t<=13){
   if(key(a[2])===key(CONTROL_SOURCE))a[3]=list([text(CONTROL),u(t===9?1:0),t===9,true,name==='main'&&t===12,true,u(0)]);
   if(key(a[2])===key(PRACTICE_SETTING)){const p=[...items(a[3],'list')];p[5]=false;a[3]=list(p);}
  }return list(a);
 });
 const entries:TimedEntry[]=[];for(let t=9;t<=13;t++)for(const purpose of ['task-reason-face','task-standing-rounding','task-decision-tie']){
  const pairs=purpose==='task-decision-tie'?[undefined]:[b.task,b.other].flatMap(task=>b.actions.map(action=>({task,action})));
  for(const pair of pairs){const subjectBindings=[{subjectRoleId:sid(1043,'subject/actor'),subjectId:id(C)},...(pair?[{subjectRoleId:sid(1043,'subject/action'),subjectId:id(pair.action)},{subjectRoleId:sid(1043,'subject/task'),subjectId:id(f(rec(pair.task,371n),2n))}]:[])];entries.push({at:BigInt(t),purposeId:sid(1042,'purpose/'+purpose),subjectBindings,comparisonDrawKey:{keyId:sid(10006,'M372/shared/'+t+'/'+purpose+'/'+key(list(subjectBindings.map(v=>list([v.subjectRoleId,v.subjectId]))))),comparisonRoleId:sid(10005,'assembled/'+purpose)}});}
 }
 const header=timedComparisonValue(entries);
 return {...b,name,seed,header,s:{...b.s,rulesVersion:RELIEF_RULES,registrySchemaVersion:RELIEF_REGISTRY,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list([header,...rows])),runSeed:new Uint8Array(32).fill(seed)}};
}
export {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory};
export type {CanonicalValue};
