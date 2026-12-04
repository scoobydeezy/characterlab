/** M443 plan58174a16: final0.186 receiving; original M313/M186/M187 gates. */
/** M187 fdc639b9: current learned reappraisal, actual consumers and full continuation. */
import * as stateModule from '../substrate/state';
import {createChosenReappraisalRun} from '../campaign3/chosenReappraisal';
import {chosenFrames} from './chosenReappraisalFixtures';
import {it,expect,vi} from 'vitest';
import {list,text,unsigned as u,rational as q,set,record,signed,typedIdentifier,type CanonicalValue} from '../substrate/canonicalEncoding';
import {restoreAuthoritativeState} from '../substrate/state';
import {prepareCharacterModel,createCharacterRun,restoreCharacterRun} from '../assembled/character';
import {fixture as originalFixture,taskA,taskB,decode,items,key,enc,type Mode} from './fixtures/assembledReappraisalCurrent';
import {carryMemory,outputs} from './fixtures/assembledAffectFinal';
const fixture=(...args:Parameters<typeof originalFixture>)=>carryMemory(originalFixture(...args));
import {receivingRecord as rec,cognitiveRecord as cr} from '../assembled/codecs';
import {dataField as f,dataUnsigned as uint,dataText as txt,dataIdentity as id} from '../campaign2/canonicalData';
import {readQ} from '../campaign2/cognitiveMath';
import {ExactRational as Q} from '../substrate/exactMath';
import {GOAL_ABSENCE_VERSION,SHARED_AFFECT_APPRAISAL,reappraisalPath,framePath} from '../assembled/reappraisal';
import {RESERVE_AFFECT_REGISTRY} from '../assembled/model';
import * as factors from '../campaign3/affectFactorComparison';
import {bodyPath} from '../assembled/body';
import {reappraisalKnowledge,reappraisalFrame,REAPPRAISAL_MOTIVE,REAPPRAISAL_APPLY} from '../assembled/reappraisal';
import {validateMitigationPacket} from '../assembled/mitigation';
import {affectRecord as ar} from '../campaign3/affectCodecs';
import {affectAppraisal} from '../campaign3/affectMath';
import {beliefRecord} from '../campaign3/beliefCodecs';
import {compileAffectModel,affectRecipe} from '../campaign3/affectModel';
import {arbitrationOutput} from '../assembled/arbitration';
import {randomAddressValue,naturalRandomKeyValue} from '../substrate/random';
import {sid} from '../assembled/skill';
import {signedValue,type Run} from './fixtures/assembledComparison';
import {C} from './fixtures/campaign2Cognitive';
import {timeDomainVersion,EXTENDED_TIME_LIMIT} from '../assembled/timeDomain';
import {STRESS,stressAnchor,stressPath} from '../assembled/regulatoryStress';
import {dataRecord as metadataRecord} from '../campaign2/canonicalData';
const INTERPRETED_THREAT_VERSION=timeDomainVersion(GOAL_ABSENCE_VERSION,EXTENDED_TIME_LIMIT);
const taskLabel=(t:CanonicalValue)=>key(t)===key(taskA)?'physical-A':key(t)===key(taskB)?'physical-B':'cognition';
const cache=new WeakMap<Run,ReturnType<Run['snapshot']>>();
const snap=(r:Run)=>{let v=cache.get(r);if(!v){v=r.snapshot();cache.set(r,v);}return v;};
async function step(r:Run){cache.delete(r);return r.settleNextInstant();}
async function through(r:Run,t:bigint){for(let n=0;snap(r).clock<t;n++){expect(n).toBeLessThan(32);expect(await step(r)).toBe(true);}expect(snap(r).clock).toBe(t);}
async function finish(r:Run){for(let n=0;await step(r);n++)expect(n).toBeLessThan(32);expect(snap(r).clock).toBe(101n);expect(r.diagnostic()).toBeUndefined();}
const trace=(r:Run)=>outputs(snap(r).trace,160n),event=(t:ReturnType<typeof trace>[number])=>rec(f(t,4n),130n);
const reports=(r:Run,tag:string)=>items(decode(snap(r).outputs),'list').filter(v=>typeof v!=='boolean'&&v.kind==='list'&&key(v.items[0])===key(text(tag))).map(v=>items(v,'list'));
const frac=(v:CanonicalValue)=>{const n=readQ(v);return n.numerator+'/'+n.denominator;};
const state=(r:Run)=>restoreAuthoritativeState(decode(snap(r).state));
const dec=(r:Run)=>outputs(snap(r).outputs,409n).find(v=>signedValue(f(v,2n))===11n)!;
const result=(d:CanonicalValue)=>{const s=rec(f(rec(d,409n),4n),419n);expect(uint(f(s,1n)),'live resolved choice').toBe(3n);return rec(f(s,2n),420n);};
const definition=(s:ReturnType<typeof fixture>['s'],name:string)=>f(metadataRecord(items(items(decode(s.registry),'list')[0],'set').find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n&&key(f(v,1n))===key(sid(1027,'definition/'+name)))!,171n),4n);
function projection(r:Run,live=true){
 const a=reports(r,SHARED_AFFECT_APPRAISAL).find(v=>uint(v[1])===11n)!;expect(a).toBeDefined();
 const provenance=items(a[7],'list');expect(provenance[0]).toEqual(taskA);
 const decision=dec(r);expect(decision).toBeDefined();expect(outputs(snap(r).outputs,426n).some(e=>key(f(rec(f(e,2n),425n),2n))===key(decision)),'actual later expression').toBe(true);const data=result(decision),context=rec(f(decision,3n),408n),raw=rec(f(context,2n),403n);
 const signals=items(f(raw,3n),'set').map(v=>rec(v,402n)),ns=items(f(context,3n),'list').map(v=>rec(v,407n));
 const signal=(task:CanonicalValue,role:bigint)=>signals.filter(v=>{const k=rec(f(v,1n),401n);return key(f(k,2n))===key(task)&&uint(f(k,3n))===role;});
 const forTask=(task:CanonicalValue)=>ns.filter(n=>key(f(rec(f(n,1n),404n),3n))===key(f(rec(task,371n),2n)));
 if(live){for(const task of [taskA,taskB]){expect(signal(task,1n),'live positive existing base').toHaveLength(1);expect(readQ(f(signal(task,1n)[0],2n)).compare(Q.of(0n))).toBeGreaterThan(0);expect(forTask(task),'live compiled task reason').toHaveLength(1);}expect(ns).toHaveLength(2);expect(new Set(ns.map(n=>key(f(rec(f(n,1n),404n),1n)))).size,'distinct live competing actions').toBe(2);}
 const receive=trace(r).find(t=>txt(f(t,6n))===INTERPRETED_THREAT_VERSION&&signedValue(f(event(t),2n))===11n&&uint(f(event(t),3n))===80n)!;expect(receive).toBeDefined();
 const input=items(f(receive,12n),'list');expect(input[1]).toEqual(list(a));
 const producer=trace(r).find(t=>uint(f(event(t),1n))===uint(input[2])&&key(f(t,13n))===key(list(a)))!;expect(producer).toBeDefined();expect(txt(f(producer,6n))).toBe(INTERPRETED_THREAT_VERSION);
 expect(items(f(producer,11n),'list')).toHaveLength(3);expect(items(f(receive,14n),'list')).toEqual([]);
 const produced=items(f(rec(f(receive,13n),403n),3n),'set').map(v=>rec(v,402n)).filter(v=>key(f(rec(f(v,1n),401n),2n))===key(taskA)&&uint(f(rec(f(v,1n),401n),3n))===2n);
 const U=txt(a[5])==='Known'?readQ(items(a[6],'list')[1]):Q.of(0n);
 if(U.compare(Q.of(0n))>0){expect(produced).toHaveLength(1);const affect=produced[0];expect(readQ(f(affect,2n))).toEqual(U);expect(signals.some(v=>key(v)===key(affect))).toBe(true);expect(items(f(raw,6n),'list').some(v=>key(items(v,'list')[2])===key(affect))).toBe(true);expect(ns.some(n=>items(f(rec(f(n,2n),406n),4n),'list').some(v=>{const c=rec(v,405n);return key(f(c,1n))===key(f(affect,1n))&&key(f(c,2n))===key(f(affect,2n))&&readQ(f(c,5n)).compare(Q.of(0n))>0;})),'actual compiled affect contribution').toBe(true);}else expect(produced).toHaveLength(0);
 const concern=trace(r).find(t=>txt(f(t,6n))===INTERPRETED_THREAT_VERSION&&signedValue(f(event(t),2n))===11n&&typeof f(t,13n)!=='boolean'&&(f(t,13n) as any).schema?.typeId===388n)!;expect(concern).toBeDefined();expect(items(f(concern,12n),'list')[1]).toEqual(list(a));
 // Actual outcome ancestry proves this context reaches execution, not just a diagnostic projection.
 expect(outputs(snap(r).outputs,433n).some(o=>{const attempt=rec(f(o,2n),432n),plan=rec(f(attempt,2n),431n),intent=rec(f(plan,2n),425n);return key(f(intent,2n))===key(decision);})).toBe(true);

 return {a,provenance,decision,data,context,raw,ns,signal,forTask,receive};
}
function bytes(a:Uint8Array,b:Uint8Array){expect(a.length).toBe(b.length);expect(a.every((x,i)=>x===b[i])).toBe(true);}
function exact(a:Run,b:Run){const x=snap(a),y=snap(b);expect([x.clock,x.status]).toEqual([y.clock,y.status]);for(const k of ['state','outputs','trace'] as const)bytes(x[k],y[k]);bytes(a.save(),b.save());bytes(a.runIdentity(),b.runIdentity());}
async function create(mode:Mode,at=11n){const b=fixture(mode),m=await prepareCharacterModel(b.s),r=await createCharacterRun(m,b.d);await through(r,at);return {b,m,r};}
async function exactProof(s:ReturnType<typeof fixture>['s'],runs:Run[]){
 const def=definition(s,'task-arbitration'),resolutions=runs.map(dec),rs=resolutions.map(result),contexts=resolutions.map(d=>rec(f(d,3n),408n)),ns=contexts.map(c=>items(f(c,3n),'list').map(n=>rec(n,407n)));
 expect(ns[0].map(n=>f(n,4n))).toEqual(ns[1].map(n=>f(n,4n)));
 expect(ns[0].map(n=>f(n,1n))).toEqual(ns[1].map(n=>f(n,1n)));
 const candidates=ns[0].map(n=>f(rec(f(n,1n),404n),1n)),sizes=ns[0].map(n=>uint(f(n,4n)));expect(sizes).toHaveLength(2);
 for(const xs of ns)for(const n of xs)if(n.schema.schemaVersion===3n)expect(uint(f(n,10n))).toBe(0n);
 const counts=[0n,0n],total=sizes[0]*sizes[1]*2n;expect(total).toBeLessThanOrEqual(4096n);let changed=0;
 for(let a=0n;a<sizes[0];a++)for(let b=0n;b<sizes[1];b++)for(let tie=0n;tie<2n;tie++){
  const winners:CanonicalValue[]=[];
  for(let arm=0;arm<2;arm++){
   const occ=f(resolutions[arm],1n),draw=(value:bigint,span:bigint,n?:CanonicalValue)=>{
    const k=n?rec(f(rec(n,407n),1n),404n):undefined,c=k?rec(f(k,1n),395n):rec(candidates[0],395n);
    const address={causalRootId:id(occ),purposeId:sid(1042,k?'purpose/task-reason-face':'purpose/task-decision-tie'),subjectBindings:[{subjectRoleId:sid(1043,'subject/actor'),subjectId:id(f(c,1n))},...(k?[{subjectRoleId:sid(1043,'subject/action'),subjectId:id(f(c,2n))},{subjectRoleId:sid(1043,'subject/task'),subjectId:id(f(k,3n))}]:[])],drawIndex:0n};
    return cr(411,[randomAddressValue(address),naturalRandomKeyValue(address),u(value),u(span),u(((1n<<128n)/span)*span),false,list([cr(410,[u(0),u(value),false])])],1);
   };
   const out=await arbitrationOutput(occ,11n,contexts[arm],def,{async reason(n){const first=key(f(rec(f(rec(n,407n),1n),404n),1n))===key(candidates[0]);return draw(first?a:b,first?sizes[0]:sizes[1],n);},async tie(leaders){expect(leaders).toHaveLength(2);return draw(tie,2n);}},3),data=result(out),winner=f(data,1n);
   expect(f(data,2n)).toEqual(f(rs[arm],2n));winners.push(winner);if(key(winner)===key(candidates[0]))counts[arm]++;
  }
  if(key(winners[0])!==key(winners[1]))changed++;
 }
 console.info('M443 REAPPRAISAL DIAGNOSTIC '+JSON.stringify({changed,cases:String(total),counts:counts.map(String),modes:rs.map(r=>String(uint(f(r,8n)))),probabilities:rs.map(r=>items(f(r,2n),'list').map(v=>frac(f(rec(v,421n),2n)))),nuclei:ns.map(xs=>xs.map(n=>({roles:[1n,2n,3n].map(i=>frac(f(rec(f(n,2n),406n),i))),die:String(uint(f(n,4n))),standing:String(signedValue(f(n,5n))),situation:String(signedValue(f(n,6n)))})))}));
 expect(changed).toBeGreaterThan(0);expect(counts[0]).not.toBe(counts[1]);
 for(let arm=0;arm<2;arm++){const probability=items(f(rs[arm],2n),'list').find(v=>key(f(rec(v,421n),1n))===key(candidates[0]))!;const actual=uint(f(rs[arm],8n))===1n?Q.of(key(f(rs[arm],1n))===key(candidates[0])?1n:0n):readQ(f(rec(probability,421n),2n));expect(actual.equals(Q.of(counts[arm],total))).toBe(true);}
 console.info('M443 REAPPRAISAL EXACT '+JSON.stringify({cases:String(total),changed,firstCandidateWins:counts.map(String),probabilities:counts.map(n=>n+'/'+total),scope:'captured actual contexts; paired uniform faces and fair ties; no seed-pair claim'}));
 return {counts,total,changed};
}


const knowledge=(r:Run)=>reappraisalKnowledge(state(r).read(reappraisalPath(C)).value,C,true,true,true,true);
const frame=(r:Run)=>reappraisalFrame(state(r).read(framePath(C)).value);
const appraisal=(r:Run,at:number)=>reports(r,SHARED_AFFECT_APPRAISAL).find(a=>uint(a[1])===BigInt(at))!;
const motive=(r:Run)=>reports(r,REAPPRAISAL_MOTIVE).find(a=>uint(a[1])===10n)!;
function operation(r:Run,completed:boolean){
 const b=fixture(),slots=items(decode(b.s.registry),'list'),decl=items(slots[28],'list'),d=outputs(snap(r).outputs,409n).find(d=>signedValue(f(d,2n))===10n)!;
 expect(d,'actual chosen cognitive decision10').toBeDefined();const data=result(d);
 expect(f(rec(f(data,1n),395n),2n)).toEqual(decl[2]);
 const expression=outputs(snap(r).outputs,426n).find(e=>key(f(rec(f(e,2n),425n),2n))===key(d));expect(expression,'actual cognitive expression').toBeDefined();
 const context=rec(f(d,3n),408n),raw=rec(f(context,2n),403n);console.info('M443 REAPPRAISAL OPERATION '+JSON.stringify({mode:String(uint(f(data,8n))),probabilities:items(f(data,2n),'list').map(v=>frac(f(rec(v,421n),2n))),nuclei:items(f(context,3n),'list').map(v=>{const n=rec(v,407n);return {task:taskLabel(cr(371,[C,f(rec(f(n,1n),404n),3n)])),die:String(uint(f(n,4n))),base:frac(f(rec(f(n,2n),406n),1n))};}),sources:items(f(raw,3n),'set').map(v=>{const s=rec(v,402n),k=rec(f(s,1n),401n);return {task:taskLabel(f(k,2n)),role:String(uint(f(k,3n))),strength:frac(f(s,2n))};})}));
 const outcomes=outputs(snap(r).outputs,433n).filter(o=>{const intent=rec(f(rec(f(rec(f(o,2n),432n),2n),431n),2n),425n);return key(f(intent,2n))===key(d);});
 expect(outcomes).toHaveLength(1);expect(uint(f(outcomes[0],3n))>0n).toBe(completed);
 expect(motive(r).slice(3)).toEqual([true,q(1,1),q(1,1),q(1,1)]);
 return outcomes[0];
}
function interpreted(r:Run,completed:boolean){
 const x=projection(r),prior=appraisal(r,10);
 expect(txt(prior[5]),'live same-instant appraisal').toBe('Known');
 expect(prior[6]).toEqual(list([q(199,600),q(199,600)]));
 expect(items(prior[7],'list')[9]).toEqual(list([text('CurrentUnprotected'),list([q(1,1),q(0,1)]),list(knowledge(r).efficacy!.alternative!.supports)]));
 expect(txt(x.a[5]),'live later appraisal').toBe('Known');
 expect(items(x.provenance[4],'list')).toEqual([q(completed?0:1,1),q(1,3),q(99,100),q(0,1)]);
 expect(x.a[6]).toEqual(completed?list([q(0,1),q(0,1)]):list([q(199,600),q(199,600)]));
 const alt=knowledge(r).efficacy!.alternative!.supports;expect(alt).toHaveLength(1);
 expect(items(alt[0],'list').map(p=>validateMitigationPacket(p).glyph)).toEqual([2n,2n,2n]);
 expect(x.provenance[9]).toEqual(list([text(completed?'HypotheticalProtected':'CurrentUnprotected'),list([q(1,1),q(0,1)]),list(alt)]));
 expect(frame(r).at).toBe(completed?10n:0n);
 if(completed){const applied=trace(r).find(t=>key(f(event(t),5n))===key(REAPPRAISAL_APPLY))!;expect(applied).toBeDefined();expect(signedValue(f(event(applied),2n))).toBe(10n);expect(uint(f(event(applied),3n))).toBe(140n);
 const producer=trace(r).find(t=>txt(f(t,6n))===INTERPRETED_THREAT_VERSION&&key(f(t,13n))===key(list(x.a)))!;
 expect(items(f(producer,12n),'list')[1]).toEqual(state(r).read(framePath(C)).value);}
 return x;
}
it('final443 reappraisal connection: chosen completion changes later hypothetical threat and grounded choice',async()=>{
 const A=fixture(),B=fixture('interrupted');expect(A.s).toEqual(B.s);bytes(A.d.initialState,B.d.initialState);
 const m=await prepareCharacterModel(A.s),a=await createCharacterRun(m,A.d),b=await createCharacterRun(m,B.d);
 for(let n=0;snap(a).clock<9n;n++){expect(n).toBeLessThan(32);expect(await step(a)).toBe(true);expect(await step(b)).toBe(true);expect(snap(a).clock).toBe(snap(b).clock);bytes(snap(a).state,snap(b).state);bytes(snap(a).outputs,snap(b).outputs);}expect(snap(a).clock).toBe(9n);
 const before=state(a).read(reappraisalPath(C));await through(a,10n);await through(b,10n);expect(state(a).read(bodyPath(C))).toEqual(state(b).read(bodyPath(C)));await through(a,11n);await through(b,11n);
 const outcome=operation(a,true),blocked=operation(b,false);bytes(enc(f(outcome,2n)),enc(f(blocked,2n)));const pa=interpreted(a,true),pb=interpreted(b,false);
 expect(items(state(a).read(framePath(C)).value!,'list')[2]).toEqual(f(outcome,1n));
 expect(state(a).read(reappraisalPath(C))).toEqual(before);expect(state(b).read(reappraisalPath(C))).toEqual(before);
 expect(pa.signal(taskA,1n)).toEqual(pb.signal(taskA,1n));expect(pa.forTask(taskB)).toEqual(pb.forTask(taskB));
 expect(pa.forTask(taskA)).not.toEqual(pb.forTask(taskA));
 await exactProof(A.s,[a,b]);
 for(const [scenario,native]of [['SafetyOnly',a],['Interrupted',b]] as const){
  const original=await createChosenReappraisalRun('BenefitRelative',chosenFrames(scenario),0,2);for(let i=0;i<8;i++)await original.step();
  const rows=original.snapshot().rows;expect(rows[4].means).toEqual(['1/1','0/1']);
  expect(rows[4].frameBefore!==null).toBe(frame(native).at>0n);
  expect(rows[4].affect).toEqual(scenario==='SafetyOnly'?['0/1','0/1']:['1/1','1/1']);
 }
 for(const [i,r]of[a,b].entries()){await through(r,12n);const report=reports(r,STRESS+'/applied').find(v=>signedValue(v[1])===12n)!;expect(report,'strictly later stress12').toBeDefined();const packet=items(report[2],'list');expect(signedValue(packet[2])).toBe(11n);expect(packet[4]).toEqual(list(i===0?pa.a:pb.a));expect(uint(report[6])).toBe(i===0?0n:166n);expect(state(r).read(stressPath(C)).value).toEqual(report[4]);console.info('M443 REAPPRAISAL STRESS '+i+' '+JSON.stringify(stressAnchor(report[4]),(_k,v)=>typeof v==='bigint'?String(v):v));await finish(r);expect(state(r).read(reappraisalPath(C))).toEqual(before);}
 console.info('M443 REAPPRAISAL CONNECTION PASS perceived context means -> chosen operation10 -> frame140 -> later hypothetical appraisal11 -> actual coupled response; stress12 dose0/166; complete101; original conditional semantics agree.');
},540000);
it('final443 reappraisal controls: suppression unknown ineffective and hidden truth',async()=>{
 const no=await create('noFrame',11n);const completed=operation(no.r,true);interpreted(no.r,false);
 const denied=await create('denied',11n);expect(knowledge(denied.r).means[1]).toBeUndefined();expect(motive(denied.r)[3]).toBe(false);expect(frame(denied.r).at).toBe(0n);expect(txt(appraisal(denied.r,11)[5])).toBe('Known');
 const ineffective=await create('ineffective',11n);expect(knowledge(ineffective.r).means.map(v=>v!.equals(Q.of(1n)))).toEqual([true,true]);expect(motive(ineffective.r)[3]).toBe(true);expect(motive(ineffective.r)[6]).toEqual(q(0,1));expect(frame(ineffective.r).at).toBe(0n);

 const F=fixture();await expect(prepareCharacterModel({...F.s,registrySchemaVersion:RESERVE_AFFECT_REGISTRY})).rejects.toThrow('unsupported assembled model version bundle');
 const direct=list([signed(10),u(140),REAPPRAISAL_APPLY,list([text('assembled-reappraisal/0.1/frame'),u(10),f(completed,1n),list(knowledge(no.r).sources)]),list([])]);
 expect(reappraisalFrame(items(direct,'list')[3]).at).toBe(10n);await expect(createCharacterRun(await prepareCharacterModel(F.s),{...F.d,orderedInputs:enc(list([...items(decode(F.d.orderedInputs),'list'),direct]))})).rejects.toThrow();
 for(const x of[no,denied,ineffective])await finish(x.r);
 console.info('M443 REAPPRAISAL CONTROLS PASS NoReappraisal/denied alternative/ineffective benefit; full101; invalid bundle and direct frame input reject.');
},540000);
it('final443 reappraisal persistence privacy and actual frame-write rollback',async()=>{
 const b=fixture(),m=await prepareCharacterModel(b.s),a=await createCharacterRun(m,b.d),repeat=await createCharacterRun(m,b.d),h=fixture('hidden'),hidden=await createCharacterRun(await prepareCharacterModel(h.s),h.d);
 expect(b.s).toEqual(h.s);expect(key(decode(b.d.orderedInputs))).not.toBe(key(decode(h.d.orderedInputs)));
 for(let n=0;snap(a).clock<9n;n++){expect(n).toBeLessThan(32);for(const r of[a,repeat,hidden])expect(await step(r)).toBe(true);exact(a,repeat);expect(snap(a).clock).toBe(snap(hidden).clock);bytes(snap(a).state,snap(hidden).state);bytes(snap(a).outputs,snap(hidden).outputs);}expect(snap(a).clock).toBe(9n);
 const saved=a.save(),restored=await restoreCharacterRun(b.s,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:saved});exact(a,restored);
 const fault=await restoreCharacterRun(b.s,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:saved}),before=snap(fault),original=stateModule.applyStatePatch;let injected=false;
 const spy=vi.spyOn(stateModule,'applyStatePatch').mockImplementation((...args)=>{const value=original(...args);if(args[1].operations.some(o=>o.path.rootStateTypeId===1031n)){injected=true;throw Error('M187 after actual frame patch');}return value;});
 try{await expect(step(fault)).rejects.toThrow('M187 after actual frame patch');expect(injected).toBe(true);const after=snap(fault);expect(after.clock).toBe(before.clock);for(const k of['state','outputs','trace']as const)bytes(after[k],before[k]);expect(frame(fault).at).toBe(0n);}finally{spy.mockRestore();}
 const recovered=await restoreCharacterRun(b.s,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:saved});exact(a,recovered);
 for(let n=0;n<32;n++){const more=await step(a);for(const r of[repeat,restored,recovered]){expect(await step(r)).toBe(more);exact(a,r);}expect(await step(hidden)).toBe(more);bytes(snap(a).state,snap(hidden).state);bytes(snap(a).outputs,snap(hidden).outputs);if(snap(a).clock===11n){operation(a,true);interpreted(a,true);}if(!more)break;if(n===31)throw Error('M187 settle cap');}
 for(const r of[a,repeat,restored,recovered,hidden]){expect(snap(r).clock).toBe(101n);expect(r.diagnostic()).toBeUndefined();}
 console.info('M443 REAPPRAISAL PERSISTENCE PASS every full state/output/trace/save/run byte repeat/restore9/recovery9->101; every hidden safe prefix; actual frame patch rollback.');
},540000);

// M443 aa88a8e0: isolate the adopted activation setting on captured native inputs.
it('final443 activation correspondence on actual operation10',async()=>{
 const x=await create('complete',10n),saved=x.r.save(),d=outputs(snap(x.r).outputs,409n).find(v=>signedValue(f(v,2n))===10n)!;
 const data=result(d),context=rec(f(d,3n),408n),raw=f(context,2n),ns=items(f(context,3n),'list');
 expect(uint(f(data,8n))).toBe(3n);expect(ns).toHaveLength(3);
 const {compileDescribedReasons}=await import('../assembled/reasons'),{compileCharacterModel}=await import('../assembled/model');
 const model=await compileCharacterModel(x.b.s),dice=rec(definition(x.b.s,'task-reason-dice'),437n),old=rec(definition(originalFixture().s,'task-reason-dice'),437n);
 expect(f(dice,2n)).toEqual(q(0,1));
 expect(record(old.schema,new Map([...old.fields].map(([k,v])=>[k,k===2n?q(0,1):v])))).toEqual(dice);
 const compile=(setting:CanonicalValue)=>compileDescribedReasons(raw,setting,model.taskLimit,model.sourceCoverage?'SourceCoverage':'Jaccard',model.contextReasons,model.standingRounding);
 expect(compile(dice).nuclei).toEqual(ns);
 const legacy=compile(old);expect(legacy.nuclei).toHaveLength(2);
 expect(ns.filter(n=>key(f(rec(f(rec(n,407n),1n),404n),3n))!==key(f(rec(taskB,371n),2n)))).toEqual(legacy.nuclei);
 const statuses=items(items(legacy.report,'list')[1],'list').map(v=>items(v,'list'));
 const row=statuses.find(a=>key(f(rec(a[0],404n),3n))===key(f(rec(taskB,371n),2n)))!;
 expect(row.slice(1,3)).toEqual([text('BelowThreshold'),q(1,3)]);
 const rolls=items(f(data,9n),'list').map(v=>rec(v,422n));
 const restored=await arbitrationOutput(f(d,1n),10n,cr(408,[f(context,1n),raw,list(legacy.nuclei)]),definition(x.b.s,'task-arbitration'),{
  async reason(n){const r=rolls.find(v=>key(f(v,1n))===key(f(rec(n,407n),1n)));expect(r).toBeDefined();return f(r!,5n);},
  async tie(leaders){const c=rec(leaders[0],395n),address={causalRootId:id(f(d,1n)),purposeId:sid(1042,'purpose/task-decision-tie'),subjectBindings:[{subjectRoleId:sid(1043,'subject/actor'),subjectId:id(f(c,1n))}],drawIndex:0n},span=BigInt(leaders.length);
   return cr(411,[randomAddressValue(address),naturalRandomKeyValue(address),u(0),u(span),u(((1n<<128n)/span)*span),false,list([cr(410,[u(0),u(0),false])])],1);},
  async rounding(){throw Error('M443 unexpected standing rounding');}
 },model.taskLimit);
 expect(items(f(result(restored),2n),'list').map(v=>f(rec(v,421n),2n))).toEqual([q(2,3),q(1,3),q(0,1)]);
 expect(items(f(data,2n),'list').map(v=>f(rec(v,421n),2n))).toEqual([q(47,72),q(23,72),q(1,36)]);
 bytes(saved,x.r.save());await finish(x.r);
 console.info('M443 ACTIVATION PASS same actual raw/context; threshold0 activates weak B relevance1/3; original threshold'+frac(f(old,2n))+' restores exact two nuclei and2/3,1/3,0; current47/72,23/72,1/36; no native mutation;full101.');
},240000);
