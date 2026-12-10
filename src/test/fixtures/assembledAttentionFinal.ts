/** M429: original attention sources, explicit current schema correspondence. */
import {expect} from 'vitest';
import {finalCandidate} from './assembledFinalCandidate';
import {items,decode,enc,list,text,key} from './assembledSkillCarry';
import {SEMANTIC_EVENTS_ENCODING} from '../../assembled/encoding';
import {SOCIAL_SOURCE} from '../../assembled/social';
type Source=Parameters<typeof finalCandidate>[0];
export function finalAttention<T extends Source>(b:T){
 const old=items(decode(b.s.registry),'list'),declaration=items(old[30],'list');
 expect(declaration).toHaveLength(5);
 const n=finalCandidate(b),slots=[...items(decode(n.s.registry),'list')];
 expect(slots[29],'unchanged learned graph declaration').toEqual(old[29]);
 slots[30]=list([text(SEMANTIC_EVENTS_ENCODING),...declaration.slice(1)]);
 const before=items(decode(n.d.orderedInputs),'list');let detectors=0;
 const rows=before.map(v=>{const a=[...items(v,'list')];if(key(a[2])!==key(SOCIAL_SOURCE))return v;
  const p=[...items(a[3],'list')],roles=[...items(p[7],'list')];
  roles[2]=list(items(roles[2],'list').map(v=>{const x=items(v,'list');expect(x).toHaveLength(3);detectors++;return list([...x,false]);}));
  p[7]=list(roles);a[3]=list(p);return list(a);
 });
 expect(rows).toHaveLength(before.length);expect(items(slots[30],'list').slice(1)).toEqual(declaration.slice(1));
 console.info('M429 ATTENTION RECEIVING '+JSON.stringify({rules:n.s.rulesVersion,encoding:'0.3->0.7',explicitDistinctDetectors:detectors,originalGraph:true,originalBudgetFields:true}));
 return {...n,s:{...n.s,registry:enc(list(slots))},d:{...n.d,orderedInputs:enc(list(rows))}};
}
