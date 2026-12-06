/** M461 final0.186 receiving for the exact M290/M291 0.167 habit fixtures: version identity
 * plus the empty RELIEF/PERSON_INFERENCE slots only (assembledControlFinal precedent). */
import {expect} from 'vitest';
import {items,decode,enc,list,text,type CanonicalValue} from './assembledGeneralHabit';
import {ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY,GENERAL_HABIT_RULES,GENERAL_HABIT_REGISTRY} from '../../assembled/model';
import {RELIEF} from '../../assembled/relief';
import {PERSON_INFERENCE} from '../../assembled/personInference';
type Bundle={s:{rulesVersion:string;registrySchemaVersion:string;registry:Uint8Array;parameters:Uint8Array;content:Uint8Array}&Record<string,unknown>;d:{initialState:Uint8Array;orderedInputs:Uint8Array;runSeed:unknown}&Record<string,unknown>};
export function finalHabit<T extends Bundle>(old:T){
 expect(old.s.rulesVersion).toBe(GENERAL_HABIT_RULES);expect(old.s.registrySchemaVersion).toBe(GENERAL_HABIT_REGISTRY);
 const slots:CanonicalValue[]=[...items(decode(old.s.registry),'list')];expect(slots).toHaveLength(63);
 slots.push(list([text(RELIEF),list([])]),list([text(PERSON_INFERENCE),list([])]));
 const s={...old.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY,registry:enc(list(slots))};
 expect(s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 expect(enc(list(items(decode(s.registry),'list').slice(0,63)))).toEqual(old.s.registry);
 for(const k of ['parameters','content'] as const)expect(s[k]).toEqual(old.s[k]);
 return {...old,s,prior:old.s};
}
