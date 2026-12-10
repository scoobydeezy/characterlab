/** M496: the M295 memory receiving checks on the accepted M423 finalCandidate receiver (final0.186).
 * Original perceived sources and memory declarations stay exact; only finalCandidate's disclosed physical leaves are added. */
import {expect} from 'vitest';
import type {MemoryFixture} from './assembledMemoryFinal';
import {finalCandidate} from './assembledFinalCandidate';
import {items,key,decode} from './assembledSkillCarry';
export function finalMemory(b:MemoryFixture):MemoryFixture{
 const n=finalCandidate(b),old=items(decode(b.s.registry),'list'),slots=items(decode(n.s.registry),'list');
 expect(key(decode(n.d.orderedInputs)),'original perceived sources').toBe(key(decode(b.d.orderedInputs)));
 for(const i of [8,9,29,30,31,32,37,52,53])expect(key(slots[i]),'original memory declaration '+i).toBe(key(old[i]));
 expect(n.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');expect(slots).toHaveLength(65);
 return {s:n.s,d:n.d};
}
