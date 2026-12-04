/** M435 lossless actual-run records; no authored cognitive intermediates. */
import {expect} from 'vitest';
// @ts-expect-error Node evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Lossless artifact compression.
import {deflateSync,inflateSync} from 'node:zlib';
// @ts-expect-error Byte hashing.
import {createHash} from 'node:crypto';
// @ts-expect-error Node byte encoding.
import {Buffer} from 'node:buffer';
import {fixture as historical,times,learning,actualDraws,snapshotView,createTraceReader,live,refold,learned,standing,rec,f,uint,items,key,decode,enc,list,readQ,ZERO,bytes,qualificationParts,fraction,Q,enumerate,type Run,type CanonicalValue} from './assembledBiographyCalendar';
import {receiveRoles} from './assembledAttentionRolesFinal';
import {prepareCharacterModel,createCharacterRun,restoreCharacterRun} from '../../assembled/character';
import {isTimedComparison} from '../../assembled/timedComparison';
import {finalFormationSignals} from '../../assembled/formation';
export const file='docs/planning/ASSEMBLED_CHARACTER_M435_EVIDENCE.json';
export const candidate='063bdd726b79bf751d5606ef90334f5343e5854c';
export const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex') as string;
const hex=(v:Uint8Array)=>Buffer.from(v).toString('hex') as string;
export const unhex=(v:string)=>new Uint8Array(Buffer.from(v,'hex'));
export function source(){const b=historical(6),rows=items(decode(b.d.orderedInputs),'list');expect(isTimedComparison(rows[0])).toBe(true);expect(rows.filter(isTimedComparison)).toHaveLength(1);const received=receiveRoles({...b,d:{...b.d,orderedInputs:enc(list(rows.slice(1)))}}),out={...received,d:{...received.d,orderedInputs:enc(list([rows[0],...items(decode(received.d.orderedInputs),'list')]))}};bytes(enc(items(decode(out.d.orderedInputs),'list')[0]),enc(rows[0]));return out;}
export const signature=(b:ReturnType<typeof source>)=>({candidate,rules:b.s.rulesVersion,registry:hash(b.s.registry),parameters:hash(b.s.parameters),content:hash(b.s.content),initial:hash(b.d.initialState),inputs:hash(b.d.orderedInputs),seed:hash(b.d.runSeed)});
export async function start(){const b=source(),run=await createCharacterRun(await prepareCharacterModel(b.s),b.d);return {b,run};}
export type SavedFrame={clock:string;status:ReturnType<Run['snapshot']>['status'];more:boolean;state:string;outputs:string;trace:string;save:string;identity:string};
export function frame(run:Run,more:boolean):SavedFrame{const s=run.snapshot();return {clock:String(s.clock),status:s.status,more,state:hex(s.state),outputs:hex(s.outputs),trace:hex(s.trace),save:hex(run.save()),identity:hex(run.runIdentity())};}
export type Evidence={source:ReturnType<typeof signature>;frames:SavedFrame[]};
type PackedFrame=Omit<SavedFrame,'state'|'outputs'|'trace'|'save'|'identity'>&{parts:Record<string,{bytes:number;sha256:string;chunks:string[]}>};
const fields=['state','outputs','trace','save','identity'] as const;
// Content-defined byte chunks remove repeated stream prefixes without interpreting them.
// Hash collisions cannot substitute data: each reused chunk is byte-compared on capture.
export function put(v:Evidence){
 const chunks:Record<string,string>={},frames:PackedFrame[]=[];
 for(const frame of v.frames){const parts:PackedFrame['parts']={};
  for(const field of fields){const raw=Buffer.from(frame[field],'hex'),refs:string[]=[];let start=0,h=0;
   const add=(end:number)=>{const part=raw.subarray(start,end),id=hash(part);if(chunks[id])bytes(new Uint8Array(inflateSync(Buffer.from(chunks[id],'base64'))),new Uint8Array(part));else chunks[id]=deflateSync(part).toString('base64');refs.push(id);start=end;h=0;};
   for(let i=0;i<raw.length;i++){h=((h<<1)+Math.imul(raw[i]+1,2654435761))>>>0;const n=i+1-start;if(n>=2048&&((h&8191)===0||n>=32768))add(i+1);}if(start<raw.length)add(raw.length);
   const rebuilt=Buffer.concat(refs.map(id=>inflateSync(Buffer.from(chunks[id],'base64'))));bytes(new Uint8Array(rebuilt),new Uint8Array(raw));parts[field]={bytes:raw.length,sha256:hash(raw),chunks:refs};
  }
  frames.push({clock:frame.clock,status:frame.status,more:frame.more,parts});
 }
 const ids=Object.keys(chunks),index=new Map(ids.map((id,i)=>[id,i]));
 const packed={version:2,source:v.source,chunks:ids.map(id=>[id,chunks[id]]),frames:frames.map(frame=>({...frame,parts:Object.fromEntries(Object.entries(frame.parts).map(([field,part])=>[field,{...part,chunks:part.chunks.map(id=>index.get(id)!)}]))}))};
 const decoded=Buffer.from(JSON.stringify(packed)),raw=JSON.stringify({sha256:hash(decoded),bytes:decoded.length,deflate:deflateSync(decoded,{level:9}).toString('base64')});
 // Preserve material output even if the declared size limit requires a package amendment.
 if(existsSync(file))expect(readFileSync(file,'utf8')).toBe(raw);else writeFileSync(file,raw);
 expect(Buffer.byteLength(raw)).toBeLessThan(5*1024*1024);
 console.info('M435 LOSSLESS '+JSON.stringify({storedBytes:Buffer.byteLength(raw),chunks:Object.keys(chunks).length,frames:frames.length,sha256:hash(new Uint8Array(Buffer.from(raw)))}));
}
export function load():Evidence{
 const outer=JSON.parse(readFileSync(file,'utf8')),decoded=new Uint8Array(inflateSync(Buffer.from(outer.deflate,'base64')));expect(decoded.length).toBe(outer.bytes);expect(hash(decoded)).toBe(outer.sha256);
 const packed=JSON.parse(Buffer.from(decoded).toString('utf8'));expect(packed.version).toBe(2);
 const chunks=packed.chunks.map(([id,value]:[string,string])=>{const raw=new Uint8Array(inflateSync(Buffer.from(value,'base64')));expect(hash(raw)).toBe(id);return raw;});
 return {source:packed.source,frames:packed.frames.map((frame:{clock:string;status:SavedFrame['status'];more:boolean;parts:Record<string,{bytes:number;sha256:string;chunks:number[]}>})=>{
  const result={clock:frame.clock,status:frame.status,more:frame.more} as SavedFrame;
  // Decode only the requested field; whole histories exceed the JS string limit.
  for(const field of fields)Object.defineProperty(result,field,{enumerable:true,get(){const part=frame.parts[field],raw=new Uint8Array(Buffer.concat(part.chunks.map(id=>{const v=chunks[id];expect(v).toBeDefined();return v;})));expect(raw.length).toBe(part.bytes);expect(hash(raw)).toBe(part.sha256);return hex(raw);}});
  return result;
 })};
}
// A read-only view of captured native bytes, never a simulation or restored run.
export function observed(v:SavedFrame):Run{
 const snapshot=()=>({clock:BigInt(v.clock) as ReturnType<Run['snapshot']>['clock'],status:v.status,state:unhex(v.state),outputs:unhex(v.outputs),trace:unhex(v.trace)});
 const unavailable=()=>{throw Error('captured evidence is read-only');};
 return {identityBeliefView:unavailable,decisionHistory:unavailable,decisionPresentation:unavailable,snapshot,save:()=>unhex(v.save),runIdentity:()=>unhex(v.identity),settleNextInstant:()=>{throw Error('captured evidence cannot execute');},diagnostic:()=>undefined};
}
export function currentEvidence(){const b=source(),e=load();expect(e.source).toEqual(signature(b));return {b,e};}
export function equal(run:Run,v:SavedFrame){const s=run.snapshot();expect([String(s.clock),s.status]).toEqual([v.clock,v.status]);for(const k of ['state','outputs','trace'] as const)bytes(s[k],unhex(v[k]));bytes(run.save(),unhex(v.save));bytes(run.runIdentity(),unhex(v.identity));}
export async function restored(b:ReturnType<typeof source>,v:SavedFrame){const run=await restoreCharacterRun(b.s,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:unhex(v.save)});equal(run,v);return run;}
export function formation(p:ReturnType<typeof live>,prior:CanonicalValue|undefined){expect(p.finalFormation).toBe(true);expect(items(f(p.raw,7n),'list'),'empty Need proof').toHaveLength(0);const value=finalFormationSignals(p.input[0],prior,true,1000000n,true);expect(key(value.output)).toBe(key(p.source));expect(key(value.report)).toBe(key(p.report));expect(key(list(standing(p.raw)))).toBe(key(list(standing(p.source))));return value;}
export {times,learning,actualDraws,snapshotView,createTraceReader,live,refold,learned,standing,rec,f,uint,items,key,decode,enc,list,readQ,ZERO,bytes,qualificationParts,fraction,Q,enumerate};
export type {Run,CanonicalValue};
