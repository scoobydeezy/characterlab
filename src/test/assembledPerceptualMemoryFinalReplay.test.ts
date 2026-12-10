/** M495 6ab9dfaf: original M174 perceptual-memory assertions (as carried by M295) on final0.186.
 * Only fixture construction is adapted, through the accepted M423 finalCandidate receiver; production is never mocked. */
import {vi,expect,beforeAll} from 'vitest';
import type {MemoryFixture} from './fixtures/assembledMemoryFinal';
const receiving=vi.hoisted(()=>({promote:undefined as undefined|((b:MemoryFixture)=>MemoryFixture)}));
vi.mock('./fixtures/assembledMemoryFinal',async importOriginal=>{
 const original=await importOriginal<typeof import('./fixtures/assembledMemoryFinal')>();
 return {...original,currentMemory:(b:MemoryFixture)=>{
  // Imported templates construct historical source data during module setup.
  const source=original.currentMemory(b);
  return receiving.promote?receiving.promote(source):source;
 },startMemory:(b:MemoryFixture)=>{
  expect(b.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
  return original.startMemory(b);
 }};
});
import {finalCandidate} from './fixtures/assembledFinalCandidate';
import {items,key,decode} from './fixtures/assembledSkillCarry';
import './assembledPerceptualMemoryFinal.test';
receiving.promote=b=>{
 const n=finalCandidate(b),old=items(decode(b.s.registry),'list'),slots=items(decode(n.s.registry),'list');
 expect(key(decode(n.d.orderedInputs)),'original perceived sources').toBe(key(decode(b.d.orderedInputs)));
 for(const i of [8,9,29,30,31,32,37,52,53])expect(key(slots[i]),'original memory declaration '+i).toBe(key(old[i]));
 expect(n.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');expect(slots).toHaveLength(65);
 return n;
};
beforeAll(()=>expect(receiving.promote).toBeDefined());
