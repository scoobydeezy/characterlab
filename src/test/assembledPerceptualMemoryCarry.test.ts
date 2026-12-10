/** M295 e5480199: reuse every original M174 assertion on current admission.
 * Only fixture construction is adapted; production mechanisms are never mocked here. */
import {vi,expect,beforeAll} from 'vitest';
import type {MemoryFixture} from './fixtures/assembledMemoryFinal';
const receiving=vi.hoisted(()=>({promote:undefined as undefined|((b:MemoryFixture)=>MemoryFixture)}));
vi.mock('./fixtures/assembledMemoryFinal',async importOriginal=>{
 const original=await importOriginal<typeof import('./fixtures/assembledMemoryFinal')>();
 return {...original,currentMemory:(b:MemoryFixture)=>{
  // Imported M287 templates construct historical source data during module setup.
  const source=original.currentMemory(b);
  return receiving.promote?receiving.promote(source):source;
 },startMemory:(b:MemoryFixture)=>{
  expect(b.s.rulesVersion).toBe('rules/assembled-character/0.167-candidate');
  return original.startMemory(b);
 }};
});
import {carryMemory} from './fixtures/assembledMemoryCarry';
import './assembledPerceptualMemoryFinal.test';
receiving.promote=carryMemory;
beforeAll(()=>expect(receiving.promote).toBe(carryMemory));
