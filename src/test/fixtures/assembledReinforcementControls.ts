/** M365: original reinforcement controls as ordinary sources on the same0.167 model. */
import {expect} from 'vitest';
import {fixture as base,through,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,at,cachedMemory,type CanonicalValue} from './assembledReinforcementCurrent';
import {REWARD_SOURCE} from '../../assembled/rewardExperience';
import {OPPORTUNITY_SOURCE} from '../../assembled/externalObstruction';
import {DISPLAY} from '../../assembled/strategy';
import {changeDefinition} from './assembledCharacter';
import {prepareCharacterModel,createCharacterRun} from '../../assembled/character';
export type ControlCase='noDemand'|'unavailable'|'unseenTraining'|'noLearning'|'failure'|'falseSuccess'|'trueSuccess'|'hiddenFailure';
export function fixture(controlCase:ControlCase){
 const b=base(2,'full');let moved=0,denied=0,blocked=0;
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{
  if(key(v)===key(b.header))return v; // exact declared header is a tagged list, not a timed event
  const a=[...items(v,'list')],t=at(a[0]);
  if(key(a[2])===key(REWARD_SOURCE)){
   const p=[...items(a[3],'list')];
   if(controlCase==='unseenTraining'&&[5n,6n].includes(t)){p[1]=false;denied++;}
   if(controlCase==='noLearning')p[3]=false;
   if(controlCase==='hiddenFailure'&&t>=7n&&t<=11n)p[1]=false;
   if(['falseSuccess','trueSuccess'].includes(controlCase)&&t>=7n&&t<=11n)p[2]=list([signed(0),signed(1000)]);
   a[3]=list(p);
  }
  if(controlCase==='unavailable'&&key(a[2])===key(DISPLAY)&&t===8n){
   moved++;a[0]=signed(6);const p=items(a[3],'list');
   a[3]=list([p[0],list(items(p[1],'list').map(v=>{const r=[...items(v,'list')];expect(r[4]).toEqual(u(8));if(key(r[0])===key(b.task))r[3]=false;r[4]=u(6);return list(r);}))]);
  }
  if(['failure','falseSuccess','hiddenFailure'].includes(controlCase)&&key(a[2])===key(OPPORTUNITY_SOURCE)&&t>=7n&&t<=11n){
   blocked++;const p=[...items(a[3],'list')],coverage=p[2];expect(typeof coverage!=='boolean'&&coverage.kind==='set').toBe(true);
   p[2]={kind:'set',items:items(coverage,'set').map(v=>{const r=items(v,'list');return list([r[0],false]);})};a[3]=list(p);
  }
  return list(a);
 });
 if(controlCase==='unavailable')expect(moved).toBe(1);
 if(controlCase==='unseenTraining')expect(denied).toBe(2);
 if(['failure','falseSuccess','hiddenFailure'].includes(controlCase))expect(blocked).toBe(5);
 const s=controlCase==='noDemand'?changeDefinition(b.s,'definition/task-a',6n,signed(7)):b.s;
 return {...b,s,d:{...b.d,orderedInputs:enc(list(rows))},controlCase};
}
const models=new Map<string,ReturnType<typeof prepareCharacterModel>>();
export async function start(name:ControlCase){const b=fixture(name),k=key(decode(b.s.registry));let m=models.get(k);if(!m){m=prepareCharacterModel(b.s);models.set(k,m);}const handle=await m;return {b,m:handle,run:cachedMemory(await createCharacterRun(handle,b.d))};}
export {through,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,at,cachedMemory};
export type {CanonicalValue};
