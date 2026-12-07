/** M489: M393 relationship dimensions on final0.186 (version-only receiver) and correspondence489 with accepted M393.
 * Generated from assembledRelationshipDimensions.test.ts; original programs/finite law stay historical. */
import {it,expect,afterEach} from 'vitest';
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {REL_DIMENSIONS_RULES,REL_DIMENSIONS_REGISTRY,ATTRIBUTED_KNOWLEDGE_RULES,ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY} from '../assembled/model';
import {RELIEF} from '../assembled/relief';
import {PERSON_INFERENCE_KNOWLEDGE} from '../assembled/personInference';
import {fixture as attributedFinal} from './fixtures/assembledAttributedFinal';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
import {REL,REL_DIMENSIONS,relationshipPath,relationshipHistory,relationshipDimensions} from '../assembled/relationship';
import {SOCIAL_SOURCE,personPath,personHistory} from '../assembled/social';
import {ATTACHMENT,ATTACHMENT_CUE} from '../assembled/attachment';
import {restoreAuthoritativeState} from '../substrate/state';
import {sid} from '../assembled/skill';
import {restorePreparedCharacterRun} from '../assembled/character';
import {record,typedIdentifier} from '../substrate/canonicalEncoding';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const file='docs/planning/ASSEMBLED_CHARACTER_M489_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',production:'063bdd726b',plan:'14c5557b'};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
type Mode='main'|'giftGone'|'taskGood'|'broken'|'calm'|'witness'|'denied'|'hidden'|'noCue'|'otherTarget'|'deniedChanged';
function fixture393(mode:Mode='main'){
 const b=prior('unknown'),denied=mode.startsWith('denied'),slots=[...items(decode(b.s.registry),'list')],rel=items(slots[20],'list'),actionA=sid(1027,'definition/protocol-contact-one'),actionB=sid(1027,'definition/protocol-contact-two');
 slots[20]=list([text(REL_DIMENSIONS),list(items(rel[1],'list').map(v=>{const a=items(v,'list');return list([...a,list(key(a[0])===key(b.target)?[list([text('affection'),actionA]),list([text('respect'),actionB])]:[])]);}))]);
 const rows=items(decode(b.d.orderedInputs),'list').filter(v=>key(items(v,'list')[2])!==key(ATTACHMENT_CUE)).map(v=>{
  const a=[...items(v,'list')],t=Number((a[0]as {value:bigint}).value);if(key(a[2])===key(SOCIAL_SOURCE)){
   const p=[...items(a[3],'list')];p[6]=list([text(REL),u(3),mode!=='witness',!denied,u(3)]);
   p.push(list([u(mode==='hidden'?0:2),mode==='hidden',mode!=='hidden',u(mode==='giftGone'||mode==='deniedChanged'?0:2),true,mode==='taskGood'||mode==='deniedChanged',true,mode!=='broken'&&mode!=='deniedChanged',t<=2&&!denied]));if(mode==='otherTarget'){p[2]=items(items(items(slots[19],'list')[1],'list').find(v=>key(items(v,'list')[0])!==key(b.target))!,'list')[0];p[5]=list(items(p[5],'list').map(v=>{const a=[...items(v,'list')];a[1]=text('appearance/plain');return list(a);}));}a[3]=list(p);
  }return list(a);
 });
 for(let t=1;t<=4;t++)rows.push(list([signed(t),u(10),ATTACHMENT_CUE,list([text(ATTACHMENT),b.target,true,true,false,true,false,list([mode!=='hidden',mode!=='calm'&&mode!=='deniedChanged',mode!=='noCue'&&!denied])]),list([])]));
 return {...b,mode,actionA,actionB,s:{...b.s,rulesVersion:REL_DIMENSIONS_RULES,registrySchemaVersion:REL_DIMENSIONS_REGISTRY,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}
// M489 final receiver: the exact M393 fixture (0.174); only rules/registry identity moves to0.186.
const finalBases=new Map<Mode,ReturnType<typeof receive>>();
function receive(mode:Mode){
 const old=fixture393(mode),slots=items(decode(old.s.registry),'list');
 expect(old.s.rulesVersion).toBe(REL_DIMENSIONS_RULES);expect(old.s.registrySchemaVersion).toBe(REL_DIMENSIONS_REGISTRY);expect(slots).toHaveLength(65);
 expect(key(slots[63])).toBe(key(list([text(RELIEF),list([])])));expect(key(items(slots[64],'list')[0])).toBe(key(text(PERSON_INFERENCE_KNOWLEDGE)));
 expect(key(items(slots[20],'list')[0])).toBe(key(text(REL_DIMENSIONS)));
 const next={...old,s:{...old.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY},prior:old};
 expect(next.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 for(const k of ['registry','parameters','content'] as const)expect(next.s[k]).toEqual(old.s[k]);
 for(const k of ['initialState','orderedInputs','runSeed'] as const)expect(next.d[k]).toEqual(old.d[k]);
 return next;
}
function fixture(mode:Mode='main'){let b=finalBases.get(mode);if(!b){b=receive(mode);finalBases.set(mode,b);}return b;}
const frac=(v:{numerator:bigint;denominator:bigint}|undefined)=>v?v.numerator+'/'+v.denominator:'unknown',tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
const lists=(v:CanonicalValue,t:string):CanonicalValue[][]=>typeof v!=='boolean'&&v.kind==='list'?[...(tag(v)===t?[[...v.items]]:[]),...v.items.flatMap(x=>lists(x,t))]:[];
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:Pick<X,'r'>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),trace:pack(active.r.snapshot().trace)});}active=undefined;});
const normalize=(v:CanonicalValue)=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):v])));};
function safe(x:X){const snap=x.r.snapshot(),ts=items(decode(snap.trace),'list').filter(v=>{const e=f(rec(f(rec(v,160n),4n),130n),5n);return ![SOCIAL_SOURCE,ATTACHMENT_CUE].some(t=>key(t)===key(e));});return enc(list([decode(snap.state),decode(snap.outputs),list(ts.map(normalize))]));}
for(const mode of ['main','giftGone','taskGood','broken','calm','witness','denied','hidden','noCue','otherTarget','deniedChanged']as Mode[])it('final relationship393 native '+mode,async()=>{
 const x=await start(fixture(mode));active=x;let restored:typeof x.r|undefined,continuation=0;const samples:unknown[]=[];
 for(let n=0;n<40;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));continuation++;}if(!more)break;expect(n).toBeLessThan(39);const snap=x.r.snapshot(),at=snap.clock;
  if(at===3n||at===4n){const state=restoreAuthoritativeState(decode(snap.state)),out=items(decode(snap.outputs),'list'),cues=out.filter(v=>tag(v)===ATTACHMENT+'/cue'),cue=cues.at(-1),lenses=relationshipDimensions(relationshipHistory(state.read(relationshipPath(C,x.b.target)).value),personHistory(state.read(personPath(C,x.b.target)).value),cue);samples.push({at:String(at),lenses:Object.fromEntries(Object.entries(lenses.values).map(([k,v])=>[k,frac(v)]))});}
  if(mode==='main'&&at===2n){restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));expect(hash(restored.save())).toBe(hash(x.r.save()));}
 }
 const snap=x.r.snapshot(),out=items(decode(snap.outputs),'list'),derived=lists(decode(snap.outputs),REL_DIMENSIONS+'/appraisal'),receiving=lists(decode(snap.outputs),REL_DIMENSIONS+'/receiving'),state=restoreAuthoritativeState(decode(snap.state));
 const at3=(samples[0]as {lenses:Record<string,string>}).lenses,expected=mode==='otherTarget'?['unknown','unknown','unknown','0/1']:mode.startsWith('denied')?['unknown','unknown','unknown','unknown']:mode==='witness'?['unknown','0/1','unknown','0/1']:[mode==='giftGone'?'0/1':'1/1',mode==='taskGood'?'1/1':'0/1',mode==='broken'?'0/1':'1/1',mode==='noCue'?'unknown':mode==='calm'?'1/1':'0/1'];
 expect(Object.values(at3)).toEqual(expected);expect(receiving.length).toBeGreaterThan(0);if(mode==='otherTarget'){const slots=items(decode(x.b.s.registry),'list'),other=items(items(items(slots[19],'list')[1],'list').find(v=>key(items(v,'list')[0])!==key(x.b.target))!,'list')[0];expect(relationshipHistory(state.read(relationshipPath(C,other)).value)).toHaveLength(2);expect(relationshipHistory(state.read(relationshipPath(C,x.b.target)).value)).toHaveLength(0);}
 const appraisal=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1').slice(1);expect(appraisal).toHaveLength(3);for(const a of appraisal)for(const task of[x.b.task,x.b.other])expect(items(items(a,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task)),'live task appraisal').toBe(true);
 const reasons=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===408n).slice(1);expect(reasons).toHaveLength(3);for(const r of reasons)expect(items(f(rec(r,408n),3n),'list').length,'live reasons').toBeGreaterThan(0);
 expect(x.r.diagnostic()).toBeUndefined();put(mode,{pass:true,samples,continuation,own:pack(enc(state.read(relationshipPath(C,x.b.target)).value??list([]))),person:pack(enc(state.read(personPath(C,x.b.target)).value??list([]))),derived:pack(enc(list(derived.map(list)))),receiving:pack(enc(list(receiving.map(list)))),decisions:pack(enc(list(out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)))),reasons:pack(enc(list(reasons))),safe:pack(safe(x)),terminal:pack(x.r.save())});
},560000);

import * as DimModel from '../campaign3/relDimensionsModel';
import {createRelDimensionsRuntime} from '../campaign3/relDimensionsRuntime';
import * as DimFixtures from './relDimensionsFixtures';
import {appraise as originalDimensionAppraise} from '../campaign3/relDimensionsMath';
import {relDimensionsRecord as dimRecord} from '../campaign3/relDimensionsCodecs';
const fractionValue=(v:CanonicalValue)=>{const a=items(v,'list');return a.length?frac(a[0] as {numerator:bigint;denominator:bigint}):'unknown';};
import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {AuthoritativeState} from '../substrate/state';
import * as traceProducer from '../substrate/trace';
import {vi} from 'vitest';
const unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
it('final relationship393 selective receiving and privacy',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),decision=(name:string)=>{const d=items(decode(unpack(e[name].decisions)),'list').map(v=>rec(v,409n)).find(v=>key(f(v,2n))===key(signed(2)))!,choice=rec(f(d,4n),419n);expect(uint(f(choice,1n))).toBe(3n);return rec(f(choice,2n),420n);},prob=(c:ReturnType<typeof rec>,action:string)=>{const p=items(f(c,2n),'list').map(v=>rec(v,421n)).find(v=>key(f(rec(f(v,1n),395n),2n))===key(sid(1027,action)))!;return frac(f(p,2n) as {numerator:bigint;denominator:bigint});};
 const a=decision('main'),b=decision('giftGone'),good=decision('taskGood');expect(uint(f(a,8n))).toBe(2n);expect(uint(f(b,8n))).toBe(2n);
 expect(prob(a,'definition/protocol-contact-one')).toBe('2/3');expect(prob(b,'definition/protocol-contact-one')).toBe('1/3');
 expect(uint(f(good,8n))).toBe(1n);expect(key(f(rec(f(good,1n),395n),2n))).toBe(key(sid(1027,'definition/protocol-contact-two')));
 expect(e.hidden.safe.sha256).toBe(e.main.safe.sha256);expect(e.deniedChanged.safe.sha256).toBe(e.denied.safe.sha256);
 for(const name of ['broken','calm','noCue']){expect(e[name].decisions.sha256).toBe(e.main.decisions.sha256);expect(e[name].reasons.sha256).toBe(e.main.reasons.sha256);}
 expect(e.witness.person.sha256).toBe(e.main.person.sha256);expect(e.witness.own.sha256).not.toBe(e.main.own.sha256);
 put('receivingPrivacy',{pass:true,firstAcquiredChoiceAt2:true,affectionProbability:['2/3','1/3'],respectChangesRegimeToAutomaticAdvice:true,hiddenWholeView:true,unboundLensNoReasonContamination:true,matchedPersonDifferentOwnHistory:true,laterAutomaticModesNotFractionalSampling:true});
});
it('final relationship393 preservation rollback admission',async()=>{
 const base=fixture('main'),a=await start(base);active=a;const before=a.r.snapshot(),original=traceProducer.traceRecordValue;let hit=false;
 const spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{const out=original(v);if(v.seamVersion.startsWith(REL_DIMENSIONS+'-candidate')&&v.statePatch.operations.some(o=>o.path.rootStateTypeId===848n)){hit=true;throw Error('M393 owned rollback');}return out;});
 try{await expect(a.r.settleNextInstant()).rejects.toThrow('M393 owned rollback');expect(hit).toBe(true);for(const k of['state','outputs','trace']as const)expect(hash(a.r.snapshot()[k])).toBe(hash(before[k]));}finally{spy.mockRestore();active=undefined;}
 const b=await start(base);active=b;let acquired:Uint8Array|undefined;for(let n=0;n<40;n++){if(!await b.r.settleNextInstant())break;expect(n).toBeLessThan(39);if(b.r.snapshot().clock===2n)acquired=b.r.snapshot().state;}
 const e=JSON.parse(readFileSync(file,'utf8'));expect(hash(b.r.save())).toBe(e.main.terminal.sha256);expect(acquired).toBeDefined();await expect(createCharacterRun(b.m,{...base.d,initialState:acquired!})).rejects.toThrow();
 const slots=[...items(decode(base.s.registry),'list')],decl=items(slots[20],'list'),bindings=items(decl[1],'list').map(v=>{const a=[...items(v,'list')];if(key(a[0])===key(base.target))a[2]=list([list([text('affection'),sid(1027,'definition/foreign')])]);return list(a);});slots[20]=list([decl[0],list(bindings)]);
 await expect(prepareCharacterModel({...base.s,registry:enc(list(slots))})).rejects.toThrow('relationship lens/action');
 const old=attributedFinal('unknown');expect(old.s.rulesVersion).toBe(ADAPT_CAPACITY_RULES);expect(prior('unknown').s.rulesVersion).toBe(ATTRIBUTED_KNOWLEDGE_RULES);const c=await start(old);active=c;
 for(let n=0;n<40;n++){if(!await c.r.settleNextInstant())break;expect(n).toBeLessThan(39);}
 const previous=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M456_EVIDENCE.json','utf8')).unknown;
 const norm=(bytes:Uint8Array)=>{const save=rec(decode(bytes),132n);return enc(record(save.schema,new Map([...save.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):n===11n?list(items(v,'list').map(normalize)):v]))));};
 expect(hash(norm(c.r.save()))).toBe(hash(norm(unpack(previous.terminal))));
 put('preservation',{pass:true,wholeInstantRollback:true,independentRepeat:true,restoredSuccessorChecks:e.main.continuation,learnedS0Rejected:true,foreignRoleActionRejected:true,finalAttributedWholeSaveCarry:true,source:previous.terminal.sha256,current:hash(c.r.save())});
},560000);

it('final relationship393 cross-target role admission',async()=>{
 const b=fixture(),slots=[...items(decode(b.s.registry),'list')],decl=items(slots[20],'list');slots[20]=list([decl[0],list(items(decl[1],'list').map(v=>{const a=[...items(v,'list')];if(key(a[0])!==key(b.target))a[2]=list([list([text('trust'),b.actionA])]);return list(a);}))]);
 await expect(prepareCharacterModel({...b.s,registry:enc(list(slots))})).rejects.toThrow('lens action spans targets');
 put('targetAdmission',{pass:true,crossTargetRoleReuseRejected:true});
});

// M489 correspondence of this package's records with accepted M393 (0.174).
it('correspondence489 final dimensions against accepted M393 0.174',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),A=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M393_EVIDENCE.json','utf8'));
 const natives=['main','giftGone','taskGood','broken','calm','witness','denied','hidden','noCue','otherTarget','deniedChanged'],expected=[...natives,'preservation','receivingPrivacy','targetAdmission'].sort();
 expect(Object.keys(w).filter(k=>!['candidate','production','plan'].includes(k)).sort()).toEqual(expected);
 const isBlock=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([,x])=>!isBlock(x)).map(([k,x])=>[k,strip(x)])):v;
 for(const k of natives)expect(strip(w[k]),k+' semantic values').toEqual(strip(A[k]));
 expect(w.receivingPrivacy).toEqual(A.receivingPrivacy);expect(w.targetAdmission).toEqual(A.targetAdmission);
 const {source:s1,current:c1,finalAttributedWholeSaveCarry,...p1}=w.preservation,{source:s0,current:c0,old0173WholeSaveCarry,...p0}=A.preservation;
 expect(p1).toEqual(p0);expect(finalAttributedWholeSaveCarry).toBe(true);expect(old0173WholeSaveCarry).toBe(true);
 const before=Object.fromEntries(natives.map(k=>[k,A[k]])),after=Object.fromEntries(natives.map(k=>[k,w[k]]));
 const safeEqualPrior=Object.fromEntries(natives.map(k=>[k,w[k].safe.sha256===A[k].safe.sha256]));
 const r=correspondEvidence(before,after,p=>/\/terminal$/.test(p)?'save':/\/safe$/.test(p)?'within':/\/(own|person)$/.test(p)?'exact':/\/(derived|receiving|decisions|reasons)$/.test(p)?'state':undefined);
 const rows=r.rows.reduce((n:number,x:any)=>n+x.traceRows,0),strict=r.rows.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=r.rows.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M489 correspondence',r.rows.length,rows,r.exact.length,r.within.length,JSON.stringify(strict),JSON.stringify(order),JSON.stringify((r as any).stateDescriptionOrder??[]),JSON.stringify(safeEqualPrior));
 expect(w.correspondence489).toBeUndefined();w.correspondence489={saves:r.rows,exact:r.exact,within:r.within,stateDescriptionOrder:(r as any).stateDescriptionOrder??[],traceRows:rows,strict,descriptionOrder:order,safeEqualPrior,classification:r.classification};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
