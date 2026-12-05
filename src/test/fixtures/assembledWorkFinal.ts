/** M446 plan2dadee42: original M128 sources through accepted final attention grammar. */
import {expect} from 'vitest';
import {fixture as original,items,decode} from './assembledWorkMaintenance';
import {finalAttention} from './assembledAttentionFinal';
export {rec,f,uint,items,key,decode,enc,list,text,signed,q,bytes,C,exact,target} from './assembledWorkMaintenance';
export {outputs} from './assembledAffectFinal';
export type {Run,CanonicalValue} from './assembledWorkMaintenance';
export function fixture(...args:Parameters<typeof original>){
 const b=original(...args),next=finalAttention(b);
 expect(next.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 expect(items(decode(next.s.registry),'list')[47]).toEqual(items(decode(b.s.registry),'list')[47]);
 expect(next.d.runSeed).toEqual(b.d.runSeed);
 return {...next,originalSource:b};
}
