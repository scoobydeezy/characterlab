/** M419: complete M152 histories on current admission; no acquired starting state. */
import {fixture as original,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,target,u,type CanonicalValue} from './assembledLongitudinalCompletion';
import {promote,start,cachedMemory} from './assembledSkillCarry';
import {DISTINCT_STANDING_RULES,DISTINCT_STANDING_REGISTRY} from '../../assembled/model';
import {RELIEF} from '../../assembled/relief';
import {PERSON_INFERENCE} from '../../assembled/personInference';
export function fixture(hidden=false){
 const b=promote(original(hidden?'hidden':'main')),slots=[...items(decode(b.s.registry),'list')];
 if(slots.length!==63)throw Error('M419 receiving slots');
 slots.push(list([text(RELIEF),list([])]),list([text(PERSON_INFERENCE),list([])]));
 return {...b,s:{...b.s,rulesVersion:DISTINCT_STANDING_RULES,registrySchemaVersion:DISTINCT_STANDING_REGISTRY,registry:enc(list(slots))}};
}
export {start,cachedMemory,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,target,u};
export type {CanonicalValue};
