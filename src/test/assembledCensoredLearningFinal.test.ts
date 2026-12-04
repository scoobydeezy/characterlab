/** M425: replay every original M116 assertion on the final0.186 character. */
import {vi,beforeAll,expect} from 'vitest';
type Source=ReturnType<typeof import('./fixtures/assembledCensoredLearning').fixture>;
const receiving=vi.hoisted(()=>({active:false,adapt:undefined as undefined|((b:Source)=>Source)}));
vi.mock('./fixtures/assembledCensoredLearning',async original=>{
 const prior=await original<typeof import('./fixtures/assembledCensoredLearning')>();
 return {...prior,fixture:(...args:Parameters<typeof prior.fixture>)=>{
  if(!receiving.active)return prior.fixture(...args); // Build existing fixture templates before tests.
  if(!receiving.adapt)throw Error('M425 final receiver absent');
  return receiving.adapt(prior.fixture(...args));
 }};
});
import {finalCandidate} from './fixtures/assembledFinalCandidate';
import './assembledCensoredLearning.test';
receiving.adapt=finalCandidate;
beforeAll(()=>{expect(receiving.adapt).toBe(finalCandidate);receiving.active=true;});
