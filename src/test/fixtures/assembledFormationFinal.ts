/** M541 final formation receiving: the exact M402 fixture (M397 self fixture at rules0.180); the final 65-slot
 * layout is asserted present and only rules/registry identity moves to0.186 (as M454). */
import {expect} from 'vitest';
import {fixture as selfFixture,type Mode} from '../assembledSelfMotivation.test';
import {items,decode,key,list,text} from './assembledAttributedKnowledge';
import {ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY,FINAL_FORMATION_RULES,FINAL_FORMATION_REGISTRY} from '../../assembled/model';
import {RELIEF} from '../../assembled/relief';
import {PERSON_INFERENCE} from '../../assembled/personInference';
/** The M402 fixture, verbatim. */
export function formationFixture(mode:Mode='positive'){const b=selfFixture(mode);return {...b,s:{...b.s,rulesVersion:FINAL_FORMATION_RULES,registrySchemaVersion:FINAL_FORMATION_REGISTRY}};}
export function fixture(mode:Mode='positive'){return receiveFinalFormation(formationFixture(mode));}
/** M542: the same rules-only receiver for any M402 rules0.180 fixture (the observer fixture keeps its own fields). */
type Received={s:{rulesVersion:string,registrySchemaVersion:string,registry:Uint8Array,parameters:Uint8Array,content:Uint8Array},d:{initialState:unknown,orderedInputs:unknown,runSeed:unknown}};
/** M545: from names the accepted fixture's rules version (0.180 default; M406's undertaking fixtures are0.181). */
export function receiveFinalFormation<T extends Received>(old:T,from:string=FINAL_FORMATION_RULES):T{
 const slots=items(decode(old.s.registry),'list');
 expect(old.s.rulesVersion).toBe(from);expect(slots).toHaveLength(65);
 expect(key(slots[63])).toBe(key(list([text(RELIEF),list([])])));
 expect(key(slots[64])).toBe(key(list([text(PERSON_INFERENCE),list([])])));
 const next:T={...old,s:{...old.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY}};
 expect(next.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 for(const k of ['registry','parameters','content'] as const)expect(next.s[k]).toEqual(old.s[k]);
 for(const k of ['initialState','orderedInputs','runSeed'] as const)expect(next.d[k]).toEqual(old.d[k]);
 return next;
}
