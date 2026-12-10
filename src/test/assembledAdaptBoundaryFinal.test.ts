/** M426: all original M147 comparisons on current0.186. */
import {vi,beforeAll,expect} from 'vitest';
type Source=ReturnType<typeof import('./fixtures/assembledAdaptBoundary').fixture>;
const receiving=vi.hoisted(()=>({active:false,adapt:undefined as undefined|((b:Source)=>Source)}));
vi.mock('./fixtures/assembledAdaptBoundary',async original=>{
 const prior=await original<typeof import('./fixtures/assembledAdaptBoundary')>();
 const adapt=<T extends Source>(b:T)=>{if(!receiving.active)return b;if(!receiving.adapt)throw Error('M426 final receiver absent');return receiving.adapt(b);};
 return {...prior,fixture:(...args:Parameters<typeof prior.fixture>)=>adapt(prior.fixture(...args)),retainedFixture:(...args:Parameters<typeof prior.retainedFixture>)=>adapt(prior.retainedFixture(...args))};
});
import {finalCandidate} from './fixtures/assembledFinalCandidate';
import './assembledAdaptBoundary.test';
import './assembledAdaptBoundaryControls.test';
receiving.adapt=finalCandidate;
beforeAll(()=>{expect(receiving.adapt).toBe(finalCandidate);receiving.active=true;});
