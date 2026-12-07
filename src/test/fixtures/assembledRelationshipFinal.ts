/** M488 final C-REL receiving: the exact M151 fixture (0.112) through the accepted M423
 * finalCandidate receiver. Only promote's current defaults, adopted activation0 and the final
 * RELIEF/PERSON_INFERENCE slots change; M151's seed, ordered inputs and S0 entries are kept. */
import {expect} from 'vitest';
import {finalCandidate} from './assembledFinalCandidate';
import {fixture as prior,items,decode,key,type Mode} from './assembledRelationshipCompletion';
import {RECEIPT_REASON_RULES} from '../../assembled/model';
import {restoreAuthoritativeState,statePathValue} from '../../substrate/state';
export * from './assembledRelationshipCompletion';
function build(mode:Mode){
 const old=prior(mode);expect(old.s.rulesVersion).toBe(RECEIPT_REASON_RULES);
 const next=finalCandidate(old);expect(next.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 expect(next.d.runSeed).toEqual(old.d.runSeed);
 expect(items(decode(next.d.orderedInputs),'list')).toHaveLength(items(decode(old.d.orderedInputs),'list').length);
 const kept=restoreAuthoritativeState(decode(next.d.initialState)).entries();
 for(const e of restoreAuthoritativeState(decode(old.d.initialState)).entries())expect(kept.find(x=>key(statePathValue(x.path))===key(statePathValue(e.path)))?.value,'M151 S0 entry kept').toEqual(e.value);
 return {...next,prior:old};
}
const bases=new Map<Mode,ReturnType<typeof build>>();
export function fixture(mode:Mode='history'){let b=bases.get(mode);if(!b){b=build(mode);bases.set(mode,b);}return b;}
