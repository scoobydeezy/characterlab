/** M423 final receiving fixture only: same production entry, current adopted laws. */
import {expect} from 'vitest';
import {promote,items,decode,enc,list,text,key} from './assembledSkillCarry';
import {ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY} from '../../assembled/model';
import {RELIEF} from '../../assembled/relief';
import {PERSON_INFERENCE} from '../../assembled/personInference';
import {AuthoritativeState,restoreAuthoritativeState,statePathValue} from '../../substrate/state';
type Source=Parameters<typeof promote>[0];
export function finalCandidate<T extends Source>(source:T){
 const b=promote(source),slots=[...items(decode(b.s.registry),'list')];
 expect(slots).toHaveLength(63);
 slots.push(list([text(RELIEF),list([])]),list([text(PERSON_INFERENCE),list([])]));
 expect(b.d.runSeed).toEqual(source.d.runSeed);
 const before=restoreAuthoritativeState(decode(source.d.initialState)).entries();
 const after=restoreAuthoritativeState(decode(b.d.initialState)).entries();
 for(const e of before)expect(after.find(x=>key(statePathValue(x.path))===key(statePathValue(e.path)))?.value).toEqual(e.value);
 const priorKeys=new Set(before.map(e=>key(statePathValue(e.path))));
 const extra=after.filter(e=>!priorKeys.has(key(statePathValue(e.path))));
 const physical=extra.filter(e=>(e.path.rootStateTypeId===455n&&[2n,3n,4n].includes(e.path.fieldId))||(e.path.rootStateTypeId===1600n&&e.path.fieldId===1n));
 const removed=extra.filter(e=>!physical.includes(e));
 for(const e of removed)expect((e.path.rootStateTypeId===243n&&e.path.fieldId===2n)||(e.path.rootStateTypeId===302n&&[1n,2n,3n,4n].includes(e.path.fieldId))).toBe(true);
 const initialState=enc(new AuthoritativeState([...before,...physical]).canonicalValue());
 const out={...b,d:{...b.d,initialState},s:{...b.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY,registry:enc(list(slots))}};
 expect(out.s.rulesVersion).toContain('0.186');expect(slots).toHaveLength(65);
 console.info('M423 RECEIVING '+JSON.stringify({rules:out.s.rulesVersion,registry:out.s.registrySchemaVersion,...b.receiving,addedInitial:physical.map(e=>[String(e.path.rootStateTypeId),String(e.path.fieldId)]),removedTemplateNames:removed.filter(e=>e.path.rootStateTypeId===243n).length,removedTemplateAdaptation:removed.filter(e=>e.path.rootStateTypeId===302n).map(e=>String(e.path.fieldId))}));
 return out;
}
