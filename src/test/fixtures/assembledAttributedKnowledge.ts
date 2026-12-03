/** M391: one focal character, two communication goals; body10/rate0, seed0.
 * A explains, B defers, garden begins later. Reports are permitted but fallible.
 * Equal importance1/urgency1 and equal task criteria; no psychology retuning. */
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './assembledPersonInferenceRich';
import {ATTRIBUTED_KNOWLEDGE_RULES,ATTRIBUTED_KNOWLEDGE_REGISTRY} from '../../assembled/model';
import {PERSON_INFERENCE_KNOWLEDGE as P,PERSON_KNOWLEDGE_TOPIC,PERSON_SOURCE} from '../../assembled/personInference';
import {COMM_SOURCE,LEARNED_DISCLOSURE} from '../../assembled/communication';
import {PRIORITY_DISPLAY} from '../../assembled/priority';
import {REWARD_SOURCE,REWARD_PAIRED_SENSING} from '../../assembled/rewardExperience';
import {HABIT_SOURCE,HABIT} from '../../assembled/habit';
import {DISPLAY} from '../../assembled/strategy';
import {semanticReferentFromAuthoredContent as ref} from '../../substrate/referentOrigin';
import {typedIdentifier as tid} from '../../substrate/canonicalEncoding';
import {changeDefinition} from './assembledCharacter';
export type Case='main'|'changed'|'unknown'|'ignorance'|'ownUnknown'|'ownFalse'|'failed'|'denied'|'hiddenTruth'|'hiddenTarget'|'changedFailed'|'targetAbsent'|'deniedOwnChange'|'noNewReport'|'unknownHiddenTruth'|'unknownHiddenTarget';
export function fixture(name:Case='main'){
 const b=prior('fear'),slots=[...items(decode(b.s.registry),'list')],proposition=ref(tid(1038,text('content/person391-incident'))),comm=items(slots[18],'list'),routes=items(slots[12],'list');
 const declaration=list([text(P),list([list([b.target,list([list([b.task,text('explain'),false]),list([b.other,text('defer'),false])]),u(1),b.speaker,proposition,items(comm[2],'list')[0]])])]);slots[64]=declaration;
 slots[18]=list([text(LEARNED_DISCLOSURE),comm[1],comm[2],list([text(PERSON_KNOWLEDGE_TOPIC),b.target,proposition])]);
 slots[12]=list([routes[0],list(items(routes[1],'list').map(v=>{const a=items(v,'list');return key(a[0])===key(b.other)?list([a[0],tid(1027,text('definition/task-instruction-two')),tid(1027,text('definition/configurable-watering'))]):v;}))]);
 let s={...b.s,rulesVersion:ATTRIBUTED_KNOWLEDGE_RULES,registrySchemaVersion:ATTRIBUTED_KNOWLEDGE_REGISTRY,registry:enc(list(slots))};
 s=changeDefinition(changeDefinition(s,'definition/task-b',3n,q(4,1)),'definition/task-b',4n,q(6,1));s=changeDefinition(s,'definition/configurable-garden',5n,signed(10));
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{
  const a=[...items(v,'list')],t=Number((a[0]as {value:bigint}).value);
  if(key(a[2])===key(PERSON_SOURCE)){
   const report=name.startsWith('unknown')?0:name==='ignorance'?1:['changed','changedFailed'].includes(name)?2:name==='noNewReport'?(t===1?3:0):t<3?3:2;
   a[3]=list([text(P),true,false,false,list([]),false,list([]),list([]),list([]),list([!['hiddenTruth','unknownHiddenTruth'].includes(name),list([!['ownFalse','deniedOwnChange'].includes(name)]),!['ownUnknown','deniedOwnChange'].includes(name),list([['hiddenTarget','unknownHiddenTarget'].includes(name)]),name!=='targetAbsent',u(report)])]);
  }
  if(key(a[2])===key(PRIORITY_DISPLAY)){const p=items(a[3],'list');a[3]=list([p[0],list(items(p[1],'list').filter(v=>[b.task,b.other].some(t=>key(t)===key(items(v,'list')[0]))).map(v=>{const r=[...items(v,'list')];r[3]=list([q(1,1)]);return list(r);}))]);}
  if(key(a[2])===key(DISPLAY)){const p=items(a[3],'list');a[3]=list([p[0],list(items(p[1],'list').map(v=>{const r=[...items(v,'list')];if([b.task,b.other].some(t=>key(t)===key(r[0])))r[3]=uint(r[1])===0n;return list(r);}))]);}
  if(key(a[2])===key(COMM_SOURCE))a[3]=list([text(LEARNED_DISCLOSURE),!['failed','changedFailed'].includes(name),name!=='denied',false]);
  return list(a);
 });
 rows.push(list([signed(1),u(30),DISPLAY,list([text('assembled-strategy/0.1'),list([b.task,b.other].flatMap(task=>[0,1].map(route=>list([task,u(route),u(15+route),route===0,u(1),u(30),true]))))]),list([])]));
 for(let t=1;t<=3;t++)rows.push(list([signed(t),u(10),HABIT_SOURCE,list([text(HABIT),true,true,false,false,true,u(0)]),list([])]));
 const rewards=items(items(slots[57],'list')[1],'list');rows.push(list([signed(1),u(10),REWARD_SOURCE,list([text(REWARD_PAIRED_SENSING),true,list([signed(0),signed(0)]),true,list([]),list(rewards.map(a=>list([a,u(200)])))]),list([])]));
 for(let t=1;t<=4;t++)if(!rows.some(v=>key(items(v,'list')[2])===key(COMM_SOURCE)&&(items(v,'list')[0]as {value:bigint}).value===BigInt(t)))rows.push(list([signed(t),u(10),COMM_SOURCE,list([text(LEARNED_DISCLOSURE),!['failed','changedFailed'].includes(name),name!=='denied',false]),list([])]));
 return {...b,name,proposition,declaration,s,d:{...b.d,orderedInputs:enc(list(rows))}};
}
export {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory};
export type {CanonicalValue};
