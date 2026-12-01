import {it,expect} from 'vitest';
// @ts-expect-error Local evidence.
import {readFileSync,writeFileSync} from 'node:fs';
// @ts-expect-error Lossless archive.
import {inflateRawSync} from 'node:zlib';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
import {decodeCognitive as decode} from '../assembled/codecs';
import {canonicalEncode as enc,list} from '../substrate/canonicalEncoding';
import {dataItems as items,dataRecord as rec,dataField as f} from '../campaign2/canonicalData';
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const path=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json';
function compare(oldNumber:number,newNumber:number,minIndex=0){
 const oldBytes=readFileSync(path(oldNumber)),newBytes=readFileSync(path(newNumber)),old=JSON.parse(oldBytes),now=JSON.parse(newBytes),rows:any[]=[];
 function walk(v:any,b:any,p:string){
  const group=/^\/native\/(\d+)$/.exec(p);if(group&&Number(group[1])<minIndex)return;
  if(!v||typeof v!=='object')return;
  if(typeof v.deflateBase64==='string'){
   expect(b,'original block '+p).toBeDefined();
   const unpack=(x:any)=>{const bytes=inflateRawSync(Uint8Array.from(atob(x.deflateBase64),c=>c.charCodeAt(0)));expect(bytes.length).toBe(x.length);expect(hash(bytes)).toBe(x.sha256);return rec(decode(bytes),132n);};
   const before=unpack(b),after=unpack(v);
   for(const k of [1n,4n,5n,6n,7n,8n,9n,10n,12n])expect(hash(enc(f(after,k))),p+' complete save field '+k).toBe(hash(enc(f(before,k))));
   const a=items(f(before,11n),'list'),z=items(f(after,11n),'list');expect(z).toHaveLength(a.length);let seamVersions=0;
   for(let i=0;i<a.length;i++){
    const prior=rec(a[i],160n),current=rec(z[i],160n);
    for(let k=1n;k<=19n;k++){
     if(k===2n||k===3n)continue;
     if(k===6n&&hash(enc(f(prior,k)))!==hash(enc(f(current,k)))){
      const v=f(current,k),old=f(prior,k);expect(typeof v!=='boolean'&&v.kind==='text'&&v.value==='assembled-character-general-habit/0.1-candidate+time-domain/0.1-candidate').toBe(true);
      expect(typeof old!=='boolean'&&old.kind==='text'&&old.value==='assembled-reward-experience/0.2-candidate+time-domain/0.1-candidate').toBe(true);seamVersions++;continue;
     }
     expect(hash(enc(f(current,k))),p+' trace '+i+' field '+k).toBe(hash(enc(f(prior,k))));
    }
   }
   rows.push({path:p,state:hash(enc(f(after,5n))),outputs:hash(enc(f(after,12n))),traceRows:z.length,seamVersions,old:b.sha256,current:v.sha256});return;
  }
  for(const [k,x] of Object.entries(v))walk(x,b?.[k],p+'/'+k);
 }
 walk(now,old,'');expect(rows.length).toBeGreaterThan(0);
 now.correspondence={prior:oldNumber,priorEvidence:hash(oldBytes),candidate:'0.167',rows,classification:'All complete save fields and every trace field equal except model/run identities and explicitly versioned habit seam metadata; no behavior/state/output difference.'};
 writeFileSync(path(newNumber),JSON.stringify(now,null,2)+'\n');console.info('current skill correspondence',newNumber,rows.length,rows.reduce((n,r)=>n+r.traceRows,0));
}
it('correspondence351 current rust against archived0.166',()=>compare(285,351),110000);
it('correspondence352 first ten current corpus histories',()=>compare(286,352),110000);
it('correspondence353 remaining ten current corpus histories',()=>{
 compare(286,353,10);
 const e=JSON.parse(readFileSync(path(353))),old=JSON.parse(readFileSync(path(286))),firstBytes=readFileSync(path(352)),first=JSON.parse(firstBytes);
 expect(e.comparisons).toEqual(old.comparisons);expect(e.coverage).toEqual(old.coverage);
 expect(e.firstHalf.sha256).toBe(hash(firstBytes));
 for(let i=0;i<10;i++)expect(e.native[i]).toEqual(first.native[i]);
 expect(Object.keys(e.native)).toHaveLength(20);expect(e.original).toEqual(old.original);
},110000);
it('correspondence354 current skill memory and personal history',()=>compare(287,354),110000);
