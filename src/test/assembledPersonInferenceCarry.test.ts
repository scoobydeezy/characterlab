import {it,expect} from 'vitest';
import {fixture,start,rec,f,items,decode,enc,list,text,type CanonicalValue} from './fixtures/assembledPersonInference';
import {PERSON_INFERENCE_RICH_RULES,PERSON_INFERENCE_RICH_REGISTRY} from '../assembled/model';
import {record} from '../substrate/canonicalEncoding';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence compression.
import {inflateRawSync,deflateRawSync} from 'node:zlib';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const norm=(v:CanonicalValue)=>{const s=rec(v,132n);return enc(record(s.schema,new Map([...s.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):n===11n?list(items(v,'list').map(t=>{const a=rec(t,160n);return record(a.schema,new Map([...a.fields].map(([k,x])=>[k,k===2n||k===3n?text('identity-only'):x])));})):v]))));};
it('person390 predecessor carry',async()=>{
 const b=fixture('split'),x=await start({...b,s:{...b.s,rulesVersion:PERSON_INFERENCE_RICH_RULES,registrySchemaVersion:PERSON_INFERENCE_RICH_REGISTRY}});
 for(let i=0;i<32;i++){if(!await x.r.settleNextInstant())break;expect(i).toBeLessThan(31);}
 const prior=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M389_EVIDENCE.json','utf8'))['split-live'],old=inflateRawSync(Uint8Array.from(atob(prior.terminal.deflateBase64),c=>c.charCodeAt(0)));
 expect(hash(norm(decode(x.r.save())))).toBe(hash(norm(decode(old))));
 const file='docs/planning/ASSEMBLED_CHARACTER_M390_CARRY.json';expect(existsSync(file)).toBe(false);const save=x.r.save();writeFileSync(file,JSON.stringify({pass:true,from:'0.171',to:'0.172',oldBinding:true,wholeStateOutputsTraceQueueAllocatorSave:true,onlyModelRunIdentityNormalized:true,priorTerminal:prior.terminal.sha256,normalized:hash(norm(decode(save))),terminal:{sha256:hash(save),length:save.length,deflateBase64:deflateRawSync(save).toString('base64')}},null,2)+'\n');
},560000);
