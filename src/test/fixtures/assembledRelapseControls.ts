/** Native controls for the fixed M372 scenario; sources never inject beliefs. */
import {fixture as base,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './assembledRelapse';
import {CONTROL_SOURCE} from '../../assembled/control';
import {HABIT_SOURCE} from '../../assembled/habit';
import {REWARD_SOURCE} from '../../assembled/rewardExperience';
import {OPPORTUNITY_SOURCE} from '../../assembled/externalObstruction';
import {set} from '../../substrate/canonicalEncoding';
export const cases=['otherCue','unseenTraining','noGoal','negativeBelief','retired','lost','deniedCard','absentUnknown','hiddenAllowed','hiddenBlocked'] as const;
export type ControlCase=typeof cases[number];
export function fixture(controlCase:ControlCase){
 const hidden=controlCase==='hiddenAllowed'||controlCase==='hiddenBlocked',b=base(controlCase==='retired'||controlCase==='lost'?'noLoad':'main',hidden?1:7),changed:Record<string,number>={};
 const mark=(k:string)=>{changed[k]=(changed[k]??0)+1;};
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{
  if(key(v)===key(b.header))return v;const a=[...items(v,'list')],t=Number((a[0] as {value:bigint}).value);
  if(key(a[2])===key(REWARD_SOURCE)){const p=[...items(a[3],'list')];
   if(controlCase==='unseenTraining'&&t<=8){p[1]=false;mark('deniedAcquisition');}
   if(controlCase==='negativeBelief'&&t===11){p[3]=true;p[5]=list([list([b.actions[0],u(0)])]);mark('negativeReport');}
   if(hidden&&t>=9&&t<=13){p[1]=false;mark('hiddenFeedback');}
   a[3]=list(p);
  }
  if(controlCase==='otherCue'&&t===12&&key(a[2])===key(HABIT_SOURCE)){const p=[...items(a[3],'list')];p[1]=false;a[3]=list(p);mark('otherCue');}
  if(key(a[2])===key(CONTROL_SOURCE)){const p=[...items(a[3],'list')];
   if(controlCase==='noGoal'&&t===9){p[1]=u(0);mark('noGoal');}
   if(controlCase==='retired'&&t===11){p[1]=u(2);mark('retired');}
   if(controlCase==='lost'&&t===12){p[3]=false;mark('lost');}
   if(controlCase==='lost'&&t===13){p[2]=true;mark('reminder');}
   if((controlCase==='deniedCard'||controlCase==='absentUnknown')&&t===12){p[5]=false;if(controlCase==='absentUnknown')p[4]=false;mark('deniedCard');}
   a[3]=list(p);
  }
  if(controlCase==='hiddenBlocked'&&t>=9&&t<=13&&key(a[2])===key(OPPORTUNITY_SOURCE)){
   const p=[...items(a[3],'list')];p[2]=set(items(p[2],'set').map(v=>{const r=items(v,'list');return list([r[0],key(r[0])===key(b.actions[0])?false:r[1]]);}));a[3]=list(p);mark('blocked');
  }
  return list(a);
 });
 if(controlCase==='negativeBelief'&&changed.negativeReport!==1||controlCase==='otherCue'&&changed.otherCue!==1||hidden&&changed.hiddenFeedback!==5||controlCase==='hiddenBlocked'&&changed.blocked!==5)throw Error('control source count');
 return {...b,controlCase,changed,d:{...b.d,orderedInputs:enc(list(rows))}};
}
export {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory};
export type {CanonicalValue};
