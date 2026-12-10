import {dataRecord as baseRec,dataField as f} from '../../campaign2/canonicalData';
import {cognitiveRecord as r} from '../../assembled/codecs';
import {fixture as prior} from '../assembledObserverIdentity.test';
import {UNDERTAKING_RULES,UNDERTAKING_REGISTRY} from '../../assembled/model';
import {UNDERTAKING_MEANING,UNDERTAKING_CONTEXT} from '../../assembled/undertakingMeaning';
import {IDENTITY_CONTEXT,ELIGIBILITY} from '../../assembled/identityEligibility';
import {SELF_CONTEXT,SELF_MOTIVE} from '../../assembled/selfBelief';
import {ITEM_SOURCE,ITEM_WORLD,itemPath} from '../../assembled/itemWorld';
import {COMM_SOURCE,LEARNED_DISCLOSURE} from '../../assembled/communication';
import {DISPLAY} from '../../assembled/strategy';
import {PRIORITY_DISPLAY} from '../../assembled/priority';
import {sid} from '../../assembled/skill';
import {semanticReferentFromAuthoredContent as ref} from '../../substrate/referentOrigin';
import {set,map,record} from '../../substrate/canonicalEncoding';
import {AuthoritativeState,restoreAuthoritativeState} from '../../substrate/state';
import {changeDefinition} from './assembledCharacter';
import {prepareCharacterModel,createCharacterRun} from '../../assembled/character';
import {decode,enc,items,list,text,signed,q,u,key,cachedMemory} from './assembledAttributedKnowledge';
const contexts=['custody','disclosure','appointment'].map(n=>ref(sid(1038,'content/undertaking/'+n))),predicates=['return','tell','attend'].map(n=>ref(sid(1038,'content/predicate/'+n)));
export function fixture(seed=0){
 const b=prior(),slots=[...items(decode(b.s.registry),'list')],actions=items(items(slots[10],'list')[2],'set').map(v=>items(v,'list')[0]),a=sid(1027,'definition/protocol-contact-one'),d=sid(1027,'definition/protocol-contact-two'),c=sid(1027,'definition/undertaking-attend'),instruction=sid(1027,'definition/undertaking-attend-instruction');
 const ds=items(slots[0],'set'),copy=(from:string,to:typeof c,payload?:import('../../substrate/canonicalEncoding').CanonicalValue)=>{const old=baseRec(ds.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n&&key(f(v,1n))===key(sid(1027,from)))!,171n);const fields=new Map(old.fields);fields.set(1n,to);if(payload)fields.set(4n,payload);return record(old.schema,fields);};
 slots[0]=set([...ds,copy('definition/protocol-contact-one',c),copy('definition/task-instruction-one',instruction,r(389,[c]))]);actions.push(c);
 const body=items(slots[10],'list');slots[10]=list([body[0],body[1],set([...items(body[2],'set'),list([c,q(0,1),u(0)])])]);const proc=items(slots[11],'list');slots[11]=list([proc[0],list([...items(proc[1],'list'),list([c,sid(1027,'definition/procedure/undertaking-attend')])])]);
 const st=items(slots[12],'list');slots[12]=list([st[0],list(items(st[1],'list').map((v,i)=>{if(i!==2)return v;const x=items(v,'list');return list([x[0],instruction,x[1]]);} ))]);
 const definitions=contexts.map((ctx,i)=>list([ctx,predicates[i],map(actions.map(action=>[action,key(action)===key([a,d,c][i])]))]));slots[22]=list([text(ELIGIBILITY),list([text(UNDERTAKING_MEANING),list(definitions)])]);
 const comm=[...items(slots[18],'list')];comm[1]=d;slots[18]=list(comm);
 const world=[...items(slots[59],'list')],parcel=items(world[1],'set')[0],origin=items(world[2],'set')[0],destination=items(world[2],'set')[1],carrier=sid(1601,'item/undertaking-actor-carrier'),meeting=sid(1602,'place/undertaking-meeting');
 world[1]=set([...items(world[1],'set'),carrier]);world[2]=set([...items(world[2],'set'),meeting]);world[3]=list([...items(world[3],'list'),list([c,carrier,meeting])]);slots[59]=list(world);
 let s={...b.s,rulesVersion:UNDERTAKING_RULES,registrySchemaVersion:UNDERTAKING_REGISTRY,registry:enc(list(slots))};for(const name of ['definition/task-a','definition/task-b','definition/configurable-garden'])s=changeDefinition(s,name,6n,signed(20));s=changeDefinition(changeDefinition(changeDefinition(s,'definition/configurable-garden',5n,signed(11)),'definition/configurable-garden',3n,q(4,1)),'definition/configurable-garden',4n,q(6,1));
 const original=items(decode(b.d.orderedInputs),'list'),template=original.filter(v=>(items(v,'list')[0]as {value:bigint}).value===3n),rows=original.filter(v=>(items(v,'list')[0]as {value:bigint}).value<3n);for(const at of [3,5,7,9,11])for(const v of template){const x=[...items(v,'list')];x[0]=signed(at);rows.push(list(x));}
 // Preserve non-opportunity inputs (including original instant4 sources).
 rows.push(...original.filter(v=>(items(v,'list')[0]as {value:bigint}).value>3n&&key(items(v,'list')[2])!==key(sid(1001,'event/deliberation-opportunity'))&&![IDENTITY_CONTEXT,SELF_CONTEXT,sid(1001,'event/assembled-values-context')].some(e=>key(e)===key(items(v,'list')[2]))));
 const prepared=rows.map(v=>{const x=[...items(v,'list')],at=(x[0]as {value:bigint}).value;
 if(key(x[2])===key(sid(1001,'event/execution-opportunity-source'))){const p=items(x[3],'list');x[3]=list([p[0],p[1],set([...items(p[2],'set'),list([c,true])])]);}
 if(key(x[2])===key(IDENTITY_CONTEXT))x[3]=list([text(UNDERTAKING_CONTEXT),list([text(ELIGIBILITY),q([3n,5n,7n,9n].includes(at)?1:0,1),q(0,1),false]),contexts[at===5n||at===9n?1:at===11n?2:0],true,true,false]);
 if(key(x[2])===key(SELF_CONTEXT))x[3]=list([text(SELF_MOTIVE),true,signed(1),false,list(b.holders.map(h=>list([h,text('Actual'),signed(1)])))]);
 return list(x);});
 for(const at of [2,6])prepared.push(list([signed(at),u(100),ITEM_SOURCE,list([text(ITEM_WORLD),parcel,origin]),list([])]));
 // Third task retains its existing plan, now with explicit equal goal priority.
 const third=items(items(items(slots[12],'list')[1],'list')[2],'list')[0];
 const pri=prepared.find(v=>key(items(v,'list')[2])===key(PRIORITY_DISPLAY))!;const pp=items(items(pri,'list')[3],'list');if(!items(pp[1],'list').some(v=>key(items(v,'list')[0])===key(third))){const i=prepared.indexOf(pri),x=[...items(pri,'list')];x[3]=list([pp[0],list([...items(pp[1],'list'),list([third,list([q(1,1)]),true,list([q(1,1)]),true])])]);prepared[i]=list(x);}
 const di=prepared.findIndex(v=>(items(v,'list')[0]as {value:bigint}).value===1n&&key(items(v,'list')[2])===key(DISPLAY)),dx=[...items(prepared[di],'list')],dp=items(dx[3],'list');dx[3]=list([dp[0],list([...items(dp[1],'list').filter(v=>key(items(v,'list')[0])!==key(third)),list([third,u(0),u(15),true,u(1),u(20),true])])]);prepared[di]=list(dx);
 for(const at of [5,7,9,11])if(!prepared.some(v=>(items(v,'list')[0]as {value:bigint}).value===BigInt(at)&&key(items(v,'list')[2])===key(COMM_SOURCE)))prepared.push(list([signed(at),u(10),COMM_SOURCE,list([text(LEARNED_DISCLOSURE),true,true,false]),list([])]));
 const initial=new AuthoritativeState([...restoreAuthoritativeState(decode(b.d.initialState)).entries(),{path:itemPath(carrier),value:origin}]);
 return {...b,contexts,definitions,actions,parcel,carrier,origin,destination,meeting,third,s,d:{...b.d,runSeed:new Uint8Array(32).fill(seed),initialState:enc(initial.canonicalValue()),orderedInputs:enc(list(prepared))}};
}
const models=new Map<string,ReturnType<typeof prepareCharacterModel>>();
export async function start(b:ReturnType<typeof fixture>){const k=b.s.rulesVersion+key(decode(b.s.registry));let p=models.get(k);if(!p){p=prepareCharacterModel(b.s);models.set(k,p);}const m=await p;return {b,m,r:cachedMemory(await createCharacterRun(m,b.d))};}
