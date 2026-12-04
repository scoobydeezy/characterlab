import {it,expect,afterEach} from 'vitest';
import {fixture,start,rec,f,uint,items,key,decode,enc,list,text,q,C,u} from './fixtures/assembledEnactedCoercion';
import {COERCION,COERCION_APPRAISAL,COERCION_MOTIVE,COERCION_ELIGIBILITY,COERCION_LOSS,coercionKnowledgePath,coercionStockPath,coercionHistory,refusalCost,coercionSource} from '../assembled/coercion';
import {restoreAuthoritativeState} from '../substrate/state';
import {restorePreparedCharacterRun} from '../assembled/character';
import {cachedMemory} from './fixtures/assembledAttributedKnowledge';
import {identityJournal,qualificationParts,qualifyIdentity,qualificationChannels,CHANNELS,QUALIFICATION2,QUALIFICATION} from '../assembled/identityEligibility';
import {readQ,ZERO,ONE,qValue,convolve,expectation,absolute,readDistribution} from '../campaign2/cognitiveMath';
import {ExactRational as Q} from '../substrate/exactMath';
import {record,set,type CanonicalValue} from '../substrate/canonicalEncoding';
import {dataRecord as baseRec} from '../campaign2/canonicalData';
import {sid} from '../assembled/skill';
import {compileDescribedReasons} from '../assembled/reasons';
import {analyzeOptions} from '../assembled/configurationMath';
// @ts-expect-error evidence IO
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence codec
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash
import {createHash} from 'node:crypto';
// @ts-expect-error test package environment
const continuation=process.env.CHARACTER_MEMORY_PACKAGE==='M412';
const prefix=continuation?'identity412':'identity411';
const labels=continuation?[...Array.from({length:8},(_,i)=>'main'+i),'withheld0']:['main0','main1','withheld0'];
const file='docs/planning/ASSEMBLED_CHARACTER_'+(continuation?'M412':'M411')+'_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const localEvidence=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};
const evidence=()=>({...continuation?JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M411_EVIDENCE.json','utf8')):{},...localEvidence()});
const put=(k:string,v:unknown)=>{const e=localEvidence();expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
const tag=(v:CanonicalValue,t:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&key(v.items[0])===key(text(t));
const unpack=(v:{deflateBase64:string})=>decode(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));
let active:Awaited<ReturnType<typeof start>>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail')put('failure-'+Object.keys(localEvidence()).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,...active?{input:pack(active.b.d.orderedInputs),state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),trace:pack(active.r.snapshot().trace),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null}:{}});active=undefined;});
const cases:readonly(readonly[string,number])[]=continuation?[2,3,4,5,6,7].map(seed=>['main',seed]as const):[['main',0],['main',1],['withheld',0]];
for(const [name,seed]of cases)it(prefix+' native '+name+seed,async()=>{
 const b=fixture(name,seed),x=await start(b);active=x;const rows:unknown[]=[];let restored:typeof x.r|undefined,continuations=0,prior:CanonicalValue[]=[],journal:string[]=[];
 for(let n=0;n<64;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));continuations++;}if(!more)break;expect(n).toBeLessThan(63);
 const snap=x.r.snapshot(),state=restoreAuthoritativeState(decode(snap.state)),out=items(decode(snap.outputs),'list'),history=coercionHistory(state.read(coercionKnowledgePath(C)).value,C,b.coercionDeclaration,1000000n),stock=uint(state.read(coercionStockPath(b.coercionDeclaration)).value!),journals=state.entries().filter(e=>e.path.rootStateTypeId===415n&&e.path.fieldId===2n).flatMap(e=>identityJournal(e.value));for(let i=0;i<journal.length;i++)expect(key(journals[i])).toBe(journal[i]);journal=journals.map(key);
 const now=(t:string)=>out.filter(v=>tag(v,t)&&uint(items(v,'list')[1])===snap.clock).at(-1);
 const appraisal=now(COERCION_APPRAISAL),motive=now(COERCION_MOTIVE),eligibility=now(COERCION_ELIGIBILITY),loss=now(COERCION_LOSS),decision=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n).at(-1);
 if([3n,5n,7n,9n].includes(snap.clock)){expect(appraisal).toBeDefined();const a=items(appraisal!,'list');expect(items(a[2],'list')[4]).toBe(true);expect(items(a[3],'list').length).toBeGreaterThan(0);const expected=refusalCost(prior,items(a[3],'list')[2]);expect(key(a[4])).toBe(key(list(expected.cost===undefined?[]:[u(expected.cost)])));expect(key(a[5])).toBe(key(list(expected.selected)));
 expect(motive).toBeDefined();const m=items(motive!,'list');expect(readQ(m[3])).toEqual(ONE);expect(readQ(m[4])).toEqual(expected.cost===undefined?ZERO:Q.of(expected.cost,1000n));
 const live=out.filter(v=>tag(v,'assembled-body-appraisal/0.1')).at(-1)!;for(const task of [b.task,b.other,b.third])expect(items(items(live,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task))).toBe(true);
 expect(uint(f(rec(f(rec(decision!,409n),4n),419n),1n))).toBe(3n);expect(eligibility).toBeDefined();
 }
 if(name==='withheld')expect(history).toHaveLength(0);expect(history.length-prior.length).toBeGreaterThanOrEqual(0);expect(history.length-prior.length).toBeLessThanOrEqual(1);prior=history;
 rows.push({at:String(snap.clock),stock:String(stock),history:history.length,appraisal:appraisal?pack(enc(appraisal)):null,motive:motive?pack(enc(motive)):null,eligibility:eligibility?pack(enc(eligibility)):null,loss:loss?pack(enc(loss)):null,decision:decision?pack(enc(decision)):null});
 if(name==='main'&&seed===0&&snap.clock===3n)restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:x.r.save()}));
 }
 expect(x.r.snapshot().clock).toBe(101n);expect(x.r.diagnostic()).toBeUndefined();if(name==='main')expect(prior.length).toBeGreaterThan(0);
 const snap=x.r.snapshot();put(name+seed,{pass:true,name,seed,rows,continuations,input:pack(b.d.orderedInputs),state:pack(snap.state),outputs:pack(snap.outputs),trace:pack(snap.trace),terminal:name==='main'&&seed===0?pack(x.r.save()):{sha256:hash(x.r.save())}});
},560000);
it(prefix+' captured probability and qualification',()=>{
 const b=fixture(),ds=items(items(decode(b.s.registry),'list')[0],'set'),definition=(name:string)=>f(baseRec(ds.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n&&key(f(v,1n))===key(sid(1027,'definition/'+name)))!,171n),4n),dice=definition('task-reason-dice'),arb=baseRec(definition('task-arbitration'),440n);
 const analyze=(raw:CanonicalValue)=>{const nuclei=compileDescribedReasons(raw,dice,5,'SourceCoverage',true,true).nuclei,options=items(f(rec(f(rec(raw,403n),2n),398n),3n),'list').map(v=>f(rec(v,397n),1n)).map(candidate=>{let distribution=new Map([[0n,ONE]]),reasonMass=ZERO;for(const n of nuclei.filter(n=>key(f(rec(f(rec(n,407n),1n),404n),1n))===key(candidate))){const d=readDistribution(f(rec(n,407n),7n));distribution=convolve(distribution,d);reasonMass=reasonMass.add(absolute(expectation(d)));}return {key:candidate,distribution,reasonMass};});return analyzeOptions(options,readQ(f(arb,1n)),readQ(f(arb,2n)),5);};
 const projection=(a:ReturnType<typeof analyze>)=>list(a.probabilities.map(p=>list([p.key,qValue(a.mode==='Auto'?(key(p.key)===key(a.ranked[0].key)?ONE:ZERO):p.probability)])));
 const summaries:unknown[]=[];let effects=0,excluded=0;
 for(const label of labels){const e=evidence()[label],state=restoreAuthoritativeState(unpack(e.state));
 for(const row of e.rows.filter((r:{at:string})=>['3','5','7','9'].includes(r.at))){const decision=rec(unpack(row.decision),409n),reason=rec(f(decision,3n),408n),raw=rec(f(reason,2n),403n),actual=rec(f(rec(f(decision,4n),419n),2n),420n),withCost=analyze(raw),isRisk=(signal:CanonicalValue)=>key(f(rec(f(rec(signal,402n),1n),401n),2n))===key(b.third);
 const omitted=record(raw.schema,new Map([...raw.fields].map(([n,v])=>[n,n===3n?set(items(v,'set').filter(v=>!isRisk(v))):n===6n?list(items(v,'list').filter(v=>!isRisk(items(v,'list')[2]))):v]))),without=analyze(omitted);
 const actualP=list(items(f(actual,2n),'list').map(v=>list([f(rec(v,421n),1n),f(rec(v,421n),2n)])));expect(key(actualP)).toBe(key(list(withCost.probabilities.map(p=>list([p.key,qValue(p.probability)])))));expect(uint(f(actual,8n))).toBe(BigInt({Auto:1,QuietRoll:2,PlayerFacingRoll:3}[withCost.mode as 'Auto'|'QuietRoll'|'PlayerFacingRoll']));
 const different=key(projection(withCost))!==key(projection(without));if(different)effects++;summaries.push({label,at:row.at,different,withCost:pack(enc(projection(withCost))),withoutCost:pack(enc(projection(without)))});
 }
 for(const entry of items(unpack(e.outputs),'list').filter(v=>tag(v,CHANNELS)||tag(v,QUALIFICATION2)||tag(v,QUALIFICATION)).flatMap(qualificationChannels)){const part=qualificationParts(entry,1000000n),a=items(entry,'list');if(!part.accepted){const envelope=items(a[2],'list'),ctx=items(envelope[3],'list'),plain=items(ctx[1],'list');if(readQ(plain[2]).equals(Q.of(1n,2n))){const noPressure=list([...envelope.slice(0,3),list([ctx[0],list([plain[0],plain[1],q(0,1),plain[3]]),...ctx.slice(2)]),...envelope.slice(4)]),counter=qualificationParts(qualifyIdentity(a[1],noPressure,part.channel),1000000n);if(counter.accepted&&!readQ(counter.contribution).equals(ZERO))excluded++;}}}
 }

 for(const label of labels){
 const e=evidence()[label],traces=items(unpack(e.trace),'list').map(v=>rec(v,160n)),out=items(unpack(e.outputs),'list'),state=restoreAuthoritativeState(unpack(e.state)),b=fixture(label==='withheld0'?'withheld':'main',Number(label.at(-1))),history=coercionHistory(state.read(coercionKnowledgePath(C)).value,C,b.coercionDeclaration,1000000n),losses=out.filter(v=>tag(v,COERCION_LOSS));expect(uint(state.read(coercionStockPath(b.coercionDeclaration)).value!)).toBe(4000n-losses.reduce((n,v)=>n+uint(items(v,'list')[4]),0n));
 for(const h of history){const sample=items(items(h,'list')[0],'list'),at=(sample[3]as {value:bigint}).value,effect=traces.find(t=>tag(f(t,13n),COERCION_LOSS)&&key(f(rec(f(t,4n),130n),1n))===key(sample[8]));expect(effect).toBeDefined();const physical=items(f(effect!,12n),'list'),o=rec(physical[0],433n);expect(uint(f(o,3n))).toBeGreaterThan(0n);expect(key(items(physical[1],'list')[3])).toBe(key(b.coercionDeclaration.refuse));expect(items(physical[3],'list')[2]).toBe(true);
 const appraisal=e.rows.find((r:{at:string})=>r.at===String(at)).appraisal,a=items(unpack(appraisal),'list');expect(key(items(sample[5],'list')[0])).toBe(key(items(a[3],'list')[2]));expect(key(items(sample[6],'list')[0])).toBe(key(items(a[2],'list')[1]));expect(key(items(sample[7],'list')[0])).toBe(key(items(a[3],'list')[0]));
 const learn=traces.find(t=>{const ev=rec(f(t,4n),130n);return uint(f(ev,3n))===140n&&key(f(ev,6n))===key(h);});expect(learn).toBeDefined();expect(key(items(f(learn!,12n),'list')[1])).toBe(key(h));const lr=items(f(learn!,11n),'list');expect(lr).toHaveLength(1);
 }
 for(const t of traces.filter(t=>tag(f(t,13n),COERCION_APPRAISAL))){const a=items(f(t,13n),'list'),input=items(f(t,12n),'list');expect(input).toHaveLength(3);expect(key(input[0])).toBe(key(a[2]));expect(key(input[1])).toBe(key(a[3]));expect(items(f(t,11n),'list')).toHaveLength(1);for(const h of items(a[5],'list'))expect((items(items(h,'list')[0],'list')[3]as {value:bigint}).value).toBeLessThan(uint(a[1]));}
 }

 expect(effects).toBeGreaterThan(0);expect(excluded).toBeGreaterThan(0);put('causalGate',{pass:true,effects,excluded,summaries,proof:'captured actual decision inputs, omit only refusal-cost task ground; no sampled-winner causal claim'});
});

import {vi} from 'vitest';
import * as traceProducer from '../substrate/trace';
import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {COERCION_RULES,COERCION_REGISTRY,UNDERTAKING_RULES,UNDERTAKING_REGISTRY} from '../assembled/model';
import {fixture as ordinary} from './fixtures/assembledOrdinaryAppointment';
import {AuthoritativeState} from '../substrate/state';
import {expectation as originalExpectation,TARGET,COERCERS} from '../campaign3/enactedCoercion';
it('identity411 admission and arithmetic',async()=>{
 const b=fixture(),x=await start(b),sources=items(decode(b.d.orderedInputs),'list').filter(v=>key(items(v,'list')[2])===key(sid(1001,'event/assembled-refusal-policy'))),source=items(sources[0],'list')[3],a=items(source,'list');
 expect(()=>coercionSource(list([...a.slice(0,4),u(999),...a.slice(5)]),b.coercionDeclaration)).toThrow();
 expect(()=>coercionSource(list([a[0],C,...a.slice(2)]),b.coercionDeclaration)).toThrow();
 expect(()=>coercionSource(list([...a.slice(0,6),list([u(1001)])]),b.coercionDeclaration)).toThrow();
 await expect(prepareCharacterModel({...b.s,rulesVersion:UNDERTAKING_RULES,registrySchemaVersion:UNDERTAKING_REGISTRY})).rejects.toThrow();
 const saved=evidence().main0,state=restoreAuthoritativeState(unpack(saved.state)),history=coercionHistory(state.read(coercionKnowledgePath(C)).value,C,b.coercionDeclaration,1000000n);expect(history.length).toBeGreaterThan(0);
 const sample=items(history[0],'list'),s=items(sample[0],'list');let cases=0;
 for(const costs of [[],[0],[250],[1000],[1000,0],[1,0],[1000,0,0],[1000,250,0,1]])for(const actor of b.coercionDeclaration.demanders){const rows=costs.map((cost,i)=>list([list([...s.slice(0,4),list([u(cost)]),list([b.coercionDeclaration.demanders[i%2]]),...s.slice(6)]),sample[1]])),expected=originalExpectation(costs.map((cost,i)=>({at:i+1,holder:TARGET,demander:COERCERS[i%2],cost})),COERCERS[b.coercionDeclaration.demanders.findIndex(x=>key(x)===key(actor))],'Threshold');expect(refusalCost(rows,actor).cost).toBe(expected===null?undefined:BigInt(expected));cases++;}
 expect(()=>coercionHistory(list([text(COERCION),list([list([list([...s.slice(0,2),b.coercionDeclaration.demanders[0],...s.slice(3)]),sample[1]])])]),C,b.coercionDeclaration,1000000n)).toThrow();
 const initial=restoreAuthoritativeState(decode(b.d.initialState)),learned=new AuthoritativeState([...initial.entries(),{path:coercionKnowledgePath(C),value:state.read(coercionKnowledgePath(C)).value!}]);
 await expect(createCharacterRun(x.m,{...b.d,initialState:enc(learned.canonicalValue())})).rejects.toThrow();
 const badStock=new AuthoritativeState(initial.entries().map(e=>e.path.rootStateTypeId===1600n&&e.path.fieldId===2n?{...e,value:u(3999)}:e));await expect(createCharacterRun(x.m,{...b.d,initialState:enc(badStock.canonicalValue())})).rejects.toThrow();
 put('admission',{pass:true,originalMeanCases:cases,unknownDistinctZero:true,foreignHolderRejected:true,oldVersionRejected:true,learnedStartRejected:true,stockStartBound:true});
});
it('identity411 repeat rollback and no-declaration carry',async()=>{
 const e=evidence().main0,x=await start(fixture());active=x;const lossAt=BigInt(e.rows.find((r:{loss:unknown})=>r.loss).at);let faulted=false;
 for(let n=0;n<64;n++){
 if(!faulted&&x.r.snapshot().clock<lossAt){const before=x.r.snapshot(),beforeSave=x.r.save(),original=traceProducer.traceRecordValue;let hit=false;const spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{if(tag(v.outputProjection,COERCION_LOSS)){hit=true;throw Error('M411 post-loss rollback');}return original(v);});try{try{const more=await x.r.settleNextInstant();if(!more)throw Error('loss missing');}catch(error){if(!hit)throw error;faulted=true;for(const k of ['state','outputs','trace']as const)expect(hash(x.r.snapshot()[k])).toBe(hash(before[k]));}}finally{spy.mockRestore();}if(faulted){x.r=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:beforeSave}));await x.r.settleNextInstant();}
 }else if(!await x.r.settleNextInstant())break;expect(n).toBeLessThan(63);
 }
 expect(faulted).toBe(true);expect(hash(x.r.save())).toBe(e.terminal.sha256);
 const old=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M410_EVIDENCE.json','utf8')).seed0,b=ordinary(),m=await prepareCharacterModel({...b.s,rulesVersion:COERCION_RULES,registrySchemaVersion:COERCION_REGISTRY}),r=cachedMemory(await createCharacterRun(m,b.d));for(let n=0;n<64;n++){if(!await r.settleNextInstant())break;expect(n).toBeLessThan(63);}expect(hash(r.snapshot().state)).toBe(old.state.sha256);expect(hash(r.snapshot().outputs)).toBe(old.outputs.sha256);
 const normal=(v:CanonicalValue)=>list(items(v,'list').map(v=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity'):v])));}));expect(key(normal(decode(r.snapshot().trace)))).toBe(key(normal(unpack(old.trace))));expect(hash(b.d.orderedInputs)).toBe(old.input.sha256);
 put('preservation',{pass:true,exactRepeat:true,postLossRollback:true,carry:'M410 full seed0 evidence versus undeclared0.182; state/output exact, trace except model/run ID',state:hash(r.snapshot().state),outputs:hash(r.snapshot().outputs),trace:hash(enc(normal(decode(r.snapshot().trace))))});
},560000);
