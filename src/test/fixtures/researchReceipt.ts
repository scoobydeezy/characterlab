// Test-only, explicit collection. Ordinary checks load one immutable receipt.
// @ts-expect-error Native evidence IO.
import { readFileSync,writeFileSync,existsSync } from 'node:fs';
// @ts-expect-error Native evidence IO.
import { gzipSync,gunzipSync } from 'node:zlib';
// @ts-expect-error Explicit collection only.
import { env } from 'node:process';
// @ts-expect-error Native evidence hashes.
import { createHash } from 'node:crypto';
import { expect } from 'vitest';

export const hash=(x:string|Uint8Array):string=>createHash('sha256').update(x).digest('hex');
export const digest=(x:unknown)=>hash(JSON.stringify(x));
export const path=(id:string)=>'docs/planning/CHARACTER_REDUCTION_'+id+'.json.gz';
export const read=(id:string)=>JSON.parse(gunzipSync(readFileSync(path(id))).toString('utf8'));
export const pin=(name:string)=>hash(readFileSync(name,'utf8').replaceAll('\r\n','\n'));
export const collecting=(id:string)=>env.CHARACTER_RESEARCH===id;
export async function receipt<T>(id:string,paths:string[],data:T,run:()=>Promise<void>,verify:(r:T)=>void){
    const filename=path(id);
    const header={id,version:1,baseline:'character-optimization/exact-v1',
        sources:Object.fromEntries(['src/test/fixtures/researchReceipt.ts',...paths].map(k=>[k,pin(k)]))};
    if (collecting(id)) {
        expect(existsSync(filename)).toBe(false);
        const save=(p:string,error?:string)=>{
            const bytes=gzipSync(JSON.stringify({header,data,digest:digest(data),error}),{level:9});
            expect(bytes.length).toBeLessThan(5*1024*1024);
            writeFileSync(p,bytes,{flag:'wx'});
        };
        try { await run(); } catch (e) {
            const slot=[1,2,3,4].map(i=>path(id+'_failure'+i)).find(p=>!existsSync(p));
            if (slot) save(slot,String(e).slice(0,1200));
            throw e;
        }
        save(filename);
    }
    const b=read(id);
    expect(b.header).toEqual(header);
    expect(b.digest).toBe(digest(b.data));
    verify(b.data);
}
