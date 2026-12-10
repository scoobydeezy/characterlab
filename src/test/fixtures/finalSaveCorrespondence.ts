/** M454 shared final-candidate save correspondence. Same semantics as the accepted
 * M449/M452 skill reader (exact zero-P formation0.180 rule; owner-ruled2026-12-05
 * strict nonzero-P reader), plus an explicit classification of every evidence block. */
import {expect} from 'vitest';
// @ts-expect-error Lossless archive.
import {inflateRawSync} from 'node:zlib';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
import {decodeCognitive as decode} from '../../assembled/codecs';
import {canonicalEncode as enc,list,type CanonicalValue} from '../../substrate/canonicalEncoding';
import {dataItems as items,dataRecord as rec,dataField as f,dataKey as key,dataUnsigned as uint} from '../../campaign2/canonicalData';
import {formationSignals,finalFormationSignals,FORMATION_REASONS} from '../../assembled/formation';
import {sid} from '../../assembled/skill';
import {EXTENDED_TIME_LIMIT} from '../../assembled/timeDomain';
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const SEAM=()=>sid(1036,'seam/assembled-formation');
const LABELS=['assembled-character-protection/0.1-candidate+time-domain/0.1-candidate','assembled-character-formation/0.2-candidate+time-domain/0.1-candidate'];
const isFormationReport=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&typeof v.items[0]!=='boolean'&&v.items[0]?.kind==='text'&&v.items[0].value===FORMATION_REASONS;
function formationParts(t:ReturnType<typeof rec>,current:boolean){
 expect(key(f(t,5n))).toBe(key(SEAM()));expect(uint(f(rec(f(t,4n),130n),3n))).toBe(80n);
 const version=f(t,6n);expect(typeof version!=='boolean'&&version.kind==='text'?version.value:'invalid').toBe(LABELS[current?1:0]);
 const input=items(f(t,12n),'list'),output=items(f(t,13n),'list');expect(input).toHaveLength(2);expect(output).toHaveLength(2);
 expect(isFormationReport(output[1])).toBe(true);return {input,output,report:items(output[1],'list')};
}
/** Owner ruling2026-12-06 (M466): final formation0.180 sorts every described raw's
 * descriptions canonically, even at P zero. Values that differ only by that order are a
 * named class: both sides are compared with that same sort applied to every403(v>=3)
 * field6; nothing else may differ. Each use is counted as descriptionOrder. */
const descriptionIdentity=(v:CanonicalValue)=>{const a=items(v,'list');return key(list([a[0],a[1],f(rec(a[2],402n),1n)]));};
function canonicalDescriptions(v:CanonicalValue):CanonicalValue{
 if(typeof v==='boolean')return v;
 if(v.kind==='record'){const fields=new Map([...v.fields].map(([k,x])=>[k,canonicalDescriptions(x)] as const));const d=fields.get(6n);
  if(v.schema.typeId===403n&&v.schema.schemaVersion>=3n&&d!==undefined&&typeof d!=='boolean'&&d.kind==='list')fields.set(6n,list([...d.items].sort((a,b)=>descriptionIdentity(a)<descriptionIdentity(b)?-1:descriptionIdentity(a)>descriptionIdentity(b)?1:0)));
  return {...v,fields};}
 if(v.kind==='list'||v.kind==='set')return {...v,items:v.items.map(canonicalDescriptions)};
 if(v.kind==='map')return {...v,entries:v.entries.map(([k,x])=>[canonicalDescriptions(k),canonicalDescriptions(x)] as [CanonicalValue,CanonicalValue])};
 if(v.kind==='typedIdentifier')return {...v,payload:canonicalDescriptions(v.payload)} as CanonicalValue;
 return v;
}
function exactOrDescriptionOrder(before:CanonicalValue,after:CanonicalValue,label:string,census:Record<string,number>){
 if(hash(enc(after))===hash(enc(before)))return;
 expect(hash(enc(canonicalDescriptions(after))),label+' (exact, or equal up to canonical description order)').toBe(hash(enc(canonicalDescriptions(before))));
 census.descriptionOrder=(census.descriptionOrder??0)+1;
}
/** Zero P: both kernels reproduce the recorded rows and preserve complete raw (up to the
 * ruled canonical description order, counted). */
function zeroFormation(t:ReturnType<typeof rec>,current:boolean,census:Record<string,number>={}){
 const {input,output,report}=formationParts(t,current);expect(input[1]).toEqual(list([]));
 expect(report[2]).toBe(true);expect(report[1]).toEqual({kind:'rational',numerator:0n,denominator:1n});expect(report[4]).toEqual(list([]));
 const expected=current?finalFormationSignals(input[0],undefined,true,EXTENDED_TIME_LIMIT,true):formationSignals(input[0],undefined,true,EXTENDED_TIME_LIMIT);
 expect(key(f(t,13n))).toBe(key(list([expected.output,expected.report])));
 if(key(expected.output)!==key(input[0])){expect(current,'only final formation reorders descriptions').toBe(true);expect(key(expected.output),'zero disposition preserves complete actual raw up to canonical description order').toBe(key(canonicalDescriptions(input[0])));census.descriptionOrder=(census.descriptionOrder??0)+1;}
 return output[1];
}
function positiveFormation(prior:ReturnType<typeof rec>,current:ReturnType<typeof rec>){
 const o=formationParts(prior,false),n=formationParts(current,true);
 expect(key(n.input[1]),'identical actual prior1503 read').toBe(key(o.input[1]));expect(n.report[2]).toBe(o.report[2]);expect(typeof o.report[2]).toBe('boolean');
 expect(key(n.report[1]),'identical P').toBe(key(o.report[1]));const prior1503=key(o.input[1])===key(list([]))?undefined:o.input[1],enabled=o.report[2]===true;
 const before=formationSignals(o.input[0],prior1503,enabled,EXTENDED_TIME_LIMIT),after=finalFormationSignals(n.input[0],prior1503,enabled,EXTENDED_TIME_LIMIT,true);
 expect(key(f(prior,13n)),'old kernel reproduces recorded output').toBe(key(list([before.output,before.report])));
 expect(key(f(current,13n)),'final distinct-standing kernel reproduces recorded output').toBe(key(list([after.output,after.report])));
 return [o.output[1],n.output[1]] as const;
}
const isZeroP=(t:ReturnType<typeof rec>)=>{const out=items(f(t,13n),'list');const report=out[1]!==undefined&&isFormationReport(out[1])?items(out[1],'list'):undefined;return !!report&&key(report[1])===key({kind:'rational',numerator:0n,denominator:1n})&&key(items(f(t,12n),'list')[1])===key(list([]));};
const REL_APPRAISAL='assembled-relationship/0.1/appraisal',COMPILATION='assembled-reason-sources/0.1/compilation';
const isJoined=(x:CanonicalValue)=>typeof x!=='boolean'&&x.kind==='list'&&x.items.every(t=>{if(typeof t==='boolean'||t.kind!=='list'||t.items.length<5)return false;const s=t.items[1],amount=t.items[2],sum=t.items[4];return typeof s!=='boolean'&&(s.kind==='record'&&s.schema.typeId===402n||s.kind==='list'&&s.items.length===0)&&typeof amount!=='boolean'&&amount.kind==='rational'&&typeof sum!=='boolean'&&sum.kind==='rational';});
function norm(v:CanonicalValue,p:string,sink:Map<string,string>):unknown{
 if(typeof v==='boolean')return v;
 if(v.kind==='record'){if(v.schema.typeId===403n){sink.set(p,'raw403 '+key(v));return '<raw403>';}
  return {r:String(v.schema.typeId),s:String(v.schema.schemaVersion),f:[...v.fields].map(([k,x])=>{const q=p+'.'+v.schema.typeId+':'+k;if(v.schema.typeId===406n&&k===4n){sink.set(q,'considerations '+key(x));return [String(k),'<considerations>'];}return [String(k),norm(x,q,sink)];})};}
 if(v.kind==='list'||v.kind==='set'){const first=v.items[0],label=first!==undefined&&typeof first!=='boolean'&&first.kind==='text'?first.value:undefined;
  return [v.kind,...v.items.map((x,i)=>{const q=p+'['+i+']';
   if(label===REL_APPRAISAL&&i===9)expect(isJoined(x),q+' REL_APPRAISAL joined').toBe(true);
   if(label===REL_APPRAISAL&&(i===9||i===12)&&isJoined(x)){sink.set(q,'joined '+key(x));return '<joined>';}
   if(label===COMPILATION&&i===1)return ['list',...items(x,'list').map((row,j)=>['list',...items(row,'list').map((c,k)=>{const r=q+'['+j+']['+k+']';if(k===3){sink.set(r,'compilation-considerations '+key(c));return '<considerations>';}return norm(c,r,sink);})])];
   return norm(x,q,sink);})];}
 if(v.kind==='map')return ['map',...v.entries.map(([k,x],i)=>[norm(k,p+'{k'+i+'}',sink),norm(x,p+'{'+i+'}',sink)])];
 if(v.kind==='typedIdentifier')return {id:String(v.namespaceId),v:norm(v.payload,p+'.id',sink)};
 return key(v);
}
function strictEqual(before:CanonicalValue,after:CanonicalValue,label:string,census:Record<string,number>){
 if(key(before)===key(after))return;const a=new Map<string,string>(),b=new Map<string,string>();
 expect(JSON.stringify(norm(after,'',b)),label+' outside approved standing classes').toBe(JSON.stringify(norm(before,'',a)));
 for(const p of new Set([...a.keys(),...b.keys()]))if(a.get(p)!==b.get(p)){const c=(a.get(p)??b.get(p)!).split(' ')[0];census[c]=(census[c]??0)+1;}
}
const unpack=(x:any)=>{const bytes=inflateRawSync(Uint8Array.from(atob(x.deflateBase64),c=>c.charCodeAt(0)));expect(bytes.length).toBe(x.length);expect(hash(bytes)).toBe(x.sha256);return bytes as Uint8Array;};
/** Shared trace-row and output rules of one save (or of separately captured trace/output
 * lists): the exact zero-P0.180 rule, or the owner-ruled strict reader where P>0. */
function correspondRows(a:readonly CanonicalValue[],z:readonly CanonicalValue[],priorOutputs:readonly CanonicalValue[],currentOutputs:readonly CanonicalValue[],p:string){
 expect(z).toHaveLength(a.length);
 const isFormation=(t:ReturnType<typeof rec>)=>key(f(t,5n))===key(SEAM())&&uint(f(rec(f(t,4n),130n),3n))===80n;
 const strict=a.some(t=>{const r=rec(t,160n);return isFormation(r)&&!isZeroP(r);});
 let seamVersions=0;const priorReports:CanonicalValue[]=[],currentReports:CanonicalValue[]=[],census:Record<string,number>={},changedRows:any[]=[];
 for(let i=0;i<a.length;i++){
  const prior=rec(a[i],160n),current=rec(z[i],160n),formation=isFormation(prior);
  if(formation){const [o,n]=strict?positiveFormation(prior,current):[zeroFormation(prior,false),zeroFormation(current,true,census)];priorReports.push(o);currentReports.push(n);seamVersions++;}
  expect(key(f(current,5n)),p+' trace '+i+' seam').toBe(key(f(prior,5n)));const fields:number[]=[];
  for(let k=1n;k<=19n;k++){
   if(k===2n||k===3n)continue;
   if(formation&&[6n,12n,13n].includes(k))continue;
   if(strict&&!formation&&key(f(current,k))!==key(f(prior,k))){strictEqual(f(prior,k),f(current,k),p+' trace '+i+' field '+k,census);fields.push(Number(k));continue;}
   exactOrDescriptionOrder(f(prior,k),f(current,k),p+' trace '+i+' field '+k,census);
  }
  if(fields.length){const t=rec(f(current,4n),130n),when=f(t,2n);changedRows.push({row:i,at:typeof when!=='boolean'&&when.kind==='signed'?Number(when.value):key(when),phase:Number(uint(f(t,3n))),seam:key(f(current,5n)),fields});}
 }
 expect(priorOutputs.length).toBe(currentOutputs.length);
 expect(key(list(priorOutputs.filter(isFormationReport)))).toBe(key(list(priorReports)));
 expect(key(list(currentOutputs.filter(isFormationReport)))).toBe(key(list(currentReports)));
 const nonFormation=(xs:readonly CanonicalValue[])=>list(xs.filter(v=>!isFormationReport(v)));
 if(strict)strictEqual(nonFormation(priorOutputs),nonFormation(currentOutputs),p+' all non-formation output bytes/order',census);
 else exactOrDescriptionOrder(nonFormation(priorOutputs),nonFormation(currentOutputs),p+' all non-formation output bytes/order',census);
 return {strict,seamVersions,changedRows,census};
}
/** One saved checkpoint against its accepted predecessor. The strict reader applies only
 * to a save whose formation rows carry P>0 (owner ruling2026-12-05); zero-P saves stay exact. */
const orderUse=(state:Record<string,number>,r:{census:Record<string,number>})=>{const n=(state.descriptionOrder??0)+(r.census.descriptionOrder??0);return n?{descriptionOrder:{saveOrState:state.descriptionOrder??0,rowsAndOutputs:r.census.descriptionOrder??0}}:{};};
export function correspondSave(oldBlock:any,newBlock:any,p:string){
 const before=rec(decode(unpack(oldBlock)),132n),after=rec(decode(unpack(newBlock)),132n);
 const saveCensus:Record<string,number>={};for(const k of [1n,4n,5n,6n,7n,8n,9n,10n])exactOrDescriptionOrder(f(before,k),f(after,k),p+' complete save field '+k,saveCensus);
 const r=correspondRows(items(f(before,11n),'list'),items(f(after,11n),'list'),items(f(before,12n),'list'),items(f(after,12n),'list'),p);
 return {path:p,state:hash(enc(f(after,5n))),outputs:hash(enc(f(after,12n))),traceRows:items(f(after,11n),'list').length,seamVersions:r.seamVersions,old:oldBlock.sha256,current:newBlock.sha256,...orderUse(saveCensus,r),...(r.strict?{positiveFormation:true,changedRows:r.changedRows,census:r.census}:{})};
}
/** M466: a run captured as separate state/outputs/trace bytes (no save). State must be
 * byte-exact; trace rows and outputs follow exactly the same rules as a save. */
export function correspondParts(old:{state:Uint8Array;outputs:Uint8Array;trace:Uint8Array},now:{state:Uint8Array;outputs:Uint8Array;trace:Uint8Array},p:string){
 const stateCensus:Record<string,number>={};exactOrDescriptionOrder(decode(old.state),decode(now.state),p+' complete state',stateCensus);
 const r=correspondRows(items(decode(old.trace),'list'),items(decode(now.trace),'list'),items(decode(old.outputs),'list'),items(decode(now.outputs),'list'),p);
 return {path:p,state:hash(now.state),traceRows:items(decode(now.trace),'list').length,seamVersions:r.seamVersions,...orderUse(stateCensus,r),...(r.strict?{positiveFormation:true,changedRows:r.changedRows,census:r.census}:{})};
}
export type BlockClass='save'|'exact'|'within'|'state';
/** Every new compressed block must be classified; saves correspond, exact blocks match bytes,
 * within-version projections are checked by their own tests. Unclassified blocks fail. */
export function correspondEvidence(old:any,now:any,classify:(path:string)=>BlockClass|undefined){
 const rows:any[]=[],exact:string[]=[],within:string[]=[],stateOrder:string[]=[];
 function walk(v:any,b:any,p:string){
  if(!v||typeof v!=='object')return;
  if(typeof v.deflateBase64==='string'){
   const c=classify(p);expect(c,'unclassified evidence block '+p).toBeDefined();
   if(c==='within'){within.push(p);return;}
   expect(b?.deflateBase64,'accepted predecessor block '+p).toBeTypeOf('string');
   if(c==='exact'){expect(v.sha256,p+' exact').toBe(b.sha256);unpack(v);exact.push(p);return;}
   if(c==='state'){const census:Record<string,number>={};exactOrDescriptionOrder(decode(unpack(b)),decode(unpack(v)),p+' state',census);(census.descriptionOrder?stateOrder:exact).push(p);return;}
   rows.push(correspondSave(b,v,p));return;
  }
  for(const [k,x] of Object.entries(v))walk(x,b?.[k],p+'/'+k);
 }
 walk(now,old,'');expect(rows.length).toBeGreaterThan(0);
 return {rows,exact,within,...(stateOrder.length?{stateDescriptionOrder:stateOrder}:{}),
  classification:'Complete state/queue/allocator/input, outputs and every trace field equal except model/run identity (up to the owner-ruled2026-12-06 canonical description order, counted where used); formation rows read by the exact zero-P0.180 rule or, where P>0, the owner-ruled2026-12-05 strict reader (four named standing-content classes; distributions/choices/draws exact).'};
}
