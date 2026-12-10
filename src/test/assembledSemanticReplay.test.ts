/** M427: all ten original M145 gates through current0.186 receiving. */
import {vi,beforeAll,expect} from 'vitest';
type Source=Pick<ReturnType<typeof import('./fixtures/assembledSemanticFinal').historyFixture>,'s'|'d'>;
const receiving=vi.hoisted(()=>({active:false,adapt:undefined as undefined|((b:Source)=>Source)}));
vi.mock('./fixtures/assembledSemanticFinal',async original=>{
 const prior=await original<typeof import('./fixtures/assembledSemanticFinal')>();
 const adapt=<T extends Source>(b:T)=>{if(!receiving.active)return b;if(!receiving.adapt)throw Error('M427 final receiver absent');return receiving.adapt(b);};
 return {...prior,historyFixture:(...a:Parameters<typeof prior.historyFixture>)=>adapt(prior.historyFixture(...a)),lanesFixture:(...a:Parameters<typeof prior.lanesFixture>)=>adapt(prior.lanesFixture(...a)),lifecycleFixture:(...a:Parameters<typeof prior.lifecycleFixture>)=>adapt(prior.lifecycleFixture(...a))};
});
import {finalCandidate} from './fixtures/assembledFinalCandidate';
import './assembledSemanticFinal.test';
receiving.adapt=finalCandidate;
beforeAll(()=>{expect(receiving.adapt).toBe(finalCandidate);receiving.active=true;});
