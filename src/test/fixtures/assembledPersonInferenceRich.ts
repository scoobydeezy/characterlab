/** M390: social A consumes the declared proposition; B retains disposition.
 * Ordinary goals/prediction/body10/rate0, seed0. Controlled evidence, no injected belief. */
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './assembledPersonInference';
import {PERSON_INFERENCE_RICH_RULES,PERSON_INFERENCE_RICH_REGISTRY} from '../../assembled/model';
import {PERSON_INFERENCE_RICH as P,PERSON_SOURCE,type PersonFactor} from '../../assembled/personInference';
import {semanticReferentFromAuthoredContent as ref} from '../../substrate/referentOrigin';
import {typedIdentifier as tid} from '../../substrate/canonicalEncoding';
export type Case='fear'|'goal'|'mirror'|'hub'|'hearsay'|'denied'|'hiddenTrue'|'hiddenFalse';
export function fixture(name:Case='fear'){
 const b=prior('split'),slots=[...items(decode(b.s.registry),'list')],speaker=ref(tid(1038,text('content/person390-speaker')));
 const factor:PersonFactor=name==='goal'||name==='mirror'||name==='hub'?'goal':name==='hearsay'||name==='denied'?'reputation':'wrongdoing';
 const declaration=list([text(P),list([list([b.target,list([list([b.task,text(factor),false]),list([b.other,text('disposition'),true])]),u(1),speaker])])]);slots[64]=declaration;
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{
  const a=items(v,'list');if(key(a[2])!==key(PERSON_SOURCE))return v;const t=Number((a[0] as {value:bigint}).value),hidden=name.startsWith('hidden'),privateBit=name!=='hiddenFalse';
  let fear:CanonicalValue[]=[],route:CanonicalValue[]=[],testimony:CanonicalValue[]=[];
  if(name==='fear'||hidden)fear=[privateBit,true,false,true,true,list(t===2?[true]:[]),list(t===3?[false]:[])];
  if(['goal','mirror','hub'].includes(name))route=[u(t===1?0:name==='hub'?1:t===2?2:3),t>=3,true,true,name==='mirror'&&t===2];
  if(name==='hearsay'||name==='denied'||hidden){
   const claim=t===2,access=name!=='denied';
   testimony=[privateBit,list(t===3?[true]:[]),access,list([claim]),true,true,u(t===2?2:1),access];
  }
  return list([a[0],a[1],a[2],list([text(P),privateBit,false,false,list([]),false,list(fear),list(route),list(testimony)]),a[4]]);
 });
 return {...b,name,factor,speaker,declaration,s:{...b.s,rulesVersion:PERSON_INFERENCE_RICH_RULES,registrySchemaVersion:PERSON_INFERENCE_RICH_REGISTRY,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}
export {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory};
export type {CanonicalValue};
