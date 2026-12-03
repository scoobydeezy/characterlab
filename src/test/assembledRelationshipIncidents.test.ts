import {it,expect,afterEach,vi} from 'vitest';
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {REL_INCIDENTS_RULES,REL_INCIDENTS_REGISTRY,REL_DIMENSIONS_RULES,REL_DIMENSIONS_REGISTRY} from '../assembled/model';
import {REL,REL_INCIDENTS,REL_DIMENSIONS,relationshipPath,relationshipHistory,relationshipIncidents} from '../assembled/relationship';
import {SOCIAL_SOURCE,personPath,personHistory} from '../assembled/social';
import {ATTACHMENT,ATTACHMENT_CUE} from '../assembled/attachment';
import {restoreAuthoritativeState,AuthoritativeState} from '../substrate/state';
import {sid} from '../assembled/skill';
import {restorePreparedCharacterRun,prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {record,typedIdentifier} from '../substrate/canonicalEncoding';
import * as traceProducer from '../substrate/trace';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const file='docs/planning/ASSEMBLED_CHARACTER_M394_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')}),unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
type Mode='main'|'noCorrection'|'noPromise'|'negativePromise'|'samePromise'|'witness'|'foreignIncident'|'hidden'|'denied'|'deniedChanged'|'unknownIntent'|'unknownControl'|'controlOnly'|'missingLink';
function fixture(mode:Mode='main'){
 const b=prior('unknown'),denied=mode.startsWith('denied'),slots=[...items(decode(b.s.registry),'list')],rel=items(slots[20],'list'),actionA=sid(1027,'definition/protocol-contact-one'),actionB=sid(1027,'definition/protocol-contact-two'),opt=(v:boolean|undefined)=>list(v===undefined?[]:[v]);
 slots[20]=list([text(REL_INCIDENTS),list(items(rel[1],'list').map(v=>{const a=items(v,'list');return list([...a,list(key(a[0])===key(b.target)?[list([text('caution'),actionA]),list([text('betrayal'),actionB])]:[])]);}))]);
 const rows=items(decode(b.d.orderedInputs),'list').filter(v=>key(items(v,'list')[2])!==key(ATTACHMENT_CUE)).map(v=>{
  const a=[...items(v,'list')],t=Number((a[0]as {value:bigint}).value);
  if(key(a[2])===key(SOCIAL_SOURCE)){
   const p=[...items(a[3],'list')];p[6]=list([text(REL),u(3),mode!=='witness',!denied,u(3)]);
   const changed=mode==='deniedChanged',correct=t===3&&!['noCorrection','controlOnly'].includes(mode),link=mode==='missingLink'&&t===3?list([]):list([u(mode==='foreignIncident'&&t===3?2:1)]),promise=mode==='noPromise'?undefined:mode==='samePromise'?(t===2?true:undefined):t===1?mode!=='negativePromise':undefined;
   const detail=list([mode==='hidden',mode==='hidden',mode==='hidden',mode==='hidden',mode==='hidden',link,opt(t===2?!changed:undefined),opt(t>=2?changed||!correct:undefined),opt(promise),opt(t===2?!changed:undefined),opt(mode==='unknownIntent'?undefined:t>=2?changed||!correct:undefined),opt(mode==='unknownControl'?undefined:t>=2?!(mode==='controlOnly'&&t===3):undefined),opt(t===1?true:undefined),!denied]);
   p.push(list([u(0),false,false,u(0),false,false,false,false,true,detail]));a[3]=list(p);
  }return list(a);
 });
 for(let t=1;t<=4;t++)rows.push(list([signed(t),u(10),ATTACHMENT_CUE,list([text(ATTACHMENT),b.target,true,true,false,true,false,list([false,false,false,list([u(1)])])]),list([])]));
 return {...b,mode,actionA,actionB,s:{...b.s,rulesVersion:REL_INCIDENTS_RULES,registrySchemaVersion:REL_INCIDENTS_REGISTRY,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}
const frac=(v:{numerator:bigint;denominator:bigint}|undefined)=>v?v.numerator+'/'+v.denominator:'unknown',tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:Pick<X,'r'>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),trace:pack(active.r.snapshot().trace)});}active=undefined;});
const normalize=(v:CanonicalValue)=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):v])));};
function safe(x:Pick<X,'r'>){const snap=x.r.snapshot(),ts=items(decode(snap.trace),'list').filter(v=>{const e=f(rec(f(rec(v,160n),4n),130n),5n);return ![SOCIAL_SOURCE,ATTACHMENT_CUE].some(t=>key(t)===key(e));});return enc(list([decode(snap.state),decode(snap.outputs),list(ts.map(normalize))]));}
for(const mode of ['main','noCorrection','noPromise','negativePromise','samePromise','witness','foreignIncident','hidden','denied','deniedChanged','unknownIntent','unknownControl','controlOnly','missingLink']as Mode[])it('relationship394 native '+mode,async()=>{
 const x=await start(fixture(mode));active=x;let restored:typeof x.r|undefined,continuation=0;const samples:Record<string,unknown>[]=[];
 for(let n=0;n<40;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));continuation++;}if(!more)break;expect(n).toBeLessThan(39);const snap=x.r.snapshot(),at=snap.clock;
  if(at>=2n&&at<=4n){const state=restoreAuthoritativeState(decode(snap.state)),out=items(decode(snap.outputs),'list'),cue=out.filter(v=>tag(v)===ATTACHMENT+'/cue').at(-1),derived=relationshipIncidents(relationshipHistory(state.read(relationshipPath(C,x.b.target)).value),personHistory(state.read(personPath(C,x.b.target)).value),cue);const reports=out.filter(v=>tag(v)==='assembled-relationship-people/0.1/appraisal').at(-1)!,row=items(reports,'list').slice(1).find(v=>key(items(v,'list')[2])===key(x.b.target))!,app=items(row,'list').find(v=>tag(v)===REL_INCIDENTS+'/appraisal')!;expect(app).toBeDefined();const values=Object.fromEntries(items(app,'list').slice(2,-1).map(v=>{const a=items(v,'list'),val=items(a[1],'list');return [(a[0]as {value:string}).value,val.length?frac(val[0]as {numerator:bigint;denominator:bigint}):'unknown'];}));samples.push({at:String(at),values,postLearning:Object.fromEntries(Object.entries(derived.values).map(([k,v])=>[k,frac(v)]))});}
  if(mode==='main'&&at===2n){restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));expect(hash(restored.save())).toBe(hash(x.r.save()));}
 }
 const snap=x.r.snapshot(),out=items(decode(snap.outputs),'list'),appraisal=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1').slice(1);
 expect(appraisal).toHaveLength(3);for(const a of appraisal)for(const task of[x.b.task,x.b.other])expect(items(items(a,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task)),'live task appraisal').toBe(true);
 const reasons=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===408n).slice(1);expect(reasons).toHaveLength(3);for(const r of reasons)expect(items(f(rec(r,408n),3n),'list').length,'live reasons').toBeGreaterThan(0);
 const at3=samples[1].values as Record<string,string>,at4=samples[2].values as Record<string,string>,unknown=['noPromise','samePromise','witness','denied','deniedChanged','unknownIntent','unknownControl'].includes(mode);
 expect(at3.betrayal).toBe(mode==='negativePromise'?'0/1':unknown?'unknown':'1/1');
 expect(at4.caution).toBe(mode==='witness'||mode.startsWith('denied')?'unknown':['noCorrection','controlOnly','missingLink','foreignIncident'].includes(mode)?'1/1':'0/1');
 expect(at4.betrayal).toBe(mode.startsWith('denied')||mode==='unknownIntent'?'unknown':['noCorrection','missingLink','foreignIncident'].includes(mode)?'1/1':'0/1');
 expect(x.r.diagnostic()).toBeUndefined();const view=safe(x);put(mode,{pass:true,samples,continuation,inputs:hash(x.b.d.orderedInputs),safe:['main','hidden','denied','deniedChanged'].includes(mode)?pack(view):{sha256:hash(view)},outputs:pack(snap.outputs),state:pack(snap.state),decisions:pack(enc(list(out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)))),reasons:pack(enc(list(reasons))),terminal:mode==='main'?pack(x.r.save()):{sha256:hash(x.r.save())}});
},560000);
