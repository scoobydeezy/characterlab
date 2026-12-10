/** M430: current reference receiving of frozen M120/M121 role scenarios. */
import {expect} from 'vitest';
import {finalCandidate} from './assembledFinalCandidate';
import {fixture as original} from './assembledCompetingAttention';
import {items,decode,enc,list,text,key} from './assembledSkillCarry';
import {SEMANTIC_EVENTS_ENCODING} from '../../assembled/encoding';
import {SOCIAL_SOURCE} from '../../assembled/social';
import {LEARNED_AFFECT_MEMORY,AFFECT_MEMORY} from '../../assembled/affectMemory';
type Source=Parameters<typeof finalCandidate>[0];
export function receiveRoles<T extends Source>(b:T){
 const old=items(decode(b.s.registry),'list'),decl=items(old[30],'list');
 expect(decl).toHaveLength(3);expect(items(old[29],'list')[0]).toEqual(text(AFFECT_MEMORY));
 const n=finalCandidate(b),slots=[...items(decode(n.s.registry),'list')],graph=items(slots[29],'list');
 expect(graph[0]).toEqual(text(LEARNED_AFFECT_MEMORY));expect(graph[1]).toEqual(items(old[29],'list')[1]);
 const current=items(slots[30],'list');expect(current.slice(1,3)).toEqual(decl.slice(1));
 expect(current.slice(3)).toEqual([text('historical-shared'),text('UnitBudget')]);
 slots[30]=list([text(SEMANTIC_EVENTS_ENCODING),...current.slice(1)]);
 let count=0;const rows=items(decode(n.d.orderedInputs),'list').map(v=>{
  const a=[...items(v,'list')];if(key(a[2])!==key(SOCIAL_SOURCE))return v;
  const p=[...items(a[3],'list')],role=[...items(p[7],'list')];
  role[2]=list(items(role[2],'list').map(v=>{const x=items(v,'list');expect(x).toHaveLength(3);count++;return list([...x,false]);}));
  p[7]=list(role);a[3]=list(p);return list(a);
 });
 console.info('M430 RECEIVING '+JSON.stringify({rules:n.s.rulesVersion,encoding:'0.7',fixedEdgesTransferred:0,budget:'historical-shared/UnitBudget',distinctDetectors:count}));
 return {...n,s:{...n.s,registry:enc(list(slots))},d:{...n.d,orderedInputs:enc(list(rows))}};
}
export function fixture(...args:Parameters<typeof original>){return receiveRoles(original(...args));}
export {rec,f,uint,items,key,decode,enc,list,text,signed,q,bytes,outputs,C,exact,target} from './assembledCompetingAttention';
export type {Run,CanonicalValue,Mode} from './assembledCompetingAttention';
