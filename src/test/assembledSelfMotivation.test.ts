import {it,expect,afterEach,vi} from 'vitest';
import {fixture as prior} from './assembledRelationshipValence.test';
import {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {SELF_MOTIVE_RULES,SELF_MOTIVE_REGISTRY} from '../assembled/model';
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
const file='docs/planning/ASSEMBLED_CHARACTER_M397_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')}),unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
export type Mode='positive'|'negative'|'inactive'|'unknown'|'hidden'|'pressure'|'trivial';
export function fixture(mode:Mode='positive'){
 const b=prior(mode==='hidden'?'hidden':'neutral'),slots=[...items(decode(b.s.registry),'list')],social=items(slots[19],'list'),comm=items(slots[18],'list');
 slots[23]=list([text(SELF_MOTIVE),b.task]);slots[64]=list([text(PERSON_INFERENCE),list([])]);
 slots[19]=list([social[0],list(items(social[1],'list').map(v=>list([items(v,'list')[0],list([])])))]);
 slots[18]=list([text(LEARNED_DISCLOSURE),comm[1],comm[2],b.target]);
 const rows=items(decode(b.d.orderedInputs),'list').filter(v=>key(items(v,'list')[2])!==key(PERSON_SOURCE)).map(v=>{
 const a=[...items(v,'list')],at=(a[0]as {value:bigint}).value;
 if(key(a[2])===key(SELF_CONTEXT))a[3]=list([text(SELF_MOTIVE),mode!=='unknown',signed(at===4n&&mode==='negative'?-1:1),at===4n&&mode!=='inactive']);
 if(key(a[2])===key(IDENTITY_CONTEXT))a[3]=list([text(ELIGIBILITY),at<4n?q(mode==='trivial'?1:1,mode==='trivial'?4:1):q(0,1),q(mode==='pressure'?1:0,1),false]);
 return list(a);});
 return {...b,mode,s:{...b.s,rulesVersion:SELF_MOTIVE_RULES,registrySchemaVersion:SELF_MOTIVE_REGISTRY,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}
const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:Pick<X,'r'>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs)});}active=undefined;});
export async function finish(x:Pick<X,'r'>){for(let n=0;n<40;n++){if(!await x.r.settleNextInstant())return;expect(n).toBeLessThan(39);}throw Error('settle cap');}
for(const mode of ['positive','negative','inactive','unknown','hidden','pressure','trivial']as Mode[])it('identity397 native '+mode,async()=>{
 const x=await start(fixture(mode));active=x;await finish(x);const snap=x.r.snapshot(),out=items(decode(snap.outputs),'list'),self=out.filter(v=>tag(v)===SELF_APPRAISAL),motives=out.filter(v=>tag(v)===SELF_MOTIVE),state=restoreAuthoritativeState(decode(snap.state)),belief=selfBelief(state.read(selfPath(C)).value,C,1000000n);
 expect(self).toHaveLength(4);expect(motives).toHaveLength(4);
 const probe=items(self[3],'list'),known=!['unknown','pressure','trivial'].includes(mode);
 expect(uint(probe[5])>0n).toBe(known);if(known)expect(items(motives[3],'list')[4]).toBe(true);
 const appraisals=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1');
 for(const a of appraisals.slice(1))for(const task of [x.b.task,x.b.other])expect(items(items(a,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task)),'live ordinary task appraisal').toBe(true);
 expect(x.r.diagnostic()).toBeUndefined();put(mode,{pass:true,mean:belief.mean?belief.mean.numerator+'/'+belief.mean.denominator:'unknown',count:belief.history.length,self:pack(enc(list(self))),motives:pack(enc(list(motives))),decisions:pack(enc(list(out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)))),outputs:pack(snap.outputs),state:pack(snap.state),trace:mode==='positive'?pack(snap.trace):{sha256:hash(snap.trace)},terminal:mode==='positive'?pack(x.r.save()):{sha256:hash(x.r.save())}});
},560000);
it('identity397 consumer gate',()=>{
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
it('identity397 preservation',async()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),x=await start(fixture());active=x;let restored:typeof x.r|undefined,continuations=0;
 for(let n=0;n<40;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));continuations++;}if(!more)break;expect(n).toBeLessThan(39);if(x.r.snapshot().clock===2n){restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));expect(hash(restored.save())).toBe(hash(x.r.save()));}}
 expect(hash(x.r.save())).toBe(e.positive.terminal.sha256);expect(continuations).toBeGreaterThan(0);
 const y=await start(fixture());active=y;await y.r.settleNextInstant();const before=y.r.snapshot(),original=traceProducer.traceRecordValue;let hit=false;
 const spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{const out=original(v);if(v.event.phase===60n&&typeof v.outputProjection!=='boolean'&&v.outputProjection.kind==='list'&&tag(items(v.outputProjection,'list')[1]??list([]))===SELF_MOTIVE){hit=true;throw Error('M397 motive rollback');}return out;});
 try{await expect(y.r.settleNextInstant()).rejects.toThrow('M397 motive rollback');expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(y.r.snapshot()[k])).toBe(hash(before[k]));}finally{spy.mockRestore();}
 const b=fixture(),slots=[...items(decode(b.s.registry),'list')];slots[23]=list([text(SELF_MOTIVE),C]);await expect(prepareCharacterModel({...b.s,registry:enc(list(slots))})).rejects.toThrow();
 put('preservation',{pass:true,repeat:true,continuations,rollback:true,invalidTask:true});
},560000);

import {appendSelf,SELF_OBS} from '../assembled/selfBelief';
import {learnIdentityBelief,estimateIdentityBelief,identityBeliefAppraisal,type IdentityEvidence} from '../campaign3/identityBelief';
import {REL_VALENCE_RULES,REL_VALENCE_REGISTRY} from '../assembled/model';
import {record} from '../substrate/canonicalEncoding';
it('identity397 original Mean and isolation',()=>{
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
it('identity397 old declaration carry',async()=>{
 const b=prior('neutral'),x=await start({...b,s:{...b.s,rulesVersion:SELF_MOTIVE_RULES,registrySchemaVersion:SELF_MOTIVE_REGISTRY}});await finish(x);
 const old=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M395_EVIDENCE.json','utf8')).neutral,snap=x.r.snapshot();
 expect(hash(snap.state)).toBe(old.state.sha256);expect(hash(snap.outputs)).toBe(old.outputs.sha256);
 const normalize=(v:CanonicalValue)=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):v])));};
 expect(key(list(items(decode(snap.trace),'list').map(normalize)))).toBe(key(list(items(f(rec(decode(unpack(old.terminal)),132n),11n),'list').map(normalize))));
 put('carry',{pass:true,oldRules:REL_VALENCE_RULES,oldRegistry:REL_VALENCE_REGISTRY,unchangedStateOutputsAndNormalizedTrace:true});
},560000);

for(let seed=0;seed<8;seed++)for(const partial of [false,true])it('identity397 cohort '+seed+' '+(partial?'partial':'full'),async()=>{
 const b=fixture(),rows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')];if(partial&&key(a[2])===key(SELF_CONTEXT)){const p=[...items(a[3],'list')];p[1]=(a[0]as {value:bigint}).value===3n;a[3]=list(p);}return list(a);});
 const x=await start({...b,d:{...b.d,runSeed:new Uint8Array(32).fill(seed),orderedInputs:enc(list(rows))}});active=x;await finish(x);
 const snap=x.r.snapshot(),out=items(decode(snap.outputs),'list'),state=restoreAuthoritativeState(decode(snap.state)),belief=selfBelief(state.read(selfPath(C)).value,C,1000000n),app=out.filter(v=>tag(v)===SELF_APPRAISAL),motive=out.filter(v=>tag(v)===SELF_MOTIVE);
 expect(uint(items(app.at(-1)!,'list')[5])).toBeGreaterThan(0n);expect(items(motive.at(-1)!,'list')[4]).toBe(true);
 const live=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1').at(-1)!;
 for(const task of [b.task,b.other])expect(items(items(live,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task)),'live ordinary task appraisal').toBe(true);
 const acquired=enc(list(state.entries().filter(x=>x.path.rootStateTypeId===415n||x.path.rootStateTypeId===1503n).map(x=>x.value)));
 const decisions=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n),pre=enc(list(decisions.filter(v=>(f(rec(v,409n),2n)as {value:bigint}).value<4n)));
 expect(x.r.diagnostic()).toBeUndefined();
 put('cohort-'+seed+'-'+(partial?'partial':'full'),{pass:true,seed,partial,known:true,mean:belief.mean!.numerator+'/'+belief.mean!.denominator,count:belief.history.length,self:pack(enc(list(app))),motives:pack(enc(list(motive))),live:pack(enc(live)),decisions:pack(enc(list(decisions))),acquired:pack(acquired),before:pack(pre),state:pack(snap.state),terminal:{sha256:hash(x.r.save())}});
},560000);
it('identity397 belief cause gate',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),pairs:unknown[]=[];let changes=0;
 const probability=(v:CanonicalValue)=>{const r=rec(v,409n),d=rec(f(r,4n),419n);expect(uint(f(d,1n))).toBe(3n);const c=rec(f(d,2n),420n),mode=uint(f(c,8n));return list(items(f(c,2n),'list').map(v=>{const r=rec(v,421n);return list([f(rec(f(r,1n),395n),2n),mode===1n?q(key(f(r,1n))===key(f(c,1n))?1:0,1):f(r,2n)]);}));};
 for(let seed=0;seed<8;seed++){
 const a=e['cohort-'+seed+'-full'],b=e['cohort-'+seed+'-partial'];expect(a.known&&b.known).toBe(true);expect(a.acquired.sha256).toBe(b.acquired.sha256);expect(a.before.sha256).toBe(b.before.sha256);
 const motive=(x:typeof a)=>items(items(decode(unpack(x.motives)),'list').at(-1)!,'list'),ma=motive(a),mb=motive(b);expect(ma[3]).toBe(true);expect(mb[3]).toBe(true);expect(key(ma[5])).toBe(key(mb[5]));
 const decision=(x:typeof a)=>items(decode(unpack(x.decisions)),'list').find(v=>key(f(rec(v,409n),2n))===key(signed(4)))!,pa=probability(decision(a)),pb=probability(decision(b)),different=key(pa)!==key(pb);
 if(different){expect(a.mean).not.toBe(b.mean);expect(key(ma[6])).not.toBe(key(mb[6]));expect(key(ma[7])).not.toBe(key(mb[7]));changes++;}
 pairs.push({seed,mean:[a.mean,b.mean],motive:[pack(enc(ma[7])),pack(enc(mb[7]))],probability:[pack(enc(pa)),pack(enc(pb))],different,identicalAcquiredStateAndEarlierDecisions:true});
 }
 expect(changes).toBeGreaterThan(0);put('beliefCause',{pass:true,changes,pairs,allEightSeedsPreserved:true,noWinnerClaim:true});
});
