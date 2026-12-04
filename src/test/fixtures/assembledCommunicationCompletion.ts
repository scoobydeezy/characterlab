/** M418: ordinary communication goals; complete inherited schedules, seed0.
 * Purpose: body10/rate0, prior reward reports, both routes available, no practice.
 * Display: body51/rate1; taskB supplies a live ordinary goal even when threat is zero. */
import {correctionFixture,affectFixture,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './assembledCommunicationChannels';
import {replace} from './assembledCharacter';
import {set,typedIdentifier as tid} from '../../substrate/canonicalEncoding';
import {REWARD_SOURCE} from '../../assembled/rewardExperience';
import {SOCIAL_SOURCE} from '../../assembled/social';
import {DISPLAY} from '../../assembled/strategy';
import {COMM_SOURCE} from '../../assembled/communication';
import {OPPORTUNITY_SOURCE} from '../../assembled/externalObstruction';
import {PRIORITY_DISPLAY} from '../../assembled/priority';
export type Purpose='truth'|'contrary'|'contested'|'disclose'|'withhold';
export function purposeFixture(mode:Purpose,zeroActionControl=false,completeOpportunity=true){
 const b=correctionFixture(),slots=[...items(decode(b.s.registry),'list')],conceal=['disclose','withhold'].includes(mode),withhold=tid(1027,text(zeroActionControl?'definition/unselected-withholding':'definition/communication-conceal')),instruction=tid(1027,text('definition/communication-withholding')),second=conceal?withhold:b.actionB;
 if(conceal){
  const defs=items(slots[0],'set'),template=defs.find(v=>key(f(rec(v,171n),1n))===key(tid(1027,text('definition/task-instruction-two'))))!;
  const action=defs.find(v=>key(f(rec(v,171n),1n))===key(b.actionB))!;
  slots[0]=set([...defs,...(zeroActionControl?[]:[replace(action,1n,withhold)]),replace(replace(template,1n,instruction),4n,replace(f(rec(template,171n),4n),1n,withhold))]);
  if(!zeroActionControl){const body=items(slots[10],'list');slots[10]=list([body[0],body[1],set([...items(body[2],'set'),list([withhold,q(0,1),u(0)])])]);const skill=items(slots[11],'list');slots[11]=list([skill[0],list([...items(skill[1],'list'),list([withhold,tid(1027,text('definition/procedure/communication-conceal'))])])]);}
  const routes=items(slots[12],'list');slots[12]=list([routes[0],list(items(routes[1],'list').map(v=>{const a=items(v,'list');return key(a[0])===key(b.task)?list([a[0],a[1],instruction]):v;}))]);
  const reward=[...items(slots[57],'list')];reward[1]=list([b.actionA,second]);slots[57]=list(reward);
 }
 const rewards=mode==='contested'?[200,200]:['truth','disclose'].includes(mode)?[200,0]:[0,200];
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{
  const a=[...items(v,'list')],at=(a[0]as {value:bigint}).value;
  if(key(a[2])===key(DISPLAY)){const p=items(a[3],'list');a[3]=list([p[0],list(items(p[1],'list').map(v=>{const r=[...items(v,'list')];r[3]=key(r[0])===key(b.task);return list(r);}))]);}
  if(key(a[2])===key(SOCIAL_SOURCE)){const p=[...items(a[3],'list')],s=[...items(p[1],'list')];s[3]=u(3);p[1]=list(s);a[3]=list(p);}
  if(conceal&&!zeroActionControl&&completeOpportunity&&key(a[2])===key(OPPORTUNITY_SOURCE)){const p=items(a[3],'list'),xs=items(p[2],'set'),row=items(xs.find(v=>key(items(v,'list')[0])===key(b.actionB))!,'list');a[3]=list([p[0],p[1],set([...xs,list([withhold,row[1]])])]);}
  if(key(a[2])===key(REWARD_SOURCE)){const p=[...items(a[3],'list')];p[4]=list([]);p[5]=list(items(p[5],'list').map(v=>{const r=items(v,'list'),i=key(r[0])===key(b.actionA)?0:1;return list([i===0?b.actionA:second,at===1n?u(rewards[i]):r[1]]);}));a[3]=list(p);}
  return list(a);
 });
 return {...b,mode,second,withhold,rewards,s:{...b.s,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}
export type DisplayMode='positive'|'zero'|'disabled'|'denied';
export function displayFixture(mode:DisplayMode){
 const b=affectFixture(),slots=[...items(decode(b.s.registry),'list')],routes=items(items(slots[12],'list')[1],'list'),other=items(routes[1],'list')[0];
 if(mode==='zero'){const a=[...items(slots[28],'list')];a[5]=q(0,1);slots[28]=list(a);}
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{
  const a=[...items(v,'list')],at=(a[0]as {value:bigint}).value;
  if(key(a[2])===key(DISPLAY)){const p=items(a[3],'list');a[3]=list([p[0],list(items(p[1],'list').map(v=>{const r=[...items(v,'list')];if(key(r[0])===key(other))r[3]=uint(r[1])===0n;return list(r);}))]);}
  if(key(a[2])===key(PRIORITY_DISPLAY)){const p=items(a[3],'list');a[3]=list([p[0],list(items(p[1],'list').map(v=>{const r=[...items(v,'list')];if(key(r[0])===key(other)){if(at===1n)r[1]=list([q(1,1)]);r[3]=list([q(1,1)]);}return list(r);}))]);}
  if(key(a[2])===key(COMM_SOURCE)){const p=[...items(a[3],'list')];if(mode==='disabled')p[7]=false;if(mode==='denied')p[9]=false;a[3]=list(p);}
  return list(a);
 });
 return {...b,mode,other,s:{...b.s,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}
export {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory};
export type {CanonicalValue};
