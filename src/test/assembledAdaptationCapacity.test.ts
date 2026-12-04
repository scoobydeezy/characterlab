import {it,expect} from 'vitest';
import {canonicalDecode,RecordSchemaRegistry,record,set,list,unsigned,signed,type CanonicalValue} from '../substrate/canonicalEncoding';
import {cognitiveSupportedSchemas} from '../assembled/codecs';
import {dataRecord as rec,dataField as f,dataItems as items,dataKey as key,dataIdentity as id,dataText as txt} from '../campaign2/canonicalData';
import {configurationTopology} from '../assembled/configurationTopology';
// @ts-expect-error evidence IO.
import {readFileSync} from 'node:fs';
// @ts-expect-error decompression.
import {inflateRawSync} from 'node:zlib';
// @ts-expect-error decoding.
import {Buffer} from 'node:buffer';
const source=()=>{const j=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M420_EVIDENCE.json','utf8'));return canonicalDecode(inflateRawSync(Buffer.from(j['failure-0'].registry.deflateBase64,'base64')),new RecordSchemaRegistry(cognitiveSupportedSchemas()));};
const replace=(v:Extract<CanonicalValue,{kind:'record'}>,n:bigint,value:CanonicalValue)=>record(v.schema,new Map([...v.fields].map(([k,x])=>[k,k===n?value:x])));
function change(v:CanonicalValue,name:string,fn:(v:CanonicalValue)=>CanonicalValue){
 const a=items(v,'list');let count=0;const defs=items(a[0],'set').map(v=>{if(typeof v==='boolean'||v.kind!=='record'||v.schema.typeId!==171n)return v;const r=rec(v,171n),payload=id(f(r,1n)).payload;if(typeof payload==='boolean'||payload.kind!=='text'||payload.value!==name)return v;count++;return replace(r,4n,fn(f(r,4n)));});expect(count).toBe(1);return list([set(defs),...a.slice(1)]);
}
const tol=(v:CanonicalValue,n:CanonicalValue)=>change(v,'leaf/tolerance',v=>replace(rec(v,290n),1n,replace(rec(f(rec(v,290n),1n),291n),2n,n)));
const load=(v:CanonicalValue,n:CanonicalValue)=>change(v,'load/fixture-load',v=>replace(rec(v,287n),2n,replace(rec(f(rec(v,287n),2n),288n),2n,n)));
it('capacity420 admits only declared scalar capacities without mutating source or old admission',()=>{
 const b=source(),before=key(b),old=key(configurationTopology(b));
 for(const n of [1,32,1000000]){
  const widened=load(tol(b,unsigned(n)),unsigned(n)),saved=key(widened);
  expect(key(configurationTopology(widened,true))).toBe(old);
  expect(key(configurationTopology(widened))).not.toBe(old);
  expect(key(widened)).toBe(saved);
 }
 expect(key(b)).toBe(before);
});
it('capacity420 rejects zero over-bound and wrong scalar types',()=>{
 for(const mutate of [tol,load])for(const n of [unsigned(0),unsigned(1000001),signed(32)]){
  const changed=mutate(source(),n);expect(()=>configurationTopology(changed,true)).toThrow();
 }
});
it('capacity420 preserves unit, domain, finite variant and update-rule topology',()=>{
 const b=source(),baseline=key(configurationTopology(b,true));
 const unit=change(b,'load/fixture-load',v=>replace(rec(v,287n),1n,unsigned(11)));
 const domain=change(b,'leaf/tolerance',v=>replace(rec(v,290n),1n,replace(rec(f(rec(v,290n),1n),291n),1n,unsigned(2))));
 const rule=change(b,'rule/fixture-regulatory-displacement',v=>replace(rec(v,311n),6n,signed(2)));
 for(const v of [unit,domain,rule])expect(key(configurationTopology(v,true))).not.toBe(baseline);
 const unbounded=change(b,'load/fixture-load',v=>replace(rec(v,287n),2n,replace(rec(f(rec(v,287n),2n),288n),1n,unsigned(1))));
 expect(()=>configurationTopology(unbounded,true)).toThrow('finite adaptation load capacity');
});

import {tolerancePotentialAtCapacity,compileTolerance} from '../assembled/tolerance';
import {tolerancePotential,LAWS} from '../campaign3/toleranceEffect';
import {ExactRational as Q} from '../substrate/exactMath';
it('capacity420 preserves every old integer challenge and validates extended consumer domains',()=>{
 for(const law of LAWS)for(let t=0n;t<=10n;t++)for(let d=0n;d<=10n;d++)expect(tolerancePotentialAtCapacity(law,t,Q.of(d))).toEqual(tolerancePotential(law,t,Q.of(d)));
 for(const t of [11n,32n,1000000n]){
  expect(tolerancePotentialAtCapacity('Reciprocal',t,Q.of(10n),t)).toEqual(Q.of(10n,1n+t));
  expect(tolerancePotentialAtCapacity('Unattenuated',t,Q.of(10n),t)).toEqual(Q.of(10n));
  expect(()=>tolerancePotentialAtCapacity('Linear',t,Q.of(10n),t)).toThrow();
 }
 for(const [t,d,cap]of [[33n,10n,32n],[-1n,1n,32n],[11n,11n,32n],[11n,-1n,32n],[1n,1n,0n],[1n,1n,1000001n]])expect(()=>tolerancePotentialAtCapacity('Reciprocal',t,Q.of(d),cap)).toThrow();
 const original=items(source(),'list')[26],a=items(original,'list');expect(()=>compileTolerance(list([a[0],a[1],{kind:'text',value:'Linear'}]),32n)).toThrow('incompatible');
});
