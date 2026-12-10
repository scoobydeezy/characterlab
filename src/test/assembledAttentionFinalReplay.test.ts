/** M429: original M123/M124 gates on final0.186; adapt outermost fixture only. */
import {vi,beforeAll,expect} from 'vitest';
type Source=Pick<ReturnType<typeof import('./fixtures/assembledAttentionFootprint').fixture>,'s'|'d'>;
const receiving=vi.hoisted(()=>({active:false,depth:0,adapt:undefined as undefined|((b:Source)=>Source)}));
vi.mock('./fixtures/assembledAttentionFootprint',async original=>{
 const prior=await original<typeof import('./fixtures/assembledAttentionFootprint')>();
 return {...prior,fixture:(...a:Parameters<typeof prior.fixture>)=>{
  receiving.depth++;try{const b=prior.fixture(...a);if(!receiving.active||receiving.depth>1)return b;
   if(!receiving.adapt)throw Error('M429 final receiver absent');return receiving.adapt(b);
  }finally{receiving.depth--;}
 }};
});
vi.mock('./fixtures/assembledLearnedAssociation',async original=>{
 const prior=await original<typeof import('./fixtures/assembledLearnedAssociation')>();
 return {...prior,fixture:(...a:Parameters<typeof prior.fixture>)=>{
  receiving.depth++;try{const b=prior.fixture(...a);if(!receiving.active||receiving.depth>1)return b;
   if(!receiving.adapt)throw Error('M429 final receiver absent');return receiving.adapt(b);
  }finally{receiving.depth--;}
 }};
});
import {finalAttention} from './fixtures/assembledAttentionFinal';
import './assembledAttentionFootprint.test';
import './assembledLearnedAssociation.test';
receiving.adapt=finalAttention;
beforeAll(()=>{expect(receiving.adapt).toBe(finalAttention);expect(receiving.depth).toBe(0);receiving.active=true;});
