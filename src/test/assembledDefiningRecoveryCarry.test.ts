/** M298 4c7dbb13: original defining continuation/rollback on0.167. */
import {vi,beforeAll,expect} from 'vitest';
import type {MemoryFixture} from './fixtures/assembledMemoryFinal';
const receiving=vi.hoisted(()=>({adapt:undefined as undefined|((b:MemoryFixture)=>MemoryFixture)}));
vi.mock('./fixtures/assembledEarlyDefining',async original=>{
 const prior=await original<typeof import('./fixtures/assembledEarlyDefining')>();
 return {...prior,fixture172:(...args:Parameters<typeof prior.fixture172>)=>{
  const b=prior.fixture172(...args);
  return receiving.adapt?receiving.adapt(b):b;
 }};
});
import {carryMemory} from './fixtures/assembledMemoryCarry';
import './assembledEarlyDefining.test';
receiving.adapt=carryMemory;
beforeAll(()=>expect(receiving.adapt).toBe(carryMemory));
