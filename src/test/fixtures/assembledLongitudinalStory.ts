/** M420: one current story; social A/B, body10/rate0, seed0, no learned S0. */
import {fixture as prior,start,cachedMemory,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,target,u,type CanonicalValue} from './assembledLongitudinalCurrent';
import {PRACTICE_SETTING,INTERFERENCE} from '../../assembled/skill';
import {SOCIAL_SOURCE} from '../../assembled/social';
import {PRIORITY_DISPLAY} from '../../assembled/priority';
import {DISPLAY} from '../../assembled/strategy';
import {HABIT,HABIT_SOURCE} from '../../assembled/habit';
import {ACTION_REWARD,REWARD_SOURCE} from '../../assembled/rewardExperience';
import {ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY} from '../../assembled/model';
import {record,set} from '../../substrate/canonicalEncoding';
import {dataIdentity as id} from '../../campaign2/canonicalData';
import {sid} from '../../assembled/skill';
import {timedComparisonValue,type TimedEntry} from '../../assembled/timedComparison';
import {replace} from './assembledCharacter';
import {PerceptualFeatureId as CF} from '../../semanticBinding/perceptualClassification';
export type Mode='primary'|'denied'|'hidden';
export function fixture(mode:Mode='primary'){
 const b=prior(mode==='hidden'),original=items(decode(b.d.orderedInputs),'list'),at=(v:CanonicalValue)=>(items(v,'list')[0] as {value:bigint}).value;
 const slots=[...items(decode(b.s.registry),'list')],oldReward=items(slots[57],'list'),action=oldReward[1];slots[57]=list([text(ACTION_REWARD),list([action]),...oldReward.slice(2)]);
 slots[0]=set(items(slots[0],'set').map(v=>{if(typeof v==='boolean'||v.kind!=='record'||v.schema.typeId!==171n)return v;const name=id(f(v,1n)).payload;if(typeof name==='boolean'||name.kind!=='text')return v;const d=f(v,4n);
  if(name.value==='leaf/tolerance')return replace(v,4n,replace(rec(d,290n),1n,replace(rec(f(rec(d,290n),1n),291n),2n,u(32))));
  if(name.value==='load/fixture-load')return replace(v,4n,replace(rec(d,287n),2n,replace(rec(f(rec(d,287n),2n),288n),2n,u(32))));
  return v;
 }));
 const frame=original.filter(v=>at(v)===36n),rows=[...original];
 for(const n of [38,40,42,44,46])for(const v of frame){const a=[...items(v,'list')];a[0]=signed(n);
  if(key(a[2])===key(PRACTICE_SETTING))a[3]=list([text(INTERFERENCE),u(4),q(0,1),q(3,8),true,n<46,false]);
  if(key(a[2])===key(PRIORITY_DISPLAY)&&n===46){const p=items(a[3],'list');a[3]=list([p[0],list(items(p[1],'list').map(v=>{const r=[...items(v,'list')];r[3]=key(r[0])===key(b.taskB)?list([q(1,1)]):list([]);return list(r);}))]);}
  rows.push(list(a));
 }
 const display=items(original.find(v=>key(items(v,'list')[2])===key(DISPLAY))!,'list'),dp=items(display[3],'list');
 rows.push(list([signed(45),...display.slice(1,3),list([dp[0],list(items(dp[1],'list').map(v=>{const r=[...items(v,'list')];r[2]=u(uint(r[2])+8n);r[3]=true;r[4]=u(45);return list(r);}))]),...display.slice(4)]));
 const social35=original.find(v=>at(v)===35n&&key(items(v,'list')[2])===key(SOCIAL_SOURCE))!;
 for(const at of [39,43])rows.push(list([signed(at),...items(social35,'list').slice(1)]));
 for(const n of [4,6,30,32,34,36,38,40,42,44,46]){
  rows.push(list([signed(n),u(10),HABIT_SOURCE,list([text(HABIT),true,true,false,false,true,u(0)]),list([])]));
  rows.push(list([signed(n),u(10),REWARD_SOURCE,list([text(ACTION_REWARD),mode!=='denied'||n===46,signed(0),true,list(n<46?[action]:[])]),list([])]));
 }
 const received=rows.map(v=>{const a=[...items(v,'list')],n=Number(at(v));if(key(a[2])===key(SOCIAL_SOURCE)&&[8,9,35,39,43].includes(n)){const p=[...items(a[3],'list')],role=[...items(p[7],'list')];role[1]=u(1);p[7]=list(role);
  p[4]=list([list([[CF.ObservedPersonForm,true,true],[CF.ObservedEnclosureForm,false,true],[CF.ObservedMetallicSurface,true,true],[CF.ObservedElongatedForm,true,true],[CF.ObservedBluntForm,true,n<=9]].map(([name,value,access])=>list([text(name as string),value as boolean,access as boolean]))),list([])]);
  if(n===39||n===43){const o=[...items(p[1],'list')];o[3]=u(0);o[4]=u(0);p[1]=list(o);}a[3]=list(p);}
  return list(a);});
 const entries:TimedEntry[]=[],tasks=items(items(slots[12],'list')[1],'list').map(v=>f(rec(items(v,'list')[0],371n),2n)),actions=items(items(slots[11],'list')[1],'list').map(v=>items(v,'list')[0]);
 for(const at of [4,6,30,32,34,36,38,40,42,44,46])for(const purpose of ['task-reason-face','task-standing-rounding','value-reason-face','value-standing-rounding','task-decision-tie']){
  const domains=purpose==='task-decision-tie'?[[undefined,undefined]]:actions.flatMap(action=>tasks.map(task=>[action,task]));
  for(const [action,task]of domains){const subjectBindings=[{subjectRoleId:sid(1043,'subject/actor'),subjectId:id(C)},...(action&&task?[{subjectRoleId:sid(1043,'subject/action'),subjectId:id(action)},{subjectRoleId:sid(1043,'subject/task'),subjectId:id(task)}]:[])];
   entries.push({at:BigInt(at),purposeId:sid(1042,'purpose/'+purpose),subjectBindings,comparisonDrawKey:{keyId:sid(10006,'M420/shared/'+at+'/'+purpose+'/'+key(list(subjectBindings.map(b=>list([b.subjectRoleId,b.subjectId]))))),comparisonRoleId:sid(10005,'assembled/'+purpose)}});
  }
 }
 const header=timedComparisonValue(entries,1000000n);
 return {...b,s:{...b.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY,registry:enc(list(slots))},action,header,d:{...b.d,orderedInputs:enc(list([header,...received]))},mode};
}
export {start,cachedMemory,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,target,u};
export type {CanonicalValue};
