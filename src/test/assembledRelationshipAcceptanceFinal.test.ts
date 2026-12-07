/** M492/M493: M396 attachment, grief and current coherence on final0.186 (version-only receiver) and correspondence with accepted M396.
 * Generated from assembledRelationshipAcceptance.test.ts; original attachment/grief programs stay historical. */
import {it,expect,afterEach,vi} from 'vitest';
import {fixture as prior} from './assembledRelationshipValence.test';
import {REL_VALENCE_RULES,REL_VALENCE_REGISTRY,ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY} from '../assembled/model';
import {RELIEF} from '../assembled/relief';
import {PERSON_INFERENCE_KNOWLEDGE} from '../assembled/personInference';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
import {FORMATION_REASONS} from '../assembled/formation';
import {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {REL,REL_VALENCE,REL_INCIDENTS,REL_DIMENSIONS,relationshipPath,relationshipHistory} from '../assembled/relationship';
import {SOCIAL_SOURCE,personPath,personHistory} from '../assembled/social';
import {ATTACHMENT,ATTACHMENT_CUE,LOSS,attachmentFold,lossFold,returnSource,supportSource} from '../assembled/attachment';
import {restoreAuthoritativeState,AuthoritativeState} from '../substrate/state';
import {restorePreparedCharacterRun,prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {record,typedIdentifier} from '../substrate/canonicalEncoding';
import * as traceProducer from '../substrate/trace';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const packageId=(globalThis as {process?:{env?:Record<string,string>}}).process?.env?.CHARACTER_MEMORY_PACKAGE??'M492',PLAN:Record<string,string>={M492:'d242b014',M493:'a6461950'};
const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')}),unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',production:'063bdd726b',plan:PLAN[packageId]};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
const modes=['main','temporary','uncertain','selfSufficient','one','noReport','corrected','hidden','denied','deniedChanged','otherTarget','practical','missingCue','lensNeutral','affection','respect','incidentBoth','incidentNeither','incidentCause','incidentIntent']as const;
type Mode=typeof modes[number];
function fixture396(mode:Mode='main'){
 const b=prior('neutral'),lens=['lensNeutral','affection','respect'].includes(mode),incident=mode.startsWith('incident'),support=!lens&&!incident,denied=mode.startsWith('denied'),slots=[...items(decode(b.s.registry),'list')],decl=items(slots[20],'list');
 slots[20]=list([text(REL_VALENCE),list(items(decl[1],'list').map(v=>{const a=items(v,'list');return list([...a.slice(0,2),list(key(a[0])===key(b.target)?lens?[list([text('affection'),b.actionA]),list([text('respect'),b.actionB])]:incident?[list([text('caution'),b.actionA]),list([text('betrayal'),b.actionB])]:[]:[])]);}))]);
 const original=items(decode(b.d.orderedInputs),'list'),source2=items(items(original.find(v=>key(items(v,'list')[2])===key(SOCIAL_SOURCE)&&key(items(v,'list')[0])===key(signed(2)))!,'list')[3],'list');
 const rows=original.map(v=>{const a=[...items(v,'list')],t=Number((a[0]as {value:bigint}).value);
  if(key(a[2])===key(SOCIAL_SOURCE)){
   const p=[...items(a[3],'list')],s=[...items(p[1],'list')];s[5]=!denied;p[1]=list(s);if(t===3)p[7]=source2[7];
   p[6]=list([text(REL),u(3),true,true,u(3)]);
   if(mode==='otherTarget'&&t===3){p[2]=b.otherTarget;p[5]=list(items(p[5],'list').map(v=>{const r=[...items(v,'list')];r[1]=text('appearance/plain');return list(r);}));}
   p[8]=list([support&&t<=2&&!(mode==='one'&&t===2),u(mode==='deniedChanged'?0:2),true,true,!['selfSufficient','deniedChanged'].includes(mode),true,mode==='hidden']);
   const report=support&&mode!=='noReport'&&(t===2||(t===3&&['corrected','otherTarget'].includes(mode))),future=mode==='temporary'||mode==='deniedChanged'||t===3&&['corrected','otherTarget'].includes(mode)?2:mode==='uncertain'?1:0;
   p[9]=list([report,u(future),true,u(mode==='hidden'?2:0)]);
   const d=[...items(p[11],'list')];d[0]=u(mode==='hidden'?2:0);d[3]=u(mode==='affection'?2:0);d[4]=true;d[5]=mode==='respect';d[6]=false;
   if(incident){const opt=(v:boolean|undefined)=>list(v===undefined?[]:[v]);d[9]=list([false,false,false,false,false,list([u(1)]),opt(t===2?true:undefined),opt(t>=2?!(t===3&&['incidentBoth','incidentCause'].includes(mode)):undefined),opt(t===1?true:undefined),opt(t===2?true:undefined),opt(t>=2?!(t===3&&['incidentBoth','incidentIntent'].includes(mode)):undefined),opt(t>=2?true:undefined),opt(t===1?true:undefined),true]);}
   p[11]=list(d);a[3]=list(p);
  }
  if(key(a[2])===key(ATTACHMENT_CUE))a[3]=list([text(ATTACHMENT),b.target,false,mode!=='practical',mode==='practical',mode!=='missingCue',mode==='hidden',list([false,false,false,incident?list([u(1)]):list([])])]);
  return list(a);
 });
 return {...b,mode,lens,incident,support,s:{...b.s,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}

// M492/M493 final receiver: the exact M396 fixture (0.176, built on M395's); only rules/registry identity moves to0.186.
function receive(mode:Mode){
 const old=fixture396(mode),slots=items(decode(old.s.registry),'list');
 expect(old.s.rulesVersion).toBe(REL_VALENCE_RULES);expect(old.s.registrySchemaVersion).toBe(REL_VALENCE_REGISTRY);expect(slots).toHaveLength(65);
 expect(key(slots[63])).toBe(key(list([text(RELIEF),list([])])));expect(key(items(slots[64],'list')[0])).toBe(key(text(PERSON_INFERENCE_KNOWLEDGE)));
 expect(key(items(slots[20],'list')[0])).toBe(key(text(REL_VALENCE)));
 const next={...old,s:{...old.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY},prior:old};
 expect(next.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 for(const k of ['registry','parameters','content'] as const)expect(next.s[k]).toEqual(old.s[k]);
 for(const k of ['initialState','orderedInputs','runSeed'] as const)expect(next.d[k]).toEqual(old.d[k]);
 return next;
}
const finalBases=new Map<Mode,ReturnType<typeof receive>>();
function fixture(mode:Mode='main'){let b=finalBases.get(mode);if(!b){b=receive(mode);finalBases.set(mode,b);}return b;}
// The twenty natives are split across M492 (first ten) and M493 (last ten); the receiving and preservation gates read both final files.
const saved=()=>Object.assign({},...['M492','M493'].map(m=>'docs/planning/ASSEMBLED_CHARACTER_'+m+'_EVIDENCE.json').filter(p=>existsSync(p)).map(p=>JSON.parse(readFileSync(p,'utf8'))));

const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined,frac=(v:{numerator:bigint;denominator:bigint}|undefined)=>v?v.numerator+'/'+v.denominator:'unknown',optional=(v:CanonicalValue)=>{const a=items(v,'list');return a.length?frac(a[0]as {numerator:bigint;denominator:bigint}):'unknown';};
const normalize=(v:CanonicalValue)=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):v])));};
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:Pick<X,'r'>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),trace:pack(active.r.snapshot().trace)});}active=undefined;});
function safe(x:Pick<X,'r'>){const snap=x.r.snapshot(),ts=items(decode(snap.trace),'list').filter(v=>{const e=f(rec(f(rec(v,160n),4n),130n),5n);return ![SOCIAL_SOURCE,ATTACHMENT_CUE].some(t=>key(t)===key(e));});return enc(list([decode(snap.state),decode(snap.outputs),list(ts.map(normalize))]));}
for(const mode of modes)it('final relationship396 native '+mode,async()=>{
 const x=await start(fixture(mode));active=x;let restored:typeof x.r|undefined,continuation=0;const samples:Record<string,unknown>[]=[];
 for(let n=0;n<40;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));continuation++;}if(!more)break;expect(n).toBeLessThan(39);const snap=x.r.snapshot(),at=snap.clock;
  if(at>=2n&&at<=4n){const out=items(decode(snap.outputs),'list'),reports=out.filter(v=>tag(v)==='assembled-relationship-people/0.1/appraisal').at(-1)!,row=items(reports,'list').slice(1).find(v=>key(items(v,'list')[2])===key(x.b.target))!,a=items(row,'list'),loss=items(a.find(v=>tag(v)===LOSS+'/appraisal')!,'list'),dimensions=items(a.find(v=>tag(v)===REL_DIMENSIONS+'/appraisal')!,'list'),incident=items(a.find(v=>tag(v)===REL_INCIDENTS+'/appraisal')!,'list');
   samples.push({at:String(at),loss:Object.fromEntries(['bond','missing','future','loss','reunion'].map((k,i)=>[k,optional(loss[i+1])])),dimensions:Object.fromEntries(dimensions.slice(1).map(v=>{const a=items(v,'list');return[(a[0]as {value:string}).value,optional(a[1])];})),incident:Object.fromEntries(incident.slice(2,-1).map(v=>{const a=items(v,'list');return[(a[0]as {value:string}).value,optional(a[1])];}))});
  }
  if(mode==='main'&&at===2n){restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));expect(hash(restored.save())).toBe(hash(x.r.save()));}
 }
 const snap=x.r.snapshot(),out=items(decode(snap.outputs),'list'),appraisals=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1').slice(1),reasons=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===408n).slice(1);
 expect(appraisals).toHaveLength(3);expect(reasons).toHaveLength(3);for(const a of appraisals)for(const task of[x.b.task,x.b.other])expect(items(items(a,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task)),'live appraisal').toBe(true);for(const r of reasons)expect(items(f(rec(r,408n),3n),'list').length,'live reasons').toBeGreaterThan(0);
 const a3=samples[1].loss as Record<string,string>,a4=samples[2].loss as Record<string,string>;
 if(x.b.support){expect(a3.bond).toBe(mode==='selfSufficient'||mode.startsWith('denied')?'0/1':mode==='one'?'1/2':'1/1');expect(a3.future).toBe(mode==='noReport'||mode.startsWith('denied')?'unknown':mode==='temporary'?'1/1':mode==='uncertain'?'1/2':'0/1');if(mode==='corrected')expect([a4.loss,a4.reunion]).toEqual(['0/1','1/1']);if(mode==='missingCue')expect(a3.loss).toBe('unknown');}
 if(x.b.lens){const d=samples[1].dimensions as Record<string,string>;expect(d.affection).toBe(mode==='affection'?'1/1':'0/1');expect(d.respect).toBe(mode==='respect'?'1/1':'0/1');}
 if(x.b.incident){const d=samples[2].incident as Record<string,string>;expect(d.caution).toBe(['incidentBoth','incidentCause'].includes(mode)?'0/1':'1/1');expect(d.betrayal).toBe(['incidentBoth','incidentIntent'].includes(mode)?'0/1':'1/1');}
 expect(x.r.diagnostic()).toBeUndefined();const view=safe(x);put(mode,{pass:true,samples,continuation,inputs:hash(x.b.d.orderedInputs),safe:['main','hidden','denied','deniedChanged'].includes(mode)?pack(view):{sha256:hash(view)},outputs:pack(snap.outputs),state:pack(snap.state),decisions:pack(enc(list(out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)))),reasons:pack(enc(list(reasons))),terminal:mode==='main'?pack(x.r.save()):{sha256:hash(x.r.save())}});
},560000);

import * as AttachmentModel from '../campaign3/attachmentModel';
import * as GriefModel from '../campaign3/griefModel';
import * as AttachmentFixtures from './attachmentFixtures';
import * as GriefFixtures from './griefFixtures';
import {createAttachmentRuntime} from '../campaign3/attachmentRuntime';
import {createGriefRuntime} from '../campaign3/griefRuntime';
function compareOriginal(app:CanonicalValue,grief:boolean){
 const a=rec(app,grief?1287n:1259n),own=items(f(rec(f(a,5n),grief?1282n:1254n),1n),'list').map(v=>{
  const o=rec(v,grief?1280n:1252n),support=list([6,7,8,9].map(k=>items(f(o,BigInt(k)),'list')[0]));
  return list([f(o,1n),f(o,2n),f(o,3n),f(o,4n),true,f(o,5n),u(3),support,list([u(0),false,false,list([]),list([]),list([]),list([]),list([])])]);
 }),person=items(f(rec(f(a,6n),grief?1283n:1255n),1n),'list').map(v=>{const o=rec(v,grief?1280n:1252n);return list([f(o,1n),f(o,2n),f(o,3n),f(o,4n),u(1),u(1),list([]),list([true]),grief?f(o,10n):list([]),list([list([]),list([]),list([])]),list([false,false,list([]),list([]),list([]),list([]),list([])])]);}),c=rec(f(a,7n),grief?1281n:1253n),cue=list([text(ATTACHMENT+'/cue'),f(c,1n),f(c,2n),f(c,3n),u((f(c,4n)as {value:bigint}).value),list(items(f(c,5n),'list').length?[5,6,7].map(k=>items(f(c,BigInt(k)),'list')[0]):[]),list([]),list([])]),attachment=attachmentFold(own,cue);
 expect(frac(attachment.bond)).toBe(optional(f(a,8n)));expect(frac(attachment.missing)).toBe(optional(f(a,grief?13n:10n)));
 if(grief){const loss=lossFold(attachment,person);expect([loss.loss,loss.reunion,loss.future].map(frac)).toEqual([10,11,12].map(k=>optional(f(a,BigInt(k)))));}
 return {bond:frac(attachment.bond),missing:frac(attachment.missing),expectedSupportComparator:optional(f(a,9n)),currentUtilityComparator:optional(f(a,grief?14n:11n))};
}
it('final relationship396 receiving privacy and current coherence',()=>{
 const e=saved();
 expect(e.main.safe.sha256).toBe(e.hidden.safe.sha256);expect(e.denied.safe.sha256).toBe(e.deniedChanged.safe.sha256);
 const decision=(name:string,at:number)=>{const row=items(decode(unpack(e[name].decisions)),'list').map(v=>rec(v,409n)).find(v=>key(f(v,2n))===key(signed(at)))!,d=rec(f(row,4n),419n);expect(uint(f(d,1n))).toBe(3n);const c=rec(f(d,2n),420n),mode=uint(f(c,8n));expect([1n,2n,3n]).toContain(mode);const probabilities=list(items(f(c,2n),'list').map(v=>{const r=rec(v,421n);return list([f(rec(f(r,1n),395n),2n),mode===1n?q(key(f(r,1n))===key(f(c,1n))?1:0,1):f(r,2n)]);}));return {mode:String(mode),probabilities:pack(enc(probabilities)),key:key(probabilities),record:pack(enc(c))};};
 const rows=Object.fromEntries(modes.map(n=>[n,decision(n,n.startsWith('incident')||n==='corrected'?4:3)]));
 expect(rows.main.key).not.toBe(rows.selfSufficient.key);expect(rows.main.key).not.toBe(rows.temporary.key);
 expect(decision('main',4).key).not.toBe(rows.corrected.key);expect(rows.main.key).toBe(rows.practical.key);
 expect(rows.lensNeutral.key).not.toBe(rows.affection.key);expect(rows.lensNeutral.key).not.toBe(rows.respect.key);
 expect(rows.incidentNeither.key).not.toBe(rows.incidentCause.key);expect(rows.incidentBoth.key).not.toBe(rows.incidentCause.key);
 const history=(n:string)=>relationshipHistory(restoreAuthoritativeState(decode(unpack(e[n].state))).read(relationshipPath(C,fixture().target)).value);
 expect(key(list(history('main')))).toBe(key(list(history('corrected'))));
 const personEvidence=(n:string)=>list(personHistory(restoreAuthoritativeState(decode(unpack(e[n].state))).read(personPath(C,fixture().target)).value).map(v=>list(items(v,'list').slice(1))));
 expect(key(personEvidence('main'))).toBe(key(personEvidence('selfSufficient')));
 const b=fixture(),state=restoreAuthoritativeState(decode(unpack(e.otherTarget.state))),other=attachmentFold(relationshipHistory(state.read(relationshipPath(C,b.otherTarget)).value),undefined);
 expect(frac(other.bond)).toBe('0/1');expect(frac(lossFold(other,personHistory(state.read(personPath(C,b.otherTarget)).value)).future)).toBe('1/1');expect(e.otherTarget.samples[2].loss.future).toBe('0/1');
 put('receiving',{pass:true,decisions:rows,dependenceVersusBenefit:true,equalPersonEvidenceApartFromObservationIds:true,lossVersusReunion:true,correctedFuturePreservesOwnHistory:true,practicalSubstituteDoesNotEraseLoss:true,currentAffectionRespectAndIncidentConsumers:true,otherTargetDoesNotReviseFirst:true,wholeViewHiddenAndDenied:true});
});
it('final relationship396 preservation and admission',async()=>{
 for(const root of [848n,810n]){const x=await start(fixture());active=x;const before=x.r.snapshot(),original=traceProducer.traceRecordValue;let hit=false;const spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{const out=original(v);if(v.statePatch.operations.some(o=>o.path.rootStateTypeId===root)){hit=true;throw Error('M396 rollback');}return out;});
  try{await expect(x.r.settleNextInstant()).rejects.toThrow('M396 rollback');expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(x.r.snapshot()[k])).toBe(hash(before[k]));}finally{spy.mockRestore();}
 }
 const x=await start(fixture());active=x;for(let n=0;n<40;n++){if(!await x.r.settleNextInstant())break;expect(n).toBeLessThan(39);}const e=saved();expect(hash(x.r.save())).toBe(e.main.terminal.sha256);
 const initial=restoreAuthoritativeState(decode(x.b.d.initialState)),learned=restoreAuthoritativeState(decode(x.r.snapshot().state));
 for(const path of [relationshipPath(C,x.b.target),personPath(C,x.b.target)]){const value=learned.read(path).value!;expect(value).toBeDefined();await expect(createCharacterRun(x.m,{...x.b.d,initialState:enc(new AuthoritativeState([...initial.entries(),{path,value}]).canonicalValue())})).rejects.toThrow();}
 expect(()=>returnSource(list([true,u(3),true,u(0)]))).toThrow();expect(()=>supportSource(list([true,u(3),true,true,true,true,false]))).toThrow();
 const rows=items(decode(x.b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')];if(key(a[2])===key(SOCIAL_SOURCE)){const p=[...items(a[3],'list')],s=[...items(p[8],'list')];s[1]=u(3);p[8]=list(s);a[3]=list(p);}return list(a);});await expect(createCharacterRun(x.m,{...x.b.d,orderedInputs:enc(list(rows))})).rejects.toThrow();
 put('preservation',{pass:true,ownAndPersonWholeInstantRollback:true,independentRepeat:true,exactContinuation:e.main.continuation,learnedFreshClockLeavesRejected:true,malformedSupportAndFutureRejected:true});
},560000);

// M492/M493 correspondence of this package's records with accepted M396 (0.176).
it('correspondence'+packageId.slice(1)+' final attachment and grief against accepted M396 0.176',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),A=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M396_EVIDENCE.json','utf8'));
 const natives=packageId==='M492'?modes.slice(0,10):modes.slice(10),records=packageId==='M492'?[]:['preservation','receiving'];
 expect(Object.keys(w).filter(k=>!['candidate','production','plan'].includes(k)).sort()).toEqual([...natives,...records].sort());
 const isBlock=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
 const ID=new Set(['terminal','safe']);
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!isBlock(x)&&!ID.has(k)).map(([k,x])=>[k,strip(x)])):v;
 for(const k of natives)expect(strip(w[k]),k+' semantic values').toEqual(strip(A[k]));
 for(const k of records)expect(strip(w[k]),k+' semantic values').toEqual(strip(A[k]));
 const safeEqualPrior=Object.fromEntries(natives.map(k=>[k,(w[k].safe.sha256??w[k].safe)===(A[k].safe.sha256??A[k].safe)]));
 // M493's natives saved only terminal hashes (M396 kept a complete terminal for main alone, read in M492). The
 // M493 reader anchors on M492's main terminal: read again here by the zero-P rule, its formation rows are the
 // rows every M493 native's output list must carry, in both versions.
 const anchor=packageId==='M493'?JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M492_EVIDENCE.json','utf8')).main:undefined;
 if(anchor)for(const k of natives){expect(typeof w[k].terminal?.deflateBase64,k+' terminal hash only').toBe('undefined');expect(typeof A[k].terminal?.deflateBase64,k+' accepted terminal hash only').toBe('undefined');}
 const pick=(o:any,m?:any)=>({...Object.fromEntries([...natives,...records].map(k=>[k,o[k]])),...(m?{anchorMain:{terminal:m.terminal}}:{})});
 // Standalone output lists are read as the shared save reader reads outputs (M490): every non-formation row byte-exact
 // and in order; formation reason rows (moved/extended by final formation0.180) counted, and checked equal across natives.
 const formation=(v:CanonicalValue)=>tag(v)===FORMATION_REASONS,outputsRead:Record<string,{rows:number;formationRows:number;formationRowsEqual:boolean;formationAsFirst:boolean}>={};
 const firstFormation=(o:any)=>key(list(items(decode(unpack((anchor&&o===w?anchor:anchor?A.main:o[natives[0]]).outputs)),'list').filter(formation)));
 for(const k of natives){const a=items(decode(unpack(A[k].outputs)),'list'),b=items(decode(unpack(w[k].outputs)),'list');
  expect(b.filter(v=>!formation(v)).map(v=>key(v)),k+' non-formation outputs exact and in order').toEqual(a.filter(v=>!formation(v)).map(v=>key(v)));
  expect(b.filter(formation).length,k+' formation reason rows').toBe(a.filter(formation).length);
  outputsRead[k]={rows:b.length,formationRows:b.filter(formation).length,formationRowsEqual:key(list(b.filter(formation)))===key(list(a.filter(formation))),formationAsFirst:key(list(b.filter(formation)))===firstFormation(w)&&key(list(a.filter(formation)))===firstFormation(A)};
  if(anchor)expect(outputsRead[k].formationAsFirst,k+' formation rows equal the M492 main anchor (both versions)').toBe(true);}
 const r=correspondEvidence(pick(A,anchor&&A.main),pick(w,anchor),p=>/\/terminal$/.test(p)?'save':/\/(safe|outputs)$/.test(p)?'within':/\/(state|decisions|reasons|probabilities|record)$/.test(p)?'state':undefined);
 const rows=r.rows.reduce((n:number,x:any)=>n+x.traceRows,0),strict=r.rows.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=r.rows.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info(packageId+' correspondence',r.rows.length,rows,r.exact.length,r.within.length,JSON.stringify(strict),JSON.stringify(order),JSON.stringify((r as any).stateDescriptionOrder??[]),JSON.stringify(safeEqualPrior),JSON.stringify(outputsRead));
 const k='correspondence'+packageId.slice(1);expect(w[k]).toBeUndefined();w[k]={saves:r.rows,exact:r.exact,within:r.within,stateDescriptionOrder:(r as any).stateDescriptionOrder??[],traceRows:rows,strict,descriptionOrder:order,safeEqualPrior,outputsRead,...(anchor?{anchor:'M492 main terminal (formation rows equal every M493 native, both versions)'}:{}),outputsReader:'non-formation rows exact and in order; formation rows counted, read by the zero-P0.180 rule through the saved terminals',classification:r.classification};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
