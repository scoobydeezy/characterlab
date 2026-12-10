/** Final0.186 receiving: original control sources and empty successor bindings. */
import {expect} from 'vitest';
import {current as prior} from './assembledControlCarry';
import {start as nativeStart,items,decode,enc,list,text,hash} from './assembledActivationNative';
import {ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY} from '../../assembled/model';
import {RELIEF} from '../../assembled/relief';
import {PERSON_INFERENCE} from '../../assembled/personInference';
export function current<T extends Parameters<typeof prior>[0]>(base:T){
 const old=prior(base),slots=[...items(decode(old.s.registry),'list')];
 expect(slots).toHaveLength(63);
 slots.push(list([text(RELIEF),list([])]),list([text(PERSON_INFERENCE),list([])]));
 expect(enc(list(slots.slice(0,63)))).toEqual(old.s.registry);
 const s={...old.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY,registry:enc(list(slots))};
 expect(s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 for(const field of ['parameters','content'] as const)expect(s[field]).toEqual(base.s[field]);
 const next={...old,s,mapping:{...old.mapping,rules:s.rulesVersion,registry:hash(s.registry),delta:old.mapping.delta+'; empty RELIEF/PERSON_INFERENCE; final0.186'}};
 for(const field of ['initialState','orderedInputs','runSeed'] as const)expect(next.d[field]).toEqual(base.d[field]);
 return next;
}
export async function start<T extends Parameters<typeof prior>[0]>(b:T){return nativeStart(current(b));}
