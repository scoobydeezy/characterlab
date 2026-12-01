/** M370: nonsocial direct Need; body100/rate0/grid10/threshold60, seed0.
 * Report1/2; sample3/4 and external refill20 after sensing3. Governed actions
 * have zero physical delivery here; actual reward sampling is present, learning off. */
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './assembledGeneralHabit';
import {RELIEF_RULES,RELIEF_REGISTRY} from '../../assembled/model';
import {RELIEF,RELIEF_SOURCE} from '../../assembled/relief';
import {NEED_RESPONSES,NEED_CRITERION} from '../../assembled/need';
import {BODY_SAMPLE,BODY_DELIVERY,BODY_OBSERVER,BODY_DEFINITION} from '../../assembled/body';
import {REWARD_SOURCE,REWARD_PAIRED_SENSING} from '../../assembled/rewardExperience';
import {IDENTITY_CONTEXT,ELIGIBILITY} from '../../assembled/identityEligibility';
import {SELF_CONTEXT,SELF} from '../../assembled/selfBelief';
import {VALUES_CONTEXT,VALUES} from '../../assembled/values';
import {DELIBERATION_EVENT} from '../../campaign2/orderedInputs';
import {AuthoritativeState,restoreAuthoritativeState} from '../../substrate/state';
import {embodiedRecord as r} from '../../campaign3/embodiedCodecs';
import {dataRecord,dataIdentity as id} from '../../campaign2/canonicalData';
import {set} from '../../substrate/canonicalEncoding';
import {sid,SKILL,PRACTICE_SETTING} from '../../assembled/skill';
import {timedComparisonValue,type TimedEntry} from '../../assembled/timedComparison';
import {cravingCases} from '../cravingFixtures';
const packets=Object.fromEntries(['depleted','denied','full','hidden6','hidden9'].map(n=>[n,{observer:'native',pressures:n==='denied'?[null,null]:n==='full'?['0/1','0/1']:n==='depleted'?['2/3','1/3']:['5/6','1/2']}]));
export const originalCases=cravingCases(packets),cases=Object.keys(originalCases) as (keyof typeof originalCases)[];
export type Case=typeof cases[number];
let base:ReturnType<typeof prior>|undefined;
export function fixture(name:Case){
 const b=base??(base=prior('recent')),frames=originalCases[name],slots=[...items(decode(b.s.registry),'list')],body=[...items(slots[6],'list')];
 body[1]=q(100,1);body[2]=q(0,1);body[3]=q(10,1);body[4]=q(60,1);body[5]=name!=='denied';body[6]=true;body[7]=signed(0);slots[6]=list(body);
 const entries=items(slots[0],'set').filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n).map(v=>dataRecord(v,171n));
 const routes=items(items(slots[12],'list')[1],'list').flatMap(v=>items(v,'list').slice(1));
 const instructions=b.actions.map(action=>routes.find(instruction=>{const row=entries.find(v=>key(f(v,1n))===key(instruction))!;return key(f(dataRecord(f(row,4n),389n),1n))===key(action);})!);
 slots[58]=list([text(NEED_RESPONSES),list([instructions[1]])]);
 slots.push(list([text(RELIEF),list([list([instructions[0],sid(1027,'definition/relief-outcome')])])]));
 const actuator=items(slots[10],'list');slots[10]=list([actuator[0],actuator[1],set(items(actuator[2],'set').map(v=>list([items(v,'list')[0],q(0,1),u(0)])))]);
 const social=items(slots[19],'list');slots[19]=list([social[0],list(items(social[1],'list').map(v=>list([items(v,'list')[0],list([])])))]);
 const reserve=name==='full'?100:name==='hidden6'?6:name==='hidden9'?9:10;
 const initial=new AuthoritativeState(restoreAuthoritativeState(decode(b.d.initialState)).entries().filter(e=>e.path.rootStateTypeId!==302n&&e.path.rootStateTypeId!==373n).map(e=>e.path.rootStateTypeId===455n&&e.path.fieldId===1n?{...e,value:r(454,[q(reserve,1),signed(0)])}:e));
 const rows:CanonicalValue[]=[];for(let i=0;i<4;i++){const t=i+1,v=frames[i],at=(phase:number,type:CanonicalValue,payload:CanonicalValue)=>list([signed(t),u(phase),type,payload,list([])]);
  rows.push(at(10,RELIEF_SOURCE,list([text(RELIEF),v.reportVisible,list(v.report===null?[]:[u(v.report)]),v.cue,v.deliberateRecall,v.available,v.restrained,v.privateTruth])));
  rows.push(at(10,REWARD_SOURCE,list([items(slots[57],'list')[0],true,key(items(slots[57],'list')[0])===key(text(REWARD_PAIRED_SENSING))?list([signed(0),signed(0)]):signed(0),false,list([]),list([])])));
  if(t>=3)rows.push(at(10,BODY_SAMPLE,r(459,[BODY_OBSERVER,BODY_DEFINITION])));
  rows.push(at(30,PRACTICE_SETTING,list([text(SKILL),u(0),q(0,1),q(0,1),true,false])));
  rows.push(at(30,IDENTITY_CONTEXT,list([text(ELIGIBILITY),q(0,1),q(0,1),false])));
  rows.push(at(30,SELF_CONTEXT,list([text(SELF),false,signed(1)])));
  rows.push(at(30,VALUES_CONTEXT,list([text(VALUES),false,signed(1)])));
  rows.push(at(40,DELIBERATION_EVENT,r(377,[BODY_OBSERVER,sid(1027,'definition/task-workspace')])));
  if(t===3)rows.push(at(110,BODY_DELIVERY,list([C,q(20,1),false])));
 }
 const coupling:TimedEntry[]=[];for(let t=1;t<=4;t++)for(const purpose of ['task-reason-face','task-standing-rounding','task-decision-tie'])for(const action of purpose==='task-decision-tie'?[undefined]:b.actions){
  const subjectBindings=[{subjectRoleId:sid(1043,'subject/actor'),subjectId:id(C)},...(action?[{subjectRoleId:sid(1043,'subject/action'),subjectId:id(action)},{subjectRoleId:sid(1043,'subject/task'),subjectId:id(NEED_CRITERION)}]:[])];
  coupling.push({at:BigInt(t),purposeId:sid(1042,'purpose/'+purpose),subjectBindings,comparisonDrawKey:{keyId:sid(10006,'M370/shared/'+t+'/'+purpose+'/'+key(list(subjectBindings.map(v=>list([v.subjectRoleId,v.subjectId]))))),comparisonRoleId:sid(10005,'assembled/'+purpose)}});
 }
 const header=timedComparisonValue(coupling);
 return {...b,name,frames,header,s:{...b.s,rulesVersion:RELIEF_RULES,registrySchemaVersion:RELIEF_REGISTRY,registry:enc(list(slots))},d:{...b.d,initialState:enc(initial.canonicalValue()),orderedInputs:enc(list([header,...rows])),runSeed:new Uint8Array(32)}};
}
export {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory};
export type {CanonicalValue};
