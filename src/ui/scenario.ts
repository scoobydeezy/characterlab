import image from './scenario.json';
import type {CharacterModelSource} from '../assembled/character';
import {decodeCognitive as decode,receivingRecord as rec} from '../assembled/codecs';
import {dataItems as items,dataField as f,dataKey as key,dataText as txt} from '../campaign2/canonicalData';
import type {CanonicalValue} from '../substrate/canonicalEncoding';

export const END_INSTANT=4;
export const fromBase64=(value:string)=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));
/** Data-only copy of the accepted source, never a fixture/runtime dispatcher. */
export function scenario(){
 const source={...image.source,content:fromBase64(image.source.content),registry:fromBase64(image.source.registry),parameters:fromBase64(image.source.parameters)} as CharacterModelSource;
 const input={initialState:fromBase64(image.input.initialState),orderedInputs:fromBase64(image.input.orderedInputs),runSeed:fromBase64(image.input.runSeed)};
 const bindings=Object.fromEntries(Object.entries(image.bindings).map(([k,v])=>[k,decode(fromBase64(v))])) as Record<keyof typeof image.bindings,CanonicalValue>;
 return {source,input,bindings};
}
export type Scenario=ReturnType<typeof scenario>;
/** Presentation aliases only; actions still retain their declared identity. */
export function labelsFor(s:Scenario){
 const definitions=items(items(decode(s.source.registry),'list')[0],'set').filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n).map(v=>rec(v,171n));
 const labels=new Map<string,string>([[key(s.bindings.holder),'Your character'],[key(s.bindings.person),'Familiar person'],[key(s.bindings.taskA),'First task'],[key(s.bindings.taskB),'Second task']]);
 const actions=definitions.map(d=>f(d,4n)).filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===389n).map(v=>f(rec(v,389n),1n));
 for(const a of actions){
  const declaration=definitions.find(d=>key(f(d,1n))===key(a));
  const count=declaration?f(rec(f(declaration,4n),391n),1n):undefined;
  const n=typeof count!=='boolean'&&count?.kind==='unsigned'?count.value:undefined;
  if(!labels.has(key(a)))labels.set(key(a),n===undefined?'Declared action':n===0n?'Make no contact':'Make '+n+' contact'+(n===1n?'':'s'));
 }
 return {label:(v:CanonicalValue)=>labels.get(key(v))??identityText(v),labels};
}
function identityText(v:CanonicalValue):string{
 if(typeof v!=='boolean'&&v.kind==='typedIdentifier'&&typeof v.payload!=='boolean'&&v.payload.kind==='text')return txt(v.payload);
 return 'Unlabelled declared item';
}
export const provenance=image.provenance;
