/** M369: original nine physical absence conditions; current character, seed0.
 * No choices or social inputs. Actual exposures2..5; BODY level x+s/rate0.
 * OtherLeaves alone retains original T/S/L=2 physical S0; target D always absent. */
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './assembledGeneralHabit';
import {AuthoritativeState,restoreAuthoritativeState} from '../../substrate/state';
import {embodiedRecord as r} from '../../campaign3/embodiedCodecs';
import {CASES,absenceInitial,absenceInputs,displacementKey,otherDisplacementKey} from '../absenceFixtures';
export function fixture(name:typeof CASES[number]['name']){
 const c=CASES.find(v=>v.name===name)!,b=prior('recent');
 const slots=items(decode(b.s.registry),'list');
 // Locate the explicit body declaration, rather than depending on its index.
 const declaration=slots.find(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items[0]&&key(v.items[0])===key(text('assembled-body/0.2')))!;
 if(!declaration)throw Error('current BODY declaration missing');
 const physical=[...items(declaration,'list')];physical[2]=q(0,1);
 const s={...b.s,registry:enc(list(slots.map(v=>v===declaration?list(physical):v)))};
 const entries=restoreAuthoritativeState(decode(b.d.initialState)).entries().filter(e=>e.path.rootStateTypeId!==302n).map(e=>e.path.rootStateTypeId===455n&&e.path.fieldId===1n?{...e,value:r(454,[q(c.baseline+c.support,1),signed(0)])}:e);
 entries.push(...restoreAuthoritativeState(decode(absenceInitial(c.other))).entries());
 return {...b,name,c,s,d:{...b.d,initialState:enc(new AuthoritativeState(entries).canonicalValue()),orderedInputs:absenceInputs(c.counts),runSeed:new Uint8Array(32)}};
}
export {start,CASES,displacementKey,otherDisplacementKey,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory};
export type {CanonicalValue};
