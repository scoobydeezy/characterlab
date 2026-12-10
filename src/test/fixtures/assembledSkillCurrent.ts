/** Version-only receiving of accepted procedural histories into one current character. */
import {expect} from 'vitest';
import {createCharacterRun,prepareCharacterModel} from '../../assembled/character';
import {DISUSE_RULES,GENERAL_HABIT_RULES,GENERAL_HABIT_REGISTRY} from '../../assembled/model';
import {fixture as source,items,decode,enc,list,key,cachedMemory} from './assembledSkillDisuse';
type Source=ReturnType<typeof source>;
export function current<T extends {s:Source['s'];d:Source['d']}>(b:T){
 expect(b.s.rulesVersion).toBe(DISUSE_RULES);expect(items(decode(b.s.registry),'list')).toHaveLength(63);
 const s={...b.s,rulesVersion:GENERAL_HABIT_RULES,registrySchemaVersion:GENERAL_HABIT_REGISTRY};
 expect(enc(list(items(decode(s.registry),'list')))).toEqual(b.s.registry);
 return {...b,s};
}
const models=new Map<string,ReturnType<typeof prepareCharacterModel>>();
export async function start<T extends {s:Source['s'];d:Source['d']}>(b:T){
 const k=b.s.rulesVersion+key(decode(b.s.registry))+key(decode(b.s.parameters));
 let p=models.get(k);if(!p){p=prepareCharacterModel(b.s);models.set(k,p);}const m=await p;
 return {b,m,r:cachedMemory(await createCharacterRun(m,b.d))};
}
