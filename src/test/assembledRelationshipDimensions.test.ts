import {it,expect,afterEach} from 'vitest';
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {REL_DIMENSIONS_RULES,REL_DIMENSIONS_REGISTRY} from '../assembled/model';
import {REL,REL_DIMENSIONS,relationshipPath,relationshipHistory,relationshipDimensions} from '../assembled/relationship';
import {SOCIAL_SOURCE,personPath,personHistory} from '../assembled/social';
import {ATTACHMENT,ATTACHMENT_CUE} from '../assembled/attachment';
import {restoreAuthoritativeState} from '../substrate/state';
import {sid} from '../assembled/skill';
import {restorePreparedCharacterRun} from '../assembled/character';
import {record} from '../substrate/canonicalEncoding';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const file='docs/planning/ASSEMBLED_CHARACTER_M393_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
type Mode='main'|'giftGone'|'taskGood'|'broken'|'calm'|'witness'|'denied'|'hidden'|'noCue';
function fixture(mode:Mode='main'){
 const b=prior('unknown'),slots=[...items(decode(b.s.registry),'list')],rel=items(slots[20],'list'),actionA=sid(1027,'definition/protocol-contact-one'),actionB=sid(1027,'definition/protocol-contact-two');
 slots[20]=list([text(REL_DIMENSIONS),list(items(rel[1],'list').map(v=>{const a=items(v,'list');return list([...a,list(key(a[0])===key(b.target)?[list([text('affection'),actionA]),list([text('respect'),actionB])]:[])]);}))]);
 const rows=items(decode(b.d.orderedInputs),'list').filter(v=>key(items(v,'list')[2])!==key(ATTACHMENT_CUE)).map(v=>{
  const a=[...items(v,'list')],t=Number((a[0]as {value:bigint}).value);if(key(a[2])===key(SOCIAL_SOURCE)){
   const p=[...items(a[3],'list')];p[6]=list([text(REL),u(3),mode!=='witness',mode!=='denied',u(3)]);
   p.push(list([u(mode==='hidden'?0:2),mode==='hidden',mode!=='hidden',u(mode==='giftGone'?0:2),true,mode==='taskGood',true,mode!=='broken',t<=2&&mode!=='denied']));a[3]=list(p);
  }return list(a);
 });
 for(let t=1;t<=4;t++)rows.push(list([signed(t),u(10),ATTACHMENT_CUE,list([text(ATTACHMENT),b.target,true,true,false,true,false,list([mode!=='hidden',mode!=='calm',mode!=='noCue'&&mode!=='denied'])]),list([])]));
 return {...b,mode,actionA,actionB,s:{...b.s,rulesVersion:REL_DIMENSIONS_RULES,registrySchemaVersion:REL_DIMENSIONS_REGISTRY,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}
const frac=(v:{numerator:bigint;denominator:bigint}|undefined)=>v?v.numerator+'/'+v.denominator:'unknown',tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
const lists=(v:CanonicalValue,t:string):CanonicalValue[][]=>typeof v!=='boolean'&&v.kind==='list'?[...(tag(v)===t?[[...v.items]]:[]),...v.items.flatMap(x=>lists(x,t))]:[];
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:X|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,terminal:pack(active.r.save()),state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),trace:pack(active.r.snapshot().trace)});}active=undefined;});
const normalize=(v:CanonicalValue)=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):v])));};
function safe(x:X){const snap=x.r.snapshot(),ts=items(decode(snap.trace),'list').filter(v=>{const e=f(rec(f(rec(v,160n),4n),130n),5n);return ![SOCIAL_SOURCE,ATTACHMENT_CUE].some(t=>key(t)===key(e));});return enc(list([decode(snap.state),decode(snap.outputs),list(ts.map(normalize))]));}
for(const mode of ['main','giftGone','taskGood','broken','calm','witness','denied','hidden','noCue']as Mode[])it('relationship393 native '+mode,async()=>{
 const x=await start(fixture(mode));active=x;let restored:typeof x.r|undefined,continuation=0;const samples:unknown[]=[];
 for(let n=0;n<40;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));continuation++;}if(!more)break;expect(n).toBeLessThan(39);const snap=x.r.snapshot(),at=snap.clock;
  if(at===3n||at===4n){const state=restoreAuthoritativeState(decode(snap.state)),out=items(decode(snap.outputs),'list'),cues=out.filter(v=>tag(v)===ATTACHMENT+'/cue'),cue=cues.at(-1),lenses=relationshipDimensions(relationshipHistory(state.read(relationshipPath(C,x.b.target)).value),personHistory(state.read(personPath(C,x.b.target)).value),cue);samples.push({at:String(at),lenses:Object.fromEntries(Object.entries(lenses.values).map(([k,v])=>[k,frac(v)]))});}
  if(mode==='main'&&at===2n){restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));expect(hash(restored.save())).toBe(hash(x.r.save()));}
 }
 const snap=x.r.snapshot(),out=items(decode(snap.outputs),'list'),derived=lists(decode(snap.outputs),REL_DIMENSIONS+'/appraisal'),receiving=lists(decode(snap.outputs),REL_DIMENSIONS+'/receiving'),state=restoreAuthoritativeState(decode(snap.state));
 const at3=(samples[0]as {lenses:Record<string,string>}).lenses,expected=mode==='denied'?['unknown','unknown','unknown','unknown']:mode==='witness'?['unknown','0/1','unknown','0/1']:[mode==='giftGone'?'0/1':'1/1',mode==='taskGood'?'1/1':'0/1',mode==='broken'?'0/1':'1/1',mode==='noCue'?'unknown':mode==='calm'?'1/1':'0/1'];
 expect(Object.values(at3)).toEqual(expected);expect(receiving.length).toBeGreaterThan(0);
 const appraisal=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1').slice(1);expect(appraisal).toHaveLength(3);for(const a of appraisal)for(const task of[x.b.task,x.b.other])expect(items(items(a,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task)),'live task appraisal').toBe(true);
 const reasons=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===408n).slice(1);expect(reasons).toHaveLength(3);for(const r of reasons)expect(items(f(rec(r,408n),3n),'list').length,'live reasons').toBeGreaterThan(0);
 expect(x.r.diagnostic()).toBeUndefined();put(mode,{pass:true,samples,continuation,own:pack(enc(state.read(relationshipPath(C,x.b.target)).value??list([]))),person:pack(enc(state.read(personPath(C,x.b.target)).value??list([]))),derived:pack(enc(list(derived.map(list)))),receiving:pack(enc(list(receiving.map(list)))),decisions:pack(enc(list(out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)))),reasons:pack(enc(list(reasons))),safe:pack(safe(x)),terminal:pack(x.r.save())});
},560000);
