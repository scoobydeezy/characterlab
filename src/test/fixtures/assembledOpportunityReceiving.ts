/** M362: complete the current physical domain without changing original opportunities. */
import {expect} from 'vitest';
import {executionOpportunity as original} from './assembledAgencyCurrent';
import {receive,hash} from './assembledAgencyReceiving';
import {decode,items,key,enc,list,set,signed,type CanonicalValue} from './assembledExecutionOpportunity';
import {OPPORTUNITY_SOURCE} from '../../assembled/externalObstruction';
export function fixture(available=true,visible=true){
 const old=original(available,visible),b=receive(old),slots=items(decode(b.s.registry),'list'),actions=items(items(slots[10],'list')[2],'set').map(v=>items(v,'list')[0]),extra=actions.filter(a=>!old.actions.some(o=>key(o)===key(a)));
 expect(old.actions).toHaveLength(3);expect(actions).toHaveLength(4);expect(extra).toHaveLength(1);
 for(const a of old.actions)expect(actions).toContainEqual(a);
 const coverage:{at:string;original:string;expanded:string;added:string[]}[]=[];
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{
  const a=[...items(v,'list')];if(key(a[2])!==key(OPPORTUNITY_SOURCE))return v;
  const p=[...items(a[3],'list')],before=items(p[2],'set'),added=extra.map(action=>list([action,true]));
  expect(before).toHaveLength(old.actions.length);for(const row of before)expect(items(row,'list')[1]).toBe(available);
  p[2]=set([...before,...added]);
  expect(set(items(p[2],'set').filter(v=>old.actions.some(o=>key(o)===key(items(v,'list')[0]))))).toEqual(set(before));
  coverage.push({at:String((a[0] as {value:bigint}).value),original:key(set(before)),expanded:key(p[2]),added:added.map(key)});
  a[3]=list(p);return list(a);
 });
 expect(coverage).toHaveLength(1);const orderedInputs=enc(list(rows));
 return {...b,actions,originalActions:old.actions,d:{...b.d,orderedInputs},receiving:{...b.receiving,originalInputs:hash(old.d.orderedInputs),inputs:hash(orderedInputs),opportunityCoverage:coverage}};
}
