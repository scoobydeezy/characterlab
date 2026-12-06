/** M457 final observers receiving: the exact M392 observers fixture; only rules/registry identity moves to0.186. */
import {expect} from 'vitest';
import {fixture as prior,items,decode,key,list,text,type Mode} from './assembledPersonObserversCurrent';
import {ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY,ATTRIBUTED_KNOWLEDGE_RULES,ATTRIBUTED_KNOWLEDGE_REGISTRY} from '../../assembled/model';
import {RELIEF} from '../../assembled/relief';
import {PERSON_INFERENCE_KNOWLEDGE} from '../../assembled/personInference';
export * from './assembledPersonObserversCurrent';
export function fixture(mode:Mode='main'){
 const old=prior(mode),slots=items(decode(old.s.registry),'list');
 expect(old.s.rulesVersion).toBe(ATTRIBUTED_KNOWLEDGE_RULES);expect(old.s.registrySchemaVersion).toBe(ATTRIBUTED_KNOWLEDGE_REGISTRY);expect(slots).toHaveLength(65);
 expect(key(slots[63])).toBe(key(list([text(RELIEF),list([])])));
 expect(key(slots[64])).toBe(key(old.declaration));expect(key(items(slots[64],'list')[0])).toBe(key(text(PERSON_INFERENCE_KNOWLEDGE)));
 const next={...old,s:{...old.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY}};
 expect(next.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 for(const k of ['registry','parameters','content'] as const)expect(next.s[k]).toEqual(old.s[k]);
 for(const k of ['initialState','orderedInputs','runSeed'] as const)expect(next.d[k]).toEqual(old.d[k]);
 return next;
}
