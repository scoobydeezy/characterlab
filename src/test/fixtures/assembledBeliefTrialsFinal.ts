/** M440 plan1e6f945f: original M126 sources in the current shared character. */
import {expect} from 'vitest';
import {fixture as original} from './assembledBeliefTrials';
import {finalAttention} from './assembledAttentionFinal';
export * from './assembledBeliefTrials';
export function fixture(...args:Parameters<typeof original>){
 const source=original(...args),b=finalAttention(source);
 expect(b.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 expect(b.d.runSeed).toEqual(source.d.runSeed);
 return {...b,originalSource:source};
}
