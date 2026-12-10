/** M431: original M120 assertions on current0.186 with fixture-only receiving. */
import {vi,beforeAll,expect} from 'vitest';
type Source=ReturnType<typeof import('./fixtures/assembledAttentionReceiving').fixture>;
const receiving=vi.hoisted(()=>({active:false,adapt:undefined as undefined|((b:Source)=>Source)}));
vi.mock('./fixtures/assembledAttentionReceiving',async original=>{
 const prior=await original<typeof import('./fixtures/assembledAttentionReceiving')>();
 return {...prior,fixture:(...args:Parameters<typeof prior.fixture>)=>{
  const b=prior.fixture(...args);if(!receiving.active)return b;
  if(!receiving.adapt)throw Error('M431 receiver absent');return receiving.adapt(b);
 }};
});
import {receiveRoles} from './fixtures/assembledAttentionRolesFinal';
import './assembledAttentionReceiving.test';
receiving.adapt=receiveRoles;
beforeAll(()=>{expect(receiving.adapt).toBe(receiveRoles);receiving.active=true;});
