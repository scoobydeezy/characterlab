/** Separate adverse-consequence evidence in the shared BELIEF owner. */
import {list,text,typedIdentifier,type CanonicalValue} from '../substrate/canonicalEncoding';
import {ExactRational as Q} from '../substrate/exactMath';
import {dataItems as items,dataField as f,dataRecord as rec,dataIdentity as id,dataUnsigned as uint,dataText as txt,dataKey as key} from '../campaign2/canonicalData';
import {SchedulerContractError} from '../substrate/scheduler';
import type {StatePath} from '../substrate/state';
import {BODY_OBSERVER} from './bodyIdentifiers';
import type {TimeLimit} from './timeDomain';
export const HARM='assembled-learned-harm/0.1',HARM_SAMPLE='assembled-reward-experience/0.7/consequence',HARM_OWNER=typedIdentifier(1025,text('authority/belief-expectation'));
const fail=(s:string):never=>{throw new SchedulerContractError('INPUT_NOT_ADMITTED','harm: '+s);};
const eq=(a:CanonicalValue,b:CanonicalValue)=>key(a)===key(b);
export const harmPath=(C:CanonicalValue,action:CanonicalValue):StatePath=>({rootStateTypeId:362n,fieldId:4n,selectors:[{kind:'mapKey',key:list([C,action])}]});
export function harmRows(v:CanonicalValue|undefined,C:CanonicalValue,action:CanonicalValue,limit:TimeLimit){
 if(!v)return [] as CanonicalValue[];const a=items(v,'list');if(a.length!==2||txt(a[0])!==HARM)fail('history');
 const rows=items(a[1],'list');if(!rows.length||rows.length>16)fail('capacity');let previous=0n;const seen=new Set<string>();
 for(const row of rows){const r=items(row,'list');if(r.length!==9||txt(r[0])!=='assembled-reward-experience/0.3/receipt')fail('receipt');
  const occ=id(r[1]),t=r[2],s=items(r[4],'list'),e=rec(r[5],227n),attempts=items(r[7],'list'),actions=items(r[8],'list');
  if(occ.namespaceId!==1164n||uint(occ.payload)===0n||typeof t==='boolean'||t.kind!=='signed'||t.value<=previous||t.value>limit||seen.has(key(occ))||attempts.length!==1||actions.length!==1||!eq(actions[0],action))fail('attempt/action/time');
  id(attempts[0]);if(s.length!==7||txt(s[0])!==HARM_SAMPLE||!eq(s[2],C)||!eq(s[3],t)||txt(s[5])!=='Consequence')fail('sample');
  const h=items(s[6],'list'),benefit=items(s[4],'list'),delta=items(r[6],'list'),obs=id(s[1]);if(h.length!==1||typeof h[0]!=='boolean'||benefit.length!==1||uint(benefit[0])>1000n||delta.length!==1||uint(delta[0])>1000n||obs.namespaceId!==1115n||uint(obs.payload)===0n)fail('admitted observation');
  const current=items(r[3],'list');if(current.length!==5||!eq(current[2],t))fail('current receipt');
  const cs=items(current[3],'list');if(cs.length!==6||txt(cs[0])!=='assembled-reward-experience/0.1/sample'||!eq(cs[2],C)||!eq(cs[3],t)||txt(cs[5])!=='Current'||items(cs[4],'list').length!==1)fail('current sample');
  const at=(t as {value:bigint}).value;const support=items(f(e,8n),'set');if(!eq(f(e,2n),BODY_OBSERVER)||uint(f(e,3n))!==at||[4n,5n,6n,7n].some(n=>items(f(e,n),'set').length)||support.length!==1||!eq(f(rec(support[0],216n),1n),BODY_OBSERVER)||!eq(f(rec(support[0],216n),2n),obs))fail('C1 experience');
  if(seen.has(key(obs))||seen.has(key(attempts[0])))fail('duplicate support');seen.add(key(occ));seen.add(key(obs));seen.add(key(attempts[0]));previous=at;
 }return [...rows];
}
export function harmEstimate(rows:readonly CanonicalValue[]){return rows.length?Q.of(BigInt(rows.filter(r=>items(items(items(r,'list')[4],'list')[6],'list')[0]===true).length),BigInt(rows.length)):undefined;}
export const harmValue=(rows:readonly CanonicalValue[])=>list([text(HARM),list(rows)]);
