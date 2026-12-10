/** M568 final-domain admission. One holder; three tasks/two social; body10/seed0.
 * Laws/calibration fixed. Ordinary M488 participant evidence, empty learned S0. */
import {it,expect} from 'vitest';
import {prepareCharacterModel,characterModelIdentity,createCharacterRun,restoreCharacterRun} from '../assembled/character';
import {compileCharacterModel} from '../assembled/model';
import {fixture} from './fixtures/assembledRelationshipFinal';
import {walk} from './fixtures/campaign2Cognitive';
import {replace,duplicateRegistry,overlapAuthority} from './fixtures/assembledCharacter';
import {decodeCognitive as decode} from '../assembled/codecs';
import {canonicalEncode as enc,list,set,text,rational,signed,unsigned,record,type CanonicalValue} from '../substrate/canonicalEncoding';
import {dataItems as items,dataRecord as rec,dataField as f,dataKey as key} from '../campaign2/canonicalData';
// @ts-expect-error Node evidence.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Node digest.
import {createHash} from 'node:crypto';
// @ts-expect-error Native byte equality without assertion serialization.
import {Buffer} from 'node:buffer';
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const file='docs/planning/ASSEMBLED_CHARACTER_M568_EVIDENCE.json';
const put=(k:string,v:unknown)=>{const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',production:'063bdd726b79bf751d5606ef90334f5343e5854c'};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
type Source=Parameters<typeof prepareCharacterModel>[0];
const mutate=(s:Source,fn:(v:CanonicalValue)=>CanonicalValue)=>({...s,registry:enc(walk(decode(s.registry),fn))});
const specs=(s:Source)=>items(items(decode(s.registry),'list')[0],'set').filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n&&typeof f(v,4n)!=='boolean'&&(f(v,4n) as {schema?:{typeId:bigint}}).schema?.typeId===370n);
function interval(){
 const b=fixture(),s=mutate(b.s,v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===370n?replace(replace(v,3n,rational(7,3)),4n,rational(23,3)):typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===378n?replace(v,2n,unsigned(4)):v);
 return {s,d:b.d};
}
function renamed(){
 const b=fixture(),ids:CanonicalValue[]=[];
 for(const v of items(items(decode(b.s.registry),'list')[0],'set'))if(typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n){const d=f(v,4n);if(typeof d!=='boolean'&&d.kind==='record'&&[370n,389n,391n].includes(d.schema.typeId))ids.push(f(v,1n));}
 for(const v of items(decode(b.s.content),'set')){const c=rec(v,170n),kind=f(c,2n);if(typeof kind!=='boolean'&&kind.kind==='typedIdentifier'&&key(kind.payload)===key(text('semantic-kind/task-commitment')))ids.push(f(c,1n));}
 const names=new Map(ids.map((v,i)=>[key(v),{...(v as Extract<CanonicalValue,{kind:'typedIdentifier'}>),payload:text('admission568/ordinary-name-'+i)} as CanonicalValue]));
 function rename(v:CanonicalValue):CanonicalValue {const n=names.get(key(v));if(n)return n;if(typeof v!=='boolean'&&v.kind==='typedIdentifier')return {...v,payload:walk(v.payload,rename)} as CanonicalValue;return v;}
 const bytes=(b:Uint8Array)=>enc(walk(decode(b),rename));
 return {s:{...b.s,content:bytes(b.s.content),registry:bytes(b.s.registry)},d:{...b.d,initialState:bytes(b.d.initialState),orderedInputs:bytes(b.d.orderedInputs)},renamed:ids.length};
}
type Run=Awaited<ReturnType<typeof createCharacterRun>>;
function exact(a:Run,b:Run){const x=a.snapshot(),y=b.snapshot();expect([y.clock,y.status]).toEqual([x.clock,x.status]);for(const k of ['state','outputs','trace'] as const)expect(Buffer.from(y[k]).equals(Buffer.from(x[k])),k).toBe(true);expect(Buffer.from(a.save()).equals(Buffer.from(b.save())),'save').toBe(true);expect(a.runIdentity()).toEqual(b.runIdentity());expect(a.diagnostic()).toEqual(b.diagnostic());}
for(const [name,make] of [['interval',interval],['renamed',renamed]] as const)it('admission568 '+name+' non-preset full repeat and continuation',async()=>{
 const b=make(),model=await prepareCharacterModel(b.s),original=await prepareCharacterModel(fixture().s);
 expect(characterModelIdentity(model)).not.toEqual(characterModelIdentity(original));
 const compiled=await compileCharacterModel(b.s);expect(compiled.strategy).toHaveLength(3);expect(specs(b.s)).toHaveLength(3);
 const a=await createCharacterRun(model,b.d),repeat=await createCharacterRun(model,b.d),peers=[repeat];exact(a,repeat);
 const instants:string[]=[];let done=false,restored=false;
 for(let i=0;i<96;i++){const more=await a.settleNextInstant();for(const r of peers){expect(await r.settleNextInstant()).toBe(more);exact(a,r);}if(!more){done=true;break;}
 instants.push(String(a.snapshot().clock));if(!restored&&a.snapshot().clock===2n){const r=await restoreCharacterRun(b.s,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:a.save()});exact(a,r);peers.push(r);restored=true;}}
 expect(done).toBe(true);expect(restored).toBe(true);expect(a.snapshot().clock).toBe(101n);expect(items(decode(a.snapshot().outputs),'list').some(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n),'actual decision output').toBe(true);
 put(name,{pass:true,identity:hash(characterModelIdentity(model)),source:{registry:hash(b.s.registry),content:hash(b.s.content)},renamed:'renamed'in b?b.renamed:0,instants,repeat:true,restoreAt:2,terminal:hash(a.save()),state:hash(a.snapshot().state),outputs:hash(a.snapshot().outputs),trace:hash(a.snapshot().trace)});
},590000);
it('admission568 rejects invalid final declarations with specific reasons before any run',async()=>{
 const b=fixture(),type=(n:bigint,field:bigint,value:CanonicalValue)=>mutate(b.s,v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===n?replace(v,field,value):v);
 const rows:readonly [string,()=>Source,RegExp][]=[
 ['interval',()=>type(370n,3n,rational(11,1)),/task (minimum|desired interval)/],
 ['window',()=>type(370n,6n,signed(0)),/task window/],
 ['capacity',()=>type(378n,2n,unsigned(33)),/workspace capacity/],
 ['reference',()=>type(389n,1n,{kind:'typedIdentifier',namespaceId:1027n,payload:text('unregistered/action')}),/instruction action/],
 ['cardinality',()=>{const slots=items(decode(b.s.registry),'list'),rs=items(slots[0],'set');const spec=specs(b.s)[0];return {...b.s,registry:enc(list([set([...rs,replace(spec,1n,{kind:'typedIdentifier',namespaceId:1027n,payload:text('extra/unbound/spec')})]),...slots.slice(1)]))};},/task\/spec cardinality/],
 ['duplicate registry',()=>duplicateRegistry(b.s),/duplicate registry/],
 ['overlap authority',()=>overlapAuthority(b.s),/overlap/i],
 ['unknown version',()=>({...b.s,rulesVersion:'rules/assembled-character/unknown'}),/version bundle/],
 ['unknown schema',()=>{const slots=items(decode(b.s.registry),'list');return {...b.s,registry:enc(list([record({typeId:999999n,schemaVersion:1n,name:'Unknown',fields:[]},new Map()),...slots.slice(1)]))};},/schema|999999|record|set/i],
 ];
 const rejected:Record<string,string>={};for(const [name,make,message] of rows){let error:unknown;try{await prepareCharacterModel(make());}catch(e){error=e;}expect(error,name).toBeInstanceOf(Error);expect((error as Error).message,name).toMatch(message);rejected[name]=(error as Error).message;}
 let calls=0;const s={...b.s};Object.defineProperty(s,'registry',{get(){calls++;return b.s.registry;}});await expect(prepareCharacterModel(s)).rejects.toThrow('accessor forbidden');expect(calls).toBe(0);
 put('negative',{rejected,accessorCalls:calls});
},120000);
