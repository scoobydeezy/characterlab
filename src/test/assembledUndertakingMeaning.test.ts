import {dataRecord as baseRec} from '../campaign2/canonicalData';
import {it,expect} from 'vitest';
import {fixture as prior} from './assembledObserverIdentity.test';
import {decode,items,rec,f,key} from './fixtures/assembledAttributedKnowledge';
import {afterEach} from 'vitest';
import {fixture,start} from './fixtures/assembledUndertakingMeaning';
import {enc,list,text,C,q,uint} from './fixtures/assembledAttributedKnowledge';
import {UNDERTAKING_MEANING,undertakingMeaning,compileUndertakings,undertakingContext} from '../assembled/undertakingMeaning';
import {formationPath,formationValue,FORMATION_REASONS,finalFormationSignals} from '../assembled/formation';
import {identityJournal,qualificationParts} from '../assembled/identityEligibility';
import {restoreAuthoritativeState} from '../substrate/state';
import {itemPath} from '../assembled/itemWorld';
import {restorePreparedCharacterRun} from '../assembled/character';
import {cachedMemory} from './fixtures/assembledAttributedKnowledge';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error test-run package environment.
const continuation=process.env.CHARACTER_MEMORY_PACKAGE==='M405';
const file='docs/planning/ASSEMBLED_CHARACTER_'+(continuation?'M405':'M404')+'_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
const tag=(v:import('../substrate/canonicalEncoding').CanonicalValue,t:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&key(v.items[0])===key(text(t));
let active:Awaited<ReturnType<typeof start>>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,...(active?{state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null}:{})});}active=undefined;});
for(const seed of (continuation?[2,3,4,5,6,7]:[0,1]))it((continuation?'identity405':'identity404')+' native '+seed,async()=>{
 const x=await start(fixture(seed));active=x;const rows:unknown[]=[];let previous:string[]=[];let restored:typeof x.r|undefined,continuations=0;
 for(let n=0;n<64;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));continuations++;}if(!more)break;expect(n).toBeLessThan(63);const snap=x.r.snapshot(),state=restoreAuthoritativeState(decode(snap.state)),out=items(decode(snap.outputs),'list'),formed=formationValue(state.read(formationPath(C)).value,1000000n),reports=out.filter(v=>tag(v,UNDERTAKING_MEANING)),report=reports.at(-1),formation=out.filter(v=>tag(v,FORMATION_REASONS)).at(-1),decision=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n).at(-1);
 const journals=state.entries().filter(e=>e.path.rootStateTypeId===415n&&e.path.fieldId===2n).flatMap(e=>identityJournal(e.value)),journal=journals.filter(v=>key(qualificationParts(v,1000000n).channel)===key({kind:'typedIdentifier',namespaceId:1041n,payload:text('CommitmentFidelity')}));for(let i=0;i<previous.length;i++)expect(key(journal[i])).toBe(previous[i]);previous=journal.map(key);
 if([3n,5n,7n,9n,11n].includes(snap.clock)){expect(report).toBeDefined();expect(decision).toBeDefined();expect(uint(f(rec(f(rec(decision!,409n),4n),419n),1n))).toBe(3n);const live=out.filter(v=>tag(v,'assembled-body-appraisal/0.1')).at(-1)!;for(const task of [x.b.task,x.b.other])expect(items(items(live,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task))).toBe(true);}
 rows.push({at:String(snap.clock),P:formed.P.numerator+'/'+formed.P.denominator,count:formed.entries.length,report:report?pack(enc(report)):null,formation:formation?pack(enc(formation)):null,decision:decision?pack(enc(decision)):null,parcel:pack(enc(state.read(itemPath(x.b.parcel)).value!)),carrier:pack(enc(state.read(itemPath(x.b.carrier)).value!))});
 if(seed===0&&snap.clock===3n)restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));
 }
 const snap=x.r.snapshot();expect(x.r.diagnostic()).toBeUndefined();expect(previous.length).toBeGreaterThan(0);if(seed===0)expect(continuations).toBeGreaterThan(0);put('seed'+seed,{pass:true,seed,continuations,rows,input:pack(x.b.d.orderedInputs),state:pack(snap.state),outputs:pack(snap.outputs),trace:pack(snap.trace),terminal:seed===0?pack(x.r.save()):{sha256:hash(x.r.save())}});
},560000);

import {record,map,type CanonicalValue} from '../substrate/canonicalEncoding';
import {sid} from '../assembled/skill';
import {compileDescribedReasons} from '../assembled/reasons';
import {analyzeOptions} from '../assembled/configurationMath';
import {ZERO,ONE,readQ,qValue,convolve,expectation,absolute,readDistribution} from '../campaign2/cognitiveMath';
import {UNDERTAKING_CONTEXT} from '../assembled/undertakingMeaning';
const unpack=(v:{deflateBase64:string})=>decode(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));
const evidence=()=>({...continuation?JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M404_EVIDENCE.json','utf8')):{},...JSON.parse(readFileSync(file,'utf8'))});
it((continuation?'identity405':'identity404')+' captured causal and probability gate',()=>{
 const b=fixture(),ds=items(items(decode(b.s.registry),'list')[0],'set'),definition=(name:string)=>f(baseRec(ds.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n&&key(f(v,1n))===key(sid(1027,'definition/'+name)))!,171n),4n),dice=definition('task-reason-dice'),arb=baseRec(definition('task-arbitration'),440n),summaries:unknown[]=[];
 const analyze=(raw:CanonicalValue)=>{const nuclei=compileDescribedReasons(raw,dice,5,'SourceCoverage',true,true).nuclei,options=items(f(rec(f(rec(raw,403n),2n),398n),3n),'list').map(v=>f(rec(v,397n),1n)).map(candidate=>{let distribution=new Map([[0n,ONE]]),reasonMass=ZERO;for(const n of nuclei.filter(n=>key(f(rec(f(rec(n,407n),1n),404n),1n))===key(candidate))){const d=readDistribution(f(rec(n,407n),7n));distribution=convolve(distribution,d);reasonMass=reasonMass.add(absolute(expectation(d)));}return {key:candidate,distribution,reasonMass};});return analyzeOptions(options,readQ(f(arb,1n)),readQ(f(arb,2n)),5);};
 for(const seed of (continuation?[0,1,2,3,4,5,6,7]:[0,1])){const e=evidence()['seed'+seed],traces=items(unpack(e.trace),'list').map(v=>rec(v,160n)),meaning=traces.filter(t=>key(f(t,5n))===key(sid(1036,'seam/assembled-undertaking-meaning'))),formation=traces.filter(t=>key(f(t,5n))===key(sid(1036,'seam/assembled-formation')));expect(meaning.length).toBe(7);
 for(const t of meaning){const pair=items(f(t,12n),'list'),out=items(f(t,13n),'list'),expected=undertakingMeaning(pair[0],pair[1],b.definitions);expect(key(out[0])).toBe(key(expected.output));expect(key(out[1])).toBe(key(expected.report));expect(items(f(t,10n),'list')).toHaveLength(0);expect(items(f(t,11n),'list')).toHaveLength(0);const event=rec(f(t,4n),130n),parents=items(f(event,8n),'list');expect(traces.some(other=>{const ev=rec(f(other,4n),130n);return key(f(ev,5n))===key(sid(1001,'event/assembled-identity-context'))&&key(f(ev,6n))===key(pair[1])&&parents.some(id=>key(id)===key(f(ev,1n)));})).toBe(true);for(const [n,v]of rec(pair[0],403n).fields)if(n!==4n)expect(key(f(rec(out[0],403n),n))).toBe(key(v));}
 const probe=formation.find(t=>{const ev=rec(f(t,4n),130n);return key(f(ev,2n))===key({kind:'signed',value:11n})&&typeof f(t,13n)!=='boolean'&&(f(t,13n)as {kind:string}).kind==='list'&&items(f(t,13n),'list').length===2;})!;expect(probe).toBeDefined();const input=items(f(probe,12n),'list'),output=items(f(probe,13n),'list'),prior=input[1],formed=formationValue(prior,1000000n);if(!continuation){expect(formed.entries).toHaveLength(4);expect(formed.P.numerator).not.toBe(0n);}else{expect(formed.entries.length).toBeGreaterThan(0);expect(formed.entries.length).toBeLessThanOrEqual(4);expect(formed.entries.length).toBe(e.rows.find((r:{at:string})=>r.at==='9').count);}const expected=finalFormationSignals(input[0],prior,true,1000000n);expect(key(output[0])).toBe(key(expected.output));expect(key(f(rec(input[0],403n),4n))).toBe(key(f(rec(output[0],403n),4n)));
 const withHistory=analyze(output[0]),without=analyze(input[0]),actual=unpack(e.rows.find((r:{at:string})=>r.at==='11').decision),actualData=rec(f(rec(f(rec(actual,409n),4n),419n),2n),420n),actualP=items(f(actualData,2n),'list').map(v=>list([f(rec(v,421n),1n),f(rec(v,421n),2n)])),projection=(a:ReturnType<typeof analyze>)=>list(a.probabilities.map(p=>list([p.key,qValue(a.mode==='Auto'?(key(p.key)===key(a.ranked[0].key)?ONE:ZERO):p.probability)])));expect(key(list(actualP))).toBe(key(list(withHistory.probabilities.map(p=>list([p.key,qValue(p.probability)])))));if(!continuation)expect(key(projection(withHistory))).not.toBe(key(projection(without)));if(formed.P.equals(ZERO))expect(key(projection(withHistory))).toBe(key(projection(without)));expect(uint(f(actualData,8n))).toBe(BigInt({Auto:1,QuietRoll:2,PlayerFacingRoll:3}[withHistory.mode as 'Auto'|'QuietRoll'|'PlayerFacingRoll']));
 const appointment=withHistory.probabilities.find(p=>key(f(rec(p.key,395n),2n))===key(sid(1027,'definition/undertaking-attend')))!;expect(appointment).toBeDefined();summaries.push({seed,different:key(projection(withHistory))!==key(projection(without)),modes:[withHistory.mode,without.mode],historyCount:formed.entries.length,P:formed.P.numerator+'/'+formed.P.denominator,withHistory:pack(enc(projection(withHistory))),withoutHistory:pack(enc(projection(without))),meaningPreserved:true,rawHasContextParent:true,noPrivateReads:true});
 }
 expect(summaries.some(v=>(v as {different:boolean}).different)).toBe(true);put('causalGate',{pass:true,allEightFixedSeeds:continuation,comparisons:summaries,proof:'exact production probability analysis on captured actual inputs; only focal standing omitted'});
});
it('identity404 admission and meaning boundaries',()=>{
 const b=fixture(),slots=items(decode(b.s.registry),'list'),defs=compileUndertakings(slots[22],b.actions)!;expect(defs).toHaveLength(3);expect(compileUndertakings(list([text('assembled-identity-eligibility/0.1')]),b.actions)).toBeUndefined();
 const wrap=(rows:CanonicalValue[])=>list([text('assembled-identity-eligibility/0.1'),list([text(UNDERTAKING_MEANING),list(rows)])]);
 for(const rows of [[],[defs[0],defs[0]],[list([text('bad'),...items(defs[0],'list').slice(1)])],[list([...items(defs[0],'list').slice(0,2),map([])])]])expect(()=>compileUndertakings(wrap(rows),b.actions)).toThrow();
 const e=evidence().seed0,trace=items(unpack(e.trace),'list').map(v=>rec(v,160n)).find(t=>key(f(t,5n))===key(sid(1036,'seam/assembled-undertaking-meaning'))&&key(f(rec(f(t,4n),130n),2n))===key({kind:'signed',value:3n}))!,pair=items(f(trace,12n),'list'),ctx=items(pair[1],'list');
 expect(()=>undertakingContext(pair[1],undefined)).toThrow();expect(()=>undertakingContext(ctx[1],defs)).toThrow();expect(()=>undertakingContext(list([...ctx.slice(0,2),C,...ctx.slice(3)]),defs)).toThrow();
 for(const available of [false,true])for(const accepted of [false,true])for(const contrary of [false,true]){const c=list([...ctx.slice(0,3),available,accepted,contrary]),v=rec(undertakingMeaning(pair[0],c,defs).output,403n),m=f(v,4n)as Extract<CanonicalValue,{kind:'map'}>;for(const [candidate,value]of m.entries){const fulfilling=key(f(rec(candidate,395n),2n))===key(sid(1027,'definition/protocol-contact-one'));expect(readQ(value)).toEqual(available&&accepted&&(contrary?!fulfilling:fulfilling)?ONE:ZERO);}for(const [n,value]of rec(pair[0],403n).fields)if(n!==4n)expect(key(f(v,n))).toBe(key(value));}
 put('boundaries',{pass:true,completeFiveActionDomain:true,eightAvailabilityAcceptanceInterpretationCases:true,unknownAndLegacyRejected:true,otherRawFieldsUnchanged:true});
});
import {vi} from 'vitest';
import * as traceProducer from '../substrate/trace';
import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {FINAL_FORMATION_RULES,FINAL_FORMATION_REGISTRY,UNDERTAKING_RULES,UNDERTAKING_REGISTRY} from '../assembled/model';
async function finish(r:Awaited<ReturnType<typeof createCharacterRun>>){for(let n=0;n<64;n++){if(!await r.settleNextInstant())return;expect(n).toBeLessThan(63);}throw Error('settle cap');}
it('identity404 preservation and legacy carry',async()=>{
 const e=evidence(),x=await start(fixture(0));active=x;await finish(x.r);expect(hash(x.r.save())).toBe(e.seed0.terminal.sha256);
 const y=await start(fixture(0));active=y;while(y.r.snapshot().clock<2n)await y.r.settleNextInstant();const before=y.r.snapshot(),original=traceProducer.traceRecordValue;let hit=false;const spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{if(v.event.phase===80n&&typeof v.outputProjection!=='boolean'&&v.outputProjection.kind==='list'&&v.outputProjection.items.length===2&&tag(v.outputProjection.items[1],UNDERTAKING_MEANING)){hit=true;throw Error('M404 rollback');}return original(v);});try{await expect(y.r.settleNextInstant()).rejects.toThrow('M404 rollback');expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(y.r.snapshot()[k])).toBe(hash(before[k]));}finally{spy.mockRestore();}
 const b=prior(),old=await prepareCharacterModel({...b.s,rulesVersion:FINAL_FORMATION_RULES,registrySchemaVersion:FINAL_FORMATION_REGISTRY}),next=await prepareCharacterModel({...b.s,rulesVersion:UNDERTAKING_RULES,registrySchemaVersion:UNDERTAKING_REGISTRY}),a=cachedMemory(await createCharacterRun(old,b.d)),z=cachedMemory(await createCharacterRun(next,b.d));await finish(a);await finish(z);for(const k of ['state','outputs']as const)expect(hash(a.snapshot()[k])).toBe(hash(z.snapshot()[k]));const normal=(bytes:Uint8Array)=>list(items(decode(bytes),'list').map(v=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity'):v])));}));expect(key(normal(a.snapshot().trace))).toBe(key(normal(z.snapshot().trace)));
 await expect(prepareCharacterModel({...fixture().s,rulesVersion:FINAL_FORMATION_RULES,registrySchemaVersion:FINAL_FORMATION_REGISTRY})).rejects.toThrow();
 put('preservation',{pass:true,exactRepeat:true,lateMeaningRollback:true,undeclaredContentCarry:'0.180/0.181 exact state/output and trace except model/run identity',carryHashes:{state:hash(a.snapshot().state),outputs:hash(a.snapshot().outputs),normalizedTrace:hash(enc(normal(a.snapshot().trace)))},legacyDeclarationRejected:true});
},560000);
