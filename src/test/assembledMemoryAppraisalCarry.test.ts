/** M296 feebbd06: original M175 live consumer, current0.167 receiver. */
import {vi,beforeAll,expect} from 'vitest';
import type {MemoryFixture} from './fixtures/assembledMemoryFinal';
const receiving=vi.hoisted(()=>({adapt:undefined as undefined|((b:MemoryFixture)=>MemoryFixture)}));
vi.mock('./fixtures/assembledMemoryFinal',async original=>{
 const prior=await original<typeof import('./fixtures/assembledMemoryFinal')>();
 return {...prior,startMemory:(b:MemoryFixture)=>{
  if(!receiving.adapt)throw Error('M296 receiver absent');
  return prior.startMemory(receiving.adapt(b));
 }};
});
import {carryMemory} from './fixtures/assembledMemoryCarry';
import './assembledMemoryAppraisalFinal.test';
receiving.adapt=carryMemory;
beforeAll(()=>expect(receiving.adapt).toBe(carryMemory));
