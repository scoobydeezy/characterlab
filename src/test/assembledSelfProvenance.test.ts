import {it,expect,afterEach,vi} from 'vitest';
import {fixture as prior} from './assembledRelationshipValence.test';
import {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {SELF_SOURCE_RULES,SELF_SOURCE_REGISTRY} from '../assembled/model';
import {SELF,SELF_CONTEXT,SELF_MOTIVE,SELF_APPRAISAL,selfPath,selfBelief,appraiseSelf} from '../assembled/selfBelief';
import {IDENTITY_CONTEXT,ELIGIBILITY} from '../assembled/identityEligibility';
import {PERSON_SOURCE,PERSON_INFERENCE} from '../assembled/personInference';
import {LEARNED_DISCLOSURE} from '../assembled/communication';
import {restoreAuthoritativeState} from '../substrate/state';
import {restorePreparedCharacterRun,prepareCharacterModel} from '../assembled/character';
import * as traceProducer from '../substrate/trace';
import {ExactRational as Q} from '../substrate/exactMath';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const file='docs/planning/ASSEMBLED_CHARACTER_M398_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')}),unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
import {fixture as selfFixture,finish as priorFinish,type Mode} from './assembledSelfMotivation.test';
export function fixture(mode:Mode='positive'){const b=selfFixture(mode);return {...b,s:{...b.s,rulesVersion:SELF_SOURCE_RULES,registrySchemaVersion:SELF_SOURCE_REGISTRY}};}
const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:Pick<X,'r'>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs)});}active=undefined;});
export async function finish(x:Pick<X,'r'>){for(let n=0;n<40;n++){if(!await x.r.settleNextInstant())return;expect(n).toBeLessThan(39);}throw Error('settle cap');}
for(const mode of ['positive','negative','inactive','unknown','hidden','pressure','trivial']as Mode[])it('identity398 native '+mode,async()=>{
 const x=await start(fixture(mode));active=x;await finish(x);const snap=x.r.snapshot(),out=items(decode(snap.outputs),'list'),self=out.filter(v=>tag(v)===SELF_APPRAISAL),motives=out.filter(v=>tag(v)===SELF_MOTIVE),state=restoreAuthoritativeState(decode(snap.state)),belief=selfBelief(state.read(selfPath(C)).value,C,1000000n);
 expect(self).toHaveLength(4);expect(motives).toHaveLength(4);
 const probe=items(self[3],'list'),known=!['unknown','pressure','trivial'].includes(mode);
 expect(uint(probe[5])>0n).toBe(known);if(known)expect(items(motives[3],'list')[4]).toBe(true);
 const appraisals=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1');
 for(const a of appraisals.slice(1))for(const task of [x.b.task,x.b.other])expect(items(items(a,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task)),'live ordinary task appraisal').toBe(true);
 expect(x.r.diagnostic()).toBeUndefined();put(mode,{pass:true,mean:belief.mean?belief.mean.numerator+'/'+belief.mean.denominator:'unknown',count:belief.history.length,self:pack(enc(list(self))),motives:pack(enc(list(motives))),sources:pack(enc(list(out.filter(v=>tag(v)===SELF_MOTIVE+'/source')))),decisions:pack(enc(list(out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)))),outputs:pack(snap.outputs),state:pack(snap.state),trace:mode==='positive'?pack(snap.trace):{sha256:hash(snap.trace)},terminal:mode==='positive'?pack(x.r.save()):{sha256:hash(x.r.save())}});
},560000);
it('identity398 consumer gate',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),m=(name:string)=>items(items(decode(unpack(e[name].motives)),'list').at(-1)!,'list');
 const probability=(name:string)=>{const v=items(decode(unpack(e[name].decisions)),'list').map(v=>rec(v,409n)).find(v=>key(f(v,2n))===key(signed(4)))!,d=rec(f(v,4n),419n);expect(uint(f(d,1n))).toBe(3n);const c=rec(f(d,2n),420n),mode=uint(f(c,8n));return list(items(f(c,2n),'list').map(v=>{const r=rec(v,421n);return list([f(rec(f(r,1n),395n),2n),mode===1n?q(key(f(r,1n))===key(f(c,1n))?1:0,1):f(r,2n)]);}));};
 expect(key(m('positive')[7])).not.toBe(key(m('negative')[7]));
 expect(key(probability('positive'))).not.toBe(key(probability('negative')));
 const before=(name:string)=>items(decode(unpack(e[name].decisions)),'list').filter(v=>key(f(rec(v,409n),2n))!==key(signed(4)));
 // Acquired qualification quantities and report histories must agree even when run identities differ.
 expect(e.positive.mean).toBe(e.negative.mean);expect(e.positive.mean).toBe(e.inactive.mean);
 expect(e.hidden.mean).toBe(e.positive.mean);expect(key(probability('hidden'))).toBe(key(probability('positive')));
 for(const n of ['unknown','pressure','trivial'])expect(items(m(n)[6],'list')).toHaveLength(0);
 const trace=items(decode(unpack(e.positive.trace)),'list').map(v=>rec(v,160n)),consumer=trace.filter(t=>{const v=f(t,13n);return typeof v!=='boolean'&&v.kind==='list'&&tag(items(v,'list')[1]??list([]))===SELF_MOTIVE;});
 expect(consumer).toHaveLength(4);for(const t of consumer){const reads=items(f(t,11n),'list');expect(reads).toHaveLength(1);expect(key(f(rec(f(t,4n),130n),3n))).toBe(key(u(60)));}
 put('consumer',{pass:true,probabilities:Object.fromEntries(['positive','negative','inactive','unknown','hidden'].map(n=>[n,pack(enc(probability(n)))])),selfNoPrivateIdentityRead:true});
});
it('identity398 preservation',async()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),x=await start(fixture());active=x;let restored:typeof x.r|undefined,continuations=0;
 for(let n=0;n<40;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));continuations++;}if(!more)break;expect(n).toBeLessThan(39);if(x.r.snapshot().clock===2n){restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));expect(hash(restored.save())).toBe(hash(x.r.save()));}}
 expect(hash(x.r.save())).toBe(e.positive.terminal.sha256);expect(continuations).toBeGreaterThan(0);
 const y=await start(fixture());active=y;while(y.r.snapshot().clock<3n)await y.r.settleNextInstant();const before=y.r.snapshot(),original=traceProducer.traceRecordValue;let hit=false;
 const spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{const out=original(v);if(v.event.phase===80n&&typeof v.outputProjection!=='boolean'&&v.outputProjection.kind==='list'&&tag(items(v.outputProjection,'list')[1]??list([]))===SELF_MOTIVE+'/source'){hit=true;throw Error('M398 motive rollback');}return out;});
 try{await expect(y.r.settleNextInstant()).rejects.toThrow('M398 motive rollback');expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(y.r.snapshot()[k])).toBe(hash(before[k]));}finally{spy.mockRestore();}
 const b=fixture(),slots=[...items(decode(b.s.registry),'list')];slots[23]=list([text(SELF_MOTIVE),C]);await expect(prepareCharacterModel({...b.s,registry:enc(list(slots))})).rejects.toThrow();
 put('preservation',{pass:true,repeat:true,continuations,rollback:true,invalidTask:true});
},560000);

import {appendSelf,SELF_OBS} from '../assembled/selfBelief';
import {learnIdentityBelief,estimateIdentityBelief,identityBeliefAppraisal,type IdentityEvidence} from '../campaign3/identityBelief';
import {REL_VALENCE_RULES,REL_VALENCE_REGISTRY} from '../assembled/model';
import {record} from '../substrate/canonicalEncoding';
it('identity398 original Mean and isolation',()=>{
 let count=0;const frac=(x:Q|undefined)=>x?x.numerator+'/'+x.denominator:null;
 for(let mask=0;mask<16;mask++){let value:CanonicalValue|undefined;let history:IdentityEvidence[]=[];
 for(let i=0;i<4;i++){const polarity=(mask&(1<<i)?1:-1)as 1|-1;
 value=appendSelf(value,list([text(SELF_OBS),C,C,text('positive-task-fidelity'),u(i+1),signed(polarity)]),C);
 history=learnIdentityBelief('self',history,{holder:'self',target:'target',proposition:'positive-task-fidelity',ticket:i+1,polarity},'Mean');
 const b=selfBelief(value,C),old=estimateIdentityBelief(history,'Mean');expect(frac(b.mean)).toBe(old.value);
 for(const goal of [1,-1]as const){const a=appraiseSelf(b.mean,BigInt(goal)),o=identityBeliefAppraisal(old,goal);expect(frac(a.adverse)).toBe(o.adverse);expect(a.affect.map(frac)).toEqual(o.affect);count++;}}}
 const e=JSON.parse(readFileSync(file,'utf8')),state=(n:string)=>restoreAuthoritativeState(decode(unpack(e[n].state))),acquired=(n:string)=>enc(list(state(n).entries().filter(x=>x.path.rootStateTypeId===415n||x.path.rootStateTypeId===1503n).map(x=>x.value)));
 for(const n of ['negative','inactive','unknown','hidden'])expect(hash(acquired(n))).toBe(hash(acquired('positive')));
 for(const n of ['negative','inactive','unknown','hidden']){
 const before=(name:string)=>enc(list(items(decode(unpack(e[name].decisions)),'list').filter(v=>(f(rec(v,409n),2n)as {value:bigint}).value<4n)));
 expect(hash(before(n))).toBe(hash(before('positive')));}
 expect(e.hidden.state.sha256).toBe(e.positive.state.sha256);expect(e.hidden.outputs.sha256).toBe(e.positive.outputs.sha256);
 put('originalAndIsolation',{pass:true,appraisals:count,identicalAcquisitionDecisionsAndDice:true,separateEarnedAndDispositionState:true,hiddenWholeStateAndOutputs:true});
});
it('identity398 old declaration carry',async()=>{
 const b=prior('neutral'),x=await start({...b,s:{...b.s,rulesVersion:SELF_SOURCE_RULES,registrySchemaVersion:SELF_SOURCE_REGISTRY}});await finish(x);
 const old=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M395_EVIDENCE.json','utf8')).neutral,snap=x.r.snapshot();
 expect(hash(snap.state)).toBe(old.state.sha256);expect(hash(snap.outputs)).toBe(old.outputs.sha256);
 const normalize=(v:CanonicalValue)=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):v])));};
 expect(key(list(items(decode(snap.trace),'list').map(normalize)))).toBe(key(list(items(f(rec(decode(unpack(old.terminal)),132n),11n),'list').map(normalize))));
 put('carry',{pass:true,oldRules:REL_VALENCE_RULES,oldRegistry:REL_VALENCE_REGISTRY,unchangedStateOutputsAndNormalizedTrace:true});
},560000);

async function cohort(seed:number,partial:boolean,prefix='cohort-'){
 const b=fixture(),rows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')];if(partial&&key(a[2])===key(SELF_CONTEXT)){const p=[...items(a[3],'list')];p[1]=(a[0]as {value:bigint}).value===3n;a[3]=list(p);}return list(a);});
 const x=await start({...b,d:{...b.d,runSeed:new Uint8Array(32).fill(seed),orderedInputs:enc(list(rows))}});active=x;await finish(x);
 const snap=x.r.snapshot(),out=items(decode(snap.outputs),'list'),state=restoreAuthoritativeState(decode(snap.state)),belief=selfBelief(state.read(selfPath(C)).value,C,1000000n),app=out.filter(v=>tag(v)===SELF_APPRAISAL),motive=out.filter(v=>tag(v)===SELF_MOTIVE);
 expect(uint(items(app.at(-1)!,'list')[5])).toBeGreaterThan(0n);expect(items(motive.at(-1)!,'list')[4]).toBe(true);
 const live=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1').at(-1)!;
 for(const task of [b.task,b.other])expect(items(items(live,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task)),'live ordinary task appraisal').toBe(true);
 const acquired=enc(list(state.entries().filter(x=>x.path.rootStateTypeId===415n||x.path.rootStateTypeId===1503n).map(x=>x.value)));
 const decisions=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n),pre=enc(list(decisions.filter(v=>(f(rec(v,409n),2n)as {value:bigint}).value<4n)));
 expect(x.r.diagnostic()).toBeUndefined();
 put(prefix+seed+'-'+(partial?'partial':'full'),{pass:true,seed,partial,known:true,mean:belief.mean!.numerator+'/'+belief.mean!.denominator,count:belief.history.length,self:pack(enc(list(app))),motives:pack(enc(list(motive))),sources:pack(enc(list(out.filter(v=>tag(v)===SELF_MOTIVE+'/source')))),live:pack(enc(live)),decisions:pack(enc(list(decisions))),acquired:pack(acquired),before:pack(pre),state:pack(snap.state),terminal:{sha256:hash(x.r.save())}});
}
for(let seed=0;seed<8;seed++)for(const partial of [false,true])it('identity398 cohort '+seed+' '+(partial?'partial':'full'),()=>cohort(seed,partial),560000);
for(const partial of [false,true])it('identity398 corrected cohort 2 '+(partial?'partial':'full'),()=>cohort(2,partial,'corrected-cohort-'),560000);
it('identity398 belief cause gate',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),pairs:unknown[]=[];let changes=0;
 const probability=(v:CanonicalValue)=>{const r=rec(v,409n),d=rec(f(r,4n),419n);expect(uint(f(d,1n))).toBe(3n);const c=rec(f(d,2n),420n),mode=uint(f(c,8n));return list(items(f(c,2n),'list').map(v=>{const r=rec(v,421n);return list([f(rec(f(r,1n),395n),2n),mode===1n?q(key(f(r,1n))===key(f(c,1n))?1:0,1):f(r,2n)]);}));};
 for(let seed=0;seed<8;seed++){
 const a=e['cohort-'+seed+'-full'],b=e['cohort-'+seed+'-partial'];expect(a.known&&b.known).toBe(true);expect(a.acquired.sha256).toBe(b.acquired.sha256);expect(a.before.sha256).toBe(b.before.sha256);
 const sa=items(items(decode(unpack(a.sources)),'list').at(-1)!,'list'),sb=items(items(decode(unpack(b.sources)),'list').at(-1)!,'list');expect(key(sa[6])).toBe(key(sb[6]));
 for(const source of [sa,sb]){const atoms=items(source[4],'list').map(v=>rec(v,399n)),self=atoms.filter(a=>a.schema.schemaVersion===3n);expect(self.map(a=>key(f(a,2n)))).toEqual(items(source[3],'list').map(key));expect(atoms.filter(a=>a.schema.schemaVersion===2n)).toHaveLength(1);}
 const motive=(x:typeof a)=>items(items(decode(unpack(x.motives)),'list').at(-1)!,'list'),ma=motive(a),mb=motive(b);expect(ma[3]).toBe(true);expect(mb[3]).toBe(true);expect(key(ma[5])).toBe(key(mb[5]));
 const decision=(x:typeof a)=>items(decode(unpack(x.decisions)),'list').find(v=>key(f(rec(v,409n),2n))===key(signed(4)))!,pa=probability(decision(a)),pb=probability(decision(b)),different=key(pa)!==key(pb);
 if(different){expect(a.mean).not.toBe(b.mean);expect(key(ma[6])).not.toBe(key(mb[6]));expect(key(ma[7])).not.toBe(key(mb[7]));changes++;}
 pairs.push({seed,mean:[a.mean,b.mean],motive:[pack(enc(ma[7])),pack(enc(mb[7]))],probability:[pack(enc(pa)),pack(enc(pb))],different,identicalAcquiredStateAndEarlierDecisions:true});
 }
 expect(changes).toBeGreaterThan(0);put('beliefCause',{pass:true,changes,pairs,allEightSeedsPreserved:true,noWinnerClaim:true,unfilteredMeaningEqual:true,genuineSafeEvidenceAtoms:true});
});

import {cognitiveRecord as cr,validateCharacterRecordRoles,decodeCognitive} from '../assembled/codecs';
import {compileDescribedReasons} from '../assembled/reasons';
import {definition as diceDefinition} from './fixtures/assembledReasonCorrespondence';
it('identity398 source grammar and duplicate support',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),decision=items(decode(unpack(e['corrected-cohort-2-full'].decisions)),'list').find(v=>key(f(rec(v,409n),2n))===key(signed(4)))!,compiled=rec(f(rec(decision,409n),3n),408n),raw=rec(f(compiled,2n),403n);
 const descriptions=items(f(raw,6n),'list'),self=descriptions.find(d=>{const signal=rec(items(d,'list')[2],402n),basis=f(rec(f(signal,3n),400n),1n);return typeof basis!=='boolean'&&basis.kind==='map'&&basis.entries.some(([a])=>rec(a,399n).schema.schemaVersion===3n);})!;
 expect(self).toBeDefined();const entry=items(self,'list'),extra=list([text('restatedSelf'),entry[1],entry[2]]),duplicate=record(raw.schema,new Map([...raw.fields].map(([n,v])=>[n,n===6n?list([...descriptions,extra]):v])));
 const dice=diceDefinition(fixture().s),a=compileDescribedReasons(raw,dice,5,'SourceCoverage',true,true),b=compileDescribedReasons(duplicate,dice,5,'SourceCoverage',true,true);
 expect(key(list(a.nuclei))).toBe(key(f(compiled,3n)));
 const semantic=(v:CanonicalValue)=>{const n=rec(v,407n),roles=rec(f(n,2n),406n);return record(n.schema,new Map([...n.fields].map(([k,v])=>[k,k===2n?record(roles.schema,new Map([...roles.fields].map(([k,v])=>[k,k===4n?list([]):v]))):v])));};
 expect(key(list(a.nuclei.map(semantic)))).toBe(key(list(b.nuclei.map(semantic))));
 const signal=rec(entry[2],402n),basis=f(rec(f(signal,3n),400n),1n);if(typeof basis==='boolean'||basis.kind!=='map')throw Error('basis');
 const atom=rec(basis.entries.find(([a])=>rec(a,399n).schema.schemaVersion===3n)![0],399n),obs=items(f(atom,2n),'list');
 expect(()=>decodeCognitive(enc(atom))).not.toThrow();
 for(const bad of [list([...obs,signed(1)]),list([...obs.slice(0,5),signed(2)]),list([obs[0],obs[1],text('foreign'),...obs.slice(3)])])expect(()=>decodeCognitive(enc(record(atom.schema,new Map([[1n,u(4)],[2n,bad]]))))).toThrow();
 const content={recordRole:()=>undefined,validateRole:()=>{}};
 expect(()=>validateCharacterRecordRoles(content,enc(atom),true,true,true,true,true,true,true,true,true,true,false)).toThrow('self evidence requires successor');
 expect(()=>validateCharacterRecordRoles(content,enc(atom),true,true,true,true,true,true,true,true,true,true,true)).not.toThrow();
 put('sourceControls',{pass:true,actualCompiledNuclei:true,restatementAddsNoWeight:true,malformedAndForeignEvidenceRejected:true,oldModelsRejectNewAtom:true});
});

it('identity398 corrected cause gate',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),a=e['corrected-cohort-2-full'],b=e['corrected-cohort-2-partial'];
 expect([a.mean,b.mean]).toEqual(['0/1','-1/1']);expect(a.acquired.sha256).toBe(b.acquired.sha256);expect(a.before.sha256).toBe(b.before.sha256);
 const source=(x:typeof a)=>items(items(decode(unpack(x.sources)),'list').at(-1)!,'list'),sa=source(a),sb=source(b);expect(key(sa[6])).toBe(key(sb[6]));expect(key(sa[9])).not.toBe(key(sb[9]));
 const probabilities=(x:typeof a)=>{const d=items(decode(unpack(x.decisions)),'list').find(v=>key(f(rec(v,409n),2n))===key(signed(4)))!,r=rec(f(rec(d,409n),4n),419n);expect(uint(f(r,1n))).toBe(3n);const c=rec(f(r,2n),420n);expect([2n,3n]).toContain(uint(f(c,8n)));return f(c,2n);};
 expect(key(probabilities(a))).not.toBe(key(probabilities(b)));
 put('correctedCause',{pass:true,seed:2,means:[a.mean,b.mean],probabilities:[pack(enc(probabilities(a))),pack(enc(probabilities(b)))],earlierDecisionsAndAcquiredOwnersEqual:true,unfilteredMeaningEqual:true,fullCohortStillRequiresM399:true});
});
