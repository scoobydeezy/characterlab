/** Costly reward: actual practice4..7; separate perceived benefit/harm; free9..16.
 * A social (normal person evidence1..3), B nonsocial/withhold. Body10/rate0,
 * workspace6, common rest10/14. Fixed laws/seeds; no authored learning. */
import {walk} from './campaign2Cognitive';
import {replace} from './assembledCharacter';
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './assembledRelapse';
import {PHYSICAL_DOMAIN_RULES,PHYSICAL_DOMAIN_REGISTRY,HARM_RULES,HARM_REGISTRY} from '../../assembled/model';
import {REWARD_SOURCE,REWARD_HARM} from '../../assembled/rewardExperience';
import {CONTROL_SOURCE,CONTROL} from '../../assembled/control';
import {SLEEP_SOURCE} from '../../assembled/sleepControl';
import {HABIT_SOURCE} from '../../assembled/habit';
import {OPPORTUNITY_SOURCE} from '../../assembled/externalObstruction';
import {DISPLAY,STRATEGY} from '../../assembled/strategy';
import {PROTECTION} from '../../assembled/protectiveIdentity';
import {PRACTICE_SETTING,sid} from '../../assembled/skill';
import {timedComparisonValue,type TimedEntry} from '../../assembled/timedComparison';
import {dataIdentity as id} from '../../campaign2/canonicalData';
import {set} from '../../substrate/canonicalEncoding';
export const cases=['main','noLoad','withheld','noAcquisition','otherCue','unavailable','noGoal','noBenefit','harmless','failed','trueReports','falseReports','hiddenDenied'] as const;
export type Case=typeof cases[number];
export function fixture(name:Case,seed=0){
 const b=prior('main',seed),slots=[...items(decode(b.s.registry),'list')],reward=[...items(slots[57],'list')];reward[0]=text(REWARD_HARM);if(name==='noBenefit')reward[5]=u(0);slots[57]=list(reward);slots[56]=list([text(PROTECTION),b.actions[1],b.other,q(1,1)]);
 if(name==='noGoal'){
  let tolerance=0,load=0;
  const widened=walk(list(slots),v=>{
   if(typeof v==='boolean'||v.kind!=='record'||v.schema.typeId!==171n)return v;
   if(key(f(v,1n))===key(sid(1032,'leaf/tolerance'))){const d=rec(f(v,4n),290n),domain=rec(f(d,1n),291n);if(uint(f(domain,2n))!==10n)throw Error('original tolerance capacity');tolerance++;return replace(v,4n,replace(d,1n,replace(domain,2n,u(12))));}
   if(key(f(v,2n))===key(sid(1023,'registry/load-domain'))){const d=rec(f(v,4n),287n),cap=rec(f(d,2n),288n);if(uint(f(cap,1n))!==2n||uint(f(cap,2n))!==10n)throw Error('original load capacity');load++;return replace(v,4n,replace(d,2n,replace(cap,2n,u(12))));}
   return v;
  });
  if(tolerance!==1||load!==1)throw Error('finite domain declarations');slots.splice(0,slots.length,...items(widened,'list'));
 }
 const old=items(decode(b.d.orderedInputs),'list').filter(v=>items(v,'list').length===5),rows=[...old,...[14,15,16].flatMap(t=>old.filter(v=>(items(v,'list')[0] as {value:bigint}).value===13n).map(v=>list([signed(t),...items(v,'list').slice(1)])))].map(v=>{
  const a=[...items(v,'list')],t=Number((a[0] as {value:bigint}).value);
  if(key(a[2])===key(REWARD_SOURCE)){
   const p=[...items(a[3],'list')],denied=name==='noAcquisition'&&t<=7||(name==='withheld'||name==='hiddenDenied')&&t>=9;
   p[0]=text(REWARD_HARM);p[1]=!denied;p[2]=list([signed(-1000),signed(name==='noBenefit'||name==='falseReports'&&t>=9?-1000:0)]);
   p[3]=true;p[5]=list([]);p.push(t>=7&&name!=='harmless'&&!(name==='falseReports'&&t>=9)&&!(name==='hiddenDenied'&&t>=9),u((name==='trueReports'||name==='falseReports')&&t>=9?1:0));
   // Equal admitted benefit reports despite distinct physical outcomes use ordinary sensor bias.
   if(name==='falseReports'&&t>=9)p[2]=list([signed(-1000),signed(1000)]);
   a[3]=list(p);
  }
  if(t>=9&&t<=16){
   if(key(a[2])===key(CONTROL_SOURCE))a[3]=list([text(CONTROL),u(t===9&&name!=='noGoal'?1:0),t===9,true,name!=='noLoad'&&t>=11&&t<=14,true,u(0)]);
   if(key(a[2])===key(PRACTICE_SETTING)){const p=[...items(a[3],'list')];p[5]=false;a[3]=list(p);}
   if(name==='otherCue'&&key(a[2])===key(HABIT_SOURCE)){const p=[...items(a[3],'list')];p[1]=false;a[3]=list(p);}
   if((name==='failed'||name==='falseReports'||name==='hiddenDenied'||name==='unavailable')&&key(a[2])===key(OPPORTUNITY_SOURCE)){const p=[...items(a[3],'list')];p[2]=set(items(p[2],'set').map(v=>{const r=items(v,'list');return list([r[0],key(r[0])===key(b.actions[0])?false:r[1]]);}));a[3]=list(p);}
  }
  if(key(a[2])===key(SLEEP_SOURCE)){const p=[...items(a[3],'list')];p[1]=t===8||t===10||t===14;a[3]=list(p);}
  return list(a);
 });
 if(name==='unavailable'){
  const definitions=items(slots[0],'set'),routes=items(items(slots[12],'list')[1],'list');
  const display=()=>list([text(STRATEGY),list(routes.flatMap(v=>{const r=items(v,'list');return r.slice(1).map((instruction,i)=>{const d=definitions.find(x=>typeof x!=='boolean'&&x.kind==='record'&&x.schema.typeId===171n&&key(f(x,1n))===key(instruction))!;const action=f(rec(f(rec(d,171n),4n),389n),1n);return list([r[0],u(i),u(15+i),key(action)!==key(b.actions[0]),u(8),u(101),true]);});}))]);
  for(let i=rows.length-1;i>=0;i--){const r=items(rows[i],'list');if((r[0] as {value:bigint}).value>=8n&&key(r[2])===key(DISPLAY))rows.splice(i,1);}
  rows.push(list([signed(8),u(30),DISPLAY,display(),list([])]));
 }
 const entries:TimedEntry[]=[];for(let t=9;t<=16;t++)for(const purpose of ['task-reason-face','task-standing-rounding','task-decision-tie']){
  const pairs=purpose==='task-decision-tie'?[undefined]:[b.task,b.other].flatMap(task=>b.actions.map(action=>({task,action})));
  for(const pair of pairs){const subjectBindings=[{subjectRoleId:sid(1043,'subject/actor'),subjectId:id(C)},...(pair?[{subjectRoleId:sid(1043,'subject/action'),subjectId:id(pair.action)},{subjectRoleId:sid(1043,'subject/task'),subjectId:id(f(rec(pair.task,371n),2n))}]:[])];entries.push({at:BigInt(t),purposeId:sid(1042,'purpose/'+purpose),subjectBindings,comparisonDrawKey:{keyId:sid(10006,'M378/shared/'+t+'/'+purpose+'/'+key(list(subjectBindings.map(v=>list([v.subjectRoleId,v.subjectId]))))),comparisonRoleId:sid(10005,'assembled/'+purpose)}});}
 }
 const header=timedComparisonValue(entries);
 return {...b,name,seed,header,s:{...b.s,rulesVersion:name==='noGoal'?PHYSICAL_DOMAIN_RULES:HARM_RULES,registrySchemaVersion:name==='noGoal'?PHYSICAL_DOMAIN_REGISTRY:HARM_REGISTRY,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list([header,...rows])),runSeed:new Uint8Array(32).fill(seed)}};
}
export {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory};
export type {CanonicalValue};
