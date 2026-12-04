/** configuration0.1: fixed-infrastructure comparison image after governed validation. */
import {list,set,map,record,unsigned,type CanonicalValue} from '../substrate/canonicalEncoding';
import {dataItems as items,dataRecord as rec,dataField as f,dataIdentity as id,dataText as txt,dataUnsigned as uint,invalidModel} from '../campaign2/canonicalData';
const dynamic=new Set(['registry/task-commitment-spec','registry/task-instruction','registry/protocol-action']);
export function configurationTopology(registry:CanonicalValue,adaptationCapacity=false){
 const slots=items(registry,'list');
 const replace=(v:Extract<CanonicalValue,{kind:'record'}>,n:bigint,value:CanonicalValue)=>record(v.schema,new Map([...v.fields].map(([k,x])=>[k,k===n?value:x])));
 const capacity=(v:CanonicalValue)=>{const n=uint(v);if(n<1n||n>1000000n)invalidModel('adaptation capacity requires unsigned1..1000000');return unsigned(10);};
 function declared(v:CanonicalValue):CanonicalValue{
  if(!adaptationCapacity||typeof v==='boolean'||v.kind!=='record'||v.schema.typeId!==171n)return v;
  const stable=id(f(v,1n));if(![1032n,1033n].includes(stable.namespaceId)||typeof stable.payload==='boolean'||stable.payload.kind!=='text')return v;const name=txt(stable.payload);
  if(stable.namespaceId===1032n&&name==='leaf/tolerance'){const d=rec(f(v,4n),290n),domain=rec(f(d,1n),291n);return replace(v,4n,replace(d,1n,replace(domain,2n,capacity(f(domain,2n)))));}
  if(stable.namespaceId===1033n&&name==='load/fixture-load'){const d=rec(f(v,4n),287n),domain=rec(f(d,2n),288n);if(uint(f(domain,1n))!==2n)invalidModel('finite adaptation load capacity required');return replace(v,4n,replace(d,2n,replace(domain,2n,capacity(f(domain,2n)))));}
  return v;
 }
 function walk(v:CanonicalValue):CanonicalValue {
  if(typeof v==='boolean')return v;
  if(v.kind==='record')return record(v.schema,new Map([...v.fields].map(([k,x])=>[k,k===2n&&[374n,416n].includes(v.schema.typeId)?set([]):walk(x)])));
  if(v.kind==='list'||v.kind==='set')return (v.kind==='list'?list:set)(v.items.map(walk));
  if(v.kind==='map')return map(v.entries.map(([k,x])=>[walk(k),walk(x)]));return v;
 }
 return list(slots.map((v,i)=>i?v:walk(set(items(v,'set').map(declared).filter(v=>typeof v==='boolean'||v.kind!=='record'||v.schema.typeId!==171n||!dynamic.has(txt(id(f(rec(v,171n),2n)).payload)))))));
}

export function declaredToleranceCapacity(registry:CanonicalValue){const rows=items(items(registry,'list')[0],'set');const row=rows.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n&&id(f(v,1n)).namespaceId===1032n&&txt(id(f(v,1n)).payload)==='leaf/tolerance')??invalidModel('missing tolerance domain');return uint(f(rec(f(rec(f(rec(row,171n),4n),290n),1n),291n),2n));}
