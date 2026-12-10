/** M569 supplemental content proof for the only two nonzero-P final correspondence saves.
 * No simulation; no discarded raw/consideration contents. Historical readers stay untouched. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence.
import {inflateRawSync} from 'node:zlib';
// @ts-expect-error Evidence.
import {createHash} from 'node:crypto';
import {decodeCognitive as decode,receivingRecord as rec,cognitiveRecord as r} from '../assembled/codecs';
import {canonicalEncode as enc,list,set,map,record,text,type CanonicalValue} from '../substrate/canonicalEncoding';
import {dataField as f,dataItems as items,dataKey as key,dataUnsigned as uint} from '../campaign2/canonicalData';
import {formationSignals,finalFormationSignals,FORMATION_REASONS} from '../assembled/formation';
import {compileDescribedReasons,REASON_SOURCE_REPORT} from '../assembled/reasons';
import {readQ,qValue,ZERO} from '../campaign2/cognitiveMath';
import {EXTENDED_TIME_LIMIT} from '../assembled/timeDomain';
import {longFixture} from './fixtures/assembledSkillCarry';
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
type V=CanonicalValue;
const eq=(a:V,b:V,label:string)=>expect(hash(enc(a)),label).toBe(hash(enc(b)));
const recordIs=<N extends bigint>(v:V,n:N):v is Extract<V,{kind:'record'}>&{schema:{typeId:N}}=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===n;
const label=(v:V,s:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&key(v.items[0])===key(text(s));
const basis=(v:V)=>{const b=f(rec(f(rec(v,402n),3n),400n),1n);expect(typeof b!=='boolean'&&b.kind==='map').toBe(true);return (b as Extract<V,{kind:'map'}>).entries;};
const qualification=(v:V)=>uint(f(rec(v,399n),1n))===2n;
function data(n:number){const path='docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json',bytes=readFileSync(path),entry=JSON.parse(readFileSync('evidence-archives/manifest.json','utf8')).files.find((e:any)=>e.path===path);expect(entry).toBeDefined();expect(hash(bytes)).toBe(entry.sha256);expect(bytes.length).toBe(entry.bytes);return {json:JSON.parse(bytes),path,sha256:hash(bytes)};}
function unpack(v:any){const b=new Uint8Array(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));expect(hash(b)).toBe(v.sha256);expect(b.length).toBe(v.length);return rec(decode(b),132n);}
function visit(v:V,fn:(v:V)=>boolean|void){if(fn(v)===false||typeof v==='boolean')return;if(v.kind==='record')v.fields.forEach(x=>visit(x,fn));else if(v.kind==='list'||v.kind==='set')v.items.forEach(x=>visit(x,fn));else if(v.kind==='map')v.entries.forEach(([k,x])=>{visit(k,fn);visit(x,fn);});else if(v.kind==='typedIdentifier')visit(v.payload,fn);}
const seam=(t:ReturnType<typeof rec>)=>key(f(t,5n))===key({kind:'typedIdentifier',namespaceId:1036n,payload:text('seam/assembled-formation')})&&uint(f(rec(f(t,4n),130n),3n))===80n;
const registry=()=>items(items(decode(longFixture().s.registry),'list')[0],'set').find(v=>recordIs(v,171n)&&key(f(v,1n))===key({kind:'typedIdentifier',namespaceId:1027n,payload:text('definition/task-reason-dice')}))!;
function proof(old:V,now:V,dice:V){
 const a=rec(old,132n),b=rec(now,132n),ta=items(f(a,11n),'list').map(v=>rec(v,160n)),tb=items(f(b,11n),'list').map(v=>rec(v,160n));
 expect(ta.length).toBe(tb.length);for(const k of [1n,4n,5n,6n,7n,8n,9n,10n])eq(f(a,k),f(b,k),'complete save '+k);
 const formationByRaw=new Map<string,Map<string,V>>(),reports:[V[],V[]]=[[],[]];
 for(let i=0;i<ta.length;i++)if(seam(ta[i])){
  const inputA=items(f(ta[i],12n),'list'),inputB=items(f(tb[i],12n),'list'),outA=items(f(ta[i],13n),'list'),outB=items(f(tb[i],13n),'list');
  eq(inputA[1],inputB[1],'actual prior1503');const prior=key(inputA[1])===key(list([]))?undefined:inputA[1];
  const enabled=items(outA[1],'list')[2];expect(typeof enabled).toBe('boolean');expect(items(outB[1],'list')[2]).toBe(enabled);
  const x=formationSignals(inputA[0],prior,enabled===true,EXTENDED_TIME_LIMIT),y=finalFormationSignals(inputB[0],prior,enabled===true,EXTENDED_TIME_LIMIT,true);
  eq(f(ta[i],13n),list([x.output,x.report]),'old actual formation');eq(f(tb[i],13n),list([y.output,y.report]),'current actual formation');
  const pure=(raw:V)=>{const s=rec(raw,403n);return formationSignals(r(403,[f(s,1n),f(s,2n),set([]),f(s,4n)]),prior,enabled===true,EXTENDED_TIME_LIMIT).output;};
  const px=rec(pure(inputA[0]),403n),py=rec(pure(inputB[0]),403n);eq(f(px,3n),f(py,3n),'same earned formation signals; placement only');
  const id=key(f(px,1n));expect(formationByRaw.has(id)).toBe(false);formationByRaw.set(id,new Map(items(f(px,3n),'set').map(s=>[key(f(rec(s,402n),1n)),s])));
  reports[0].push(outA[1]);reports[1].push(outB[1]);
 }
 const computed:[Map<string,ReturnType<typeof compileDescribedReasons>>,Map<string,ReturnType<typeof compileDescribedReasons>>]=[new Map(),new Map()];
 const valid406:[Set<string>,Set<string>]=[new Set(),new Set()],validReports:[Set<string>,Set<string>]=[new Set(),new Set()];
 for(const [side,save]of [a,b].entries())visit(save,v=>{if(!recordIs(v,408n))return;const raw=f(v,2n),id=key(raw);let c=computed[side].get(id);if(!c){c=compileDescribedReasons(raw,dice,5,'SourceCoverage',true,true);computed[side].set(id,c);validReports[side].add(key(c.report));for(const n of c.nuclei)valid406[side].add(key(f(rec(n,407n),2n)));}
 eq(f(v,3n),list(c.nuclei),'actual raw reproduces every compiled nucleus/consideration');return false;});
 const counts={raw:0,considerations:0,compilation:0,joined:0},uniqueRaw=new Set<string>();
 function stripSignal(v:V,signals:Map<string,V>):V|undefined{
  const s=rec(v,402n),pairs=basis(s),owned=pairs.filter(([k])=>qualification(k));if(!owned.length)return s;
  const expected=signals.get(key(f(s,1n)));expect(expected,'recorded formation source').toBeDefined();expect(uint(f(rec(f(s,1n),401n),3n))).toBe(3n);
  eq(map(owned),map(basis(expected!)),'exact qualification atoms and weights');
  const remaining=pairs.filter(([k])=>!qualification(k)),strength=readQ(f(s,2n)).subtract(readQ(f(rec(expected!,402n),2n)));
  if(!remaining.length){expect(strength.equals(ZERO),'pure formation contribution only').toBe(true);return undefined;}
  return record(s.schema,new Map([...s.fields].map(([k,x])=>[k,k===2n?qValue(strength):k===3n?r(400,[map(remaining)]):x])));
 }
 function stripRaw(v:V):V{
  const s=rec(v,403n),signals=formationByRaw.get(key(f(s,1n)));expect(signals,'raw occurrence bound to actual formation').toBeDefined();
  const fields=new Map(s.fields);fields.set(3n,set(items(f(s,3n),'set').flatMap(x=>{const v=stripSignal(x,signals!);return v?[v]:[];})));
  if(s.fields.has(6n)){const descriptions=items(f(s,6n),'list').flatMap(v=>{const d=items(v,'list'),x=stripSignal(d[2],signals!);if(!x)return [];expect(key(d[0])).not.toBe(key(text('dispositionalStanding')));return [list([d[0],d[1],x])];});
   descriptions.sort((a,b)=>key(a)<key(b)?-1:1);fields.set(6n,list(descriptions));}
  return record(s.schema,fields);
 }
 function joined(x:V,y:V,p:string){const xs=items(x,'list'),ys=items(y,'list');expect(ys.length).toBe(xs.length);for(let j=0;j<xs.length;j++){
  const a=items(xs[j],'list'),b=items(ys[j],'list');expect(b.length).toBe(a.length);for(let k=0;k<a.length;k++)if(k!==1&&k!==4)eq(a[k],b[k],p+' preserved join operand '+k);
  const old=recordIs(a[1],402n)?a[1]:undefined,now=recordIs(b[1],402n)?b[1]:undefined;
  const delta=(old?readQ(f(old,2n)):ZERO).subtract(now?readQ(f(now,2n)):ZERO);
  expect(readQ(a[4]).subtract(readQ(b[4])).equals(delta),'sum differs only by prior standing').toBe(true);
  if(old){const candidates=[...formationByRaw.values()].filter(s=>s.has(key(f(old,1n))));expect(candidates.length).toBeGreaterThan(0);
   const match=candidates.some(s=>{try{return key(stripSignal(old,s)??list([]))===key(b[1]);}catch{return false;}});expect(match,'joined old signal strips exact earned formation only').toBe(true);
  }else eq(a[1],b[1],'no new prior join');}counts.joined++;}
 function compare(x:V,y:V,p:string):void{
  if(key(x)===key(y))return;
  if(recordIs(x,403n)){expect(recordIs(y,403n)).toBe(true);eq(stripRaw(x),stripRaw(y),'all raw content after exact earned-standing subtraction '+p);counts.raw++;uniqueRaw.add(hash(enc(x))+hash(enc(y)));return;}
  if(recordIs(x,406n)){expect(recordIs(y,406n)).toBe(true);expect(valid406[0].has(key(x))&&valid406[1].has(key(y)),p+' complete kernel-derived considerations').toBe(true);for(const[k,v]of x.fields)if(k!==4n)eq(v,f(rec(y,406n),k),p+' unchanged strength');counts.considerations++;return;}
  if(label(x,REASON_SOURCE_REPORT)){expect(validReports[0].has(key(x))&&validReports[1].has(key(y)),p+' full source coverage from actual raw').toBe(true);const a=items(x,'list'),b=items(y,'list');expect(b.length).toBe(a.length);
   for(let k=0;k<a.length;k++)if(k!==1)eq(a[k],b[k],p+' report field');const xs=items(a[1],'list'),ys=items(b[1],'list');expect(ys.length).toBe(xs.length);for(let j=0;j<xs.length;j++){const r=items(xs[j],'list'),s=items(ys[j],'list');expect(s.length).toBe(r.length);for(let k=0;k<r.length;k++)if(k!==3)eq(r[k],s[k],p+' nucleus/status/relevance');}counts.compilation++;return;}
  expect(typeof x).toBe(typeof y);if(typeof x==='boolean'||typeof y==='boolean')throw Error('unexpected Boolean change '+p);expect(y.kind).toBe(x.kind);
  if(x.kind==='record'&&y.kind==='record'){expect([y.schema.typeId,y.schema.schemaVersion,[...y.fields.keys()]]).toEqual([x.schema.typeId,x.schema.schemaVersion,[...x.fields.keys()]]);for(const[k,v]of x.fields)compare(v,y.fields.get(k)!,p+'.'+k);}
  else if((x.kind==='list'||x.kind==='set')&&(y.kind==='list'||y.kind==='set')){expect(y.items.length).toBe(x.items.length);for(let i=0;i<x.items.length;i++){if(label(x,'assembled-relationship/0.1/appraisal')&&(i===9||i===12)&&key(x.items[i])!==key(y.items[i]))joined(x.items[i],y.items[i],p+'['+i+']');else compare(x.items[i],y.items[i],p+'['+i+']');}}
  else if(x.kind==='map'&&y.kind==='map'){expect(y.entries.length).toBe(x.entries.length);for(let i=0;i<x.entries.length;i++){compare(x.entries[i][0],y.entries[i][0],p+'key');compare(x.entries[i][1],y.entries[i][1],p+'value');}}
  else if(x.kind==='typedIdentifier'&&y.kind==='typedIdentifier'){expect(y.namespaceId).toBe(x.namespaceId);compare(x.payload,y.payload,p+'.id');}
  else eq(x,y,'unclassified content '+p);
 }
 for(let i=0;i<ta.length;i++){const a=ta[i],b=tb[i];for(let k=1n;k<=19n;k++){if(k===2n||k===3n)continue;if(seam(a)&&[6n,12n,13n].includes(k))continue;compare(f(a,k),f(b,k),'trace'+i+'.'+k);}}
 const outputs=[items(f(a,12n),'list'),items(f(b,12n),'list')];
 for(let side=0;side<2;side++)eq(list(outputs[side].filter(v=>label(v,FORMATION_REASONS))),list(reports[side]),'all formation reports accounted for');
 compare(list(outputs[0].filter(v=>!label(v,FORMATION_REASONS))),list(outputs[1].filter(v=>!label(v,FORMATION_REASONS))),'outputs');
 return {counts,uniqueRawPairs:uniqueRaw.size,traceRows:ta.length,formationRows:formationByRaw.size,compiledRaw:computed.map(x=>x.size),state:hash(enc(f(b,5n)))};
}
it('content569 both retained LONG saves have only exact earned-standing placement and split differences',()=>{
 const old=data(354),now=data(452),dice=f(rec(registry(),171n),4n),results=[];
 for(const name of ['prefix9','terminal']){const a=old.json.long[name],b=now.json.long[name];results.push({name,old:a.sha256,current:b.sha256,...proof(unpack(a),unpack(b),dice)});}
 expect(results[0].counts.raw).toBeGreaterThan(0);expect(results[1].counts.considerations).toBeGreaterThan(0);expect(results[1].counts.compilation).toBeGreaterThan(0);expect(results[1].counts.joined).toBeGreaterThan(0);
 const path='docs/planning/ASSEMBLED_CHARACTER_M569_EVIDENCE.json';expect(existsSync(path)).toBe(false);
 writeFileSync(path,JSON.stringify({candidate:'0.186',production:'063bdd726b79bf751d5606ef90334f5343e5854c',inputs:[{path:old.path,sha256:old.sha256},{path:now.path,sha256:now.sha256}],taskDice:hash(enc(dice)),results},null,2)+'\n');console.info('CONTENT569 '+JSON.stringify(results));
},500000);
