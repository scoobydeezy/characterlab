/** M420: one current story; social A/B, body10/rate0, seed0, no learned S0. */
import {fixture as prior,start,cachedMemory,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,target,u,type CanonicalValue} from './assembledLongitudinalCurrent';
import {PRACTICE_SETTING,INTERFERENCE} from '../../assembled/skill';
import {SOCIAL_SOURCE} from '../../assembled/social';
import {PRIORITY_DISPLAY} from '../../assembled/priority';
import {DISPLAY} from '../../assembled/strategy';
import {HABIT,HABIT_SOURCE} from '../../assembled/habit';
import {REWARD,REWARD_SOURCE} from '../../assembled/rewardExperience';
import {PerceptualFeatureId as CF} from '../../semanticBinding/perceptualClassification';
export type Mode='primary'|'denied'|'hidden';
export function fixture(mode:Mode='primary'){
 const b=prior(mode==='hidden'),original=items(decode(b.d.orderedInputs),'list'),at=(v:CanonicalValue)=>(items(v,'list')[0] as {value:bigint}).value;
 const frame=original.filter(v=>at(v)===36n),rows=[...original];
 for(const n of [38,40,42,44,46])for(const v of frame){const a=[...items(v,'list')];a[0]=signed(n);
  if(key(a[2])===key(PRACTICE_SETTING))a[3]=list([text(INTERFERENCE),u(4),q(0,1),q(3,8),true,n<46,false]);
  if(key(a[2])===key(PRIORITY_DISPLAY)&&n===46){const p=items(a[3],'list');a[3]=list([p[0],list(items(p[1],'list').map(v=>{const r=[...items(v,'list')];r[3]=key(r[0])===key(b.taskB)?list([q(1,1)]):list([]);return list(r);}))]);}
  rows.push(list(a));
 }
 const display=items(original.find(v=>key(items(v,'list')[2])===key(DISPLAY))!,'list'),dp=items(display[3],'list');
 rows.push(list([signed(46),...display.slice(1,3),list([dp[0],list(items(dp[1],'list').map(v=>{const r=[...items(v,'list')];r[3]=true;return list(r);}))]),...display.slice(4)]));
 const social35=original.find(v=>at(v)===35n&&key(items(v,'list')[2])===key(SOCIAL_SOURCE))!;
 rows.push(list([signed(39),...items(social35,'list').slice(1)]));
 for(const n of [4,6,30,32,34,36,38,40,42,44,46]){
  rows.push(list([signed(n),u(10),HABIT_SOURCE,list([text(HABIT),true,true,false,false,true,u(0)]),list([])]));
  rows.push(list([signed(n),u(10),REWARD_SOURCE,list([text(REWARD),mode!=='denied'||n===46,signed(0),true,false]),list([])]));
 }
 const received=rows.map(v=>{const a=[...items(v,'list')],n=Number(at(v));if(key(a[2])===key(SOCIAL_SOURCE)&&[8,9,35,39].includes(n)){const p=[...items(a[3],'list')],role=[...items(p[7],'list')];role[1]=u(1);p[7]=list(role);
  p[4]=list([list([[CF.ObservedPersonForm,true,true],[CF.ObservedEnclosureForm,false,true],[CF.ObservedMetallicSurface,true,true],[CF.ObservedElongatedForm,true,true],[CF.ObservedBluntForm,true,n<=9]].map(([name,value,access])=>list([text(name as string),value as boolean,access as boolean]))),list([])]);
  if(n===39){const o=[...items(p[1],'list')];o[3]=u(0);o[4]=u(0);p[1]=list(o);}a[3]=list(p);}
  return list(a);});
 return {...b,d:{...b.d,orderedInputs:enc(list(received))},mode};
}
export {start,cachedMemory,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,target,u};
export type {CanonicalValue};
