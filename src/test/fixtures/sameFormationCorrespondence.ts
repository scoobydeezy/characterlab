/** M543 shared same-version correspondence (from M542's inline reader) for accepted records that already ran final
 * formation (rules0.180/0.181, formation/0.2 seam). The only formation difference to final0.186 is the0.185 distinct
 * standing flag (M545 correction of the M542–M544 wording); the reader requires byte-exactness, so it shows that flag
 * changed nothing in these runs. Nothing but model/run identity may differ. Every record value equal; every block byte-exact (re-hashed from its bytes); a terminal
 * save block corresponds field by field (every save field but model/run identity, every output and every trace field
 * but model/run identity byte-exact, formation rows included); a terminal save hash may differ only where the same
 * record's state block is byte-exact (the save header names the run's rules version). M545: a record holding
 * state/outputs/trace blocks has state and outputs byte-exact and its trace rows read like a save's; a terminalSha256
 * string may differ only where the record's state block is byte-exact. */
import {expect} from 'vitest';
import {rec,f,items,key,decode,text} from './assembledAttributedKnowledge';
// @ts-expect-error Evidence blocks.
import {inflateRawSync} from 'node:zlib';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const unpack=(v:any)=>{const b=new Uint8Array(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),(c:string)=>c.charCodeAt(0))));expect(b.length).toBe(v.length);expect(hash(b)).toBe(v.sha256);return b;};
const FORMATION_SEAM=()=>key({kind:'typedIdentifier',namespaceId:1036n,payload:text('seam/assembled-formation')});
function sameRows(ra:readonly any[],rb:readonly any[],p:string){
 expect(rb).toHaveLength(ra.length);let formation=0;
 for(let i=0;i<ra.length;i++){const s=rec(ra[i],160n),t=rec(rb[i],160n);for(let k=1n;k<=19n;k++){if(k===2n||k===3n)continue;expect(key(f(t,k)),p+' trace '+i+' field '+k).toBe(key(f(s,k)));}if(key(f(s,5n))===FORMATION_SEAM())formation++;}
 expect(formation).toBeGreaterThan(0);return formation;
}
export function sameFormationSave(a:any,b:any,p:string){
 const x=rec(decode(unpack(a)),132n),y=rec(decode(unpack(b)),132n);
 for(const k of [1n,4n,5n,6n,7n,8n,9n,10n,12n])expect(key(f(y,k)),p+' save field '+k).toBe(key(f(x,k)));
 const ra=items(f(x,11n),'list'),formation=sameRows(ra,items(f(y,11n),'list'),p);
 return {path:p,traceRows:ra.length,formationRows:formation,old:a.sha256,current:b.sha256,sameFormationVersion:true};
}
/** M545: a run captured as state/outputs/trace blocks; state and outputs byte-exact (checked as blocks by the walker). */
export function sameFormationTrace(a:any,b:any,p:string){
 const ra=items(decode(unpack(a)),'list'),formation=sameRows(ra,items(decode(unpack(b)),'list'),p);
 return {path:p,traceRows:ra.length,formationRows:formation,old:a.sha256,current:b.sha256,sameFormationVersion:true};
}
const block=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
/** Compares the named accepted records (same names) with the final ones; returns the census. */
export function correspondSameFormation(old:Record<string,any>,now:Record<string,any>,names:readonly string[],label:string){
 let blocks=0;const saves:any[]=[],terminal:string[]=[];
 const walk=(a:any,b:any,p:string,r:string)=>{
  if(block(a)&&p.endsWith('/terminal')){expect(block(b),p).toBe(true);saves.push(sameFormationSave(a,b,label+'/'+p));return;}
  if(block(a)&&p.endsWith('/trace')&&block(old[r]?.state)&&block(old[r]?.outputs)&&p===r+'/trace'){expect(block(b),p).toBe(true);saves.push(sameFormationTrace(a,b,label+'/'+p));return;}
  if(p===r+'/terminalSha256'){expect(typeof b).toBe('string');if(b!==a){expect(now[r].state.sha256,p+' state').toBe(old[r].state.sha256);terminal.push(p);}return;}
  if(block(a)){expect(block(b),p).toBe(true);unpack(b);expect(b.sha256,p).toBe(a.sha256);expect(b.length,p).toBe(a.length);blocks++;return;}
  if(p.endsWith('/terminal')&&a&&typeof a==='object'){expect(Object.keys(b)).toEqual(['sha256']);if(b.sha256!==a.sha256){expect(now[r].state.sha256,p+' state').toBe(old[r].state.sha256);terminal.push(p);}return;}
  if(a&&typeof a==='object'){expect(b&&typeof b==='object',p).toBe(true);expect(Object.keys(b).sort(),p).toEqual(Object.keys(a).sort());for(const k of Object.keys(a))walk(a[k],b[k],p+'/'+k,r);return;}
  expect(b,p).toEqual(a);};
 for(const k of names){expect(now[k],k).toBeDefined();walk(old[k],now[k],k,k);}
 return {records:names.length,blocksByteExact:blocks,saves,traceRows:saves.reduce((a:number,x:any)=>a+x.traceRows,0),terminalSaveHashDiffersStateExact:terminal};
}
