/** M496 ed169425: original M176 affect-biased retrieval assertions (as carried by M297) on final0.186.
 * Only fixture construction is adapted, through the accepted M423 finalCandidate receiver; production is never mocked. */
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
import {finalMemory} from './fixtures/assembledMemoryFinalReceiver';
import './assembledAffectMemoryFinal.test';
receiving.adapt=finalMemory;
beforeAll(()=>expect(receiving.adapt).toBe(finalMemory));
