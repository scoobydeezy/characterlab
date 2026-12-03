import {it,expect,afterEach,vi} from 'vitest';
import {fixture as old,finish} from './assembledSelfMotivation.test';
import {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {OBSERVER_IDENTITY_RULES,OBSERVER_IDENTITY_REGISTRY} from '../assembled/model';
import {SELF_CONTEXT,SELF_MOTIVE,SELF_APPRAISAL,SELF_OBS,selfBelief,selfPath,selfEvidence,appendSelf,appraiseSelf,selfContext} from '../assembled/selfBelief';
import {restoreAuthoritativeState} from '../substrate/state';
import {restorePreparedCharacterRun,prepareCharacterModel} from '../assembled/character';
import * as traces from '../substrate/trace';
import {record} from '../substrate/canonicalEncoding';
import {cognitiveRecord,decodeCognitive} from '../assembled/codecs';
import {learnIdentityBelief,estimateIdentityBelief,identityBeliefAppraisal,type IdentityEvidence} from '../campaign3/identityBelief';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const file='docs/planning/ASSEMBLED_CHARACTER_M400_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')}),unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
type Case='main'|'absent'|'private'|'hidden'|'correct'|'goal'|'blind0'|'blind2'|'pressure'|'trivial';
export function fixture(name:Case='main'){
 const b=old(name==='hidden'?'hidden':name==='pressure'?'pressure':name==='trivial'?'trivial':'inactive'),slots=[...items(decode(b.s.registry),'list')],holders=[...items(items(slots[18],'list')[2],'list')];
 slots[23]=list([text(SELF_MOTIVE),b.task,list(holders)]);
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')],at=(a[0]as {value:bigint}).value;
 if(key(a[2])===key(SELF_CONTEXT))a[3]=list([text(SELF_MOTIVE),name!=='private',signed(1),false,list(holders.map((h,i)=>list([h,text(name.startsWith('blind')?'Absent':i===1?(name==='absent'?'Absent':'Neutral'):name==='correct'&&at>=3n?'Actual':'Opposite'),signed(name==='goal'&&at===4n?-1:1)])))]);
 return list(a);});
 return {...b,name,holders,s:{...b.s,rulesVersion:OBSERVER_IDENTITY_RULES,registrySchemaVersion:OBSERVER_IDENTITY_REGISTRY,registry:enc(list(slots))},d:{...b.d,runSeed:new Uint8Array(32).fill(name==='blind2'?2:0),orderedInputs:enc(list(rows))}};
}
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:Pick<X,'r'>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null});}active=undefined;});
for(const name of ['main','absent','private','hidden','correct','goal','blind0','blind2','pressure','trivial']as Case[])it('identity400 native '+name,async()=>{
 const x=await start(fixture(name));active=x;const views:unknown[]=[];for(let n=0;n<40;n++){const more=await x.r.settleNextInstant();views.push({at:String(x.r.snapshot().clock),views:[C,...x.b.holders].map(h=>pack(x.r.identityBeliefView(h)))});if(!more)break;expect(n).toBeLessThan(39);}
 const snap=x.r.snapshot(),state=restoreAuthoritativeState(decode(snap.state)),beliefs=[C,...x.b.holders].map(h=>selfBelief(state.read(selfPath(C,h)).value,C,1000000n,h)),out=items(decode(snap.outputs),'list');
 expect(x.r.diagnostic()).toBeUndefined();expect(()=>x.r.identityBeliefView(text('foreign'))).toThrow();
 const last=[C,...x.b.holders].map(h=>items(decode(x.r.identityBeliefView(h)),'list'));
 for(const v of last){const history=items(v[4],'list'),app=items(v[6],'list');expect(app).toHaveLength(8);expect(uint(app[2])).toBe(4n);expect(uint(app[5])).toBe(BigInt(history.length));expect(key(app[4])).toBe(key(v[5]));}
 if(name==='main'){expect(beliefs.map(b=>b.mean?.numerator+'/'+b.mean?.denominator)).toEqual(['1/1','-1/1','0/1']);expect(beliefs.map(b=>b.history.length)).toEqual([2,2,2]);}
 if(name==='correct')expect(beliefs[1].mean?.numerator).toBe(0n);
 if(name==='absent'||name.startsWith('blind'))expect(beliefs[2].mean).toBeUndefined();
 if(name==='private')expect(beliefs[0].mean).toBeUndefined();
 if(name==='pressure'||name==='trivial')for(const b of beliefs)expect(b.mean).toBeUndefined();
 put(name,{pass:true,means:beliefs.map(b=>b.mean?b.mean.numerator+'/'+b.mean.denominator:null),views,finalViews:last.map(v=>pack(enc(list(v)))),state:pack(snap.state),outputs:pack(snap.outputs),decisions:pack(enc(list(out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)))),terminal:name==='main'?pack(x.r.save()):{sha256:hash(x.r.save())}});
},560000);
it('identity400 isolation and correction gate',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),view=(n:string,i:number)=>items(decode(unpack(e[n].finalViews[i])),'list');
 for(const n of ['private','hidden'])for(const i of [1,2])expect(e[n].finalViews[i].sha256).toBe(e.main.finalViews[i].sha256);
 for(const i of [1,2])expect(e.blind0.finalViews[i].sha256).toBe(e.blind2.finalViews[i].sha256);
 expect(e.blind0.decisions.sha256).not.toBe(e.blind2.decisions.sha256);
 for(const n of ['private','hidden','correct','goal','absent'])expect(e[n].decisions.sha256).toBe(e.main.decisions.sha256);
 for(const i of [1,2]){expect(key(view('goal',i)[4])).toBe(key(view('main',i)[4]));expect(key(view('goal',i)[6])).not.toBe(key(view('main',i)[6]));}
 const before=items(view('main',1)[4],'list'),after=items(view('correct',1)[4],'list');expect(key(before[0])).toBe(key(after[0]));expect(key(before[1])).not.toBe(key(after[1]));
 expect(e.absent.means[2]).toBe(null);expect(e.main.means[2]).toBe('0/1');
 for(const n of ['main','private','correct','goal','absent','hidden']){const v=view(n,1);for(const o of items(v[4],'list')){const a=items(o,'list');expect(a).toHaveLength(6);expect(key(a[1])).toBe(key(v[1]));expect(key(a[2])).toBe(key(C));}}
 const at3=items(decode(unpack(e.correct.views.find((v:{at:string})=>v.at==='3').views[1])),'list');expect(items(at3[4],'list')).toHaveLength(2);expect(uint(items(at3[6],'list')[5])).toBe(1n);expect(key(items(at3[6],'list')[4])).toBe(key(q(-1,1)));expect(key(items(view('correct',1)[6],'list')[4])).toBe(key(q(0,1)));
 put('isolation',{pass:true,privateSelfAndHiddenTruthExcluded:true,unknownVersusKnownNeutral:true,correctionAppends:true,goalDoesNotRewriteBelief:true,noObserverEffectOnFocalChoices:true,blindHiddenBiographyInvariant:true});
});
it('identity400 original learner and boundary controls',async()=>{
 const b=fixture(),h=b.holders[0];let cases=0;
 for(let mask=0;mask<16;mask++)for(const mode of ['Actual','Opposite','Neutral','Absent']){
 let value:CanonicalValue|undefined,oldHistory:IdentityEvidence[]=[];
 for(let i=0;i<4;i++){const sign=mask&(1<<i)?1:-1,polarity=(mode==='Neutral'?0:mode==='Opposite'?-sign:sign)as -1|0|1,evidence=mode==='Absent'?null:{holder:'observer-a' as const,target:'target' as const,proposition:'positive-task-fidelity' as const,ticket:i+1,polarity};
 if(evidence)value=appendSelf(value,list([text(SELF_OBS),h,C,text('positive-task-fidelity'),u(i+1),signed(polarity)]),C,1000000n,h);
 oldHistory=learnIdentityBelief('observer-a',oldHistory,evidence,'Mean');const mean=selfBelief(value,C,1000000n,h).mean,estimate=estimateIdentityBelief(oldHistory,'Mean');expect(mean?mean.numerator+'/'+mean.denominator:null).toBe(estimate.value);
 for(const goal of [1,-1]as const){const a=appraiseSelf(mean,BigInt(goal)),o=identityBeliefAppraisal(estimate,goal);expect(a.adverse?a.adverse.numerator+'/'+a.adverse.denominator:null).toBe(o.adverse);expect(a.affect.map(x=>x.numerator+'/'+x.denominator)).toEqual(o.affect??[]);cases++;}
 }}
 const safe=list([text(SELF_OBS),h,C,text('positive-task-fidelity'),u(1),signed(1)]);
 expect(()=>selfEvidence(safe,C,1000000n,b.holders[1])).toThrow();
 expect(()=>selfEvidence(safe,b.holders[1],1000000n,h)).toThrow();
 expect(()=>decodeCognitive(enc(cognitiveRecord(399,[u(4),safe],3)))).toThrow();
 expect(()=>appendSelf(appendSelf(undefined,safe,C,1000000n,h),safe,C,1000000n,h)).toThrow();
 const rows=items(decode(b.d.orderedInputs),'list'),ctx=items(rows.find(v=>key(items(v,'list')[2])===key(SELF_CONTEXT))!,'list')[3];
 expect(()=>selfContext(ctx,true,[...b.holders].reverse())).toThrow();
 const slots=[...items(decode(b.s.registry),'list')];slots[23]=list([text(SELF_MOTIVE),b.task,list([C])]);await expect(prepareCharacterModel({...b.s,registry:enc(list(slots))})).rejects.toThrow();
 const history:IdentityEvidence[]=[1,1,-1].map((polarity,i)=>({holder:'observer-a',target:'target',proposition:'positive-task-fidelity',ticket:i+1,polarity:polarity as 1|-1}));
 expect(estimateIdentityBelief(history,'Mean').value).toBe('1/3');expect(estimateIdentityBelief(history,'Latest').value).toBe('-1/1');expect(learnIdentityBelief('observer-a',[],history[0],'NoLearning')).toEqual([]);
 const e=JSON.parse(readFileSync(file,'utf8'));expect(e.main.means[1]).not.toBe(e.main.means[0]);expect(e.private.means[0]).toBe(null);expect(e.private.decisions.sha256).toBe(e.main.decisions.sha256);
 put('originalAndBoundaries',{pass:true,cases,LatestCounterexample:true,NoLearningCounterexample:true,PrivateOracleRejectedByNativeDisagreement:true,StandingAliasRejectedByNativePrivateSelfPair:true,foreignDuplicateAndUndeclaredRejected:true});
});
it('identity400 preservation',async()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),x=await start(fixture());active=x;let restored:typeof x.r|undefined,steps=0;
 for(let n=0;n<40;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));for(const h of [C,...x.b.holders])expect(hash(restored.identityBeliefView(h))).toBe(hash(x.r.identityBeliefView(h)));steps++;}if(!more)break;expect(n).toBeLessThan(39);if(x.r.snapshot().clock===2n)restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));}
 expect(hash(x.r.save())).toBe(e.main.terminal.sha256);expect(steps).toBeGreaterThan(0);
 const y=await start(fixture());active=y;while(y.r.snapshot().clock<2n)await y.r.settleNextInstant();const before=y.r.snapshot(),original=traces.traceRecordValue;let hit=false;
 const spy=vi.spyOn(traces,'traceRecordValue').mockImplementation(v=>{const out=original(v);if(v.event.phase===140n&&key(v.seamId)===key({kind:'typedIdentifier',namespaceId:1036n,payload:text('seam/assembled-self-belief')})){hit=true;throw Error('M400 rollback');}return out;});
 try{await expect(y.r.settleNextInstant()).rejects.toThrow('M400 rollback');expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(y.r.snapshot()[k])).toBe(hash(before[k]));}finally{spy.mockRestore();}
 put('preservation',{pass:true,repeat:true,continuations:steps,common140Rollback:true});
},560000);
it('identity400 prior consumer carry',async()=>{
 const b=old('positive'),x=await start({...b,s:{...b.s,rulesVersion:OBSERVER_IDENTITY_RULES,registrySchemaVersion:OBSERVER_IDENTITY_REGISTRY}});await finish(x);
 const oldReceipt=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M398_EVIDENCE.json','utf8')).positive,s=x.r.snapshot();
 expect(hash(s.state)).toBe(oldReceipt.state.sha256);expect(hash(s.outputs)).toBe(oldReceipt.outputs.sha256);
 const norm=(v:CanonicalValue)=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity'):v])));};
 expect(key(list(items(decode(s.trace),'list').map(norm)))).toBe(key(list(items(decode(unpack(oldReceipt.trace)),'list').map(norm))));
 put('carry',{pass:true,prior:'0.178',stateOutputsAndNormalizedTraceEqual:true});
},560000);
