/** M465 final0.186 receiving for the exact M365/M366 reinforcement control fixture through
 * M461's version-only receiver. */
import {fixture as original,through,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,at,cachedMemory,type ControlCase,type CanonicalValue} from './assembledReinforcementControls';
import {finalHabit} from './assembledHabitFinal';
import {prepareCharacterModel,createCharacterRun} from '../../assembled/character';
export function fixture(name:ControlCase){return finalHabit(original(name));}
const models=new Map<string,ReturnType<typeof prepareCharacterModel>>();
export async function start(name:ControlCase){const b=fixture(name),k=key(decode(b.s.registry));let m=models.get(k);if(!m){m=prepareCharacterModel(b.s);models.set(k,m);}const handle=await m;return {b,m:handle,run:cachedMemory(await createCharacterRun(handle,b.d))};}
export {through,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,at,cachedMemory};
export type {ControlCase,CanonicalValue};
