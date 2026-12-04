/** M428: original M175 access gates on final0.186. */
import {vi,beforeAll,expect} from 'vitest';
import type {MemoryFixture} from './fixtures/assembledMemoryFinal';
const receiving=vi.hoisted(()=>({active:false,adapt:undefined as undefined|((b:MemoryFixture)=>MemoryFixture)}));
vi.mock('./fixtures/assembledMemoryAccessFinal',async original=>{
 const prior=await original<typeof import('./fixtures/assembledMemoryAccessFinal')>();
 return {...prior,fixture:(...args:Parameters<typeof prior.fixture>)=>{
  const b=prior.fixture(...args);if(!receiving.active)return b;
  if(!receiving.adapt)throw Error('M428 final receiver absent');return receiving.adapt(b);
 }};
});
import {finalCandidate} from './fixtures/assembledFinalCandidate';
import {items,key,decode} from './fixtures/assembledSkillCarry';
import './assembledMemoryAccessFinal.test';
receiving.adapt=b=>{
 const n=finalCandidate(b),old=items(decode(b.s.registry),'list'),slots=items(decode(n.s.registry),'list');
 expect(n.d.orderedInputs).toEqual(b.d.orderedInputs);
 for(const i of [8,9,29,30,31,32,37,52,53])expect(slots[i],'original memory declaration '+i).toEqual(old[i]);
 expect(n.s.rulesVersion).toContain('0.186');return n;
};
beforeAll(()=>{expect(receiving.adapt).toBeDefined();receiving.active=true;});
