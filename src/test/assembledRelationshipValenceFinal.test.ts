/** M491: M395 familiarity, valence and reliance on final0.186 (version-only receiver) and correspondence491 with accepted M395.
 * Generated from assembledRelationshipValence.test.ts; original programs/finite law stay historical. */
import {it,expect,afterEach,vi} from 'vitest';
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {REL_VALENCE_RULES,REL_VALENCE_REGISTRY,ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY} from '../assembled/model';
import {RELIEF} from '../assembled/relief';
import {PERSON_INFERENCE_KNOWLEDGE} from '../assembled/personInference';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
import {FORMATION_REASONS} from '../assembled/formation';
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
const file='docs/planning/ASSEMBLED_CHARACTER_M491_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')}),unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',production:'063bdd726b',plan:'418d4313'};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
type Mode='neutral'|'positive'|'adverse'|'appearanceChanged'|'otherTarget'|'witness'|'absent'|'hidden'|'denied'|'deniedChanged'|'trust'|'reverse'|'threat'|'calm';
function fixture395(mode:Mode='neutral'){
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

// M491 final receiver: the exact M395 fixture (0.176); only rules/registry identity moves to0.186.
function receive<B extends {s:{rulesVersion:string;registrySchemaVersion:string;registry:Uint8Array;parameters:Uint8Array;content:Uint8Array};d:{initialState:Uint8Array;orderedInputs:Uint8Array;runSeed:unknown}}>(old:B,declaration=REL_VALENCE){
 const slots=items(decode(old.s.registry),'list');
 expect(old.s.rulesVersion).toBe(REL_VALENCE_RULES);expect(old.s.registrySchemaVersion).toBe(REL_VALENCE_REGISTRY);expect(slots).toHaveLength(65);
 expect(key(slots[63])).toBe(key(list([text(RELIEF),list([])])));expect(key(items(slots[64],'list')[0])).toBe(key(text(PERSON_INFERENCE_KNOWLEDGE)));
 expect(key(items(slots[20],'list')[0])).toBe(key(text(declaration)));
 const next={...old,s:{...old.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY},prior:old};
 expect(next.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 for(const k of ['registry','parameters','content'] as const)expect(next.s[k]).toEqual(old.s[k]);
 for(const k of ['initialState','orderedInputs','runSeed'] as const)expect(next.d[k]).toEqual(old.d[k]);
 return next;
}
const finalBases=new Map<Mode,ReturnType<typeof receive<ReturnType<typeof fixture395>>>>();
export function fixture(mode:Mode='neutral'){let b=finalBases.get(mode);if(!b){b=receive(fixture395(mode));finalBases.set(mode,b);}return b;}

for(const mode of ['neutral','positive','adverse','appearanceChanged','otherTarget','witness','absent','hidden','denied','deniedChanged','trust','reverse','threat','calm']as Mode[])it('final relationship395 native '+mode,async()=>{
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

it('final relationship395 receiving and whole-memory provenance',()=>{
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
it('final relationship395 preservation',async()=>{
 for(const scope of ['own','memory']){
  const a=await start(fixture());active=a;const before=a.r.snapshot(),original=traceProducer.traceRecordValue;let hit=false;
  const spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{const out=original(v);if(scope==='own'?v.seamVersion.startsWith(REL_VALENCE+'-candidate')&&v.statePatch.operations.some(o=>o.path.rootStateTypeId===848n):v.seamVersion==='assembled-character-claim-appearance/0.1-candidate'){hit=true;throw Error('M395 rollback '+scope);}return out;});
  try{await expect(a.r.settleNextInstant()).rejects.toThrow('M395 rollback '+scope);expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(a.r.snapshot()[k])).toBe(hash(before[k]));}finally{spy.mockRestore();}
 }
 const b=await start(fixture());active=b;for(let n=0;n<40;n++){if(!await b.r.settleNextInstant())break;expect(n).toBeLessThan(39);}
 const e=JSON.parse(readFileSync(file,'utf8'));expect(hash(b.r.save())).toBe(e.neutral.terminal.sha256);
 const c=await start(receive(incidentCarry(),REL_INCIDENTS));active=c;for(let n=0;n<40;n++){if(!await c.r.settleNextInstant())break;expect(n).toBeLessThan(39);}
 const old=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M490_EVIDENCE.json','utf8')).main;
 const norm=(bytes:Uint8Array)=>{const s=rec(decode(bytes),132n);return enc(record(s.schema,new Map([...s.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):n===11n?list(items(v,'list').map(normalize)):v]))));};
 expect(hash(norm(c.r.save()))).toBe(hash(norm(unpack(old.terminal))));
 put('preservation',{pass:true,ownAndMemoryWholeInstantRollback:true,independentRepeat:true,continuation:e.neutral.continuation,activeIncidentWholeSaveCarry:true,old:old.terminal.sha256,current:hash(c.r.save())});
},560000);
it('final relationship395 admission and fresh bootstrap',async()=>{
 const b=fixture(),m=await prepareCharacterModel(b.s),e=JSON.parse(readFileSync(file,'utf8')),initial=restoreAuthoritativeState(decode(b.d.initialState)),learned=restoreAuthoritativeState(decode(unpack(e.neutral.state)));
 for(const path of [relationshipPath(C,b.target),personPath(C,b.target)]){const value=learned.read(path).value!;expect(value).toBeDefined();const forged=new AuthoritativeState([...initial.entries(),{path,value}]);await expect(createCharacterRun(m,{...b.d,initialState:enc(forged.canonicalValue())})).rejects.toThrow();}
 expect(()=>relationshipOutcome(list([list([])]))).toThrow();expect(()=>relationshipOutcome(list([list([u(3),u(0)])]))).toThrow();
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')];if(key(a[2])===key(SOCIAL_SOURCE)){const p=[...items(a[3],'list')],d=[...items(p[11],'list')],o=[...items(d[10],'list')];o[2]=u(3);d[10]=list(o);p[11]=list(d);a[3]=list(p);}return list(a);});
 await expect(createCharacterRun(m,{...b.d,orderedInputs:enc(list(rows))})).rejects.toThrow();
 const slots=[...items(decode(b.s.registry),'list')],decl=items(slots[20],'list');slots[20]=list([text(REL_INCIDENTS),list(items(decl[1],'list').map(v=>list([...items(v,'list').slice(0,2),list([])])))]);
 const old=await prepareCharacterModel({...b.s,registry:enc(list(slots))});await expect(createCharacterRun(old,b.d)).rejects.toThrow();
 put('admission',{pass:true,malformedAndOutOfDomainOutcomesRejected:true,oldDeclarationRejectsNewGrammar:true,initialClockAndAllocatorsUnchanged:true,learnedOwnAndPersonLeavesRejected:true});
});

// M491 correspondence of this package's records with accepted M395 (0.176).
it('correspondence491 final valence against accepted M395 0.176',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),A=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M395_EVIDENCE.json','utf8'));
 const natives=['neutral','positive','adverse','appearanceChanged','otherTarget','witness','absent','hidden','denied','deniedChanged','trust','reverse','threat','calm'];
 const records=['admission','preservation','receiving'];
 expect(Object.keys(w).filter(k=>!['candidate','production','plan'].includes(k)).sort()).toEqual([...natives,...records].sort());
 const isBlock=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
 const ID=new Set(['terminal','safe']);
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!isBlock(x)&&!ID.has(k)).map(([k,x])=>[k,strip(x)])):v;
 for(const k of natives)expect(strip(w[k]),k+' semantic values').toEqual(strip(A[k]));
 expect(w.admission).toEqual(A.admission);expect(strip(w.receiving)).toEqual(strip(A.receiving));
 const {old:o1,current:c1,...p1}=w.preservation,{old:o0,current:c0,...p0}=A.preservation;expect(p1).toEqual(p0);
 const safeEqualPrior=Object.fromEntries(natives.map(k=>[k,(w[k].safe.sha256??w[k].safe)===(A[k].safe.sha256??A[k].safe)]));
 const pick=(o:any)=>({...Object.fromEntries(natives.map(k=>[k,o[k]])),receiving:o.receiving});
 // Standalone output lists are read as the shared save reader reads outputs (M490): every non-formation row byte-exact
 // and in order; formation reason rows (moved/extended by final formation0.180) counted, and checked equal across natives.
 const formation=(v:CanonicalValue)=>tag(v)===FORMATION_REASONS,outputsRead:Record<string,{rows:number;formationRows:number;formationRowsEqual:boolean;formationAsFirst:boolean}>={};
 const firstFormation=(o:any)=>key(list(items(decode(unpack(o[natives[0]].outputs)),'list').filter(formation)));
 for(const k of natives){const a=items(decode(unpack(A[k].outputs)),'list'),b=items(decode(unpack(w[k].outputs)),'list');
  expect(b.filter(v=>!formation(v)).map(v=>key(v)),k+' non-formation outputs exact and in order').toEqual(a.filter(v=>!formation(v)).map(v=>key(v)));
  expect(b.filter(formation).length,k+' formation reason rows').toBe(a.filter(formation).length);
  outputsRead[k]={rows:b.length,formationRows:b.filter(formation).length,formationRowsEqual:key(list(b.filter(formation)))===key(list(a.filter(formation))),formationAsFirst:key(list(b.filter(formation)))===firstFormation(w)&&key(list(a.filter(formation)))===firstFormation(A)};}
 const r=correspondEvidence(pick(A),pick(w),p=>/\/terminal$/.test(p)?'save':/\/(safe|outputs)$/.test(p)?'within':/\/(familiar|actualRetainedSources)$/.test(p)?'exact':/\/(state|decisions|reasons|probabilities|record)$/.test(p)?'state':undefined);
 const rows=r.rows.reduce((n:number,x:any)=>n+x.traceRows,0),strict=r.rows.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=r.rows.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M491 correspondence',r.rows.length,rows,r.exact.length,r.within.length,JSON.stringify(strict),JSON.stringify(order),JSON.stringify((r as any).stateDescriptionOrder??[]),JSON.stringify(safeEqualPrior),JSON.stringify(outputsRead));
 expect(w.correspondence491).toBeUndefined();w.correspondence491={saves:r.rows,exact:r.exact,within:r.within,stateDescriptionOrder:(r as any).stateDescriptionOrder??[],traceRows:rows,strict,descriptionOrder:order,safeEqualPrior,outputsRead,outputsReader:'non-formation rows exact and in order; formation rows counted, read by the zero-P0.180 rule through the saved terminals',classification:r.classification};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
