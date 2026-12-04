/** M441: append-only final candidate receiver; original M295 sources remain exact. */
import {expect} from 'vitest';
import {carryMemory as prior} from './assembledMemoryCarry';
import {items,decode,enc,list,text,bytes} from './assembledFamiliarity';
import {ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY} from '../../assembled/model';
import {RELIEF} from '../../assembled/relief';
import {PERSON_INFERENCE} from '../../assembled/personInference';
export {outputs} from './assembledAffectCarry';
export function carryMemory(b:Parameters<typeof prior>[0]):ReturnType<typeof prior>{
 const old=prior(b),slots=[...items(decode(old.s.registry),'list')];
 expect(slots).toHaveLength(63);
 slots.push(list([text(RELIEF),list([])]),list([text(PERSON_INFERENCE),list([])]));
 bytes(enc(list(slots.slice(0,63))),old.s.registry);
 const next={s:{...old.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY,registry:enc(list(slots))},d:old.d};
 for(const field of ['initialState','orderedInputs','runSeed'] as const)bytes(next.d[field],old.d[field]);
 for(const field of ['parameters','content'] as const)bytes(next.s[field],old.s[field]);
 expect(next.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 return next;
}
