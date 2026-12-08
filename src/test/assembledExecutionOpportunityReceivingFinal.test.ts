/** M539 fdbef8aa: M362's opportunity362 gates (Family12.14) on final0.186. Generated (genF) from
 * assembledExecutionOpportunityReceiving.test.ts: the exact0.167 current fixture passes through the accepted M461
 * finalHabit receiver; every assertion unchanged; correspondence539 compares every record with accepted M362. */
import {finalHabit} from './fixtures/assembledHabitFinal';
import {RELIEF} from '../assembled/relief';
import {PERSON_INFERENCE} from '../assembled/personInference';
import {correspondSave,correspondParts} from './fixtures/finalSaveCorrespondence';
// @ts-expect-error Evidence IO.
import {readFileSync as readEvidence,writeFileSync as writeEvidence} from 'node:fs';
// @ts-expect-error Evidence blocks.
import {inflateRawSync as inflateEvidence} from 'node:zlib';
import {SK} from '../assembled/stakeholderKnowledge';
import {fixture as originalOpportunity} from './fixtures/assembledExecutionOpportunity';
import {it,expect,vi,afterEach} from 'vitest';
import {executionOpportunity as originalFixture} from './fixtures/assembledAgencyCurrent';
import {fixture as receivedFixture} from './fixtures/assembledOpportunityReceiving';
const fixture=(...args:Parameters<typeof receivedFixture>)=>finalHabit(receivedFixture(...args));
import {create as originalCreate,capture as originalCapture,decode,items,key,enc,list,set,text,signed,u,q,f,uint,bytes,through,finish,C,type Run,type CanonicalValue} from './fixtures/assembledExecutionOpportunity';
import {OPPORTUNITY,OPPORTUNITY_SOURCE,OPPORTUNITY_RESULT,OPPORTUNITY_VERSION,opportunitySource,createExternalObstruction,OBSTRUCTION_RESULT} from '../assembled/externalObstruction';
import {ACTION_BODY,ACTION_BODY_EVENT,ACTION_BODY_RECEIPT} from '../assembled/actionBody';
import {SKILL_ACTUAL} from '../assembled/skill';
import {PERFORMANCE_OBS,outcomePath} from '../assembled/performance';
import {expectationPath,expectationValue} from '../assembled/performanceExpectation';
import {restoreAuthoritativeState} from '../substrate/state';
import {prepareCharacterModel,createCharacterRun,restoreCharacterRun} from '../assembled/character';
import {STAKEHOLDER_RULES,STAKEHOLDER_REGISTRY,OBSTRUCTION_WITNESS_RULES,OBSTRUCTION_WITNESS_REGISTRY} from '../assembled/model';
import * as traceModule from '../substrate/trace';
import {fixture as oldFixture} from './fixtures/assembledObstruction';
import {simInstant} from '../substrate/time';
import {receive,put,zipped,hash,rec,outputs} from './fixtures/assembledAgencyReceiving';
import {capture} from './fixtures/assembledAgencyCapture';
import {INTOXICATION_VERSION} from '../assembled/sleepControl';
import {interferencePath,interferenceJournal,interferenceObservation} from '../assembled/interferenceExpectation';
import {EXTENDED_TIME_LIMIT} from '../assembled/timeDomain';
import {compileCharacterModel} from '../assembled/model';
let activeRuns:Run[]=[];
const scenarios=new WeakMap<Run,ReturnType<typeof fixture>>();
async function create(b=fixture(),at=10n){const x=await originalCreate(b,at);activeRuns.push(x.run);scenarios.set(x.run,b);return {...x,b};}
afterEach(({task})=>{for(const [i,r] of activeRuns.entries()){
 const s=r.snapshot(),b=scenarios.get(r)!,foreign=labels(decode(s.outputs),ACTION_BODY).filter(v=>!b.originalActions.some(a=>eq(a,v[3]))),bad=task.result?.state==='fail'||s.status==='Failed'||foreign.length>0;
 put(task.name+'-'+i+(task.result?.state==='fail'?'-failed-'+hash(s.trace).slice(0,12):''),{receiving:{...b.receiving,executedInputs:hash(b.d.orderedInputs),executedRegistry:hash(b.s.registry)},clock:String(s.clock),passed:task.result?.state!=='fail'&&!foreign.length,foreignExecutions:foreign.map(v=>key(list(v))),terminal:bad?undefined:zipped(r.save()),state:bad?zipped(s.state):undefined,outputs:bad?zipped(s.outputs):undefined,trace:bad?zipped(s.trace):undefined});
 expect(foreign,'added dormant actuator never executes').toHaveLength(0);
 }activeRuns=[];});

const eq=(a:CanonicalValue,b:CanonicalValue)=>key(a)===key(b);
const labels=(values:CanonicalValue,label:string)=>items(values,'list').filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&eq(v.items[0],text(label))).map(v=>items(v,'list'));
function live(run:Run,blocked:boolean,visible=true){
 const p=capture(run),snapshot=run.snapshot(),os=decode(snapshot.outputs),state=restoreAuthoritativeState(decode(snapshot.state));
 const effect=labels(os,ACTION_BODY).find(a=>eq(a[1],f(rec(p.execution!,433n),1n)))!;
 expect(effect,'actual selected physical effect').toBeDefined();expect(effect[5]).toEqual(text(blocked?'Blocked':'Applied'));
 const opportunity=labels(os,OPPORTUNITY_RESULT).find(a=>eq(a[2],effect[1]))!;
 expect(opportunity).toBeDefined();expect(opportunity[3]).toEqual(effect[2]);expect(opportunity[4]).toEqual(effect[3]);expect(opportunity[5]).toBe(!blocked);expect(labels(os,OBSTRUCTION_RESULT)).toHaveLength(0);
 const skill=labels(os,SKILL_ACTUAL).find(a=>eq(a[2],effect[1]))!;expect(skill).toBeDefined();expect(skill[6]).toBe(true);expect(skill[7]).toBe(true);
 const observations=labels(os,PERFORMANCE_OBS).filter(a=>uint(a[2])===10n);expect(observations.length).toBe(visible?1:0);
 for(const o of observations){
  expect(o[5]).toEqual(effect[3]);expect(o[6]).toBe(!blocked);expect(o[7]).toBe(true);
  const journal=items(state.read(outcomePath(o[3])).value!,'list');expect(items(journal[1],'list')).toContainEqual(list(o));
  const belief=expectationValue(state.read(expectationPath(o[3],uint(o[4]))).value);expect([belief.mean?.numerator,belief.mean?.denominator]).toEqual([blocked?0n:1n,1n]);expect(belief.supports.length).toBeGreaterThan(0);
 }
 const traces=outputs(snapshot.trace,160n),source=traces.find(t=>eq(f(rec(f(t,4n),130n),1n),opportunity[1]))!;
 expect(source).toBeDefined();expect(uint(f(rec(f(source,4n),130n),3n))).toBe(100n);expect(f(source,6n)).toEqual(text(OPPORTUNITY_VERSION));expect(items(f(source,11n),'list')).toHaveLength(0);
 const physical=traces.find(t=>eq(f(rec(f(t,4n),130n),5n),ACTION_BODY_EVENT)&&items(f(t,13n),'list').some(o=>eq(o,list(opportunity))))!;
 expect(physical).toBeDefined();expect(uint(f(rec(f(physical,4n),130n),3n))).toBe(110n);
 expect(f(physical,6n)).toEqual(text(INTOXICATION_VERSION));

 const phaseOf=(value:CanonicalValue)=>{const t=traces.find(t=>eq(f(t,13n),value)||(typeof f(t,13n)!=='boolean'&&(f(t,13n) as {kind:string}).kind==='list'&&items(f(t,13n),'list').some(o=>eq(o,value))));expect(t).toBeDefined();return uint(f(rec(f(t!,4n),130n),3n));};
 expect(phaseOf(p.intent)).toBe(90n);expect(phaseOf(p.expression)).toBe(90n);
 const attempt=rec(f(p.execution!,2n),432n);expect(phaseOf(attempt)).toBe(110n);
 expect(p.transcript.length).toBeGreaterThan(0);
 expect(state.entries().filter(e=>e.path.rootStateTypeId===1000n&&e.path.fieldId===7n)).toHaveLength(visible?1:0);
 for(const o of observations){const rows=interferenceJournal(state.read(interferencePath(o[3])).value,o[3],EXTENDED_TIME_LIMIT,undefined,true);expect(rows).toHaveLength(1);const a=interferenceObservation(rows[0],o[3],EXTENDED_TIME_LIMIT,undefined,true);expect(a.acquisition).toBe(true);expect(a.outcome).toEqual(list(o));expect(a.scope).toBeNull();}
 return {p,state,os,snapshot,effect,opportunity,skill,observations};

}
function snapshots(a:ReturnType<Run['snapshot']>,b:ReturnType<Run['snapshot']>){const {state:as,outputs:ao,trace:at,...am}=a,{state:bs,outputs:bo,trace:bt,...bm}=b;expect(am).toEqual(bm);bytes(as,bs);bytes(ao,bo);bytes(at,bt);}
function full(a:Run,b:Run){snapshots(a.snapshot(),b.snapshot());bytes(a.save(),b.save());bytes(a.runIdentity(),b.runIdentity());bytes(a.decisionHistory(),b.decisionHistory());bytes(a.decisionPresentation(),b.decisionPresentation());}
it('finalOpportunity lost opportunity prevents a competent chosen effect and ordinary outcome learning follows',async()=>{
 const a=await create(fixture(true)),b=await create(fixture(false)),x=live(a.run,false),y=live(b.run,true);
 expect(x.p.d).toEqual(y.p.d);expect(x.p.intent).toEqual(y.p.intent);expect(x.p.expression).toEqual(y.p.expression);expect(x.p.execution).toEqual(y.p.execution);
 expect(x.p.transcript).toEqual(y.p.transcript);expect(x.skill).toEqual(y.skill);expect(x.state.entries().filter(e=>e.path.rootStateTypeId===785n)).toEqual(y.state.entries().filter(e=>e.path.rootStateTypeId===785n));
 expect(x.state.entries().filter(e=>e.path.rootStateTypeId===455n)).not.toEqual(y.state.entries().filter(e=>e.path.rootStateTypeId===455n));
 const intent=x.p.intent,expression=x.p.expression;for(const r of[a.run,b.run]){await finish(r);expect(outputs(r.snapshot().outputs,425n)).toContainEqual(intent);expect(outputs(r.snapshot().outputs,426n)).toContainEqual(expression);}
 console.info('finalOpportunity CONNECTION PASS same actual decision/intent/expression/plan/attempt/protocol acknowledgement/intrinsic skill; world source100 after frozen choice changes body Applied->Blocked and authentic performance observation/learning1->0; full101.');
},570000);
it('finalOpportunity full continuation and reached physical fault preserve atomicity',async()=>{
 const b=fixture(false),a=await create(b,9n),repeat=await create(b,9n),restored=await restoreCharacterRun(b.s,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:a.run.save()});full(a.run,repeat.run);full(a.run,restored);
 const saved=a.run.save(),before=a.run.snapshot(),original=traceModule.traceRecordValue;let reached=false;
 const spy=vi.spyOn(traceModule,'traceRecordValue').mockImplementation(value=>{const row=original(value);if(value.seamVersion===INTOXICATION_VERSION&&value.event.dueAt===10n&&eq(value.event.eventTypeId,ACTION_BODY_EVENT)&&labels(value.outputProjection,OPPORTUNITY_RESULT).some(r=>r[5]===false)){reached=true;throw Error('finalOpportunity after actual lost opportunity');}return row;});
 try{await expect(a.run.settleNextInstant()).rejects.toThrow('finalOpportunity after actual lost opportunity');expect(reached).toBe(true);snapshots({...a.run.snapshot(),status:before.status},before);}finally{spy.mockRestore();}
 const recovered=await restoreCharacterRun(b.s,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:saved});
 for(let n=0;;n++){expect(n).toBeLessThan(32);const more=await repeat.run.settleNextInstant();for(const r of[restored,recovered]){expect(await r.settleNextInstant()).toBe(more);full(repeat.run,r);}if(!more)break;}
 expect(repeat.run.snapshot().clock).toBe(101n);expect(repeat.run.diagnostic()).toBeUndefined();
 console.info('finalOpportunity CONTINUATION PASS repeat/public save9/recovery all later complete state/output/trace/save/identity/history/player bytes through101; reached110 lost opportunity fault atomic.');
},570000);

it('finalOpportunity admission privacy selected-action scope and old-version compatibility',async()=>{
 const b=fixture(),m=await prepareCharacterModel(b.s),limit=(await compileCharacterModel(b.s)).actionLimit,rows=items(decode(b.d.orderedInputs),'list'),source=rows.at(-1)!;
 const altered=(change:(a:CanonicalValue[])=>void)=>{const a=[...items(source,'list')];change(a);return {...b.d,orderedInputs:enc(list([...rows.slice(0,-1),list(a)]))};};
 for(const d of[
  ...[30,90,110].map(phase=>altered(a=>{a[1]=u(phase);})),altered(a=>{a[0]=signed(0);}),
  altered(a=>{a[3]=list([text(OPPORTUNITY),b.people[0],items(a[3],'list')[2]]);}),
  altered(a=>{a[3]=list([text(OPPORTUNITY),C,set([])]);}),
  altered(a=>{a[3]=list([text(OPPORTUNITY),C,set(b.actions.map(x=>list([x,text('true')])))]);}),
  altered(a=>{a[4]=list([u(1)]);}),{...b.d,orderedInputs:enc(list([...rows,source]))}
 ])await expect(createCharacterRun(m,d)).rejects.toThrow('execution opportunity');
 const legacy=originalFixture(),legacySlots=[...items(decode(legacy.s.registry),'list')],legacyObserver=[...items(legacySlots[50],'list')];legacyObserver[3]=list(items(legacyObserver[3],'list').map(v=>list(items(v,'list').slice(0,3))));legacySlots[50]=list(legacyObserver);
 await expect(createCharacterRun(await prepareCharacterModel({...legacy.s,registry:enc(list(legacySlots)),rulesVersion:OBSTRUCTION_WITNESS_RULES,registrySchemaVersion:OBSTRUCTION_WITNESS_REGISTRY}),legacy.d)).rejects.toThrow('execution opportunity version');
 for(const covered of[set([list([text('foreign'),true])]),set(b.actions.map(()=>list([b.actions[0],true])))])
  expect(()=>opportunitySource(list([text(OPPORTUNITY),C,covered]),C,b.actions,limit)).toThrow('execution opportunity');
 const event={eventId:1n,eventSequence:1n,eventTypeId:OPPORTUNITY_SOURCE,dueAt:simInstant(10n),phase:100n,payload:items(source,'list')[3],dependencies:list([]),causalParentEventIds:[]};
 const h=createExternalObstruction(C,b.people,[event],C,C,undefined,b.actions,undefined,undefined,limit);h.begin(10n);
 expect(()=>h.execute({event:{...event,payload:list([text(OPPORTUNITY),C,set(b.actions.map(x=>list([x,false])))])}} as never)).toThrow('unbound source');
 expect(()=>h.prepareCommit()).toThrow('unconsumed');h.close();
 const a=await create(b),x=live(a.run,false),chosen=x.effect[3];
 const nonchosen=altered(a=>{a[3]=list([text(OPPORTUNITY),C,set(b.actions.map(x=>list([x,eq(x,chosen)])))]);});
 expect(b.actions.some(x=>!eq(x,chosen))).toBe(true);
 const c=await create({...b,d:nonchosen}),y=live(c.run,false);
 expect(x.p.d).toEqual(y.p.d);expect(x.effect).toEqual(y.effect);bytes(a.run.snapshot().state,c.run.snapshot().state);
 // No input source is equivalent to the previous version; no source ID allocation comparison.
 const old=oldFixture(0,true,false),now={...old,s:originalFixture().s};
 const o=await originalCreate(old),n=await originalCreate(now);expect(originalCapture(o.run).d).toEqual(originalCapture(n.run).d);bytes(o.run.snapshot().state,n.run.snapshot().state);
 for(const r of[a.run,c.run,o.run,n.run])await finish(r);
 put('historical-no-source',{rules:[old.s.rulesVersion,now.s.rulesVersion],older:zipped(o.run.save()),newer:zipped(n.run.save()),scope:'original old-version compatibility; current no-source success M361'});
 for(const available of[true,false]){const z=await create(fixture(available,false)),v=live(z.run,!available,false);expect(v.state.entries().filter(e=>e.path.rootStateTypeId===1000n&&[6n,7n].includes(e.path.fieldId))).toHaveLength(0);await finish(z.run);}
 console.info('finalOpportunity BOUNDARIES PASS phase/time/holder/action/coverage/duplicate/dependencies/old version/source authentication reject; nonselected loss and absent source preserve effects; hidden outcome unknown; no actor witness; full101.');
},570000);
it('finalOpportunity opportunity loss blocks queue creation but not a prior committed delayed receipt',async()=>{
 const delayed=async(blocked:0|1)=>{const b=fixture(!blocked),model=await compileCharacterModel(b.s),slots=[...items(decode(b.s.registry),'list')],actuator=items(slots[10],'list');
  slots[10]=list([actuator[0],actuator[1],set(items(actuator[2],'set').map(v=>{const a=items(v,'list');return b.originalActions.some(x=>eq(x,a[0]))&&!model.body!.reward!.actions.some(x=>eq(x,a[0]))?list([a[0],a[1],u(2),...a.slice(3)]):v;}))]);
  const rows=items(decode(b.d.orderedInputs),'list');return {...b,s:{...b.s,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list([...rows,list([signed(12),u(100),OPPORTUNITY_SOURCE,list([text(OPPORTUNITY),C,set(b.actions.map(action=>list([action,false])))]),list([])])]))}};};
 const a=await create(await delayed(0)),b=await create(await delayed(1)),x=capture(a.run),y=capture(b.run);expect(x.d).toEqual(y.d);expect(x.intent).toEqual(y.intent);expect(x.expression).toEqual(y.expression);
 const effect=(run:Run,p:ReturnType<typeof capture>)=>labels(decode(run.snapshot().outputs),ACTION_BODY).find(r=>eq(r[1],f(rec(p.execution!,433n),1n)))!;
 const queued=effect(a.run,x),blocked=effect(b.run,y);expect(x.transcript).toEqual(y.transcript);for(const z of[a,b]){const m=await compileCharacterModel(z.b.s),chosen=effect(z.run,z===a?x:y)[3];expect(m.actionBody!.entries.find(e=>eq(e.action,chosen))!.delay).toBe(2n);expect(m.body!.reward!.actions.some(v=>eq(v,chosen))).toBe(false);}expect(queued[5]).toEqual(text('Queued'));expect(blocked[5]).toEqual(text('Blocked'));
 await through(a.run,12n);await through(b.run,12n);
 expect(labels(decode(a.run.snapshot().outputs),ACTION_BODY_RECEIPT).filter(r=>eq(r[1],queued[1]))).toHaveLength(1);
 expect(labels(decode(b.run.snapshot().outputs),ACTION_BODY_RECEIPT).filter(r=>eq(r[1],blocked[1]))).toHaveLength(0);
 for(const r of[a.run,b.run])await finish(r);
 expect(labels(decode(a.run.snapshot().outputs),ACTION_BODY_RECEIPT).filter(r=>eq(r[1],queued[1]))).toHaveLength(1);
 expect(labels(decode(b.run.snapshot().outputs),ACTION_BODY_RECEIPT).filter(r=>eq(r[1],blocked[1]))).toHaveLength(0);
 console.info('finalOpportunity DELAY PASS fixed delay2: blocked10 never queues/receives; unblocked10 receipt still arrives12 despite a new opportunity loss12. Same original choice, full101.');
},570000);

it('finalOpportunity opportunity transfer preserves every original source',async()=>{
 const old=originalOpportunity(),prior=originalFixture(),now=fixture();bytes(old.d.orderedInputs,prior.d.orderedInputs);bytes(old.d.initialState,prior.d.initialState);bytes(old.d.runSeed,prior.d.runSeed);
 const a=items(decode(old.s.registry),'list'),b=items(decode(prior.s.registry),'list');expect(a).toHaveLength(55);expect(b).toHaveLength(55);for(let i=0;i<55;i++)if(i!==50)expect(b[i]).toEqual(a[i]);
 bytes(prior.s.parameters,now.s.parameters);bytes(prior.d.runSeed,now.d.runSeed);
 const before=items(decode(prior.d.orderedInputs),'list'),after=items(decode(now.d.orderedInputs),'list');expect(after).toHaveLength(before.length);
 for(let i=0;i<before.length;i++){const a=items(before[i],'list'),b=items(after[i],'list');if(!eq(a[2],OPPORTUNITY_SOURCE)){expect(after[i]).toEqual(before[i]);continue;}
  expect(b.slice(0,3)).toEqual(a.slice(0,3));expect(b[4]).toEqual(a[4]);const ap=items(a[3],'list'),bp=items(b[3],'list');expect(bp.slice(0,2)).toEqual(ap.slice(0,2));
  const original=set(items(bp[2],'set').filter(v=>now.originalActions.some(x=>eq(x,items(v,'list')[0]))));expect(original).toEqual(ap[2]);
 }
 const m=await prepareCharacterModel(now.s);await expect(createCharacterRun(m,now.d)).resolves.toBeDefined();
 await expect(createCharacterRun(m,{...now.d,orderedInputs:prior.d.orderedInputs})).rejects.toThrow('complete action coverage');
 put('source-transfer',{receiving:now.receiving,originalActions:now.originalActions.map(key),currentActions:now.actions.map(key),currentIncompleteRejected:true});
 console.info('finalOpportunity SCHEMA PASS original55-slot control and every original source operand/seed/parameter preserved; one explicit inert current actuator coverage entry, current63-slot admission, incomplete old coverage rejects.');
});

/* Final correspondence (genF v2): every accepted record (historical failed records excluded) has a final record under the
 * same name with the final test prefix; every non-block value equal; saves by the shared final-save reader; a run captured
 * as state/outputs/trace blocks by correspondParts; the candidate header names final0.186. */
const isBlockF=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
const unpackF=(v:any)=>{const b=new Uint8Array(inflateEvidence(Uint8Array.from(atob(v.deflateBase64),(c:string)=>c.charCodeAt(0))));expect(b.length).toBe(v.length);return b;};
const stripF=(v:any):any=>Array.isArray(v)?v.map(stripF):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([,x])=>!isBlockF(x)).map(([k,x])=>[k,stripF(x)])):v;
const PARTS=['state','outputs','trace'];
function blocksF(old:any,now:any,p:string,saves:any[],parts:any[]){
 if(!now||typeof now!=='object')return;
 if(PARTS.every(k=>isBlockF(now[k]))){expect(PARTS.every(k=>isBlockF(old?.[k])),'accepted parts '+p).toBe(true);
  const u=(x:any)=>({state:unpackF(x.state),outputs:unpackF(x.outputs),trace:unpackF(x.trace)});parts.push(correspondParts(u(old),u(now),p));}
 for(const [k,v] of Object.entries(now)){const q=p+'/'+k;if(PARTS.includes(k)&&PARTS.every(j=>isBlockF(now[j])))continue;
  if(isBlockF(v)){expect(isBlockF(old?.[k]),'accepted block '+q).toBe(true);saves.push(correspondSave(old[k],v,q));continue;}
  blocksF(old?.[k],v,q,saves,parts);}
}
function correspondFinal(n:number,accepted:string,from:string,to:string){
 const file='docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json',acceptedFile='docs/planning/ASSEMBLED_CHARACTER_'+accepted+'_EVIDENCE.json';
 const w=JSON.parse(readEvidence(file,'utf8')),old=JSON.parse(readEvidence(acceptedFile,'utf8')),header=['candidate','production'],failed=(k:string)=>k.startsWith('failed-')||k.includes('-failed-')||HISTORICAL.includes(k);
 const rename=(k:string)=>k.startsWith(from)?to+k.slice(from.length):k;
 const names=Object.keys(old).filter(k=>!header.includes(k)&&!failed(k)),retained=Object.keys(w).filter(failed);
 expect(Object.keys(w).filter(k=>!header.includes(k)&&!retained.includes(k)&&k!=='correspondence'+n).sort()).toEqual(names.map(rename).sort());
 const saves:any[]=[],parts:any[]=[];
 /* M539 final classification (diagnosed after the retained failure): receiving.executedRegistry is registry identity, the hash
 * of the executed final registry. Accepted and final hashes map one-to-one; the default registry is the received0.167 slots
 * plus only the empty RELIEF/PERSON_INFERENCE slots. Every other value stays exact. */
 const oldVersionExact:string[]=[],registryMap=new Map<string,string>(),identity=(x:any)=>x?.receiving?.executedRegistry===undefined?x:{...x,receiving:{...x.receiving,executedRegistry:'registry identity'}};
 for(const k of names){const a=old[k]?.receiving?.executedRegistry,b=w[rename(k)]?.receiving?.executedRegistry;if(a!==undefined){expect(b).toBeTypeOf('string');expect(registryMap.get(a)??b,k+' registry identity').toBe(b);registryMap.set(a,b);}
  expect(stripF(identity(w[rename(k)])),accepted+' '+k+' semantic values').toEqual(stripF(identity(old[k])));
  /* M539 (diagnosed after the second retained failure): historical-no-source holds the original old-version (0.130/0.134)
   * control runs, never the final candidate; each of its saves is byte-exact. */
  if(k==='historical-no-source'){for(const [j,v] of Object.entries(w[k]))if(isBlockF(v)){unpackF(v);expect((v as any).sha256,k+'/'+j+' old-version byte-exact').toBe(old[k][j].sha256);oldVersionExact.push(k+'/'+j);}continue;}
  blocksF(old[k],w[rename(k)],'m'+accepted.slice(1)+'/'+k,saves,parts);}
 expect(new Set(registryMap.values()).size,'one-to-one registry identity').toBe(registryMap.size);
 const prior=receivedFixture(),now=fixture(),ps=items(decode(prior.s.registry),'list'),ns=items(decode(now.s.registry),'list');
 expect(registryMap.get(hash(prior.s.registry)),'default registry identity').toBe(hash(now.s.registry));expect(ns).toHaveLength(ps.length+2);
 expect(enc(list(ns.slice(0,ps.length)))).toEqual(prior.s.registry);expect(ns.slice(ps.length)).toEqual([list([text(RELIEF),list([])]),list([text(PERSON_INFERENCE),list([])])]);
 const all=[...saves,...parts],rows=all.reduce((a:number,x:any)=>a+x.traceRows,0),strict=all.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=all.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M'+n+' correspondence',saves.length,parts.length,rows,JSON.stringify(strict),JSON.stringify(order));
 expect(w['correspondence'+n]).toBeUndefined();
 w.candidate='0.186';w.production='063bdd72';
 w['correspondence'+n]={accepted:acceptedFile,oldVersionExact,registryIdentity:[...registryMap.entries()],historicalFailedExcluded:Object.keys(old).filter(failed),saves,parts,retainedFailures:retained,traceRows:rows,strict,descriptionOrder:order,classification:'Every non-block value equal under the final test prefix except executedRegistry (registry identity: one-to-one, default = accepted slots plus the two empty final slots); old-version control saves byte-exact; saves by the shared final-save reader; state/outputs/trace runs by correspondParts; candidate header final0.186.'};
 writeEvidence(file,JSON.stringify(w,null,2)+'\n');
}
const HISTORICAL:string[]=["delay-admission-diagnosis"];
it('correspondence539 final opportunity362 against accepted M362 0.167',()=>{correspondFinal(539,'M362','currentOpportunity','finalOpportunity');});
