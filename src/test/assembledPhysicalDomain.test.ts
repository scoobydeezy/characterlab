import {it,expect} from 'vitest';
import {fixture,start,rec,f,uint,items,key,decode,enc,list,text,u,cachedMemory,type CanonicalValue} from './fixtures/assembledCostlyReward';
import {walk} from './fixtures/campaign2Cognitive';
import {replace} from './fixtures/assembledCharacter';
import {PHYSICAL_DOMAIN_RULES,PHYSICAL_DOMAIN_REGISTRY} from '../assembled/model';
import {prepareCharacterModel,characterModelIdentity,restorePreparedCharacterRun} from '../assembled/character';
import {record,rational} from '../substrate/canonicalEncoding';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless evidence.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M385_DOMAIN_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const unpack=(v:ReturnType<typeof pack>)=>{const b=new Uint8Array(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));expect(hash(b)).toBe(v.sha256);expect(b.length).toBe(v.length);return b;};
const put=(k:string,v:unknown)=>{const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.170',plan:'b2ce45f3'};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
function configured(t:CanonicalValue=u(12),l:CanonicalValue=u(12)){
 const b=fixture('main',0),registry=walk(decode(b.s.registry),v=>{
  if(typeof v==='boolean'||v.kind!=='record'||v.schema.typeId!==171n)return v;const id=f(v,1n);
  if(typeof id!=='boolean'&&id.kind==='typedIdentifier'&&key(id.payload)===key(text('leaf/tolerance'))){const d=rec(f(v,4n),290n);return replace(v,4n,replace(d,1n,replace(f(d,1n),2n,t)));}
  if(key(f(v,2n))===key({kind:'typedIdentifier',namespaceId:1023n,payload:text('registry/load-domain')})){const d=rec(f(v,4n),287n);return replace(v,4n,replace(d,2n,replace(f(d,2n),2n,l)));}
  return v;
 });
 return {...b,s:{...b.s,rulesVersion:PHYSICAL_DOMAIN_RULES,registrySchemaVersion:PHYSICAL_DOMAIN_REGISTRY,registry:enc(registry)}};
}
function normalized(bytes:Uint8Array){const s=rec(decode(bytes),132n),trace=items(f(s,11n),'list').map(v=>{const t=rec(v,160n);return record(t.schema,new Map([...t.fields].map(([n,v])=>[n,n===2n||n===3n?list([]):v])));});return enc(record(s.schema,new Map([...s.fields].map(([n,v])=>[n,n===2n||n===3n?list([]):n===11n?list(trace):v]))));}
it('domains385 admission and preserved boundaries',async()=>{
 const ids=[];for(const n of[1n,10n,12n,0xffffffffffffffffn]){const b=configured(u(n),u(n)),m=await prepareCharacterModel(b.s);ids.push(hash(characterModelIdentity(m)));}expect(new Set(ids).size).toBe(4);
 for(const [t,l]of [[u(0),u(12)],[u(12),u(0)],[rational(12,1),u(12)],[u(12),true]]as [CanonicalValue,CanonicalValue][])await expect(prepareCharacterModel(configured(t,l).s)).rejects.toThrow();
 const b=configured(),old=fixture('main',0);await expect(prepareCharacterModel({...b.s,rulesVersion:old.s.rulesVersion,registrySchemaVersion:old.s.registrySchemaVersion})).rejects.toThrow('topology');
 for(const kind of['loadScale','unbounded','otherLeaf']as const){
  const changed=walk(decode(b.s.registry),v=>{if(typeof v==='boolean'||v.kind!=='record')return v;
   if(kind==='loadScale'&&v.schema.typeId===287n)return replace(v,1n,u(11));
   if(kind==='unbounded'&&v.schema.typeId===288n)return record(v.schema,new Map([[1n,u(1)]]));
   if(kind==='otherLeaf'&&v.schema.typeId===171n&&key(f(v,1n))===key({kind:'typedIdentifier',namespaceId:1032n,payload:text('leaf/sensitization')})){const d=rec(f(v,4n),290n);return replace(v,4n,replace(d,1n,replace(f(d,1n),2n,u(12))));}
   return v;});await expect(prepareCharacterModel({...b.s,registry:enc(changed)})).rejects.toThrow();
 }
 put('admission',{pass:true,positive:[1,10,12,'uint64max'],identities:ids,zeroAndWrongTypes:4,oldVersionRejects:true,unrelatedFieldsReject:3});
},100000);
it('domains385 extended main correspondence and restore',async()=>{
 const x=await start(configured()),old=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M378_EVIDENCE.json','utf8'))['main-0-final'];let peer:typeof x.r|undefined,checks=0;const prefixes=[];let boundary:ReturnType<typeof pack>|undefined;
 for(let i=0;i<128;i++){const more=await x.r.settleNextInstant();if(peer){expect(await peer.settleNextInstant()).toBe(more);expect(hash(peer.save())).toBe(hash(x.r.save()));checks++;}const n=Number(x.r.snapshot().clock);prefixes.push({at:n,more,save:hash(x.r.save())});
  if(n===11&&more&&!peer){expect(hash(normalized(x.r.save()))).toBe(hash(normalized(unpack(old.boundaries['11']))));const save=x.r.save();boundary=pack(save);peer=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save}));expect(hash(peer.save())).toBe(hash(save));}
  if(!more)break;expect(i).toBeLessThan(127);
 }
 expect(checks).toBeGreaterThan(0);expect(prefixes).toHaveLength(34);expect(hash(normalized(x.r.save()))).toBe(hash(normalized(unpack(old.terminal))));expect(x.r.diagnostic()).toBeUndefined();
 put('currentMain',{pass:true,old:'M378/main-0-final',bounds:[12,12],registry:hash(x.b.s.registry),input:hash(x.b.d.orderedInputs),prefixes,boundary,restoredSuffixes:checks,terminal:pack(x.r.save()),normalization:'only Save132 and Trace160 model/run identity fields2/3'});
},560000);
it('domains385 old version exact preservation',async()=>{
 const x=await start(fixture('main',0)),old=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M378_EVIDENCE.json','utf8'))['main-0-final'];
 for(const p of old.prefixes){expect(await x.r.settleNextInstant()).toBe(p.more);expect(hash(x.r.save())).toBe(p.save);}
 expect(hash(x.r.save())).toBe(old.terminal.sha256);put('oldMain',{pass:true,version:'0.169',wholePrefixes:old.prefixes.length,terminal:hash(x.r.save())});
},560000);
