/** M561 final Family12.15: correspondence561 of M421's denied, hidden and continuation records on final0.186. Same rules
 * (0.186) and production as accepted M421: every record equals under the same name, values exactly and every block by
 * sha256 and length (inflated and hash-checked); failure- records listed; candidate header final0.186. */
import {it,expect} from 'vitest';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence bytes.
import {Buffer} from 'node:buffer';
// @ts-expect-error hashing.
import {createHash} from 'node:crypto';
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const block=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
it('correspondence561 final denied, hidden and continuation against accepted M421',()=>{
 const file='docs/planning/ASSEMBLED_CHARACTER_M561_EVIDENCE.json',acc='docs/planning/ASSEMBLED_CHARACTER_M421_EVIDENCE.json',w=JSON.parse(readFileSync(file,'utf8')),old=JSON.parse(readFileSync(acc,'utf8')),header=['candidate','production'],name='correspondence561';
 const retained=Object.keys(w).filter(k=>k.startsWith('failure-')),names=Object.keys(old).filter(k=>!k.startsWith('failure-'));
 expect(Object.keys(w).filter(k=>!header.includes(k)&&!retained.includes(k)&&k!==name).sort()).toEqual([...names].sort());
 let blocks=0,values=0;
 const walk=(a:any,b:any,p:string)=>{
  if(block(a)){expect(block(b),p).toBe(true);const bytes=inflateRawSync(Buffer.from(b.deflateBase64,'base64'));expect(bytes.length,p).toBe(b.length);expect(hash(bytes),p).toBe(b.sha256);expect(b.sha256,p).toBe(a.sha256);expect(b.length,p).toBe(a.length);blocks++;return;}
  if(a&&typeof a==='object'){expect(b&&typeof b==='object',p).toBe(true);expect(Object.keys(b).sort(),p).toEqual(Object.keys(a).sort());for(const k of Object.keys(a))walk(a[k],b[k],p+'/'+k);return;}
  expect(b,p).toEqual(a);values++;};
 for(const k of names){expect(w[k],k).toBeDefined();walk(old[k],w[k],k);}
 console.info('M561 correspondence',names.length,blocks,values);
 expect(w[name]).toBeUndefined();w.candidate='0.186';w.production='063bdd72';
 w[name]={accepted:acc,records:names.length,blocksByteExact:blocks,valuesExact:values,historicalFailedExcluded:Object.keys(old).filter(k=>k.startsWith('failure-')),retainedFailures:retained,classification:'Same rules and production as accepted M421: every record has the same name, every value equal and every block equal by sha256 and length; candidate header final0.186.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
