/** M542 final Family12.12 package2: M402's assembledFinalFormationObserver gates on final0.186. Generated (gen542)
 * from assembledFinalFormationObserver.test.ts: the exact M402 observer fixture passes through the rules-only
 * receiver (fixtures/assembledFormationFinal); every assertion unchanged; evidence to M542; prefix
 * identity402observer -> final542observer; the zero formation carry control keeps its historical rules run. */
import {receiveFinalFormation} from './fixtures/assembledFormationFinal';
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
const file='docs/planning/ASSEMBLED_CHARACTER_M542_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')}),unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
type Case='main'|'absent'|'private'|'hidden'|'correct'|'goal'|'blind0'|'blind2'|'pressure'|'trivial';
function observerFixture(name:Case='main'){
 const b=old(name==='hidden'?'hidden':name==='pressure'?'pressure':name==='trivial'?'trivial':'inactive'),slots=[...items(decode(b.s.registry),'list')],holders=[...items(items(slots[18],'list')[2],'list')];
 slots[23]=list([text(SELF_MOTIVE),b.task,list(holders)]);
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')],at=(a[0]as {value:bigint}).value;
 if(key(a[2])===key(SELF_CONTEXT))a[3]=list([text(SELF_MOTIVE),name!=='private',signed(1),false,list(holders.map((h,i)=>list([h,text(name.startsWith('blind')?'Absent':i===1?(name==='absent'?'Absent':'Neutral'):name==='correct'&&at>=3n?'Actual':'Opposite'),signed(name==='goal'&&at===4n?-1:1)])))]);
 return list(a);});
 return {...b,name,holders,s:{...b.s,rulesVersion:FINAL_FORMATION_RULES,registrySchemaVersion:FINAL_FORMATION_REGISTRY,registry:enc(list(slots))},d:{...b.d,runSeed:new Uint8Array(32).fill(name==='blind2'?2:0),orderedInputs:enc(list(rows))}};
}
export function fixture(name:Case='main'){return receiveFinalFormation(observerFixture(name));}
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:Pick<X,'r'>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null});}active=undefined;});
for(const name of ['main','private','hidden','correct','blind0','blind2']as Case[])it('final542observer native '+name,async()=>{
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
it('final542observer isolation and correction gate',()=>{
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
it('final542observer preservation',async()=>{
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
it('final542observer zero formation carry',async()=>{
 const b=fixture('trivial'),x=await start(b),y=await start({...b,s:{...b.s,rulesVersion:OBSERVER_IDENTITY_RULES,registrySchemaVersion:OBSERVER_IDENTITY_REGISTRY}});await finish(x);await finish(y);
 const a=x.r.snapshot(),z=y.r.snapshot();expect(hash(a.state)).toBe(hash(z.state));expect(formationValue(restoreAuthoritativeState(decode(a.state)).read(formationPath(C)).value,1000000n).P.numerator).toBe(0n);
 const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&key(v.items[0])===key(text('assembled-formation/0.1/reasons'));
 const normalOutputs=(b:Uint8Array)=>{const all=items(decode(b),'list');return list(all.filter(v=>!tag(v)));};expect(key(normalOutputs(a.outputs))).toBe(key(normalOutputs(z.outputs)));
 const normalTrace=(bytes:Uint8Array)=>list(items(decode(bytes),'list').filter(v=>key(f(rec(v,160n),5n))!==key({kind:'typedIdentifier',namespaceId:1036n,payload:text('seam/assembled-formation')})).map(v=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity'):v])));}));
 expect(key(normalTrace(a.trace))).toBe(key(normalTrace(z.trace)));
 put('zeroCarry',{pass:true,old:'0.179',zeroP:true,stateEqual:true,outputsEqualExceptFormationDiagnosticReports:true,formationReports:[pack(enc(list(items(decode(a.outputs),'list').filter(tag)))),pack(enc(list(items(decode(z.outputs),'list').filter(tag))))],traceEqualExceptFormationDiagnosticAndModelRunIdentity:true});
},560000);

import {finalFormationSignals,FORMATION} from '../assembled/formation';
it('final542observer mixed standing preservation',()=>{
 const e=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M401_EVIDENCE.json','utf8')),outputs=items(decode(unpack(e.seed0.outputs)),'list'),decision=outputs.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n&&key(f(v,2n))===key(signed(3)))!,raw=rec(f(rec(f(rec(decision,409n),3n),408n),2n),403n),state=restoreAuthoritativeState(decode(unpack(e.seed0.state))),entry=formationValue(state.read(formationPath(C)).value,1000000n).entries[0],prior=list([text(FORMATION),list([entry]),items(entry,'list')[5]]);
 // Kernel boundary control: keep captured competing standing bytes under a distinct owner label.
 // This is a source-preservation test, not an authored native psychology witness.
 const mixed=record(raw.schema,new Map([...raw.fields].map(([n,v])=>[n,n===6n?list(items(v,'list').map(v=>{const a=items(v,'list'),signal=rec(a[2],402n);return uint(f(rec(f(signal,1n),401n),3n))===3n?list([text('protectiveStanding'),a[1],a[2]]):v;})):v]))),result=rec(finalFormationSignals(mixed,prior,true,1000000n).output,403n);
 for(const n of [3n,6n]){const kind=n===3n?'set':'list',old=items(f(rec(mixed,403n),n),kind),after=items(f(result,n),kind).map(key);for(const v of old)expect(after).toContain(key(v));expect(after.length).toBe(old.length+2);}
 expect(key(f(result,4n))).toBe(key(f(raw,4n)));put('mixedStanding',{pass:true,syntheticKernelBoundaryControl:true,existingStandingSignalsDescriptionsAndMeaningPreserved:true});
});
it('final542observer layout',()=>{for(const name of ['main','absent','private','hidden','correct','goal','blind0','blind2','pressure','trivial']as Case[]){const x=fixture(name);expect(x.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');expect(x.s.registry).toEqual(observerFixture(name).s.registry);expect(x.holders).toEqual(observerFixture(name).holders);}});
/* correspondence542: every accepted M402 observer record (historical failure- records excluded) under the same name,
 * every value equal; a terminal save block by the same-version reader below; every other block byte-exact (re-hashed
 * from its bytes); a terminal save hash may differ only where the same record's state block is byte-exact. */
/* M542 diagnosis (first correspondence542 run): the shared final-save reader reads an accepted 0.167-era save whose
 * formation rows predate final formation (protection/0.1 seam). M402's save already ran final formation0.180
 * (formation/0.2 seam), so no formation kernel changes across this comparison: the same-version reader requires every
 * save field but model/run identity, every output and every trace field but model/run identity byte-exact, formation
 * rows included (stricter than the shared reader: no description-order or standing class). */
const FORMATION_SEAM=()=>key({kind:'typedIdentifier',namespaceId:1036n,payload:text('seam/assembled-formation')});
function sameFormationSave(a:any,b:any,p:string){
 const x=rec(decode(unpack(a)),132n),y=rec(decode(unpack(b)),132n);expect(hash(unpack(b)),p).toBe(b.sha256);
 for(const k of [1n,4n,5n,6n,7n,8n,9n,10n,12n])expect(key(f(y,k)),p+' save field '+k).toBe(key(f(x,k)));
 const ra=items(f(x,11n),'list'),rb=items(f(y,11n),'list');expect(rb).toHaveLength(ra.length);let formation=0;
 for(let i=0;i<ra.length;i++){const s=rec(ra[i],160n),t=rec(rb[i],160n);for(let k=1n;k<=19n;k++){if(k===2n||k===3n)continue;expect(key(f(t,k)),p+' trace '+i+' field '+k).toBe(key(f(s,k)));}if(key(f(s,5n))===FORMATION_SEAM())formation++;}
 expect(formation).toBeGreaterThan(0);
 return {path:p,traceRows:ra.length,formationRows:formation,old:a.sha256,current:b.sha256,sameFormationVersion:true};
}
it('correspondence542 final observer against accepted M402',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),acc='docs/planning/ASSEMBLED_CHARACTER_M402_OBSERVER_EVIDENCE.json',old=JSON.parse(readFileSync(acc,'utf8')),header=['candidate','production'],failed=(k:string)=>k.startsWith('failure-');
 const retained=Object.keys(w).filter(failed),names=Object.keys(old).filter(k=>!failed(k));
 expect(Object.keys(w).filter(k=>!header.includes(k)&&!retained.includes(k)&&k!=='correspondence542').sort()).toEqual([...names].sort());
 const block=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';let blocks=0;const saves:any[]=[],terminal:string[]=[];
 const walk=(a:any,b:any,p:string,r:string)=>{
  if(block(a)&&p.endsWith('/terminal')){expect(block(b),p).toBe(true);saves.push(sameFormationSave(a,b,'m402observer/'+p));return;}
  if(block(a)){expect(block(b),p).toBe(true);const u=unpack(b);expect(u.length,p).toBe(b.length);expect(hash(u),p).toBe(b.sha256);expect(b.sha256,p).toBe(a.sha256);expect(b.length,p).toBe(a.length);blocks++;return;}
  if(p.endsWith('/terminal')){expect(Object.keys(b)).toEqual(['sha256']);if(b.sha256!==a.sha256){expect(w[r].state.sha256,p+' state').toBe(old[r].state.sha256);terminal.push(p);}return;}
  if(a&&typeof a==='object'){expect(b&&typeof b==='object',p).toBe(true);expect(Object.keys(b).sort(),p).toEqual(Object.keys(a).sort());for(const k of Object.keys(a))walk(a[k],b[k],p+'/'+k,r);return;}
  expect(b,p).toEqual(a);};
 for(const k of names)walk(old[k],w[k],k,k);
 const rows=saves.reduce((a:number,x:any)=>a+x.traceRows,0);
 console.info('M542 correspondence',names.length,blocks,saves.length,rows,terminal.length);
 expect(w.correspondence542).toBeUndefined();w.candidate='0.186';w.production='063bdd72';
 w.correspondence542={accepted:acc,historicalFailedExcluded:Object.keys(old).filter(failed),records:names.length,blocksByteExact:blocks,saves,traceRows:rows,terminalSaveHashDiffersStateExact:terminal,retainedFailures:retained,classification:'Every accepted M402 observer record has the same name and every value equal; the terminal save by the same-formation-version reader (accepted save already final formation0.180); every other block byte-exact; a terminal save hash differs only with the same record state byte-exact (save header names the run rules version); candidate header final0.186.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
