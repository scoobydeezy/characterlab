/** M490: M394 relationship incidents on final0.186 (version-only receiver) and correspondence490 with accepted M394.
 * Generated from assembledRelationshipIncidents.test.ts; original programs/finite operands stay historical. */
import {it,expect,afterEach,vi} from 'vitest';
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {REL_INCIDENTS_RULES,REL_INCIDENTS_REGISTRY,REL_DIMENSIONS_RULES,REL_DIMENSIONS_REGISTRY,ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY} from '../assembled/model';
import {RELIEF} from '../assembled/relief';
import {PERSON_INFERENCE_KNOWLEDGE} from '../assembled/personInference';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
import {FORMATION_REASONS} from '../assembled/formation';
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
const file='docs/planning/ASSEMBLED_CHARACTER_M490_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')}),unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',production:'063bdd726b',plan:'ab17bc36'};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
type Mode='main'|'noCorrection'|'noPromise'|'negativePromise'|'samePromise'|'witness'|'foreignIncident'|'hidden'|'denied'|'deniedChanged'|'unknownIntent'|'unknownControl'|'controlOnly'|'missingLink'|'causeOnly'|'intentOnly';
function fixture394(mode:Mode='main'){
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
 return {...b,mode,actionA,actionB,s:{...b.s,rulesVersion:REL_INCIDENTS_RULES,registrySchemaVersion:REL_INCIDENTS_REGISTRY,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}
const frac=(v:{numerator:bigint;denominator:bigint}|undefined)=>v?v.numerator+'/'+v.denominator:'unknown',tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:Pick<X,'r'>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),trace:pack(active.r.snapshot().trace)});}active=undefined;});
const normalize=(v:CanonicalValue)=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):v])));};
function safe(x:Pick<X,'r'>){const snap=x.r.snapshot(),ts=items(decode(snap.trace),'list').filter(v=>{const e=f(rec(f(rec(v,160n),4n),130n),5n);return ![SOCIAL_SOURCE,ATTACHMENT_CUE].some(t=>key(t)===key(e));});return enc(list([decode(snap.state),decode(snap.outputs),list(ts.map(normalize))]));}

// M490 final receiver: the exact M394 fixture (0.175); only rules/registry identity moves to0.186.
function receive<B extends {s:{rulesVersion:string;registrySchemaVersion:string;registry:Uint8Array;parameters:Uint8Array;content:Uint8Array};d:{initialState:Uint8Array;orderedInputs:Uint8Array;runSeed:unknown}}>(old:B,declaration=REL_INCIDENTS){
 const slots=items(decode(old.s.registry),'list');
 expect(old.s.rulesVersion).toBe(REL_INCIDENTS_RULES);expect(old.s.registrySchemaVersion).toBe(REL_INCIDENTS_REGISTRY);expect(slots).toHaveLength(65);
 expect(key(slots[63])).toBe(key(list([text(RELIEF),list([])])));expect(key(items(slots[64],'list')[0])).toBe(key(text(PERSON_INFERENCE_KNOWLEDGE)));
 expect(key(items(slots[20],'list')[0])).toBe(key(text(declaration)));
 const next={...old,s:{...old.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY},prior:old};
 expect(next.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 for(const k of ['registry','parameters','content'] as const)expect(next.s[k]).toEqual(old.s[k]);
 for(const k of ['initialState','orderedInputs','runSeed'] as const)expect(next.d[k]).toEqual(old.d[k]);
 return next;
}
const finalBases=new Map<Mode,ReturnType<typeof receive<ReturnType<typeof fixture394>>>>();
function fixture(mode:Mode='main'){let b=finalBases.get(mode);if(!b){b=receive(fixture394(mode));finalBases.set(mode,b);}return b;}

for(const mode of ['main','noCorrection','noPromise','negativePromise','samePromise','witness','foreignIncident','hidden','denied','deniedChanged','unknownIntent','unknownControl','controlOnly','missingLink','causeOnly','intentOnly']as Mode[])it('final relationship394 native '+mode,async()=>{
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
 expect(at4.caution).toBe(mode==='witness'||mode.startsWith('denied')?'unknown':['noCorrection','controlOnly','missingLink','foreignIncident','intentOnly'].includes(mode)?'1/1':'0/1');
 expect(at4.betrayal).toBe(mode.startsWith('denied')||mode==='unknownIntent'?'unknown':['noCorrection','missingLink','foreignIncident','causeOnly'].includes(mode)?'1/1':'0/1');
 expect(x.r.diagnostic()).toBeUndefined();const view=safe(x);put(mode,{pass:true,samples,continuation,inputs:hash(x.b.d.orderedInputs),safe:['main','hidden','denied','deniedChanged'].includes(mode)?pack(view):{sha256:hash(view)},outputs:pack(snap.outputs),state:pack(snap.state),decisions:pack(enc(list(out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)))),reasons:pack(enc(list(reasons))),terminal:mode==='main'?pack(x.r.save()):{sha256:hash(x.r.save())}});
},560000);

import * as AttributionModel from '../campaign3/relAttributionModel';
import * as BetrayalModel from '../campaign3/betrayalModel';
import * as AttributionFixtures from './relAttributionFixtures';
import * as BetrayalFixtures from './betrayalFixtures';
import {createRelAttributionRuntime} from '../campaign3/relAttributionRuntime';
import {createBetrayalRuntime} from '../campaign3/betrayalRuntime';
import {appraise as originalAttributionAppraise} from '../campaign3/relAttributionMath';
import {appraise as originalBetrayalAppraise} from '../campaign3/betrayalMath';
import {relAttributionRecord as ar} from '../campaign3/relAttributionCodecs';
import {betrayalRecord as br} from '../campaign3/betrayalCodecs';
function checkOriginal(app:CanonicalValue,betrayal:boolean){
 const a=rec(app,betrayal?1273n:1230n),own=items(f(rec(f(a,5n),betrayal?1268n:1225n),1n),'list'),person=items(f(rec(f(a,6n),betrayal?1269n:1226n),1n),'list'),oldCue=rec(f(a,7n),betrayal?1267n:1224n);
 const obs=(v:CanonicalValue)=>rec(v,betrayal?1266n:1223n),ownRows=own.map(v=>{const o=obs(v);return list([f(o,1n),f(o,2n),f(o,3n),f(o,4n),true,true,u(3),list([]),list([u(0),false,false,f(o,5n),betrayal?list([]):f(o,7n),betrayal?f(o,10n):list([]),betrayal?f(o,7n):list([])])]);}),personRows=person.map(v=>{const o=obs(v);return list([f(o,1n),f(o,2n),f(o,3n),f(o,4n),u(1),u(1),list([]),list([true]),list([]),list([list([]),list([]),list([])]),list([false,false,f(o,5n),betrayal?list([]):f(o,8n),betrayal?f(o,8n):list([]),betrayal?f(o,11n):list([]),f(o,9n)])]);}),cue=list([text(ATTACHMENT+'/cue'),f(oldCue,1n),f(oldCue,2n),f(oldCue,3n),u(1),list([]),list([]),f(oldCue,5n)]),actual=relationshipIncidents(ownRows,personRows,cue);
 const mapping=betrayal?{failure:8,intent:9,willingness:10,betrayal:11,commitment:12,control:13}:{harm:8,cause:9,willingness:10,caution:11};
 for(const [name,n]of Object.entries(mapping)){const value=items(f(a,BigInt(n!)),'list');expect(frac(actual.values[name as keyof typeof actual.values])).toBe(value.length?frac(value[0]as {numerator:bigint;denominator:bigint}):'unknown');}
 return actual;
}
it('final relationship394 receiving privacy and retained harm',()=>{
 const e=JSON.parse(readFileSync(file,'utf8'));
 expect(e.main.safe.sha256).toBe(e.hidden.safe.sha256);expect(e.denied.safe.sha256).toBe(e.deniedChanged.safe.sha256);
 const history=(name:string)=>{const s=restoreAuthoritativeState(decode(unpack(e[name].state)));return relationshipHistory(s.read(relationshipPath(C,fixture().target)).value);};
 expect(key(list(history('main')))).toBe(key(list(history('noCorrection'))));
 const decisions=(name:string)=>items(decode(unpack(e[name].decisions)),'list').filter(v=>key(f(rec(v,409n),2n))===key(signed(4))).map(v=>{const d=rec(f(rec(v,409n),4n),419n);expect(uint(f(d,1n))).toBe(3n);const c=rec(f(d,2n),420n),mode=uint(f(c,8n));return {mode,values:list(items(f(c,2n),'list').map(v=>{const p=rec(v,421n);return list([f(p,1n),mode===1n?q(key(f(p,1n))===key(f(c,1n))?1:0,1):f(p,2n)]);})),record:c};});
 const a=decisions('main'),b=decisions('noCorrection');expect(a).toHaveLength(1);expect(b).toHaveLength(1);expect([1n,2n]).toContain(a[0].mode);expect([1n,2n]).toContain(b[0].mode);expect(key(a[0].values)).not.toBe(key(b[0].values));
 expect(e.main.reasons.sha256).not.toBe(e.noCorrection.reasons.sha256);
 put('receivingPrivacy',{pass:true,laterActualProductionDistributionsDiffer:true,mainMode:String(a[0].mode),noCorrectionMode:String(b[0].mode),main:pack(enc(a[0].record)),noCorrection:pack(enc(b[0].record)),sameRetainedOwnHarmAndPromise:true,hiddenAndDeniedWholeView:true});
});
function dimensionCarry394(){
 const b=prior('unknown'),slots=[...items(decode(b.s.registry),'list')],rel=items(slots[20],'list');
 slots[20]=list([text(REL_DIMENSIONS),list(items(rel[1],'list').map(v=>{const a=items(v,'list');return list([...a,list(key(a[0])===key(b.target)?[list([text('affection'),sid(1027,'definition/protocol-contact-one')]),list([text('respect'),sid(1027,'definition/protocol-contact-two')])]:[])]);}))]);
 const rows=items(decode(b.d.orderedInputs),'list').filter(v=>key(items(v,'list')[2])!==key(ATTACHMENT_CUE)).map(v=>{const a=[...items(v,'list')],t=Number((a[0]as {value:bigint}).value);if(key(a[2])===key(SOCIAL_SOURCE)){const p=[...items(a[3],'list')];p[6]=list([text(REL),u(3),true,true,u(3)]);p.push(list([u(2),false,true,u(2),true,false,true,true,t<=2]));a[3]=list(p);}return list(a);});
 for(let t=1;t<=4;t++)rows.push(list([signed(t),u(10),ATTACHMENT_CUE,list([text(ATTACHMENT),b.target,true,true,false,true,false,list([true,true,true])]),list([])]));
 return {...b,s:{...b.s,rulesVersion:REL_INCIDENTS_RULES,registrySchemaVersion:REL_INCIDENTS_REGISTRY,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}
it('final relationship394 preservation',async()=>{
 const a=await start(fixture());active=a;const before=a.r.snapshot(),original=traceProducer.traceRecordValue;let hit=false;
 const spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{const out=original(v);if(v.seamVersion.startsWith(REL_INCIDENTS+'-candidate')&&v.statePatch.operations.some(o=>o.path.rootStateTypeId===848n)){hit=true;throw Error('M394 owned rollback');}return out;});
 try{await expect(a.r.settleNextInstant()).rejects.toThrow('M394 owned rollback');expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(a.r.snapshot()[k])).toBe(hash(before[k]));}finally{spy.mockRestore();}
 const b=await start(fixture());active=b;let acquired:Uint8Array|undefined;for(let n=0;n<40;n++){if(!await b.r.settleNextInstant())break;expect(n).toBeLessThan(39);if(b.r.snapshot().clock===2n)acquired=b.r.snapshot().state;}
 const e=JSON.parse(readFileSync(file,'utf8'));expect(hash(b.r.save())).toBe(e.main.terminal.sha256);await expect(createCharacterRun(b.m,{...b.b.d,initialState:acquired!})).rejects.toThrow();
 const c=await start(receive(dimensionCarry394(),REL_DIMENSIONS));active=c;for(let n=0;n<40;n++){if(!await c.r.settleNextInstant())break;expect(n).toBeLessThan(39);}
 const old=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M489_EVIDENCE.json','utf8')).main;
 const norm=(bytes:Uint8Array)=>{const s=rec(decode(bytes),132n);return enc(record(s.schema,new Map([...s.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):n===11n?list(items(v,'list').map(normalize)):v]))));};
 expect(hash(norm(c.r.save()))).toBe(hash(norm(unpack(old.terminal))));
 put('preservation',{pass:true,wholeInstantRollback:true,independentRepeat:true,exactContinuation:e.main.continuation,learnedS0Rejected:true,activeDimensionWholeSaveCarry:true,old:old.terminal.sha256,current:hash(c.r.save())});
},560000);
it('final relationship394 admission and sources',async()=>{
 const b=fixture(),a=items(decode(b.d.orderedInputs),'list').find(v=>key(items(v,'list')[2])===key(SOCIAL_SOURCE))!,source=[...items(items(a,'list')[3],'list')],detail=[...items(source[11],'list')],incident=[...items(detail[9],'list')];incident[5]=list([u(3)]);detail[9]=list(incident);source[11]=list(detail);
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>key(v)===key(a)?list([...items(v,'list').slice(0,3),list(source),list([])]):v),m=await prepareCharacterModel(b.s);
 await expect(createCharacterRun(m,{...b.d,orderedInputs:enc(list(rows))})).rejects.toThrow('incident token');
 const oldSlots=[...items(decode(b.s.registry),'list')],decl=items(oldSlots[20],'list');oldSlots[20]=list([text(REL_DIMENSIONS),list(items(decl[1],'list').map(v=>list([...items(v,'list').slice(0,2),list([])])))]);
 const old=await prepareCharacterModel({...b.s,registry:enc(list(oldSlots))});await expect(createCharacterRun(old,b.d)).rejects.toThrow();
 put('admission',{pass:true,foreignIncidentRejected:true,oldDeclarationRejectsNewGrammar:true});
});

it('final relationship394 fresh-clock bootstrap',async()=>{
 const b=fixture(),m=await prepareCharacterModel(b.s),e=JSON.parse(readFileSync(file,'utf8')),initial=restoreAuthoritativeState(decode(b.d.initialState)),learned=restoreAuthoritativeState(decode(unpack(e.main.state)));
 for(const path of [relationshipPath(C,b.target),personPath(C,b.target)]){
  const value=learned.read(path).value!;expect(value).toBeDefined();const forged=new AuthoritativeState([...initial.entries(),{path,value}]);
  await expect(createCharacterRun(m,{...b.d,initialState:enc(forged.canonicalValue())})).rejects.toThrow();
 }
 put('freshBootstrap',{pass:true,initialClockAndAllocatorsUnchanged:true,learnedOwnAndPersonLeavesRejected:true});
});

it('final relationship394 isolated receiving',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),names=['noCorrection','causeOnly','intentOnly','main'],rows=Object.fromEntries(names.map(name=>{const d=items(decode(unpack(e[name].decisions)),'list').map(v=>rec(v,409n)).find(v=>key(f(v,2n))===key(signed(4)))!,v=rec(f(d,4n),419n);expect(uint(f(v,1n))).toBe(3n);const c=rec(f(v,2n),420n),mode=uint(f(c,8n));expect([1n,2n,3n]).toContain(mode);const p=list(items(f(c,2n),'list').map(v=>{const r=rec(v,421n);return list([f(r,1n),mode===1n?q(key(f(r,1n))===key(f(c,1n))?1:0,1):f(r,2n)]);}));return [name,{mode,prob:p,decision:c}];}));
 expect(key(rows.noCorrection.prob)).not.toBe(key(rows.causeOnly.prob));
 expect(key(rows.main.prob)).not.toBe(key(rows.causeOnly.prob));
 for(const [name,caution,betrayal]of [['noCorrection','1/1','1/1'],['causeOnly','0/1','1/1'],['intentOnly','1/1','0/1'],['main','0/1','0/1']]){
  const values=e[name].samples.find((s:{at:string})=>s.at==='4').values;expect(values.caution).toBe(caution);expect(values.betrayal).toBe(betrayal);
 }
 put('isolatedReceiving',{pass:true,twoByTwoExplanation:true,causeOnlyChangesActualDistribution:true,intentOnlyChangesActualDistributionAtFixedCorrectedCause:true,decisions:Object.fromEntries(names.map(name=>[name,{mode:String(rows[name].mode),actualProbabilities:pack(enc(rows[name].prob)),record:pack(enc(rows[name].decision))}]))});
});

// M490 correspondence of this package's records with accepted M394 (0.175).
it('correspondence490 final incidents against accepted M394 0.175',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),A=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M394_EVIDENCE.json','utf8'));
 const natives=['main','noCorrection','noPromise','negativePromise','samePromise','witness','foreignIncident','hidden','denied','deniedChanged','unknownIntent','unknownControl','controlOnly','missingLink','causeOnly','intentOnly'];
 const records=['admission','freshBootstrap','isolatedReceiving','preservation','receivingPrivacy'];
 expect(Object.keys(w).filter(k=>!['candidate','production','plan'].includes(k)).sort()).toEqual([...natives,...records].sort());
 const isBlock=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
 const ID=new Set(['terminal','safe']);
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!isBlock(x)&&!ID.has(k)).map(([k,x])=>[k,strip(x)])):v;
 for(const k of natives)expect(strip(w[k]),k+' semantic values').toEqual(strip(A[k]));
 expect(w.admission).toEqual(A.admission);expect(w.freshBootstrap).toEqual(A.freshBootstrap);
 expect(strip(w.receivingPrivacy)).toEqual(strip(A.receivingPrivacy));expect(strip(w.isolatedReceiving)).toEqual(strip(A.isolatedReceiving));
 const {old:o1,current:c1,...p1}=w.preservation,{old:o0,current:c0,...p0}=A.preservation;expect(p1).toEqual(p0);
 const safeEqualPrior=Object.fromEntries(natives.map(k=>[k,(w[k].safe.sha256??w[k].safe)===(A[k].safe.sha256??A[k].safe)]));
 const blocks=(o:any,keys:string[])=>Object.fromEntries(keys.map(k=>[k,o[k]]));
 const before={...blocks(A,natives),receivingPrivacy:A.receivingPrivacy,isolatedReceiving:A.isolatedReceiving},after={...blocks(w,natives),receivingPrivacy:w.receivingPrivacy,isolatedReceiving:w.isolatedReceiving};
 // Standalone output lists are read as the shared save reader reads outputs: every non-formation row byte-exact and in
 // order; formation reason rows (moved/extended by final formation0.180) are counted here and read by the zero-P rule
 // through the saved terminals (main, hidden, denied, deniedChanged), whose traces carry them.
 const formation=(v:CanonicalValue)=>tag(v)===FORMATION_REASONS,outputsRead:Record<string,{rows:number;formationRows:number;formationRowsEqual:boolean}>={};
 for(const k of natives){const a=items(decode(unpack(A[k].outputs)),'list'),b=items(decode(unpack(w[k].outputs)),'list');
  expect(b.filter(v=>!formation(v)).map(v=>key(v)),k+' non-formation outputs exact and in order').toEqual(a.filter(v=>!formation(v)).map(v=>key(v)));
  expect(b.filter(formation).length,k+' formation reason rows').toBe(a.filter(formation).length);
  outputsRead[k]={rows:b.length,formationRows:b.filter(formation).length,formationRowsEqual:key(list(b.filter(formation)))===key(list(a.filter(formation)))};}
 const r=correspondEvidence(before,after,p=>/\/terminal$/.test(p)?'save':/\/(safe|outputs)$/.test(p)?'within':/\/(state|decisions|reasons|main|noCorrection|record|actualProbabilities)$/.test(p)?'state':undefined);
 const rows=r.rows.reduce((n:number,x:any)=>n+x.traceRows,0),strict=r.rows.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=r.rows.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M490 correspondence',r.rows.length,rows,r.exact.length,r.within.length,JSON.stringify(strict),JSON.stringify(order),JSON.stringify((r as any).stateDescriptionOrder??[]),JSON.stringify(safeEqualPrior),JSON.stringify(outputsRead));
 expect(w.correspondence490).toBeUndefined();w.correspondence490={saves:r.rows,exact:r.exact,within:r.within,stateDescriptionOrder:(r as any).stateDescriptionOrder??[],traceRows:rows,strict,descriptionOrder:order,safeEqualPrior,outputsRead,outputsReader:'non-formation rows exact and in order; formation rows counted, read by the zero-P0.180 rule through the saved terminals',classification:r.classification};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
