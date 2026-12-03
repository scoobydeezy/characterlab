import {IDENTITY_CONTEXT,ELIGIBILITY} from '../../assembled/identityEligibility';
import {SELF_CONTEXT,SELF} from '../../assembled/selfBelief';
import {VALUES_CONTEXT,VALUES} from '../../assembled/values';
import {PRACTICE_SETTING,SKILL} from '../../assembled/skill';
import {DELIBERATION_EVENT} from '../../campaign2/orderedInputs';
import {BODY_OBSERVER,BODY_SAMPLE,BODY_DEFINITION} from '../../assembled/body';
import {sid} from '../../assembled/skill';
import {embodiedRecord as er} from '../../campaign3/embodiedCodecs';
/** M389: one controlled target, main holder, body10/rate0, seed0.
 * A consumes current intent, B consumes conduct disposition; no knowledge injection.
 * Only admitted conduct and current reports are psychological inputs. */
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './assembledGeneralHabit';
import {PERSON_INFERENCE_RULES,PERSON_INFERENCE_REGISTRY} from '../../assembled/model';
import {PERSON_INFERENCE as P,PERSON_SOURCE} from '../../assembled/personInference';
import {RELIEF} from '../../assembled/relief';
import {RELIEF_SOURCE} from '../../assembled/relief';
import {REWARD_SOURCE} from '../../assembled/rewardExperience';
import {BODY_DELIVERY} from '../../assembled/body';
export type Case='split'|'mixed'|'denied'|'failed'|'missing'|'hiddenTrue'|'hiddenFalse';
export function fixture(name:Case='split'){
 const b=prior('recent'),slots=[...items(decode(b.s.registry),'list')],people=items(slots[19],'list'),target=items(items(people[1],'list')[0],'list')[0];
 slots[19]=list([people[0],list(items(people[1],'list').map((v,i)=>list([items(v,'list')[0],list(i===0?[list([b.task,true]),list([b.other,true])]:[])])))]);
 slots[63]=list([text(RELIEF),list([])]);
 const declaration=list([text(P),list([list([target,list([list([b.task,text('intention'),true]),list([b.other,text('disposition'),true])])])])]);slots.push(declaration);
 const rows=items(decode(b.d.orderedInputs),'list').filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length===5&&(v.items[0] as {value:bigint}).value<=4n);
 for(let t=1;t<=4;t++){
 const add=(phase:number,type:CanonicalValue,payload:CanonicalValue)=>{if(!rows.some(v=>key(items(v,'list')[2])===key(type)&&(items(v,'list')[0] as {value:bigint}).value===BigInt(t)))rows.push(list([signed(t),u(phase),type,payload,list([])]));};
 add(30,IDENTITY_CONTEXT,list([text(ELIGIBILITY),q(0,1),q(0,1),false]));add(30,SELF_CONTEXT,list([text(SELF),false,signed(1)]));add(30,VALUES_CONTEXT,list([text(VALUES),false,signed(1)]));add(30,PRACTICE_SETTING,list([text(SKILL),u(0),q(0,1),q(0,1),true,false]));add(10,BODY_SAMPLE,er(459,[BODY_OBSERVER,BODY_DEFINITION]));
 if(!rows.some(v=>key(items(v,'list')[2])===key(DELIBERATION_EVENT)&&(items(v,'list')[0] as {value:bigint}).value===BigInt(t)))rows.push(list([signed(t),u(40),DELIBERATION_EVENT,er(377,[BODY_OBSERVER,sid(1027,'definition/task-workspace')]),list([])]));
 const hidden=name.startsWith('hidden'),actual=hidden?name==='hiddenTrue':!(name==='mixed'&&t===2),executed=t<3&&name!=='failed',access=!hidden&&name!=='denied',cue=t===4||name==='missing'?[]:[t<3];
 rows.push(list([signed(t),u(10),PERSON_SOURCE,list([text(P),actual,executed,access,list(cue),true]),list([])]));
 }
 return {...b,name,target,declaration,s:{...b.s,rulesVersion:PERSON_INFERENCE_RULES,registrySchemaVersion:PERSON_INFERENCE_REGISTRY,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}
export {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory};
export type {CanonicalValue};
