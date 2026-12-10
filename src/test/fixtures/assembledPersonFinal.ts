/** M454 final person receiving: the exact M389 fixture; only rules/registry identity moves to0.186. */
import {expect} from 'vitest';
import {fixture as prior,items,decode,key,list,text,type Case} from './assembledPersonInference';
import {ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY,PERSON_INFERENCE_RULES} from '../../assembled/model';
import {RELIEF} from '../../assembled/relief';
import {PERSON_INFERENCE} from '../../assembled/personInference';
export * from './assembledPersonInference';
export function fixture(name:Case='split'){
 const old=prior(name),slots=items(decode(old.s.registry),'list');
 expect(old.s.rulesVersion).toBe(PERSON_INFERENCE_RULES);expect(slots).toHaveLength(65);
 expect(key(items(slots[63],'list')[0])).toBe(key(text(RELIEF)));expect(key(slots[63])).toBe(key(list([text(RELIEF),list([])])));
 expect(key(slots[64])).toBe(key(old.declaration));expect(key(items(slots[64],'list')[0])).toBe(key(text(PERSON_INFERENCE)));
 const next={...old,s:{...old.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY}};
 expect(next.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 for(const k of ['registry','parameters','content'] as const)expect(next.s[k]).toEqual(old.s[k]);
 for(const k of ['initialState','orderedInputs','runSeed'] as const)expect(next.d[k]).toEqual(old.d[k]);
 return next;
}
