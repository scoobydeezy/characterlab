import {it,expect} from 'vitest';
// @ts-expect-error Local evidence.
import {readFileSync,writeFileSync} from 'node:fs';
// @ts-expect-error Lossless archive.
import {inflateRawSync} from 'node:zlib';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
import {decodeCognitive as decode} from '../assembled/codecs';
import {canonicalEncode as enc,list,type CanonicalValue} from '../substrate/canonicalEncoding';
import {dataItems as items,dataRecord as rec,dataField as f,dataKey as key,dataUnsigned as uint} from '../campaign2/canonicalData';
import {formationSignals,finalFormationSignals,FORMATION_REASONS} from '../assembled/formation';
import {sid} from '../assembled/skill';
import {EXTENDED_TIME_LIMIT} from '../assembled/timeDomain';
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const path=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json';
const isFormationReport=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&typeof v.items[0]!=='boolean'&&v.items[0]?.kind==='text'&&v.items[0].value===FORMATION_REASONS;
function formationTrace(v:CanonicalValue,current:boolean){
 const t=rec(v,160n);expect(key(f(t,5n))).toBe(key(sid(1036,'seam/assembled-formation')));
 expect(uint(f(rec(f(t,4n),130n),3n))).toBe(80n);
 const version=f(t,6n);expect(typeof version!=='boolean'&&version.kind==='text'?version.value:'invalid').toBe(current?'assembled-character-formation/0.2-candidate+time-domain/0.1-candidate':'assembled-character-protection/0.1-candidate+time-domain/0.1-candidate');
 const input=items(f(t,12n),'list');expect(input).toHaveLength(2);expect(input[1]).toEqual(list([]));
 const output=items(f(t,13n),'list');expect(output).toHaveLength(2);expect(isFormationReport(output[1])).toBe(true);
 const report=items(output[1],'list');expect(report[2]).toBe(true);expect(report[1]).toEqual({kind:'rational',numerator:0n,denominator:1n});expect(report[4]).toEqual(list([]));
 const expected=current?finalFormationSignals(input[0],undefined,true,EXTENDED_TIME_LIMIT,true):formationSignals(input[0],undefined,true,EXTENDED_TIME_LIMIT);
 expect(key(f(t,13n))).toBe(key(list([expected.output,expected.report])));
 expect(key(expected.output),'zero disposition preserves complete actual raw').toBe(key(input[0]));
 return output[1];
}
function compare(oldNumber:number,newNumber:number,minIndex=0){
 const oldBytes=readFileSync(path(oldNumber)),newBytes=readFileSync(path(newNumber)),old=JSON.parse(oldBytes),now=JSON.parse(newBytes),rows:any[]=[];
 function walk(v:any,b:any,p:string){
  const group=/^\/native\/(\d+)$/.exec(p);if(group&&Number(group[1])<minIndex)return;
  if(!v||typeof v!=='object')return;
  if(typeof v.deflateBase64==='string'){
   expect(b,'original block '+p).toBeDefined();
   const unpack=(x:any)=>{const bytes=inflateRawSync(Uint8Array.from(atob(x.deflateBase64),c=>c.charCodeAt(0)));expect(bytes.length).toBe(x.length);expect(hash(bytes)).toBe(x.sha256);return rec(decode(bytes),132n);};
   const before=unpack(b),after=unpack(v);
   for(const k of [1n,4n,5n,6n,7n,8n,9n,10n])expect(hash(enc(f(after,k))),p+' complete save field '+k).toBe(hash(enc(f(before,k))));
   const a=items(f(before,11n),'list'),z=items(f(after,11n),'list');expect(z).toHaveLength(a.length);let seamVersions=0;const priorReports:CanonicalValue[]=[],currentReports:CanonicalValue[]=[];
   for(let i=0;i<a.length;i++){
    const prior=rec(a[i],160n),current=rec(z[i],160n);
    const formation=key(f(prior,5n))===key(sid(1036,'seam/assembled-formation'))&&uint(f(rec(f(prior,4n),130n),3n))===80n;
    if(formation){priorReports.push(formationTrace(prior,false));currentReports.push(formationTrace(current,true));seamVersions++;}
    for(let k=1n;k<=19n;k++){
     if(k===2n||k===3n)continue;
     if(formation&&[6n,12n,13n].includes(k))continue;
     expect(hash(enc(f(current,k))),p+' trace '+i+' field '+k).toBe(hash(enc(f(prior,k))));
    }
   }
   const priorOutputs=items(f(before,12n),'list'),currentOutputs=items(f(after,12n),'list');
   expect(priorOutputs.length).toBe(currentOutputs.length);
   expect(key(list(priorOutputs.filter(isFormationReport)))).toBe(key(list(priorReports)));
   expect(key(list(currentOutputs.filter(isFormationReport)))).toBe(key(list(currentReports)));
   const nonFormation=(xs:readonly CanonicalValue[])=>list(xs.filter(v=>!isFormationReport(v)));
   expect(hash(enc(nonFormation(currentOutputs))),p+' all non-formation output bytes/order').toBe(hash(enc(nonFormation(priorOutputs))));
   rows.push({path:p,state:hash(enc(f(after,5n))),outputs:hash(enc(f(after,12n))),traceRows:z.length,seamVersions,old:b.sha256,current:v.sha256});return;
  }
  for(const [k,x] of Object.entries(v))walk(x,b?.[k],p+'/'+k);
 }
 walk(now,old,'');expect(rows.length).toBeGreaterThan(0);
 now.correspondence={prior:oldNumber,priorEvidence:hash(oldBytes),candidate:'0.186',rows,classification:'Complete state/queue/allocator/input, non-formation outputs and all other trace fields equal. Exact zero-P formation0.180 final-raw diagnostics and placement validated against actual old/current kernels; model/run identities differ. No behavioral difference.'};
 writeFileSync(path(newNumber),JSON.stringify(now,null,2)+'\n');console.info('current skill correspondence',newNumber,rows.length,rows.reduce((n,r)=>n+r.traceRows,0));
}
it('correspondence449 final rust against accepted0.167',()=>compare(351,449),110000);

it('correspondence450 final first ten skill histories',()=>compare(352,450),110000);

it('correspondence451 final last ten skill histories',()=>compare(353,451,10),110000);
