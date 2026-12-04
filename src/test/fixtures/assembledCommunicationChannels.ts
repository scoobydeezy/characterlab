/** M416: body10/rate0, seed0; nonsocial goals, recognized person evidence.
 * Availability exposes one communicative route through the normal planner.
 * Context markers and delivery/access are channel conditions, never meanings. */
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './assembledAttributedKnowledge';
import {CHANNEL_RULES,CHANNEL_REGISTRY} from '../../assembled/model';
import {CHANNELS,AFFECT_TOPIC} from '../../assembled/communicationChannels';
import {PERSON_INFERENCE,PERSON_SOURCE} from '../../assembled/personInference';
import {COMM_SOURCE,LEARNED_DISCLOSURE} from '../../assembled/communication';
import {SOCIAL_SOURCE} from '../../assembled/social';
import {DISPLAY} from '../../assembled/strategy';
import {typedIdentifier as tid} from '../../substrate/canonicalEncoding';
export type Options={affect?:boolean;honest?:boolean;failed?:boolean;hidden?:boolean;claim?:boolean;unknown?:boolean;contextB?:number;display?:boolean;accessA?:boolean;accessB?:boolean};
export function fixture(o:Options={}){
 const b=prior(),slots=[...items(decode(b.s.registry),'list')],comm=items(slots[18],'list'),people=items(slots[19],'list');
 const actionA=tid(1027,text('definition/protocol-contact-one')),actionB=tid(1027,text('definition/protocol-contact-two')),holders=items(comm[2],'list');
 slots[64]=list([text(PERSON_INFERENCE),list([])]);
 slots[19]=list([people[0],list(items(people[1],'list').map(v=>list([items(v,'list')[0],list([])])))]);
 slots[18]=list([text(LEARNED_DISCLOSURE),actionA,list(holders),o.affect?list([text(AFFECT_TOPIC)]):b.target,actionB,list([text(CHANNELS)])]);
 const rows=items(decode(b.d.orderedInputs),'list').filter(v=>key(items(v,'list')[2])!==key(PERSON_SOURCE)).map(v=>{
  const a=[...items(v,'list')];
  if(key(a[2])===key(DISPLAY)){const p=items(a[3],'list');a[3]=list([p[0],list(items(p[1],'list').map(v=>{const r=[...items(v,'list')];r[3]=key(r[0])===key(b.task)&&uint(r[1])===BigInt(o.honest?0:1);return list(r);}))]);}
  if(key(a[2])===key(SOCIAL_SOURCE)){const p=[...items(a[3],'list')],s=[...items(p[1],'list')];s[1]=!!o.hidden;s[3]=u(o.unknown?0:o.claim===false?4:3);p[1]=list(s);a[3]=list(p);}
  if(key(a[2])===key(COMM_SOURCE))a[3]=list([text(CHANNELS),!o.failed,o.accessA!==false,o.accessB??!o.affect,u(1),u(1),u(o.contextB??2),o.display!==false,true,true]);
  return list(a);
 });
 return {...b,o,holders,actionA,actionB,s:{...b.s,rulesVersion:CHANNEL_RULES,registrySchemaVersion:CHANNEL_REGISTRY,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}
export {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory};
export type {CanonicalValue};

import {carryMemory} from './assembledMemoryCarry';
import {fixture as affectPrior} from './assembledAffectEvidenceFinal';
import {RELIEF} from '../../assembled/relief';
import {PRIORITY_DISPLAY} from '../../assembled/priority';
import {changeDefinition} from './assembledCharacter';
export function affectFixture(failed=false,booleanTopic=false){
 const b=carryMemory(affectPrior('ineffective')),slots=[...items(decode(b.s.registry),'list')],comm=items(slots[18],'list'),holders=items(comm[2],'list'),task=items(items(items(slots[12],'list')[1],'list')[0],'list')[0];
 const actionA=tid(1027,text('definition/protocol-contact-one')),actionB=tid(1027,text('definition/protocol-contact-two'));
 slots.push(list([text(RELIEF),list([])]),list([text(PERSON_INFERENCE),list([])]));
 slots[18]=list([text(LEARNED_DISCLOSURE),actionA,list(holders),booleanTopic?items(items(items(slots[19],'list')[1],'list')[0],'list')[0]:list([text(AFFECT_TOPIC)]),actionB,list([text(CHANNELS)])]);
 const people=items(slots[19],'list');slots[19]=list([people[0],list(items(people[1],'list').map(v=>list([items(v,'list')[0],list([])])))]);
 const rows=items(decode(b.d.orderedInputs),'list').filter(v=>key(items(v,'list')[2])!==key(COMM_SOURCE)).map(v=>{
  const a=[...items(v,'list')];
  if(key(a[2])===key(DISPLAY)){const p=items(a[3],'list');a[3]=list([p[0],list(items(p[1],'list').map(v=>{const r=[...items(v,'list')];r[3]=key(r[0])===key(task)&&uint(r[1])===1n;return list(r);}))]);}
  if(key(a[2])===key(PRIORITY_DISPLAY)){const p=items(a[3],'list');a[3]=list([p[0],list(items(p[1],'list').map(v=>{const r=[...items(v,'list')];r[3]=list([q(1,1)]);return list(r);}))]);}
  return list(a);
 });
 for(const at of [10,26,27])rows.push(list([signed(at),u(10),COMM_SOURCE,list([text(CHANNELS),!failed,true,false,u(1),u(1),u(1),true,true,true]),list([])]));
 const s=changeDefinition({...b.s,rulesVersion:CHANNEL_RULES,registrySchemaVersion:CHANNEL_REGISTRY,registry:enc(list(slots))},'definition/protocol-execution',1n,true);
 return {...b,s,d:{...b.d,orderedInputs:enc(list(rows))},holders,actionA,actionB,task,failed};
}

/** M417: full current schedule; observer B changes convention at3, private
 * report changes at3 and can affect expression only from4; later probe5. */
import {REWARD_SOURCE} from '../../assembled/rewardExperience';
export function correctionFixture(hidden=false,normalChoice=true){
 const b=fixture({hidden}),slots=[...items(decode(b.s.registry),'list')],threat=[...items(slots[28],'list')];threat[4]=b.other;slots[28]=list(threat);const routes=items(slots[12],'list');slots[12]=list([routes[0],list(items(routes[1],'list').map(v=>{const a=items(v,'list');return key(a[0])===key(b.other)?list([a[0],a[1],tid(1027,text('definition/task-instruction-one'))]):v;}))]);b.s={...b.s,registry:enc(list(slots))};const rows=items(decode(b.d.orderedInputs),'list').map(v=>{
  const a=[...items(v,'list')],at=(a[0]as {value:bigint}).value;
  if(normalChoice&&key(a[2])===key(REWARD_SOURCE)&&at===4n){const p=[...items(a[3],'list')];p[4]=list([]);a[3]=list(p);}
  if(key(a[2])===key(SOCIAL_SOURCE)&&at===3n){const p=[...items(a[3],'list')],s=[...items(p[1],'list')];s[3]=u(4);p[1]=list(s);a[3]=list(p);}
  if(key(a[2])===key(COMM_SOURCE)){const p=[...items(a[3],'list')];p[6]=u(at>=3n?1:2);a[3]=list(p);}
  return list(a);
 });
 if(!rows.some(v=>key(items(v,'list')[2])===key(SOCIAL_SOURCE)&&key(items(v,'list')[0])===key(signed(3))))throw Error('M417 missing actual correcting report');
 const probe=items(rows.find(v=>key(items(v,'list')[2])===key(COMM_SOURCE)&&key(items(v,'list')[0])===key(signed(4)))!,'list');
 rows.push(list([signed(5),...probe.slice(1)]));return {...b,d:{...b.d,orderedInputs:enc(list(rows))}};
}
