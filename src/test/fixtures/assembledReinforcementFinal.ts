/** M463/M464 final0.186 receiving for the exact M293 reinforcement fixture (seed, arm, timed header)
 * through M461's version-only receiver. */
import {fixture as original,through,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,at,cachedMemory,type Arm,type CanonicalValue} from './assembledReinforcementCurrent';
import {finalHabit} from './assembledHabitFinal';
import {prepareCharacterModel,createCharacterRun} from '../../assembled/character';
export function fixture(seed:number,arm:Arm){return finalHabit(original(seed,arm));}
let model:ReturnType<typeof prepareCharacterModel>|undefined;
export async function start(seed:number,arm:Arm){const b=fixture(seed,arm),m=await(model??(model=prepareCharacterModel(b.s)));return {b,m,run:cachedMemory(await createCharacterRun(m,b.d))};}
export {through,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,at,cachedMemory};
export type {Arm,CanonicalValue};
