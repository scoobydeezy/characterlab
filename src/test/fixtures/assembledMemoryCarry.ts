/** M295: unchanged M174 perceptual sources on the current0.167 receiver. */
import {promote,items,key,decode,enc,list} from './assembledSkillCarry';
import type {MemoryFixture} from './assembledMemoryFinal';
import {GENERAL_HABIT_RULES,GENERAL_HABIT_REGISTRY} from '../../assembled/model';
import {restoreAuthoritativeState,statePathValue} from '../../substrate/state';
export function carryMemory(b:MemoryFixture):MemoryFixture{
 const next=promote(b),before=restoreAuthoritativeState(decode(b.d.initialState)).entries();
 const after=restoreAuthoritativeState(decode(next.d.initialState)).entries();
 const pathKey=(p:typeof before[number]['path'])=>key(statePathValue(p));
 for(const entry of before){const found=after.find(e=>pathKey(e.path)===pathKey(entry.path));if(!found||key(found.value)!==key(entry.value))throw Error('M295 changed original initial state');}
 const added=after.filter(e=>!before.some(x=>pathKey(x.path)===pathKey(e.path)));
 if(added.some(e=>!(e.path.rootStateTypeId===455n&&[2n,3n,4n].includes(e.path.fieldId)||e.path.rootStateTypeId===1600n&&e.path.fieldId===1n)))throw Error('M295 added nonphysical starting state');
 if(key(decode(next.d.orderedInputs))!==key(decode(b.d.orderedInputs)))throw Error('M295 changed original perceived sources');
 const old=items(decode(b.s.registry),'list'),slots=items(decode(next.s.registry),'list');
 for(const i of[8,9,29,30,31,32,37,52,53])if(key(old[i])!==key(slots[i]))throw Error('M295 changed original memory declaration '+i);
 const s={...next.s,rulesVersion:GENERAL_HABIT_RULES,registrySchemaVersion:GENERAL_HABIT_REGISTRY};
 if(s.rulesVersion!=='rules/assembled-character/0.167-candidate'||slots.length!==63)throw Error('M295 current receiver changed');
 console.info('M295 receiving '+JSON.stringify({rules:s.rulesVersion,registry:s.registrySchemaVersion,slots:slots.length,originalInputsUnchanged:true,addedPhysical:added.map(e=>[String(e.path.rootStateTypeId),String(e.path.fieldId)]),activation:0}));
 return {s,d:next.d};
}
