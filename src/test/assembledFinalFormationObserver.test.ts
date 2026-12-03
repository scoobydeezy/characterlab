import {it,expect,afterEach,vi} from 'vitest';
import {fixture as old,finish} from './assembledSelfMotivation.test';
import {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {FINAL_FORMATION_RULES,FINAL_FORMATION_REGISTRY} from '../assembled/model';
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
const file='docs/planning/ASSEMBLED_CHARACTER_M402_OBSERVER_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')}),unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
type Case='main'|'absent'|'private'|'hidden'|'correct'|'goal'|'blind0'|'blind2'|'pressure'|'trivial';
export function fixture(name:Case='main'){
 const b=old(name==='hidden'?'hidden':name==='pressure'?'pressure':name==='trivial'?'trivial':'inactive'),slots=[...items(decode(b.s.registry),'list')],holders=[...items(items(slots[18],'list')[2],'list')];
 slots[23]=list([text(SELF_MOTIVE),b.task,list(holders)]);
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')],at=(a[0]as {value:bigint}).value;
 if(key(a[2])===key(SELF_CONTEXT))a[3]=list([text(SELF_MOTIVE),name!=='private',signed(1),false,list(holders.map((h,i)=>list([h,text(name.startsWith('blind')?'Absent':i===1?(name==='absent'?'Absent':'Neutral'):name==='correct'&&at>=3n?'Actual':'Opposite'),signed(name==='goal'&&at===4n?-1:1)])))]);
 return list(a);});
 return {...b,name,holders,s:{...b.s,rulesVersion:FINAL_FORMATION_RULES,registrySchemaVersion:FINAL_FORMATION_REGISTRY,registry:enc(list(slots))},d:{...b.d,runSeed:new Uint8Array(32).fill(name==='blind2'?2:0),orderedInputs:enc(list(rows))}};
}
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:Pick<X,'r'>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null});}active=undefined;});
for(const name of ['main','private','hidden','correct','blind0','blind2']as Case[])it('identity402observer native '+name,async()=>{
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
 if(name==='main'){let count=0;for(const v of items(decode(snap.trace),'list')){const t=rec(v,160n);if(key(f(t,5n))!==key({kind:'typedIdentifier',namespaceId:1036n,payload:text('seam/assembled-formation')}))continue;const emitted=f(t,13n);if(typeof emitted==='boolean'||emitted.kind!=='list'||emitted.items.length!==2)continue;const report=emitted.items[1];if(typeof report==='boolean'||report.kind!=='list'||key(report.items[0])!==key(text('assembled-formation/0.1/reasons')))continue;const reads=items(f(t,11n),'list');expect(reads).toHaveLength(1);const read=rec(reads[0],147n),path=rec(f(read,2n),140n);expect(uint(f(path,1n))).toBe(1503n);expect(uint(f(path,2n))).toBe(1n);if(f(read,3n)===true)expect(key(f(read,4n))).toBe(key(items(f(t,12n),'list')[1]));else {expect(f(read,3n)).toBe(false);expect(f(read,4n)).toBe(false);expect(items(items(f(t,12n),'list')[1],'list')).toHaveLength(0);}count++;}expect(count).toBe(4);}
 put(name,{pass:true,means:beliefs.map(b=>b.mean?b.mean.numerator+'/'+b.mean.denominator:null),views,finalViews:last.map(v=>pack(enc(list(v)))),state:pack(snap.state),outputs:pack(snap.outputs),decisions:pack(enc(list(out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)))),terminal:name==='main'?pack(x.r.save()):{sha256:hash(x.r.save())}});
},560000);
it('identity402observer isolation and correction gate',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),view=(n:string,i:number)=>items(decode(unpack(e[n].finalViews[i])),'list');
 for(const n of ['private','hidden'])for(const i of [1,2])expect(e[n].finalViews[i].sha256).toBe(e.main.finalViews[i].sha256);
 for(const i of [1,2])expect(e.blind0.finalViews[i].sha256).toBe(e.blind2.finalViews[i].sha256);
 expect(e.blind0.decisions.sha256).not.toBe(e.blind2.decisions.sha256);
 for(const n of ['private','hidden','correct'])expect(e[n].decisions.sha256).toBe(e.main.decisions.sha256);
 const before=items(view('main',1)[4],'list'),after=items(view('correct',1)[4],'list');expect(key(before[0])).toBe(key(after[0]));expect(key(before[1])).not.toBe(key(after[1]));
 expect(e.main.means[2]).toBe('0/1');
 for(const n of ['main','private','correct','hidden']){const v=view(n,1);for(const o of items(v[4],'list')){const a=items(o,'list');expect(a).toHaveLength(6);expect(key(a[1])).toBe(key(v[1]));expect(key(a[2])).toBe(key(C));}}
 const at3=items(decode(unpack(e.correct.views.find((v:{at:string})=>v.at==='3').views[1])),'list');expect(items(at3[4],'list')).toHaveLength(2);expect(uint(items(at3[6],'list')[5])).toBe(1n);expect(key(items(at3[6],'list')[4])).toBe(key(q(-1,1)));expect(key(items(view('correct',1)[6],'list')[4])).toBe(key(q(0,1)));
 put('isolation',{pass:true,privateSelfAndHiddenTruthExcluded:true,unknownVersusKnownNeutral:true,correctionAppends:true,noObserverEffectOnFocalChoices:true,blindHiddenBiographyInvariant:true});
});
it('identity402observer preservation',async()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),x=await start(fixture());active=x;let restored:typeof x.r|undefined,steps=0;
 for(let n=0;n<40;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));for(const h of [C,...x.b.holders])expect(hash(restored.identityBeliefView(h))).toBe(hash(x.r.identityBeliefView(h)));steps++;}if(!more)break;expect(n).toBeLessThan(39);if(x.r.snapshot().clock===2n)restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));}
 expect(hash(x.r.save())).toBe(e.main.terminal.sha256);expect(steps).toBeGreaterThan(0);
 const y=await start(fixture());active=y;while(y.r.snapshot().clock<2n)await y.r.settleNextInstant();const before=y.r.snapshot(),original=traces.traceRecordValue;let hit=false;
 const spy=vi.spyOn(traces,'traceRecordValue').mockImplementation(v=>{const out=original(v);if(v.event.phase===80n&&typeof v.outputProjection!=='boolean'&&v.outputProjection.kind==='list'&&v.outputProjection.items.length===2&&typeof v.outputProjection.items[1]!=='boolean'&&v.outputProjection.items[1].kind==='list'&&key(v.outputProjection.items[1].items[0])===key(text('assembled-formation/0.1/reasons'))){hit=true;throw Error('M402 rollback');}return out;});
 try{await expect(y.r.settleNextInstant()).rejects.toThrow('M402 rollback');expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(y.r.snapshot()[k])).toBe(hash(before[k]));}finally{spy.mockRestore();}
 put('preservation',{pass:true,repeat:true,continuations:steps,late80ReceivingRollback:true});
},560000);

import {OBSERVER_IDENTITY_RULES,OBSERVER_IDENTITY_REGISTRY} from '../assembled/model';
import {formationPath,formationValue} from '../assembled/formation';
it('identity402observer zero formation carry',async()=>{
 const b=fixture('trivial'),x=await start(b),y=await start({...b,s:{...b.s,rulesVersion:OBSERVER_IDENTITY_RULES,registrySchemaVersion:OBSERVER_IDENTITY_REGISTRY}});await finish(x);await finish(y);
 const a=x.r.snapshot(),z=y.r.snapshot();expect(hash(a.state)).toBe(hash(z.state));expect(formationValue(restoreAuthoritativeState(decode(a.state)).read(formationPath(C)).value,1000000n).P.numerator).toBe(0n);
 const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&key(v.items[0])===key(text('assembled-formation/0.1/reasons'));
 const normalOutputs=(b:Uint8Array)=>{const all=items(decode(b),'list');return list(all.filter(v=>!tag(v)));};expect(key(normalOutputs(a.outputs))).toBe(key(normalOutputs(z.outputs)));
 const normalTrace=(bytes:Uint8Array)=>list(items(decode(bytes),'list').filter(v=>key(f(rec(v,160n),5n))!==key({kind:'typedIdentifier',namespaceId:1036n,payload:text('seam/assembled-formation')})).map(v=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity'):v])));}));
 expect(key(normalTrace(a.trace))).toBe(key(normalTrace(z.trace)));
 put('zeroCarry',{pass:true,old:'0.179',zeroP:true,stateEqual:true,outputsEqualExceptFormationDiagnosticReports:true,formationReports:[pack(enc(list(items(decode(a.outputs),'list').filter(tag)))),pack(enc(list(items(decode(z.outputs),'list').filter(tag))))],traceEqualExceptFormationDiagnosticAndModelRunIdentity:true});
},560000);

import {finalFormationSignals,FORMATION} from '../assembled/formation';
it('identity402observer mixed standing preservation',()=>{
 const e=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M401_EVIDENCE.json','utf8')),outputs=items(decode(unpack(e.seed0.outputs)),'list'),decision=outputs.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n&&key(f(v,2n))===key(signed(3)))!,raw=rec(f(rec(f(rec(decision,409n),3n),408n),2n),403n),state=restoreAuthoritativeState(decode(unpack(e.seed0.state))),entry=formationValue(state.read(formationPath(C)).value,1000000n).entries[0],prior=list([text(FORMATION),list([entry]),items(entry,'list')[5]]);
 // Kernel boundary control: keep captured competing standing bytes under a distinct owner label.
 // This is a source-preservation test, not an authored native psychology witness.
 const mixed=record(raw.schema,new Map([...raw.fields].map(([n,v])=>[n,n===6n?list(items(v,'list').map(v=>{const a=items(v,'list'),signal=rec(a[2],402n);return uint(f(rec(f(signal,1n),401n),3n))===3n?list([text('protectiveStanding'),a[1],a[2]]):v;})):v]))),result=rec(finalFormationSignals(mixed,prior,true,1000000n).output,403n);
 for(const n of [3n,6n]){const kind=n===3n?'set':'list',old=items(f(rec(mixed,403n),n),kind),after=items(f(result,n),kind).map(key);for(const v of old)expect(after).toContain(key(v));expect(after.length).toBe(old.length+2);}
 expect(key(f(result,4n))).toBe(key(f(raw,4n)));put('mixedStanding',{pass:true,syntheticKernelBoundaryControl:true,existingStandingSignalsDescriptionsAndMeaningPreserved:true});
});
