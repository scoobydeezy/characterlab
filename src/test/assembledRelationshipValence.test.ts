import {it,expect,afterEach,vi} from 'vitest';
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {REL_VALENCE_RULES,REL_VALENCE_REGISTRY} from '../assembled/model';
import {REL,REL_VALENCE,REL_INCIDENTS,relationshipPath,relationshipHistory,relationshipValence,relationshipDimensions,relationshipOutcome} from '../assembled/relationship';
import {SOCIAL_SOURCE,personPath,personHistory} from '../assembled/social';
import {ATTACHMENT,ATTACHMENT_CUE} from '../assembled/attachment';
import {FAMILIARITY,appearanceReads} from '../assembled/familiarity';
import {PerceptualFeatureId as CF} from '../semanticBinding/perceptualClassification';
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
const file='docs/planning/ASSEMBLED_CHARACTER_M395_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')}),unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
type Mode='neutral'|'positive'|'adverse'|'appearanceChanged'|'otherTarget'|'witness'|'absent'|'hidden'|'denied'|'deniedChanged'|'trust'|'reverse'|'threat'|'calm';
export function fixture(mode:Mode='neutral'){
 const b=prior('unknown'),denied=mode.startsWith('denied'),entrust=['trust','reverse','threat','calm'].includes(mode),slots=[...items(decode(b.s.registry),'list')],rel=items(slots[20],'list'),otherTarget=items(items(rel[1],'list').find(v=>key(items(v,'list')[0])!==key(b.target))!,'list')[0],actionA=sid(1027,'definition/protocol-contact-one'),actionB=sid(1027,'definition/protocol-contact-two');
 slots[20]=list([text(REL_VALENCE),list(items(rel[1],'list').map(v=>{const a=items(v,'list');return list([...a,list(key(a[0])===key(b.target)?entrust?[list([text('trust'),actionA]),list([text('comfort'),actionB])]:[list([text('valence'),actionA])]:[])]);}))]);
 const rows=items(decode(b.d.orderedInputs),'list').filter(v=>key(items(v,'list')[2])!==key(ATTACHMENT_CUE)).map(v=>{
  const a=[...items(v,'list')],t=Number((a[0]as {value:bigint}).value);
  if(key(a[2])===key(SOCIAL_SOURCE)){
   const p=[...items(a[3],'list')],social=[...items(p[1],'list')];social[5]=!denied;p[1]=list(social);p[6]=list([text(REL),u(3),mode!=='witness',true,u(3)]);
   p[4]=list([list([[CF.ObservedPersonForm,true,true],[CF.ObservedEnclosureForm,false,true],[CF.ObservedMetallicSurface,mode!=='deniedChanged',true],[CF.ObservedElongatedForm,!(t===3&&mode==='appearanceChanged'),true],[CF.ObservedBluntForm,true,true]].map(([name,value,access])=>list([text(name as string),value as boolean,access as boolean]))),list([])]);
   if(mode==='otherTarget'&&t===3){p[2]=otherTarget;p[5]=list(items(p[5],'list').map(v=>{const a=[...items(v,'list')];a[1]=text('appearance/plain');return list(a);}));}
   const incident=list([false,false,false,false,false,list([]),list([]),list([]),list([]),list([]),list([]),list([]),list([]),false]),benefit=mode==='positive'||mode==='deniedChanged'?2:0,harm=mode==='adverse'?2:0,fulfilled=mode==='reverse'?t===2:t===1;
   p.push(list([u(0),false,mode==='hidden',u(0),true,false,entrust&&t<=2,fulfilled,true,incident,list([u(mode==='hidden'?2:0),u(mode==='hidden'?2:0),u(benefit),u(harm),t<=2&&mode!=='absent'&&!entrust,true])]));a[3]=list(p);
  }return list(a);
 });
 for(let t=1;t<=4;t++)rows.push(list([signed(t),u(10),ATTACHMENT_CUE,list([text(ATTACHMENT),b.target,true,true,false,true,false,list([mode==='hidden',mode!=='calm',['threat','calm'].includes(mode),list([])])]),list([])]));
 return {...b,mode,entrust,otherTarget,actionA,actionB,s:{...b.s,rulesVersion:REL_VALENCE_RULES,registrySchemaVersion:REL_VALENCE_REGISTRY,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}
const frac=(v:{numerator:bigint;denominator:bigint}|undefined)=>v?v.numerator+'/'+v.denominator:'unknown',tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:Pick<X,'r'>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),trace:pack(active.r.snapshot().trace)});}active=undefined;});
const normalize=(v:CanonicalValue)=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):v])));};
function safe(x:Pick<X,'r'>){const snap=x.r.snapshot(),ts=items(decode(snap.trace),'list').filter(v=>{const e=f(rec(f(rec(v,160n),4n),130n),5n);return ![SOCIAL_SOURCE,ATTACHMENT_CUE].some(t=>key(t)===key(e));});return enc(list([decode(snap.state),decode(snap.outputs),list(ts.map(normalize))]));}
for(const mode of ['neutral','positive','adverse','appearanceChanged','otherTarget','witness','absent','hidden','denied','deniedChanged','trust','reverse','threat','calm']as Mode[])it('relationship395 native '+mode,async()=>{
 const x=await start(fixture(mode));active=x;let restored:typeof x.r|undefined,continuation=0;const samples:Record<string,unknown>[]=[];
 for(let n=0;n<40;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));continuation++;}if(!more)break;expect(n).toBeLessThan(39);const snap=x.r.snapshot(),at=snap.clock;
  if(at>=2n&&at<=4n){const out=items(decode(snap.outputs),'list'),reports=out.filter(v=>tag(v)==='assembled-relationship-people/0.1/appraisal').at(-1)!,row=items(reports,'list').slice(1).find(v=>key(items(v,'list')[2])===key(x.b.target))!,vs=items(items(row,'list').find(v=>tag(v)===REL_VALENCE+'/appraisal')!,'list'),dim=items(items(row,'list').find(v=>tag(v)==='assembled-relationship-dimensions/0.1/appraisal')!,'list').slice(1),val=items(vs[1],'list');
   samples.push({at:String(at),valence:val.length?frac(val[0]as {numerator:bigint;denominator:bigint}):'unknown',dimensions:Object.fromEntries(dim.map(v=>{const a=items(v,'list'),value=items(a[1],'list');return [(a[0]as {value:string}).value,value.length?frac(value[0]as {numerator:bigint;denominator:bigint}):'unknown'];}))});
  }
  if(mode==='neutral'&&at===2n){restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));expect(hash(restored.save())).toBe(hash(x.r.save()));}
 }
 const snap=x.r.snapshot(),out=items(decode(snap.outputs),'list'),appraisal=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1').slice(1);
 expect(appraisal).toHaveLength(3);for(const a of appraisal)for(const task of[x.b.task,x.b.other])expect(items(items(a,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task)),'live task appraisal').toBe(true);
 const reasons=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===408n).slice(1);expect(reasons).toHaveLength(3);for(const r of reasons)expect(items(f(rec(r,408n),3n),'list').length,'live reasons').toBeGreaterThan(0);
 const unknown=x.b.entrust||['witness','absent','denied','deniedChanged'].includes(mode);expect(samples.every(s=>s.valence===(unknown?'unknown':mode==='positive'?'1/1':mode==='adverse'?'-1/1':'0/1'))).toBe(true);
 if(x.b.entrust){expect(samples.map(s=>(s.dimensions as Record<string,string>).trust)).toEqual([mode==='reverse'?'0/1':'1/1','1/2','1/2']);expect(samples.every(s=>(s.dimensions as Record<string,string>).comfort===(mode==='threat'?'0/1':mode==='calm'?'1/1':'unknown'))).toBe(true);}
 const familiar=out.filter(v=>tag(v)===FAMILIARITY),at2=familiar.filter(v=>key(items(v,'list')[1])===key(signed(2)));if(!mode.startsWith('denied')){expect(at2.length).toBeGreaterThan(0);expect(at2.some(v=>uint(items(v,'list')[3])===4n&&key(items(v,'list')[4])===key(list([q(1,1)]))),'familiar despite outcome value').toBe(true);}
 const state=restoreAuthoritativeState(decode(snap.state));if(mode==='otherTarget')expect(relationshipValence(relationshipHistory(state.read(relationshipPath(C,x.b.otherTarget)).value)).value).toBeUndefined();
 expect(x.r.diagnostic()).toBeUndefined();const view=safe(x);put(mode,{pass:true,samples,continuation,inputs:hash(x.b.d.orderedInputs),familiar:pack(enc(list(familiar))),safe:['neutral','hidden','denied','deniedChanged'].includes(mode)?pack(view):{sha256:hash(view)},outputs:pack(snap.outputs),state:pack(snap.state),decisions:pack(enc(list(out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)))),reasons:pack(enc(list(reasons))),terminal:mode==='neutral'?pack(x.r.save()):{sha256:hash(x.r.save())}});
},560000);
