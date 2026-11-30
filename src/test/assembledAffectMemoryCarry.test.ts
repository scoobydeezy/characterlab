/** M297 59792401: original M176 assertions on the current receiver. */
import {vi,beforeAll,expect} from 'vitest';
import type {MemoryFixture} from './fixtures/assembledMemoryFinal';
const receiving=vi.hoisted(()=>({adapt:undefined as undefined|((b:MemoryFixture)=>MemoryFixture)}));
vi.mock('./fixtures/assembledAffectMemoryFinal',async original=>{
 const prior=await original<typeof import('./fixtures/assembledAffectMemoryFinal')>();
 return {...prior,fixture:(...args:Parameters<typeof prior.fixture>)=>{
  const b=prior.fixture(...args);
  return receiving.adapt?receiving.adapt(b):b;
 }};
});
import {carryMemory} from './fixtures/assembledMemoryCarry';
import './assembledAffectMemoryFinal.test';
receiving.adapt=carryMemory;
beforeAll(()=>expect(receiving.adapt).toBe(carryMemory));
