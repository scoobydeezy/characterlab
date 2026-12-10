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
/** M452 owner-approved strict reader for nonzero-P LONG: formation0.180 placement and0.185 dispositionalStanding. */
function positiveFormation(prior:ReturnType<typeof rec>,current:ReturnType<typeof rec>){
 const seam=sid(1036,'seam/assembled-formation'),labels=['assembled-character-protection/0.1-candidate+time-domain/0.1-candidate','assembled-character-formation/0.2-candidate+time-domain/0.1-candidate'];
 const parts=[prior,current].map((t,i)=>{expect(key(f(t,5n))).toBe(key(seam));expect(uint(f(rec(f(t,4n),130n),3n))).toBe(80n);const version=f(t,6n);expect(typeof version!=='boolean'&&version.kind==='text'?version.value:'invalid').toBe(labels[i]);
  const input=items(f(t,12n),'list'),output=items(f(t,13n),'list');expect(input).toHaveLength(2);expect(output).toHaveLength(2);expect(isFormationReport(output[1])).toBe(true);return {input,output,report:items(output[1],'list')};});
 const [o,n]=parts;expect(key(n.input[1]),'identical actual prior1503 read').toBe(key(o.input[1]));expect(n.report[2]).toBe(o.report[2]);expect(typeof o.report[2]).toBe('boolean');
 expect(key(n.report[1]),'identical P').toBe(key(o.report[1]));const prior1503=key(o.input[1])===key(list([]))?undefined:o.input[1],enabled=o.report[2]===true;
 const before=formationSignals(o.input[0],prior1503,enabled,EXTENDED_TIME_LIMIT),after=finalFormationSignals(n.input[0],prior1503,enabled,EXTENDED_TIME_LIMIT,true);
 expect(key(f(prior,13n)),'old kernel reproduces recorded output').toBe(key(list([before.output,before.report])));
 expect(key(f(current,13n)),'final distinct-standing kernel reproduces recorded output').toBe(key(list([after.output,after.report])));
 return [o.output[1],n.output[1]] as const;
}
const REL_APPRAISAL='assembled-relationship/0.1/appraisal',COMPILATION='assembled-reason-sources/0.1/compilation';
/** relationshipRaw joined: [source, colliding r402 signal or [], amount, atoms, sum, ...]. */
const isJoined=(x:CanonicalValue)=>typeof x!=='boolean'&&x.kind==='list'&&x.items.every(t=>{if(typeof t==='boolean'||t.kind!=='list'||t.items.length<5)return false;const s=t.items[1],amount=t.items[2],sum=t.items[4];return typeof s!=='boolean'&&(s.kind==='record'&&s.schema.typeId===402n||s.kind==='list'&&s.items.length===0)&&typeof amount!=='boolean'&&amount.kind==='rational'&&typeof sum!=='boolean'&&sum.kind==='rational';});
/** Lossless plain projection; only the approved standing-content classes become named placeholders. */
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
function compare(oldNumber:number,newNumber:number,minIndex=0,positive?:RegExp){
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
   const strict=positive?.test(p)??false,census:Record<string,number>={},changedRows:any[]=[];
   for(let i=0;i<a.length;i++){
    const prior=rec(a[i],160n),current=rec(z[i],160n);
    const formation=key(f(prior,5n))===key(sid(1036,'seam/assembled-formation'))&&uint(f(rec(f(prior,4n),130n),3n))===80n;
    if(formation){const [o,n]=strict?positiveFormation(prior,current):[formationTrace(prior,false),formationTrace(current,true)];priorReports.push(o);currentReports.push(n);seamVersions++;}
    expect(key(f(current,5n)),p+' trace '+i+' seam').toBe(key(f(prior,5n)));const fields:number[]=[];
    for(let k=1n;k<=19n;k++){
     if(k===2n||k===3n)continue;
     if(formation&&[6n,12n,13n].includes(k))continue;
     if(strict&&!formation&&key(f(current,k))!==key(f(prior,k))){strictEqual(f(prior,k),f(current,k),p+' trace '+i+' field '+k,census);fields.push(Number(k));continue;}
     expect(hash(enc(f(current,k))),p+' trace '+i+' field '+k).toBe(hash(enc(f(prior,k))));
    }
    if(fields.length){const t=rec(f(current,4n),130n),when=f(t,2n);changedRows.push({row:i,at:typeof when!=='boolean'&&when.kind==='signed'?Number(when.value):key(when),phase:Number(uint(f(t,3n))),seam:key(f(current,5n)),fields});}
   }
   const priorOutputs=items(f(before,12n),'list'),currentOutputs=items(f(after,12n),'list');
   expect(priorOutputs.length).toBe(currentOutputs.length);
   expect(key(list(priorOutputs.filter(isFormationReport)))).toBe(key(list(priorReports)));
   expect(key(list(currentOutputs.filter(isFormationReport)))).toBe(key(list(currentReports)));
   const nonFormation=(xs:readonly CanonicalValue[])=>list(xs.filter(v=>!isFormationReport(v)));
   if(strict)strictEqual(nonFormation(priorOutputs),nonFormation(currentOutputs),p+' all non-formation output bytes/order',census);
   else expect(hash(enc(nonFormation(currentOutputs))),p+' all non-formation output bytes/order').toBe(hash(enc(nonFormation(priorOutputs))));
   rows.push({path:p,state:hash(enc(f(after,5n))),outputs:hash(enc(f(after,12n))),traceRows:z.length,seamVersions,old:b.sha256,current:v.sha256,...(strict?{positiveFormation:true,changedRows,census}:{})});return;
  }
  for(const [k,x] of Object.entries(v))walk(x,b?.[k],p+'/'+k);
 }
 walk(now,old,'');expect(rows.length).toBeGreaterThan(0);
 now.correspondence={prior:oldNumber,priorEvidence:hash(oldBytes),candidate:'0.186',rows,classification:'Complete state/queue/allocator/input, non-formation outputs and all other trace fields equal. Exact zero-P formation0.180 final-raw diagnostics and placement validated against actual old/current kernels; model/run identities differ. No behavioral difference.',
  ...(positive?{positive:{paths:String(positive),ruling:'Owner2026-12-05 strict nonzero-P reader',classification:'Formation P>0 after BIO4: each formation row reproduced by its own kernel (old formationSignals; final distinctStanding0.185) from actual raw, identical prior/P/enabled. Remaining differences confined to raw403, r406 field4 considerations, reason-source compilation considerations and REL_APPRAISAL joined[9]/[12] (formation0.180 end-of-phase80 placement, 0.185 dispositionalStanding split). State/queue/allocator/input, distributions, standing, nuclei, resolutions and draws exact.'}}:{})};
 writeFileSync(path(newNumber),JSON.stringify(now,null,2)+'\n');console.info('current skill correspondence',newNumber,rows.length,rows.reduce((n,r)=>n+r.traceRows,0));
}
it('correspondence449 final rust against accepted0.167',()=>compare(351,449),110000);

it('correspondence450 final first ten skill histories',()=>compare(352,450),110000);

it('correspondence451 final last ten skill histories',()=>compare(353,451,10),110000);

it('correspondence452 final skill scene loss and personal history',()=>compare(354,452,0,/^\/long\//),110000);
