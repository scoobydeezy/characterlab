import {it,expect} from 'vitest';
import {canonicalDecode,canonicalEncode as enc,list,record,set,RecordSchemaRegistry} from '../substrate/canonicalEncoding';
import {dataField as f,dataItems as items,dataKey as key,dataUnsigned as u,dataText as txt} from '../campaign2/canonicalData';
import {restoreAuthoritativeState} from '../substrate/state';
import {formationPath,finalFormationSignals} from '../assembled/formation';
import {decodeCognitive,cognitiveSupportedSchemas,receivingRecord as rec} from '../assembled/codecs';
import {compileDescribedReasons} from '../assembled/reasons';
import {readQ} from '../campaign2/cognitiveMath';
// @ts-expect-error evidence IO.
import {readFileSync} from 'node:fs';
// @ts-expect-error evidence decompression.
import {inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence decoding.
import {Buffer} from 'node:buffer';
const decode=(b:Uint8Array)=>canonicalDecode(b,new RecordSchemaRegistry(cognitiveSupportedSchemas()));
it('longitudinal419 preserves distinct relationship and dispositional standing',()=>{
 const e=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M419_EVIDENCE.json','utf8'))['failure-0'],unpack=(x:{deflateBase64:string})=>decode(inflateRawSync(Buffer.from(x.deflateBase64,'base64'))),raw=rec(unpack(e.rejected),403n),state=restoreAuthoritativeState(unpack(e.state)),C=f(rec(f(rec(f(rec(items(f(raw,3n),'set')[0],402n),1n),401n),1n),395n),1n),prior=state.read(formationPath(C)).value;
 const formation=(v:Parameters<typeof rec>[0])=>{const s=rec(v,402n),k=rec(f(s,1n),401n),basis=f(rec(f(s,3n),400n),1n);return u(f(k,3n))===3n&&typeof basis!=='boolean'&&basis.kind==='map'&&basis.entries.length>0&&basis.entries.every(([a])=>u(f(rec(a,399n),1n))===2n);};
 const clean=record(raw.schema,new Map([...raw.fields].map(([n,v])=>[n,n===3n?set(items(v,'set').filter(v=>!formation(v))):n===6n?list(items(v,'list').filter(v=>!formation(items(v,'list')[2]))):v])));
 const old=finalFormationSignals(clean,prior,true,1000000n),fixed=finalFormationSignals(clean,prior,true,1000000n,true);
 expect(key(old.output)).toBe(key(raw));expect(()=>decodeCognitive(enc(old.output))).toThrow('duplicate description identity');expect(()=>decodeCognitive(enc(fixed.output))).not.toThrow();
 const r=rec(fixed.output,403n);for(const [n,v]of raw.fields)if(n!==6n)expect(key(f(r,n))).toBe(key(v));
 const descriptions=items(f(r,6n),'list').map(v=>items(v,'list'));expect(descriptions.filter(v=>txt(v[0])==='dispositionalStanding')).toHaveLength(1);
 const slot=items(unpack(e.registry),'list')[0],defs=items(slot,'set').filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n).map(v=>rec(v,171n));
 const taskDice=defs.find(v=>{const id=f(v,1n);return typeof id!=='boolean'&&id.kind==='typedIdentifier'&&typeof id.payload!=='boolean'&&id.payload.kind==='text'&&id.payload.value==='definition/task-reason-dice';})!;
 const compiled=compileDescribedReasons(fixed.output,f(taskDice,4n),3,'SourceCoverage',true,true);
 expect(compiled.nuclei.length).toBeGreaterThan(0);
 expect(compiled.nuclei.some(v=>{const h=readQ(f(rec(f(rec(v,407n),2n),406n),2n));return h.numerator===3863n&&h.denominator===7751n;})).toBe(true);
 const noStanding=(v:Parameters<typeof rec>[0])=>u(f(rec(f(rec(v,402n),1n),401n),3n))!==3n;
 const bare=record(raw.schema,new Map([...raw.fields].map(([n,v])=>[n,n===3n?set(items(v,'set').filter(noStanding)):n===6n?list(items(v,'list').filter(v=>noStanding(items(v,'list')[2]))):v])));
 expect(key(finalFormationSignals(bare,prior,true,1000000n,true).output)).toBe(key(finalFormationSignals(bare,prior,true,1000000n).output));
 expect(key(finalFormationSignals(clean,undefined,true,1000000n,true).output)).toBe(key(clean));
 expect(key(finalFormationSignals(clean,prior,false,1000000n,true).output)).toBe(key(clean));
});
