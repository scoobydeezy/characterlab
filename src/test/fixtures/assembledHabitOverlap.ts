/** M367: M290 acquired histories with BOTH task motives live; fixed seed0. */
import {expect} from 'vitest';
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type Case,type CanonicalValue} from './assembledGeneralHabit';
import {PRIORITY_DISPLAY} from '../../assembled/priority';
import {timedComparisonValue,type TimedEntry} from '../../assembled/timedComparison';
import {dataIdentity as id} from '../../campaign2/canonicalData';
import {sid} from '../../assembled/skill';
export function fixture(name:Case){
 const b=prior(name);let changed=0;
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{
  const a=[...items(v,'list')],t=(a[0] as {value:bigint}).value;
  if(key(a[2])===key(PRIORITY_DISPLAY)&&t>=9n&&t<=11n){
   const p=items(a[3],'list');a[3]=list([p[0],list(items(p[1],'list').map(v=>{const r=[...items(v,'list')];if(key(r[0])===key(b.task)){expect(items(r[3],'list')).toHaveLength(0);r[3]=list([q(1,1)]);changed++;}return list(r);}))]);
  }return list(a);
 });expect(changed).toBe(3);
 const tasks=[b.task,b.other],entries:TimedEntry[]=[];
 for(const t of[9,10,11])for(const purpose of['task-reason-face','task-standing-rounding','task-decision-tie']){
  const pairs=purpose==='task-decision-tie'?[undefined]:tasks.flatMap(task=>b.actions.map(action=>({task,action})));
  for(const pair of pairs){
   const bindings=[{subjectRoleId:sid(1043,'subject/actor'),subjectId:id(C)},...(pair?[{subjectRoleId:sid(1043,'subject/action'),subjectId:id(pair.action)},{subjectRoleId:sid(1043,'subject/task'),subjectId:id(f(rec(pair.task,371n),2n))}]:[])];
   entries.push({at:BigInt(t),purposeId:sid(1042,'purpose/'+purpose),subjectBindings:bindings,comparisonDrawKey:{keyId:sid(10006,'M367/shared/'+t+'/'+purpose+'/'+key(list(bindings.map(v=>list([v.subjectRoleId,v.subjectId]))))),comparisonRoleId:sid(10005,'assembled/'+purpose)}});
  }
 }
 const header=timedComparisonValue(entries);
 return {...b,d:{...b.d,orderedInputs:enc(list([header,...rows]))},header};
}
export {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory};
export type {Case,CanonicalValue};
