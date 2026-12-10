/** M296 feebbd06: original M175 access assertions, current0.167 receiver. */
import {vi,beforeAll,expect} from 'vitest';
import type {MemoryFixture} from './fixtures/assembledMemoryFinal';
const receiving=vi.hoisted(()=>({adapt:undefined as undefined|((b:MemoryFixture)=>MemoryFixture)}));
vi.mock('./fixtures/assembledMemoryAccessFinal',async original=>{
 const prior=await original<typeof import('./fixtures/assembledMemoryAccessFinal')>();
 return {...prior,fixture:(...args:Parameters<typeof prior.fixture>)=>{
  if(!receiving.adapt)throw Error('M296 receiver absent');
  return receiving.adapt(prior.fixture(...args));
 }};
});
import {carryMemory} from './fixtures/assembledMemoryCarry';
import './assembledMemoryAccessFinal.test';
receiving.adapt=carryMemory;
beforeAll(()=>expect(receiving.adapt).toBe(carryMemory));
