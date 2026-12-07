/** M496 ed169425: original M172 defining continuation/rollback assertions (as carried by M298) on final0.186.
 * Only fixture construction is adapted, through the accepted M423 finalCandidate receiver; production is never mocked. */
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
import {finalMemory} from './fixtures/assembledMemoryFinalReceiver';
import './assembledEarlyDefining.test';
receiving.adapt=finalMemory;
beforeAll(()=>expect(receiving.adapt).toBe(finalMemory));
