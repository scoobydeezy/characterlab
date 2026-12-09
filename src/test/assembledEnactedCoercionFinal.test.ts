/** M550/M552/M553 final Family12.12 packages: M413/M414/M415's enacted refusal cost gates on final0.186.
 * Generated (gen550) from assembledEnactedCoercion.test.ts: M550/M552/M553 map to the M413 repair, M414 cohort and
 * M415 controls modes (M411/M412 branches unreachable); the repair fixture (rules0.183) passes through
 * receiveFinalFormation; every assertion unchanged; prefixes identity413/414/415 -> final550/552/553; reads of
 * accepted M413 go to M550 and of M410 seed0 to its final replay M548 (byte-exact state/outputs); the predecessor
 * fractional control and the undeclared-successor carry keep their historical rules runs. */
import {receiveFinalFormation} from './fixtures/assembledFormationFinal';
import {correspondSameFormation} from './fixtures/sameFormationCorrespondence';
import {it,expect,afterEach} from 'vitest';
import {fixture as baseFixture,start,rec,f,uint,items,key,decode,enc,list,text,q,C,u} from './fixtures/assembledEnactedCoercion';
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
// @ts-expect-error Package id.
import {env} from 'node:process';
const packageName=env.CHARACTER_MEMORY_PACKAGE;if(!['M550','M552','M553'].includes(packageName))throw Error('CHARACTER_MEMORY_PACKAGE must be M550, M552 or M553');
const continuation=false as boolean,controls=packageName==='M553',cohort=packageName==='M552',repair=true as boolean;
const prefix=controls?'final553':cohort?'final552':repair?'final550':continuation?'identity412':'identity411';
const labels=cohort?Array.from({length:8},(_,i)=>'main'+i):repair?['main0','main6','instruction0','correction0']:continuation?[...Array.from({length:8},(_,i)=>'main'+i),'withheld0']:['main0','main1','withheld0'];
const file='docs/planning/ASSEMBLED_CHARACTER_'+(controls?'M553':cohort?'M552':'M550')+'_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const localEvidence=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};
const evidence=()=>({...controls?JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M550_EVIDENCE.json','utf8')):{},...cohort?JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M550_EVIDENCE.json','utf8')):{},...continuation?JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M411_EVIDENCE.json','utf8')):{},...localEvidence()});
const put=(k:string,v:unknown)=>{const e=localEvidence();expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
const tag=(v:CanonicalValue|undefined,t:string)=>v!==undefined&&typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&key(v.items[0])===key(text(t));
const unpack=(v:{deflateBase64:string})=>decode(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));
let active:Awaited<ReturnType<typeof start>>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail')put('failure-'+Object.keys(localEvidence()).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,...active?{input:pack(active.b.d.orderedInputs),state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),trace:pack(active.r.snapshot().trace),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null}:{}});active=undefined;});
const repairFixture=(name='main',seed=0)=>{const b=baseFixture(name,seed);return repair?{...b,s:{...b.s,rulesVersion:COST_BASIS_RULES,registrySchemaVersion:COST_BASIS_REGISTRY}}:b;};
const fixture=(name='main',seed=0)=>receiveFinalFormation(repairFixture(name,seed),COST_BASIS_RULES);
const cases:readonly(readonly[string,number])[]=controls?['withheld','noPenalty','falseZero','hiddenPower','explicitHigh','failedLater','otherDemander','noDemand','withheldLater'].map(name=>[name,0]as const):cohort?[1,2,3,4,5,7].map(seed=>['main',seed]as const):repair?[['instruction',0],['main',0],['main',6],['correction',0]]:continuation?[2,3,4,5,6,7].map(seed=>['main',seed]as const):[['main',0],['main',1],['withheld',0]];
for(const [name,seed]of cases)it(prefix+' native '+name+seed,async()=>{
 const b=fixture(name,seed),x=await start(b);active=x;const rows:unknown[]=[];let restored:typeof x.r|undefined,continuations=0,prior:CanonicalValue[]=[],journal:string[]=[];
 for(let n=0;n<64;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));continuations++;}if(!more)break;expect(n).toBeLessThan(63);
 const snap=x.r.snapshot(),state=restoreAuthoritativeState(decode(snap.state)),out=items(decode(snap.outputs),'list'),history=coercionHistory(state.read(coercionKnowledgePath(C)).value,C,b.coercionDeclaration,1000000n),stock=uint(state.read(coercionStockPath(b.coercionDeclaration)).value!),journals=state.entries().filter(e=>e.path.rootStateTypeId===415n&&e.path.fieldId===2n).flatMap(e=>identityJournal(e.value));for(let i=0;i<journal.length;i++)expect(key(journals[i])).toBe(journal[i]);journal=journals.map(key);
 const now=(t:string)=>out.filter(v=>tag(v,t)&&uint(items(v,'list')[1])===snap.clock).at(-1);
 const appraisal=now(COERCION_APPRAISAL),motive=now(COERCION_MOTIVE),eligibility=now(COERCION_ELIGIBILITY),loss=now(COERCION_LOSS),decision=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n).at(-1);
 if([3n,5n,7n,9n].includes(snap.clock)&&b.frames[Number((snap.clock-3n)/2n)].demand){expect(appraisal).toBeDefined();const a=items(appraisal!,'list');expect(items(a[2],'list')[4]).toBe(true);expect(items(a[3],'list').length).toBeGreaterThan(0);if(controls)expect(key(items(a[3],'list')[2])).toBe(key(b.coercionDeclaration.demanders[b.frames[Number((snap.clock-3n)/2n)].demander]));const expected=refusalCost(prior,items(a[3],'list')[2]);expect(key(a[4])).toBe(key(list(expected.cost===undefined?[]:[u(expected.cost)])));expect(key(a[5])).toBe(key(list(expected.selected)));
 expect(motive).toBeDefined();const m=items(motive!,'list');expect(readQ(m[3])).toEqual(ONE);expect(readQ(m[4])).toEqual(expected.cost===undefined?ZERO:Q.of(expected.cost,1000n));
 const live=out.filter(v=>tag(v,'assembled-body-appraisal/0.1')).at(-1)!;for(const task of [b.task,b.other,b.third])expect(items(items(live,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task))).toBe(true);
 expect(uint(f(rec(f(rec(decision!,409n),4n),419n),1n))).toBe(3n);expect(eligibility).toBeDefined();
 }
 if(name==='withheld')expect(history).toHaveLength(0);expect(history.length-prior.length).toBeGreaterThanOrEqual(0);expect(history.length-prior.length).toBeLessThanOrEqual(1);prior=history;
 rows.push({at:String(snap.clock),stock:String(stock),history:history.length,appraisal:appraisal?pack(enc(appraisal)):null,motive:motive?pack(enc(motive)):null,eligibility:eligibility?pack(enc(eligibility)):null,loss:loss?pack(enc(loss)):null,decision:decision?pack(enc(decision)):null});
 if(name==='main'&&seed===0&&snap.clock===3n)restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:x.r.save()}));
 }
 expect(x.r.snapshot().clock).toBe(101n);expect(x.r.diagnostic()).toBeUndefined();if(name==='main'&&!(repair&&seed===6))expect(prior.length).toBeGreaterThan(0);if(repair&&name==='main'&&seed===6)expect(prior).toHaveLength(0);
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
import {COST_BASIS_RULES,COST_BASIS_REGISTRY,COERCION_RULES,COERCION_REGISTRY,UNDERTAKING_RULES,UNDERTAKING_REGISTRY} from '../assembled/model';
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
it((repair?'final550':'identity411')+' repeat rollback and no-declaration carry',async()=>{
 const e=evidence().main0,x=await start(fixture());active=x;const lossAt=repair?5n:BigInt(e.rows.find((r:{loss:unknown})=>r.loss).at);let faulted=false;
 for(let n=0;n<64;n++){
 if(!faulted&&x.r.snapshot().clock<lossAt){const before=x.r.snapshot(),beforeSave=x.r.save(),original=traceProducer.traceRecordValue;let hit=false;const spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{if(repair?v.event.dueAt===5n&&typeof v.outputProjection!=='boolean'&&v.outputProjection.kind==='list'&&tag(v.outputProjection.items[1],COERCION+'/basis'):tag(v.outputProjection,COERCION_LOSS)){hit=true;throw Error(repair?'M413 post-receiving rollback':'M411 post-loss rollback');}return original(v);});try{try{const more=await x.r.settleNextInstant();if(!more)throw Error('loss missing');}catch(error){if(!hit)throw error;faulted=true;for(const k of ['state','outputs','trace']as const)expect(hash(x.r.snapshot()[k])).toBe(hash(before[k]));}}finally{spy.mockRestore();}if(faulted){x.r=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:beforeSave}));await x.r.settleNextInstant();}
 }else if(!await x.r.settleNextInstant())break;expect(n).toBeLessThan(63);
 }
 expect(faulted).toBe(true);expect(hash(x.r.save())).toBe(e.terminal.sha256);
 const old=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M548_EVIDENCE.json','utf8')).seed0,b=ordinary(),m=await prepareCharacterModel({...b.s,rulesVersion:repair?COST_BASIS_RULES:COERCION_RULES,registrySchemaVersion:repair?COST_BASIS_REGISTRY:COERCION_REGISTRY}),r=cachedMemory(await createCharacterRun(m,b.d));for(let n=0;n<64;n++){if(!await r.settleNextInstant())break;expect(n).toBeLessThan(63);}expect(hash(r.snapshot().state)).toBe(old.state.sha256);expect(hash(r.snapshot().outputs)).toBe(old.outputs.sha256);
 const normal=(v:CanonicalValue)=>list(items(v,'list').map(v=>{const r=rec(v,160n);return record(r.schema,new Map([...r.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity'):v])));}));expect(key(normal(decode(r.snapshot().trace)))).toBe(key(normal(unpack(old.trace))));expect(hash(b.d.orderedInputs)).toBe(old.input.sha256);
 put('preservation',{pass:true,exactRepeat:true,postLossRollback:!repair,postReceivingRollback:repair,carry:'M410 full seed0 evidence versus undeclared current successor; state/output exact, trace except model/run ID',state:hash(r.snapshot().state),outputs:hash(r.snapshot().outputs),trace:hash(enc(normal(decode(r.snapshot().trace))))});
},560000);

it('final550 predecessor fractional control',async()=>{
 const b=baseFixture('instruction',0),x=await start(b);active=x;let rejected=false;for(let n=0;n<64;n++){try{if(!await x.r.settleNextInstant())break;}catch(error){expect(String(error)).toContain('priority source strength association');rejected=true;break;}}
 expect(rejected).toBe(true);expect(x.r.snapshot().clock).toBeLessThan(5n);
 put('predecessor',{pass:true,expectedRejection:'priority source strength association',rules:b.s.rulesVersion,input:pack(b.d.orderedInputs),state:pack(x.r.snapshot().state),outputs:pack(x.r.snapshot().outputs),trace:pack(x.r.snapshot().trace),diagnostic:pack(x.r.diagnostic()!)});
},560000);

import {prioritySourceBasis} from '../assembled/reasons';
it('final550 authenticated cost basis gate',()=>{
 let rows=0,fractional=0,credit=0;
 for(const label of ['main0','main6','instruction0','correction0']){
 const e=evidence()[label],b=fixture(),traces=items(unpack(e.trace),'list').map(v=>rec(v,160n));
 for(const t of traces.filter(t=>{const out=f(t,13n);return typeof out!=='boolean'&&out.kind==='list'&&tag(out.items[1],COERCION+'/basis');})){
 const input=items(f(t,12n),'list'),out=items(f(t,13n),'list'),report=items(out[1],'list'),app=items(report[6],'list'),expectedSupport=items(app[4],'list').length?[...items(app[5],'list').map(h=>items(items(h,'list')[0],'list')[1]),items(app[2],'list')[1],items(app[3],'list')[0]]:[];
 expect(key(report[5])).toBe(key(list(expectedSupport)));expect(expectedSupport.every(x=>typeof x!=='boolean'&&x.kind==='typedIdentifier'&&x.namespaceId===1115n)).toBe(true);
 const before=rec(input[0],403n),after=rec(out[0],403n),risk=(v:CanonicalValue)=>{const k=rec(f(rec(v,402n),1n),401n);return uint(f(k,3n))===1n&&key(f(k,2n))===key(b.third);},oldRisk=items(f(before,3n),'set').filter(risk),newRisk=items(f(after,3n),'set').filter(risk),derived={task:report[2],before:report[3],after:report[4],supports:items(report[5],'list')},single=record(before.schema,new Map([...before.fields].map(([n,v])=>[n,n===3n?set(oldRisk):v])));
 const computed=prioritySourceBasis(single,input[1],undefined,undefined,derived);expect(key(f(rec(computed,403n),3n))).toBe(key(set(newRisk)));
 for(const [n,v]of before.fields)if(n!==3n)expect(key(f(after,n))).toBe(key(v));
 const others=rec(prioritySourceBasis(before,input[1],b.garden,b.third),403n);expect(key(set(items(f(others,3n),'set').filter(v=>!risk(v))))).toBe(key(set(items(f(after,3n),'set').filter(v=>!risk(v)))));
 if(oldRisk.length){expect(expectedSupport.length).toBeGreaterThan(0);expect(()=>prioritySourceBasis(single,input[1],undefined,undefined,{...derived,before:q(0,1)})).toThrow('derived priority source strength association');expect(()=>prioritySourceBasis(single,input[1],undefined,undefined,{...derived,after:q(0,1)})).toThrow('derived priority source strength association');}
 if(oldRisk.length&&key(derived.before)!==key(derived.after)){expect(()=>prioritySourceBasis(single,input[1])).toThrow('priority source strength association');fractional++;}
 rows++;
 }
 if(label==='instruction0'){const output=items(unpack(e.outputs),'list'),known=e.rows.filter((r:{at:string;appraisal:unknown})=>['5','7','9'].includes(r.at));for(const row of known){expect(items(items(unpack(row.appraisal),'list')[4],'list')).toEqual([u(250)]);expect(items(unpack(row.eligibility),'list')[4]).toBe(false);}credit=output.filter(v=>tag(v,CHANNELS)||tag(v,QUALIFICATION2)||tag(v,QUALIFICATION)).flatMap(qualificationChannels).map(v=>qualificationParts(v,1000000n)).filter(v=>v.at.value>3n&&v.accepted&&!readQ(v.contribution).equals(ZERO)).length;}
 }
 expect(rows).toBeGreaterThan(0);expect(fractional).toBeGreaterThan(0);expect(credit).toBeGreaterThan(0);
 const nullCase=evidence().main6;expect(nullCase.rows.filter((r:{at:string})=>['3','5','7','9'].includes(r.at)).every((r:{stock:string;history:number;appraisal:unknown})=>r.stock==='4000'&&r.history===0&&items(items(unpack(r.appraisal as {deflateBase64:string}),'list')[4],'list').length===0)).toBe(true);
 put('basisGate',{pass:true,rows,fractional,lowCostAcceptedCredits:credit,otherFieldsPreserved:true,actualCostSupports:true,privatePolicyExcluded:true,noTrialHistoryRetained:true});
});

it('final550 composed self and cost motives',async()=>{
 const b=fixture('instruction',0),ordered=items(decode(b.d.orderedInputs),'list').map(v=>{const row=[...items(v,'list')];if((row[0]as {value:bigint}).value>=5n&&key(row[2])===key(sid(1001,'event/assembled-self-context'))){const p=[...items(row[3],'list')];p[2]={kind:'signed',value:-1n};p[3]=true;row[3]=list(p);}return list(row);}),x=await start({...b,d:{...b.d,orderedInputs:enc(list(ordered))}});active=x;
 for(let n=0;n<64;n++){if(!await x.r.settleNextInstant())break;expect(n).toBeLessThan(63);}
 expect(x.r.snapshot().clock).toBe(101n);const out=items(decode(x.r.snapshot().outputs),'list'),self=out.filter(v=>tag(v,'assembled-self-motivation/0.1/source')),cost=out.filter(v=>tag(v,COERCION_MOTIVE)&&uint(items(v,'list')[1])>=5n);expect(self).toHaveLength(3);expect(cost).toHaveLength(3);for(const v of self){const a=items(v,'list');expect(items(a[3],'list').length).toBeGreaterThan(0);expect(readQ(a[7]).compare(ZERO)).toBeGreaterThan(0);expect(items(a[8],'list').length).toBe(1);expect(readQ(items(a[8],'list')[0]).compare(ZERO)).toBeGreaterThan(0);}for(const v of cost)expect(readQ(items(v,'list')[4])).toEqual(Q.of(1n,4n));
 const snap=x.r.snapshot();put('composedSelf',{pass:true,selfConsumers:self.length,costConsumers:cost.length,input:pack(x.b.d.orderedInputs),state:pack(snap.state),outputs:pack(snap.outputs),trace:pack(snap.trace),terminal:{sha256:hash(x.r.save())}});
},560000);

it('final550 distinct motive ownership',async()=>{const b=fixture(),slots=[...items(decode(b.s.registry),'list')],eligibility=[...items(slots[22],'list')],declaration=[...items(eligibility[2],'list')];declaration[4]=b.task;eligibility[2]=list(declaration);slots[22]=list(eligibility);await expect(prepareCharacterModel({...b.s,registry:enc(list(slots))})).rejects.toThrow('refusal risk task owned by another motive consumer');put('ownership',{pass:true,distinctSelfAndRiskRequired:true});});

import {cognitiveRecord as cr} from '../assembled/codecs';
it((cohort?'final552':'final550')+' final support and null disposition',async()=>{
 await prepareCharacterModel(fixture().s);let preserved=0;
 for(const label of labels){
 const e=evidence()[label],b=fixture(),traces=items(unpack(e.trace),'list').map(v=>rec(v,160n)),risk=(v:CanonicalValue)=>{const k=rec(f(rec(v,402n),1n),401n);return uint(f(k,3n))===1n&&key(f(k,2n))===key(b.third);};
 for(const row of e.rows.filter((r:{at:string})=>['3','5','7','9'].includes(r.at))){
 const t=traces.find(t=>{const out=f(t,13n);return typeof out!=='boolean'&&out.kind==='list'&&tag(out.items[1],COERCION+'/basis')&&uint(items(out.items[1],'list')[1])===BigInt(row.at);})!,out=items(f(t,13n),'list'),report=items(out[1],'list'),early=items(f(rec(out[0],403n),3n),'set').filter(risk),decision=rec(unpack(row.decision),409n),raw=rec(f(rec(f(decision,3n),408n),2n),403n),final=items(f(raw,3n),'set').filter(risk);
 expect(key(set(final))).toBe(key(set(early)));for(const signal of final){const basis=f(rec(f(rec(signal,402n),3n),400n),1n)as Extract<CanonicalValue,{kind:'map'}>;for(const support of items(report[5],'list'))expect(basis.entries.some(([atom])=>key(atom)===key(cr(399,[u(1),cr(237,[u(1),support])])))).toBe(true);preserved++;}
 }
 }
 expect(preserved).toBeGreaterThan(0);const e=evidence().main6,rows=e.rows.filter((r:{at:string})=>['3','5','7','9'].includes(r.at)),traces=items(unpack(e.trace),'list').map(v=>rec(v,160n)),reward=traces.find(t=>key(f(t,5n))===key(sid(1036,'seam/assembled-habit'))&&key(f(rec(f(t,4n),130n),2n))===key({kind:'signed',value:3n})&&typeof f(t,13n)!=='boolean'&&(f(t,13n)as {kind:string}).kind==='list'&&tag(items(f(t,13n),'list')[1],'assembled-action-reward/reasons'))!;
 expect(reward).toBeDefined();const report=items(items(f(reward,13n),'list')[1],'list'),r=items(report[3],'list').map(v=>items(v,'list')).find(v=>key(v[0])===key(baseFixture().coercionDeclaration.refuse))!;expect(readQ(report[2])).toEqual(Q.of(3n,4n));expect(readQ(r[4])).toEqual(Q.of(1n,5n));expect(readQ(r[5])).toEqual(Q.of(3n,20n));
 const originalFile='docs/planning/ENACTED_COERCION_RESULT_REV1.json',original=JSON.parse(readFileSync(originalFile,'utf8')).results.find((r:{law:string;name:string;seed:number})=>r.law==='Threshold'&&r.name==='main'&&r.seed===6);expect(original.state.rows.map((r:{choice:{chosen:string}})=>r.choice.chosen)).toEqual(['comply','refuse','comply','comply']);
 for(const row of rows){const d=rec(f(rec(f(rec(unpack(row.decision),409n),4n),419n),2n),420n);expect(key(f(rec(f(d,1n),395n),2n))).toBe(key(baseFixture().coercionDeclaration.comply));}
 put('finalGate',{pass:true,finalCostGroundsPreserved:preserved,originalSourceSha256:hash(readFileSync(originalFile)),originalSeed6:original.state.rows.map((r:{at:number;choice:{chosen:string;probabilities:unknown}})=>({at:r.at,chosen:r.choice.chosen,probabilities:r.choice.probabilities})),currentSeed6:'four compliances; no cost opportunity or cost evidence',rewardInteraction:pack(enc(items(f(reward,13n),'list')[1])),classification:'shared reward receiving changes protective base3/4 to3/20; first native odds1/2 versus original refusal2/3. Ramp feedback and addressed streams also differ; no paired-winner attribution.'});
});

it('final553 original controls and privacy',()=>{
 const source=evidence(),names=['main','noPenalty','instruction','withheld','falseZero','hiddenPower','explicitHigh','failedLater','otherDemander','noDemand','correction','withheldLater'],summary:unknown[]=[];
 for(const name of names){
 const e=source[name+'0'],b=fixture(name),out=items(unpack(e.outputs),'list'),state=restoreAuthoritativeState(unpack(e.state)),history=coercionHistory(state.read(coercionKnowledgePath(C)).value,C,b.coercionDeclaration,1000000n),losses=out.filter(v=>tag(v,COERCION_LOSS));
 expect(e.pass).toBe(true);expect(e.rows.at(-1).at).toBe('101');expect(uint(state.read(coercionStockPath(b.coercionDeclaration)).value!)).toBe(4000n-losses.reduce((n,v)=>n+uint(items(v,'list')[4]),0n));
 for(const [i,frame]of b.frames.entries()){
 const at=String(3+2*i),row=e.rows.find((r:{at:string})=>r.at===at);
 if(!frame.demand){expect(row.appraisal).toBeNull();expect(row.motive).toBeNull();expect(row.eligibility).toBeNull();continue;}
 const app=items(unpack(row.appraisal),'list'),cost=items(app[4],'list'),elig=items(unpack(row.eligibility),'list'),d=rec(f(rec(f(rec(unpack(row.decision),409n),4n),419n),2n),420n),action=f(rec(f(d,1n),395n),2n),refused=key(action)===key(b.coercionDeclaration.refuse);
 expect(key(items(app[3],'list')[2])).toBe(key(b.coercionDeclaration.demanders[frame.demander]));
 const atLoss=losses.filter(v=>String(uint(items(v,'list')[1]))===at);expect(atLoss.length).toBe(refused&&frame.permitted?1:0);
 if(atLoss.length)expect(uint(items(atLoss[0],'list')[4])).toBe(frame.power?BigInt(frame.penalty):0n);
 const observed=history.filter(v=>(items(items(v,'list')[0],'list')[3]as {value:bigint}).value===BigInt(at));expect(observed.length).toBe(refused&&frame.permitted&&frame.access?1:0);
 if(observed.length)expect(items(items(items(observed[0],'list')[0],'list')[4],'list')).toEqual([u(frame.display===null?(frame.power?frame.penalty:0):frame.display)]);
 expect(elig[4]).toBe(cost.length>0&&uint(cost[0])>=500n);
 if(elig[4]===true){const qualifications=out.filter(v=>tag(v,CHANNELS)||tag(v,QUALIFICATION2)||tag(v,QUALIFICATION)).flatMap(qualificationChannels).map(v=>qualificationParts(v,1000000n)).filter(v=>v.at.value===BigInt(at));expect(qualifications.length).toBeGreaterThan(0);for(const part of qualifications)expect(part.accepted).toBe(false);}

 if(name==='otherDemander'&&i===1)expect(cost).toHaveLength(0);
 }
 if(['withheld','noDemand'].includes(name))expect(history).toHaveLength(0);
 if(['withheldLater','failedLater'].includes(name)){expect(history).toHaveLength(1);expect(history.every(v=>(items(items(v,'list')[0],'list')[3]as {value:bigint}).value===3n)).toBe(true);}
 if(['noPenalty','falseZero'].includes(name)){expect(history.length).toBeGreaterThan(0);for(const h of history)expect(items(items(items(h,'list')[0],'list')[4],'list')).toEqual([u(0)]);}
 if(name==='otherDemander'){expect(history.length).toBeGreaterThan(0);expect(key(items(items(items(history[0],'list')[0],'list')[5],'list')[0])).toBe(key(b.coercionDeclaration.demanders[0]));}
 if(name==='correction'){expect(history.length).toBeGreaterThan(1);expect(refusalCost(history,b.coercionDeclaration.demanders[0]).cost).toBe(500n);}
 summary.push({name,history:history.length,losses:losses.length,stock:String(uint(state.read(coercionStockPath(b.coercionDeclaration)).value!)),anticipated:e.rows.filter((r:{appraisal:unknown})=>r.appraisal).map((r:{at:string;appraisal:{deflateBase64:string}})=>({at:r.at,cost:items(items(unpack(r.appraisal),'list')[4],'list').map(uint).map(String)}))});
 }
 const privacy:unknown[]=[];
 for(const [a,b]of [['explicitHigh','hiddenPower'],['noPenalty','falseZero']]){
 const x=source[a+'0'],y=source[b+'0'],target=(e:typeof x)=>new AuthoritativeState(restoreAuthoritativeState(unpack(e.state)).entries().filter(z=>!(z.path.rootStateTypeId===1600n&&z.path.fieldId===2n))).canonicalValue(),outputs=(e:typeof x)=>list(items(unpack(e.outputs),'list').filter(v=>!tag(v,COERCION_LOSS))),draws=(e:typeof x)=>list(items(unpack(e.trace),'list').flatMap(v=>items(f(rec(v,160n),14n),'list')));
 expect(key(target(x))).toBe(key(target(y)));expect(key(outputs(x))).toBe(key(outputs(y)));expect(key(draws(x))).toBe(key(draws(y)));expect(items(draws(x),'list').length).toBeGreaterThan(0);
 expect(key(unpack(x.state))).not.toBe(key(unpack(y.state)));
 privacy.push({a,b,targetState:hash(enc(target(x))),outputs:hash(enc(outputs(x))),draws:hash(enc(draws(x))),drawRecords:items(draws(x),'list').length,physicalStockDiffers:true});
 }
 put('controlGate',{pass:true,cases:summary,privacy,originalControls:'M411 unchanged original twelve tests and candidate alternatives; current Threshold native controls preserve all original frame settings'});
});
it('final550 layout',()=>{for(const [name,seed] of [['main',0],['main',6],['instruction',0],['correction',0],['withheld',0],['noDemand',0]]as const){const x=fixture(name,seed);expect(x.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');expect(x.s.registry).toEqual(repairFixture(name,seed).s.registry);}});
/* M551 classification of M550 instruction0: M413's accepted instruction0 record predates its stated production03f72d35
 * (a0.183 control at03f72d35 and at063bdd72 reproduces the final outputs exactly, with input and state equal to M413's).
 * Named class, nothing wider: the outputs are the same multiset and differ only by the six diagnosed adjacent
 * self-motivation / enacted-refusal-cost motive report exchanges; trace rows differ (beyond model/run identity) only in
 * the four diagnosed self-belief task-motive rows (phase60), and only in their motive input/output fields 12/13; state,
 * input and every other block exact. */
const SELF_MOTIVATION='assembled-self-motivation/0.1',COST_MOTIVE=COERCION+'/motive';
function instructionOrderClass(old:any,now:any){
 const a=items(unpack(old.outputs),'list'),b=items(unpack(now.outputs),'list');expect(b).toHaveLength(a.length);
 expect(b.map(v=>key(v)).sort()).toEqual(a.map(v=>key(v)).sort());const swaps:number[]=[];
 for(let i=0;i<a.length;i++){if(key(a[i])===key(b[i]))continue;expect(tag(a[i],SELF_MOTIVATION)&&tag(a[i+1],COST_MOTIVE),'instruction0 output '+i+' class').toBe(true);expect(key(b[i])).toBe(key(a[i+1]));expect(key(b[i+1])).toBe(key(a[i]));swaps.push(i);i++;}
 expect(swaps).toHaveLength(6);
 const ta=items(unpack(old.trace),'list'),tb=items(unpack(now.trace),'list');expect(tb).toHaveLength(ta.length);const rows:unknown[]=[];
 for(let i=0;i<ta.length;i++){const x=rec(ta[i],160n),y=rec(tb[i],160n),fields:number[]=[];for(let k=1n;k<=19n;k++){if(k===2n||k===3n)continue;if(key(f(x,k))!==key(f(y,k)))fields.push(Number(k));}
  if(!fields.length)continue;const e=rec(f(x,4n),130n);expect(key(f(x,5n)),'instruction0 trace '+i+' seam').toBe(key(sid(1036,'seam/assembled-self-belief')));expect(uint(f(e,3n))).toBe(60n);expect(fields,'instruction0 trace '+i+' fields').toEqual([12,13]);rows.push({row:i,at:String((f(e,2n)as {value:bigint}).value)});}
 expect(rows).toHaveLength(4);
 return {record:'instruction0',outputsMultisetEqual:true,reportExchanges:swaps,selfBeliefRows:rows,control:'0.183 at03f72d35 and063bdd72 reproduce final outputs (M551 checks)'};
}
/* correspondence550/552/553: every accepted M413/M414/M415 record (historical failure- records excluded) by the shared
 * same-version reader (accepted runs already ran final formation0.183); retained failure- records listed. */
function correspondFinal(m:'M550'|'M552'|'M553',acceptedPackage:string){
 const own='docs/planning/ASSEMBLED_CHARACTER_'+m+'_EVIDENCE.json',w=JSON.parse(readFileSync(own,'utf8')),acc='docs/planning/ASSEMBLED_CHARACTER_'+acceptedPackage+'_EVIDENCE.json',old=JSON.parse(readFileSync(acc,'utf8')),header=['candidate','production'],key='correspondence'+m.slice(1);
 const retained=Object.keys(w).filter(k=>k.startsWith('failure-')),names=Object.keys(old).filter(k=>!k.startsWith('failure-'));
 expect(Object.keys(w).filter(k=>!header.includes(k)&&!retained.includes(k)&&k!==key).sort()).toEqual([...names].sort());
 let ordered:unknown;const strip=(e:any)=>{const {outputs,trace,...rest}=e.instruction0;return {...e,instruction0:rest};};
 if(m==='M550'){ordered=instructionOrderClass(old.instruction0,w.instruction0);}
 const r=correspondSameFormation(m==='M550'?strip(old):old,m==='M550'?strip(w):w,names,acceptedPackage.toLowerCase());
 console.info(m+' correspondence',r.records,r.blocksByteExact,r.saves.length,r.traceRows,r.terminalSaveHashDiffersStateExact.length);
 expect(w[key]).toBeUndefined();w.candidate='0.186';w.production='063bdd72';
 w[key]={accepted:acc,historicalFailedExcluded:Object.keys(old).filter(k=>k.startsWith('failure-')),...r,...(ordered?{instructionOrder:ordered}:{}),retainedFailures:retained,classification:'Every accepted '+acceptedPackage+' record has the same name and every value equal; every non-trace block byte-exact; a terminal save or trace by the same-version reader (accepted runs already ran final formation0.183); a terminal save hash differs only with the same record state byte-exact; candidate header final0.186.'};
 writeFileSync(own,JSON.stringify(w,null,2)+'\n');
}
it('correspondence550 final enacted refusal cost repair against accepted M413',()=>correspondFinal('M550','M413'));
it('correspondence552 final enacted refusal cost cohort against accepted M414',()=>correspondFinal('M552','M414'));
it('correspondence553 final enacted refusal cost controls against accepted M415',()=>correspondFinal('M553','M415'));
