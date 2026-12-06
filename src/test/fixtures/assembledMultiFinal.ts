/** M459 final MULTI receiving: the exact M246 fixture through the accepted M423 finalCandidate receiver.
 * Only promote's current defaults, adopted activation0 and the final RELIEF/PERSON_INFERENCE slots change. */
import {expect} from 'vitest';
import {finalCandidate} from './assembledFinalCandidate';
import {AuthoritativeState,restoreAuthoritativeState,statePathValue} from '../../substrate/state';
import {itemPath} from '../../assembled/itemWorld';
import {fixture as prior,item,rec,f,uint,items,key,decode,enc,list,text,signed,q,outputs,C,u,set,sid,type Mode,type CanonicalValue} from './assembledMultiSensor';
import {SENSOR_BINDING_RULES} from '../../assembled/model';
import {prepareCharacterModel,createCharacterRun} from '../../assembled/character';
import {cachedMemory} from './assembledMemoryFinal';
const bases=new Map<string,ReturnType<typeof build>>();
function build(mode:Mode,permitted:boolean,truth:boolean,linked:boolean){
 const old=prior(mode,permitted,truth,linked);expect(old.s.rulesVersion).toBe(SENSOR_BINDING_RULES);expect(items(decode(old.s.registry),'list')).toHaveLength(60);
 const next=finalCandidate(old);expect(next.d.runSeed).toEqual(old.d.runSeed);expect(items(decode(next.d.orderedInputs),'list')).toHaveLength(items(decode(old.d.orderedInputs),'list').length);
 // Only required physical defaults: the template's item locations are not declared by M246 (one item, m246-parcel).
 const original=new Set(restoreAuthoritativeState(decode(old.d.initialState)).entries().map(e=>key(statePathValue(e.path)))),own=key(statePathValue(itemPath(item)));
 const entries=restoreAuthoritativeState(decode(next.d.initialState)).entries(),foreign=entries.filter(e=>e.path.rootStateTypeId===1600n&&key(statePathValue(e.path))!==own);
 for(const e of foreign)expect(original.has(key(statePathValue(e.path))),'only receiver-added locations removed').toBe(false);
 expect(entries.filter(e=>e.path.rootStateTypeId===1600n&&key(statePathValue(e.path))===own)).toHaveLength(1);
 const initialState=enc(new AuthoritativeState(entries.filter(e=>!foreign.includes(e))).canonicalValue());
 return {...next,d:{...next.d,initialState},receiving:{...next.receiving,removedUndeclaredItemLocations:foreign.length},prior:old};
}
export function fixture(mode:Mode='collective',permitted=true,truth=true,linked=true){const k=[mode,permitted,truth,linked].join('/');let b=bases.get(k);if(!b){b=build(mode,permitted,truth,linked);bases.set(k,b);}return b;}
const models=new Map<string,ReturnType<typeof prepareCharacterModel>>();
export async function start(mode:Mode='collective',permitted=true,truth=true,linked=true){const b=fixture(mode,permitted,truth,linked),k=key(decode(b.s.registry));let p=models.get(k);if(!p){p=prepareCharacterModel(b.s);models.set(k,p);}const m=await p;return {b,m,run:cachedMemory(await createCharacterRun(m,b.d))};}
export async function through(run:Awaited<ReturnType<typeof createCharacterRun>>,at:bigint){for(let n=0;run.snapshot().clock<at;n++)if(n>=96||!await run.settleNextInstant())throw Error('M459 did not reach '+at);if(run.snapshot().clock!==at)throw Error('M459 skipped instant');}
export {rec,f,uint,items,key,decode,enc,list,text,signed,q,outputs,C,u,set,sid};
export type {Mode,CanonicalValue};
