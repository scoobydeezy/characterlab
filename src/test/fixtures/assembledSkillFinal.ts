/** Final procedural receiving; only empty successor bindings and identity. */
import {expect} from 'vitest';
import {current as prior,start} from './assembledSkillCurrent';
import {items,decode,enc,list,text} from './assembledSkillDisuse';
import {ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY} from '../../assembled/model';
import {RELIEF} from '../../assembled/relief';
import {PERSON_INFERENCE} from '../../assembled/personInference';
export {start};
export function current<T extends Parameters<typeof prior>[0]>(base:T){
 const old=prior(base),slots=[...items(decode(old.s.registry),'list')];
 expect(slots).toHaveLength(63);
 slots.push(list([text(RELIEF),list([])]),list([text(PERSON_INFERENCE),list([])]));
 expect(enc(list(slots.slice(0,63)))).toEqual(base.s.registry);
 const s={...old.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY,registry:enc(list(slots))};
 expect(s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 for(const k of ['parameters','content'] as const)expect(s[k]).toEqual(base.s[k]);
 const next={...old,s};
 for(const k of ['initialState','orderedInputs','runSeed'] as const)expect(next.d[k]).toEqual(base.d[k]);
 return next;
}
