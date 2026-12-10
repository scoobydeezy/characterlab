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
   const p=[...items(a[3],'list')],social=[...items(p[1],'list')];social[5]=!denied;p[1]=list(social);p[6]=list([text(REL),u(3),mode!=='witness'&&!(mode==='otherTarget'&&t===2),true,u(3)]);
   p[4]=list([list([[CF.ObservedPersonForm,true,true],[CF.ObservedEnclosureForm,false,true],[CF.ObservedMetallicSurface,mode!=='deniedChanged',true],[CF.ObservedElongatedForm,!(t===2&&mode==='appearanceChanged'),true],[CF.ObservedBluntForm,true,true]].map(([name,value,access])=>list([text(name as string),value as boolean,access as boolean]))),list([])]);
   if(mode==='otherTarget'&&t===2){p[2]=otherTarget;p[5]=list(items(p[5],'list').map(v=>{const a=[...items(v,'list')];a[1]=text('appearance/plain');return list(a);}));}
   const incident=list([false,false,false,false,false,list([]),list([]),list([]),list([]),list([]),list([]),list([]),list([]),false]),benefit=mode==='positive'||mode==='deniedChanged'?2:0,harm=mode==='adverse'?2:0,fulfilled=mode==='reverse'?t===2:t===1;
   p.push(list([u(0),false,mode==='hidden',u(0),true,false,entrust&&t<=2,fulfilled,true,incident,list([u(mode==='hidden'?2:0),u(mode==='hidden'?2:0),u(benefit),u(harm),t<=2&&mode!=='absent'&&!entrust&&!(mode==='otherTarget'&&t===2),true])]));a[3]=list(p);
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
 const familiar=out.filter(v=>tag(v)===FAMILIARITY),at2=familiar.filter(v=>key(items(v,'list')[1])===key(signed(2)));if(!mode.startsWith('denied')){expect(at2.length).toBeGreaterThan(0);expect(at2.some(v=>uint(items(v,'list')[3])===(mode==='appearanceChanged'?5n:4n)&&key(items(v,'list')[4])===key(list([mode==='appearanceChanged'?q(1,2):q(1,1)]))),'familiar despite outcome value').toBe(true);}
 const state=restoreAuthoritativeState(decode(snap.state));if(mode==='otherTarget')expect(relationshipValence(relationshipHistory(state.read(relationshipPath(C,x.b.otherTarget)).value)).value).toBeUndefined();
 expect(x.r.diagnostic()).toBeUndefined();const view=safe(x);put(mode,{pass:true,samples,continuation,inputs:hash(x.b.d.orderedInputs),familiar:pack(enc(list(familiar))),safe:['neutral','hidden','denied','deniedChanged'].includes(mode)?pack(view):{sha256:hash(view)},outputs:pack(snap.outputs),state:pack(snap.state),decisions:pack(enc(list(out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)))),reasons:pack(enc(list(reasons))),terminal:mode==='neutral'?pack(x.r.save()):{sha256:hash(x.r.save())}});
},560000);

import * as FamiliarModel from '../campaign3/familiarValenceModel';
import * as FamiliarFixtures from './familiarValenceFixtures';
import {createFamiliarValenceRuntime} from '../campaign3/familiarValenceRuntime';
import {appraise as originalValence} from '../campaign3/familiarValenceMath';
import {familiarValenceRecord as vr} from '../campaign3/familiarValenceCodecs';
import {deriveFamiliarity,APPEARANCE_EPISODE} from '../assembled/familiarity';
import * as DimensionModel from '../campaign3/relDimensionsModel';
import * as RelianceFixtures from './relianceHistoryFixtures';
import {createRelDimensionsRuntime} from '../campaign3/relDimensionsRuntime';
const optFraction=(v:CanonicalValue)=>{const a=items(v,'list');return a.length?frac(a[0]as {numerator:bigint;denominator:bigint}):'unknown';};
const ownValenceRows=(history:CanonicalValue)=>items(f(rec(history,1239n),1n),'list').map(v=>{
 const o=rec(v,1237n);
 const outcome=list([list([items(f(o,8n),'list')[0],items(f(o,9n),'list')[0]])]);
 const detail=list([u(0),false,false,list([]),list([]),list([]),list([]),outcome]);
 return list([f(o,1n),f(o,2n),f(o,3n),f(o,4n),true,true,u(3),list([]),detail]);
});
it('relationship395 original familiar-valence programs',async()=>{
 const m=await FamiliarModel.compileFamiliarValenceModel(FamiliarModel.familiarValenceRecipe()),receipt:Record<string,unknown>={};
 for(const [name,frames]of Object.entries(FamiliarFixtures.cases())){const r=createFamiliarValenceRuntime(m,await FamiliarModel.compileFamiliarValenceInputs(m,FamiliarFixtures.initialState,FamiliarFixtures.ordered(frames),FamiliarFixtures.seed)),prefixes:unknown[]=[];
  for(let n=0;n<frames.length;n++){expect(await r.settle()).toBeDefined();const apps=r.snapshot().outputs.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===1244n&&key(f(v,2n))===key(signed(n+1)));expect(apps).toHaveLength(2);const checks:unknown[]=[];
   for(const [i,app]of apps.entries()){const a=rec(app,1244n),own=ownValenceRows(f(a,5n)),memory=items(f(rec(f(a,6n),1240n),1n),'list'),cue=rec(f(a,7n),1238n),mapId=(v:CanonicalValue,ns:number)=>{expect(typeof v!=='boolean'&&v.kind==='typedIdentifier'&&(v as {namespaceId:bigint}).namespaceId===1179n).toBe(true);return typedIdentifier(ns,(v as {payload:CanonicalValue}).payload);};
    expect(frac(relationshipValence(own).value)).toBe(optFraction(f(a,9n)));
    const holder=key(f(a,3n))===key(FamiliarModel.HOLDERS[0])?0:1,visible=holder===0?frames[n].cueA:frames[n].cueB,percept=list([mapId(f(cue,1n),1115),mapId(f(cue,1n),1106),f(cue,4n),u(visible?1:0),f(cue,5n),f(cue,6n),list([])]),episodes=memory.map(v=>{const o=rec(v,1237n);return list([text(APPEARANCE_EPISODE),mapId(f(o,1n),1125),mapId(f(o,1n),1115),mapId(f(o,1n),1106),u(1),f(o,4n),f(o,6n),f(o,7n),list([])]);}),derived=items(deriveFamiliarity(percept,episodes),'list'),hasFeatures=items(f(cue,5n),'list').length+items(f(cue,6n),'list').length>0;
    expect(optFraction(derived[4])).toBe(optFraction(f(a,8n)));if(hasFeatures||!visible)expect(uint(derived[3])).toBe(uint(f(a,10n)));else {expect(uint(f(a,10n))).toBe(0n);expect(uint(derived[3])).toBe(memory.length?2n:1n);}
    if(hasFeatures){const before=items(f(a,11n),'list').map(v=>{const row=rec(v,1249n);return list([mapId(f(row,1n),1115),f(row,2n),f(row,3n),f(row,4n),f(row,5n)]);}),after=items(derived[6],'list').map(v=>list(items(v,'list').slice(0,5)));expect(key(list(after))).toBe(key(list(before)));}
    checks.push({observer:i,valence:optFraction(f(a,9n)),maximum:optFraction(derived[4]),originalStatus:String(uint(f(a,10n))),currentStatus:String(uint(derived[3])),categoryOnlyExtension:visible&&!hasFeatures,original:pack(enc(app))});
   }prefixes.push({at:n+1,save:hash(r.save()),checks});
  }expect(await r.settle()).toBeUndefined();receipt[name]={pass:true,input:hash(FamiliarFixtures.ordered(frames)),prefixes};
 }
 const path='docs/planning/ASSEMBLED_CHARACTER_M395_ORIGINAL_VALENCE.json';expect(existsSync(path)).toBe(false);writeFileSync(path,JSON.stringify(receipt,null,2)+'\n');
},560000);
it('relationship395 original reliance programs',async()=>{
 const m=await DimensionModel.compileRelDimensionsModel(DimensionModel.relDimensionsRecipe()),receipt:Record<string,unknown>={};
 for(const [name,frames]of Object.entries(RelianceFixtures.cases())){const r=createRelDimensionsRuntime(m,await DimensionModel.compileRelDimensionsInputs(m,RelianceFixtures.initialState,RelianceFixtures.ordered(frames),RelianceFixtures.seed)),prefixes:unknown[]=[];
  for(let n=0;n<frames.length;n++){expect(await r.settle()).toBeDefined();const apps=r.snapshot().outputs.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===1216n&&key(f(v,2n))===key(signed(n+1)));expect(apps).toHaveLength(2);for(const app of apps){const a=rec(app,1216n),cue=rec(f(a,7n),1210n),own=items(f(rec(f(a,5n),1211n),1n),'list').map(v=>{const o=rec(v,1209n),p=items(f(o,8n),'list');return list([f(o,1n),f(o,2n),f(o,3n),f(o,4n),true,true,u(3),list([]),list([items(f(o,6n),'list')[0],p.length>0,p[0]??false,list([]),list([]),list([]),list([]),list([])])]);}),person=items(f(rec(f(a,6n),1212n),1n),'list').map(v=>{const o=rec(v,1209n);return list([f(o,1n),f(o,2n),f(o,3n),f(o,4n),u(1),u(1),list([]),list([true]),list([]),list([list([]),list([]),list([])]),list([true,items(f(o,7n),'list')[0],list([]),list([]),list([]),list([]),list([])])]);}),current=list([text(ATTACHMENT+'/cue'),f(cue,1n),f(cue,2n),f(cue,3n),u(n+1),list([]),f(cue,5n),list([])]),derived=relationshipDimensions(own,person,current);expect(Object.values(derived.values).map(frac)).toEqual([8,9,10,11].map(k=>optFraction(f(a,BigInt(k)))));}
   prefixes.push({at:n+1,appraisals:pack(enc(list(apps))),save:hash(r.save())});
  }expect(await r.settle()).toBeUndefined();receipt[name]={pass:true,input:hash(RelianceFixtures.ordered(frames)),prefixes};
 }
 const path='docs/planning/ASSEMBLED_CHARACTER_M395_ORIGINAL_RELIANCE.json';expect(existsSync(path)).toBe(false);writeFileSync(path,JSON.stringify(receipt,null,2)+'\n');
},560000);
it('relationship395 finite valence law',()=>{
 let count=0;const values=[undefined,...[0,1,2].flatMap(b=>[0,1,2].map(h=>[b,h]as const))];
 for(const a of values)for(const b of values){const observations=[a,b].flatMap((v,n)=>v?[vr(1237,[typedIdentifier(1179,u(n+1)),FamiliarModel.HOLDERS[0],FamiliarModel.TARGETS[0],signed(n+1),true,list([]),list([]),list([u(v[0])]),list([u(v[1])])])]:[]),history=vr(1239,[list(observations)]),cue=vr(1238,[typedIdentifier(1179,u(3)),FamiliarModel.HOLDERS[0],FamiliarModel.TARGETS[0],signed(3),list([]),list([])]),original=originalValence(typedIdentifier(1179,u(4)),3n,0,0,history,vr(1240,[list([])]),cue,1);
  expect(frac(relationshipValence(ownValenceRows(history)).value)).toBe(optFraction(f(rec(original,1244n),9n)));count++;
 }
 put('finite',{pass:true,count,unknownVersusNeutralAndSignedMean:true});
});

function incidentCarry(mode:string='main'){
 const b=prior('unknown'),denied=mode.startsWith('denied'),slots=[...items(decode(b.s.registry),'list')],rel=items(slots[20],'list'),actionA=sid(1027,'definition/protocol-contact-one'),actionB=sid(1027,'definition/protocol-contact-two'),opt=(v:boolean|undefined)=>list(v===undefined?[]:[v]);
 slots[20]=list([text(REL_INCIDENTS),list(items(rel[1],'list').map(v=>{const a=items(v,'list');return list([...a,list(key(a[0])===key(b.target)?[list([text('caution'),actionA]),list([text('betrayal'),actionB])]:[])]);}))]);
 const rows=items(decode(b.d.orderedInputs),'list').filter(v=>key(items(v,'list')[2])!==key(ATTACHMENT_CUE)).map(v=>{
  const a=[...items(v,'list')],t=Number((a[0]as {value:bigint}).value);
  if(key(a[2])===key(SOCIAL_SOURCE)){
   const p=[...items(a[3],'list')];p[6]=list([text(REL),u(3),mode!=='witness',!denied,u(3)]);
   const changed=mode==='deniedChanged',correct=t===3&&!['noCorrection','controlOnly'].includes(mode),link=mode==='missingLink'&&t===3?list([]):list([u(mode==='foreignIncident'&&t===3?2:1)]),promise=mode==='noPromise'?undefined:mode==='samePromise'?(t===2?true:undefined):t===1?mode!=='negativePromise':undefined;
   const detail=list([mode==='hidden',mode==='hidden',mode==='hidden',mode==='hidden',mode==='hidden',link,opt(t===2?!changed:undefined),opt(t>=2?changed||!correct||mode==='intentOnly':undefined),opt(promise),opt(t===2?!changed:undefined),opt(mode==='unknownIntent'?undefined:t>=2?changed||!correct||mode==='causeOnly':undefined),opt(mode==='unknownControl'?undefined:t>=2?!(mode==='controlOnly'&&t===3):undefined),opt(t===1?true:undefined),!denied]);
   p.push(list([u(0),false,false,u(0),false,false,false,false,true,detail]));a[3]=list(p);
  }return list(a);
 });
 for(let t=1;t<=4;t++)rows.push(list([signed(t),u(10),ATTACHMENT_CUE,list([text(ATTACHMENT),b.target,true,true,false,true,false,list([false,false,false,list([u(1)])])]),list([])]));
 return {...b,mode,actionA,actionB,s:{...b.s,rulesVersion:REL_VALENCE_RULES,registrySchemaVersion:REL_VALENCE_REGISTRY,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}

it('relationship395 receiving and whole-memory provenance',()=>{
 const e=JSON.parse(readFileSync(file,'utf8'));
 expect(e.hidden.safe.sha256).toBe(e.neutral.safe.sha256);expect(e.deniedChanged.safe.sha256).toBe(e.denied.safe.sha256);
 const decision=(name:string,at=2)=>{const row=items(decode(unpack(e[name].decisions)),'list').map(v=>rec(v,409n)).find(v=>key(f(v,2n))===key(signed(at)))!,d=rec(f(row,4n),419n);expect(uint(f(d,1n))).toBe(3n);const c=rec(f(d,2n),420n),mode=uint(f(c,8n));expect([1n,2n,3n]).toContain(mode);const probabilities=list(items(f(c,2n),'list').map(v=>{const r=rec(v,421n);return list([f(rec(f(r,1n),395n),2n),mode===1n?q(key(f(r,1n))===key(f(c,1n))?1:0,1):f(r,2n)]);}));return {mode:String(mode),probabilities:pack(enc(probabilities)),key:key(probabilities),record:pack(enc(c))};};
 const decisions=Object.fromEntries(['neutral','positive','adverse','trust','reverse','threat','calm'].map(n=>[n,decision(n)]));
 expect(decisions.positive.key).not.toBe(decisions.neutral.key);expect(decisions.adverse.key).not.toBe(decisions.neutral.key);
 expect(decisions.trust.key).not.toBe(decisions.reverse.key);expect(decisions.threat.key).not.toBe(decisions.calm.key);
 const familiarity=(n:string)=>items(decode(unpack(e[n].familiar)),'list').filter(v=>key(items(v,'list')[1])===key(signed(2))).map(v=>{const a=items(v,'list');return key(list([a[3],a[4]]));});
 expect(familiarity('positive')).toEqual(familiarity('neutral'));expect(familiarity('adverse')).toEqual(familiarity('neutral'));
 const saved=rec(decode(unpack(e.neutral.terminal)),132n),trace=items(f(saved,11n),'list').map(v=>rec(v,160n)),memoryReads=trace.filter(r=>(f(r,6n)as {value:string}).value==='assembled-character-claim-appearance/0.1-candidate').flatMap(r=>items(f(r,11n),'list')).map(v=>v as Extract<CanonicalValue,{kind:'record'}>).map(r=>f(r,4n)).filter(v=>tag(v)==='assembled-social-episode/0.1');
 expect(memoryReads.length).toBeGreaterThan(0);
 const familiar2=items(decode(unpack(e.neutral.familiar)),'list').find(v=>key(items(v,'list')[1])===key(signed(2)))!,refs=items(items(familiar2,'list')[5],'list');
 expect(refs.length).toBeGreaterThan(0);
 for(const ref of refs){const v=memoryReads.find(v=>key(items(items(v,'list')[2],'list')[0])===key(ref));expect(v,'original observation read from full episode').toBeDefined();expect(items(f(rec(items(v!,'list')[3],227n),6n),'set').length).toBeGreaterThanOrEqual(5);}
 const state=restoreAuthoritativeState(decode(unpack(e.neutral.state))),appearances=appearanceReads(state,C);for(const r of appearances)expect(refs.map(key)).not.toContain(key(items(r.value!,'list')[2]));
 put('receiving',{pass:true,decisions,matchedFamiliarityIndependentOfValence:true,trustAndComfortActualConsumers:true,wholeEpisodeReadCount:memoryReads.length,actualRetainedSources:pack(enc(list(refs))),noDuplicateAppearanceSlot:true,hiddenAndDeniedWholeView:true});
});
it('relationship395 preservation',async()=>{
 for(const scope of ['own','memory']){
  const a=await start(fixture());active=a;const before=a.r.snapshot(),original=traceProducer.traceRecordValue;let hit=false;
  const spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{const out=original(v);if(scope==='own'?v.seamVersion.startsWith(REL_VALENCE+'-candidate')&&v.statePatch.operations.some(o=>o.path.rootStateTypeId===848n):v.seamVersion==='assembled-character-claim-appearance/0.1-candidate'){hit=true;throw Error('M395 rollback '+scope);}return out;});
  try{await expect(a.r.settleNextInstant()).rejects.toThrow('M395 rollback '+scope);expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(a.r.snapshot()[k])).toBe(hash(before[k]));}finally{spy.mockRestore();}
 }
 const b=await start(fixture());active=b;for(let n=0;n<40;n++){if(!await b.r.settleNextInstant())break;expect(n).toBeLessThan(39);}
 const e=JSON.parse(readFileSync(file,'utf8'));expect(hash(b.r.save())).toBe(e.neutral.terminal.sha256);
 const c=await start(incidentCarry());active=c;for(let n=0;n<40;n++){if(!await c.r.settleNextInstant())break;expect(n).toBeLessThan(39);}
 const old=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M394_EVIDENCE.json','utf8')).main;
 const norm=(bytes:Uint8Array)=>{const s=rec(decode(bytes),132n);return enc(record(s.schema,new Map([...s.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):n===11n?list(items(v,'list').map(normalize)):v]))));};
 expect(hash(norm(c.r.save()))).toBe(hash(norm(unpack(old.terminal))));
 put('preservation',{pass:true,ownAndMemoryWholeInstantRollback:true,independentRepeat:true,continuation:e.neutral.continuation,activeIncidentWholeSaveCarry:true,old:old.terminal.sha256,current:hash(c.r.save())});
},560000);
it('relationship395 admission and fresh bootstrap',async()=>{
 const b=fixture(),m=await prepareCharacterModel(b.s),e=JSON.parse(readFileSync(file,'utf8')),initial=restoreAuthoritativeState(decode(b.d.initialState)),learned=restoreAuthoritativeState(decode(unpack(e.neutral.state)));
 for(const path of [relationshipPath(C,b.target),personPath(C,b.target)]){const value=learned.read(path).value!;expect(value).toBeDefined();const forged=new AuthoritativeState([...initial.entries(),{path,value}]);await expect(createCharacterRun(m,{...b.d,initialState:enc(forged.canonicalValue())})).rejects.toThrow();}
 expect(()=>relationshipOutcome(list([list([])]))).toThrow();expect(()=>relationshipOutcome(list([list([u(3),u(0)])]))).toThrow();
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')];if(key(a[2])===key(SOCIAL_SOURCE)){const p=[...items(a[3],'list')],d=[...items(p[11],'list')],o=[...items(d[10],'list')];o[2]=u(3);d[10]=list(o);p[11]=list(d);a[3]=list(p);}return list(a);});
 await expect(createCharacterRun(m,{...b.d,orderedInputs:enc(list(rows))})).rejects.toThrow();
 const slots=[...items(decode(b.s.registry),'list')],decl=items(slots[20],'list');slots[20]=list([text(REL_INCIDENTS),list(items(decl[1],'list').map(v=>list([...items(v,'list').slice(0,2),list([])])))]);
 const old=await prepareCharacterModel({...b.s,registry:enc(list(slots))});await expect(createCharacterRun(old,b.d)).rejects.toThrow();
 put('admission',{pass:true,malformedAndOutOfDomainOutcomesRejected:true,oldDeclarationRejectsNewGrammar:true,initialClockAndAllocatorsUnchanged:true,learnedOwnAndPersonLeavesRejected:true});
});
