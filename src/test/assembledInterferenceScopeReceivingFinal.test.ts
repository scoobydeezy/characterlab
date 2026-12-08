/** M535 80c587a7: M358's scope358 gates (Family12.14) on final0.186. Generated (genF) from
 * assembledInterferenceScopeReceiving.test.ts: the exact0.167 current fixture passes through the accepted M461
 * finalHabit receiver; every assertion unchanged; correspondence535 compares every record with accepted M358. */
import {finalHabit} from './fixtures/assembledHabitFinal';
import {correspondSave} from './fixtures/finalSaveCorrespondence';
// @ts-expect-error Evidence IO.
import {readFileSync as readEvidence,writeFileSync as writeEvidence} from 'node:fs';
import {readQ} from '../campaign2/cognitiveMath';
import {it,expect,vi,afterEach} from 'vitest';
import {fixture as originalFixture,decode,items,key,enc,list,text,signed,u,q,f,uint,bytes,taskB,sid,type Run,type CanonicalValue,type ScopeCase} from './fixtures/assembledInterferenceAcquisition';
import {receive,put,zipped,hash,rec,outputs} from './fixtures/assembledAgencyReceiving';
const fixture=(name:ScopeCase='main')=>finalHabit(receive(originalFixture(name)));
import {compileCharacterModel} from '../assembled/model';
import {compileCharacterState} from '../assembled/state';
import {prepareCharacterModel,createCharacterRun,restoreCharacterRun} from '../assembled/character';
import {INTERFERENCE,INTERFERENCE_ACQUISITION,INTERFERENCE_ACQUIRE_LEARN,INTERFERENCE_CONTEXT,INTERFERENCE_APPRAISAL,INTERFERENCE_OBS,INTERFERENCE_WITNESS,interferencePath,interferenceJournal,interferenceObservation,interferenceAppraisal} from '../assembled/interferenceExpectation';
import {OBSTRUCTION_RESULT} from '../assembled/externalObstruction';
import {PERFORMANCE_OBS,outcomePath} from '../assembled/performance';
import {ACTION_BODY} from '../assembled/actionBody';
import {SKILL_ACTUAL} from '../assembled/skill';
import {KNOWLEDGE_OWNER} from '../assembled/strategy';
import {EXTENDED_TIME_LIMIT as LIMIT} from '../assembled/timeDomain';
import {AuthoritativeState,restoreAuthoritativeState,statePathValue} from '../substrate/state';
import {agencyRecord} from '../campaign3/agencyCodecs';
import {typedIdentifier} from '../substrate/canonicalEncoding';
import {OBSERVERS} from '../campaign3/agencyModel';
import {createInterferenceExpectationRun,LAWS,type Frame} from '../campaign3/interferenceExpectation';
import * as traceModule from '../substrate/trace';
let activeRuns:Run[]=[];
afterEach(({task})=>{if(task.result?.state==='fail')for(const [i,r] of activeRuns.entries()){const s=r.snapshot();put('failed-'+task.name+'-'+i+'-'+hash(s.trace).slice(0,12),{clock:String(s.clock),state:zipped(s.state),outputs:zipped(s.outputs),trace:zipped(s.trace)});}activeRuns=[];});
const eq=(a:CanonicalValue,b:CanonicalValue)=>key(a)===key(b);
const cache=new WeakMap<Run,{snapshot:ReturnType<Run['snapshot']>;state:ReturnType<typeof restoreAuthoritativeState>;out:readonly CanonicalValue[];traces:ReturnType<typeof outputs>}>();
function view(r:Run){let v=cache.get(r);if(!v){const snapshot=r.snapshot();v={snapshot,state:restoreAuthoritativeState(decode(snapshot.state)),out:items(decode(snapshot.outputs),'list'),traces:outputs(snapshot.trace,160n)};cache.set(r,v);}return v;}
async function next(r:Run){try{return await r.settleNextInstant();}finally{cache.delete(r);}}
async function through(r:Run,at:bigint){for(let n=0;view(r).snapshot.clock<at;n++){expect(n).toBeLessThan(64);expect(await next(r)).toBe(true);}expect(view(r).snapshot.clock).toBe(at);}
const labelled=(r:Run,label:string)=>view(r).out.filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&eq(v.items[0],text(label))).map(v=>items(v,'list'));
const history=(r:Run)=>interferenceJournal(view(r).state.read(interferencePath(taskB)).value,taskB,LIMIT,undefined,true);
const observed=(v:CanonicalValue)=>interferenceObservation(v,taskB,LIMIT,undefined,true);
function appraisal(r:Run,b:ReturnType<typeof fixture>,at:number){
 const rows=labelled(r,INTERFERENCE_APPRAISAL).filter(a=>uint(a[1])===BigInt(at));expect(rows).toHaveLength(1);const a=rows[0];
 const absent=['noContext','recovery','hidden'].includes(b.name),count=at===10||absent||b.name==='otherContext'&&at===14?0:at===12?1:at===14||b.name==='otherContext'?2:3;
 const mean=count?(at<16||b.name==='otherContext'?q(1,1):q(2,3)):list([]),c=b.scope(at);
 expect(a[2]).toEqual(taskB);expect(a[3]).toEqual(c===null?list([]):u(c));expect(a[4]).toEqual(u(b.goal));expect(a[5]).toEqual(u(count));expect(a[6]).toEqual(mean);
 expect(a[7]).toEqual(count?list(b.goal?[mean,mean]:[q(0,1),q(0,1)]):list([]));
 const trace=view(r).traces.find(t=>eq(f(t,13n),list(a)))!;expect(trace).toBeDefined();expect(uint(f(rec(f(trace,4n),130n),3n))).toBe(50n);
 expect(items(f(trace,11n),'list').some(v=>eq(f(rec(v,147n),2n),statePathValue(interferencePath(taskB))))).toBe(true);
 for(const v of items(a[8],'list'))expect(observed(v).at).toBeLessThan(BigInt(at));
 return a;
}
function live(r:Run,action:CanonicalValue,at:number){
 const d=outputs(list(view(r).out),409n).find(v=>eq(f(v,2n),signed(at)))!;expect(d,'live choice'+at).toBeDefined();expect(uint(f(rec(f(d,4n),419n),1n))).toBe(3n);
 const intent=outputs(list(view(r).out),425n).find(v=>eq(f(v,2n),d))!,expression=outputs(list(view(r).out),426n).find(v=>eq(f(v,2n),intent))!;
 expect(intent).toBeDefined();expect(expression).toBeDefined();
 const execution=outputs(list(view(r).out),433n).find(v=>eq(f(rec(f(rec(f(v,2n),432n),2n),431n),2n),intent))!;expect(execution).toBeDefined();
 const effect=labelled(r,ACTION_BODY).find(a=>eq(a[1],f(execution,1n)))!;expect(effect).toBeDefined();expect(effect[5]).toEqual(text('Blocked'));expect(effect[3]).toEqual(action);
 const skill=labelled(r,SKILL_ACTUAL).find(a=>eq(a[2],effect[1]))!;expect(skill).toBeDefined();expect(skill[3]).toEqual(q(0,1));expect(skill[5]).toEqual(q(1,1));expect(skill.slice(6,9)).toEqual([true,false,false]);
 const os=labelled(r,PERFORMANCE_OBS).filter(a=>eq(a[3],taskB)&&uint(a[2])===BigInt(at));expect(os).toHaveLength(1);expect(os[0][4]).toEqual(u(1));expect(os[0][6]).toBe(false);
 expect(items(items(view(r).state.read(outcomePath(taskB)).value!,'list')[1],'list')).toContainEqual(list(os[0]));
 const acquisitions=history(r).map(observed).filter(o=>o.acquisition&&o.at===BigInt(at));expect(acquisitions).toHaveLength(1);expect(acquisitions[0].outcome).toEqual(list(os[0]));
 return {intent,expression};
}
function frame(r:Run,b:ReturnType<typeof fixture>):Frame{
 const rows:CanonicalValue[]=[];
 for(const a of labelled(r,PERFORMANCE_OBS).filter(a=>eq(a[3],taskB))){const ticket=uint(a[2]);rows.push(agencyRecord(975,[typedIdentifier(1163,u(ticket*2n)),OBSERVERS[0],signed(ticket-9n),sid(1027,'episode/'+ticket),u(1),a[6],sid(1027,'outcome/'+ticket),list([])]));}
 for(const v of history(r)){const o=observed(v);if(o.acquisition)continue;rows.push(agencyRecord(975,[typedIdentifier(1163,u(o.at*2n+1n)),OBSERVERS[0],signed(o.at-9n),sid(1027,'episode/'+o.ticket),u(3),o.positive,sid(1027,'receipt/'+o.receipt),list([])]));}
 const c=b.scope(Number(view(r).snapshot.clock));return {view:enc(list(rows)),context:c===null?null:c===1?'A':'B',goal:b.goal};
}
async function original(frames:Frame[],b:ReturnType<typeof fixture>,r:Run){
 for(const law of LAWS){const old=createInterferenceExpectationRun(law,frames);while(await old.step()){}const rows=old.snapshot().rows;
  if(law==='AcrossEpisodeMean')for(const at of[10,12,14,16,17]){const a=appraisal(r,b,at),row=rows[at-10],known=typeof a[6]!=='boolean'&&a[6].kind==='rational';expect(row.eligible).toBe(Number(uint(a[5])));expect(row.expectation).toBe(known?canonicalRatio(a[6]):null);expect(row.affect).toEqual(items(a[7],'list').length?items(a[7],'list').map(canonicalRatio):null);}
  else {const absent=['noContext','recovery','hidden'].includes(b.name),value=absent||law!=='LatestEpisode'?null:b.name==='otherContext'?'1/1':'0/1';expect(rows[7].expectation).toBe(value);}
 }
}
function canonicalRatio(v:CanonicalValue){const x=readQ(v);return x.numerator+'/'+x.denominator;}
function safeEqual(a:Run,b:Run){
 bytes(view(a).snapshot.state,view(b).snapshot.state);
 const safe=(r:Run)=>enc(list(view(r).out.filter(v=>!(typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&eq(v.items[0],text(OBSTRUCTION_RESULT))))));
 bytes(safe(a),safe(b));bytes(a.decisionHistory(),b.decisionHistory());bytes(a.decisionPresentation(),b.decisionPresentation());
 expect(list(view(a).traces.flatMap(t=>items(f(t,14n),'list')))).toEqual(list(view(b).traces.flatMap(t=>items(f(t,14n),'list'))));
}
async function group(names:ScopeCase[],privacy=false){
 const bs=names.map(n=>fixture(n)),m=await prepareCharacterModel(bs[0].s),compiled=await compileCharacterModel(bs[0].s),action=compiled.strategy!.find(s=>eq(s.task,taskB))!.plans[1].actionId;
 const rs:Run[]=[];for(const b of bs){bytes(bs[0].s.registry,b.s.registry);bytes(bs[0].d.initialState,b.d.initialState);bytes(bs[0].d.runSeed,b.d.runSeed);const r=await createCharacterRun(m,b.d);rs.push(r);activeRuns.push(r);}
 const frames=rs.map(()=>[] as Frame[]),attempts=rs.map(()=>[] as ReturnType<typeof live>[]);
 for(let n=0;;n++){expect(n).toBeLessThan(64);let more:boolean|undefined;
  for(let i=0;i<rs.length;i++){const stepped=await next(rs[i]);if(i)expect(stepped).toBe(more);else more=stepped;
   if(stepped){const at=Number(view(rs[i]).snapshot.clock);if([10,12,14].includes(at))attempts[i].push(live(rs[i],action,at));if([10,12,14,16,17].includes(at))appraisal(rs[i],bs[i],at);if(at>=10&&at<=17)frames[i].push(frame(rs[i],bs[i]));}
  }
  if(privacy)safeEqual(rs[0],rs[1]);if(!more)break;
 }
 for(let i=0;i<rs.length;i++){
  const r=rs[i];expect(view(r).snapshot.clock).toBe(101n);expect(attempts[i]).toHaveLength(3);expect(frames[i]).toHaveLength(8);
  const h=history(r).map(observed);expect(h.filter(o=>o.acquisition)).toHaveLength(3);expect(h.filter(o=>!o.acquisition)).toHaveLength(3);
  for(const o of h.filter(o=>o.acquisition))expect(o.scope).toBe(bs[i].scope(Number(o.at))===null?null:BigInt(bs[i].scope(Number(o.at))!));
  for(const x of attempts[i]){expect(outputs(list(view(r).out),425n)).toContainEqual(x.intent);expect(outputs(list(view(r).out),426n)).toContainEqual(x.expression);}
  await original(frames[i],bs[i],r);
 }
 if(names.includes('goalZero'))bytes(enc(list(history(rs[0]))),enc(list(history(rs[names.indexOf('goalZero')]))));
 for(let i=0;i<rs.length;i++)put('scope-'+names[i],{receiving:bs[i].receiving,appraisals:[10,12,14,16,17].map(at=>key(list(appraisal(rs[i],bs[i],at)))),history:history(rs[i]).map(key),terminal:zipped(rs[i].save()),clock:String(view(rs[i]).snapshot.clock),originalLaws:LAWS,privacyCompared:privacy});
 console.info('finalScope '+names.join('/')+' PASS actual three failures; fixed acquisition context and later live appraisal; original four laws; full101'+(privacy?'; complete safe state/output/history/presentation/draw privacy':''));
 return {bs,rs,compiled};
}
it('finalScope native scope filtering and goal separation',async()=>{
 const {rs,compiled,bs}=await group(['main','otherContext','goalZero']);
 const r=rs[0],h=history(r),acquisition=h[0],task=taskB;
 expect(()=>interferenceJournal(list([text(INTERFERENCE),list(h)]),task,LIMIT)).toThrow('acquisition version');
 const bad=[...items(acquisition,'list')];bad[4]=u(2);expect(()=>observed(list(bad))).toThrow('acquisition context');
 const acquireOnly=interferenceAppraisal([acquisition],task,1n,1n,11n,LIMIT,undefined,true);expect(items(acquireOnly,'list')[6]).toEqual(list([]));
 const component=await compileCharacterState(compiled),state=view(r).state,p=interferencePath(task),prior=state.read(p).value!;
 const changed=[...items(acquisition,'list')];changed[4]=u(0);
 const extra=list([text(INTERFERENCE_OBS),u(18),task,u(14),u(4),false,observed(h[4]).outcome!]);
 const rewrite=list([text(INTERFERENCE),list([list(changed),...h.slice(1),extra])]),patch={operations:[{kind:'set' as const,path:p,expected:{presence:true as const,value:prior},newValue:rewrite}]};
 expect(()=>component.stateModel.applyPatch(state,patch,KNOWLEDGE_OWNER)).toThrow('interference append only');
 const valid={operations:[{...patch.operations[0],newValue:list([text(INTERFERENCE),list([...h,extra])])}]};
 expect(()=>component.stateModel.applyPatch(state,valid,sid(1034,'foreign-owner'))).toThrow();
 expect(()=>component.stateModel.applyPatch(state,valid,KNOWLEDGE_OWNER,{writableRoots:[1000n],targetPaths:[]})).toThrow('write scope');
 expect(()=>component.stateModel.applyPatch(state,valid,KNOWLEDGE_OWNER)).not.toThrow();
 const forged=[...items(acquisition,'list')],outcome=[...items(forged[3],'list')];outcome[1]=typedIdentifier(1164,u(999999));forged[3]=list(outcome);
 const invalid=new AuthoritativeState(state.entries().map(e=>eq(statePathValue(e.path),statePathValue(p))?{...e,value:list([text(INTERFERENCE),list([list(forged),...h.slice(1).map(v=>{const x=[...items(v,'list')];if(eq(x[6]??list([]),items(acquisition,'list')[3]))x[6]=list(outcome);return list(x);})])])}:e));
 expect(()=>component.stateModel.validateState(invalid)).toThrow('interference original support mismatch');
 const rows=items(decode(bs[0].d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')];if(eq(a[2],INTERFERENCE_CONTEXT)){const c=[...items(a[3],'list')];c[2]=u(2);a[3]=list(c);}return list(a);});
 await expect(createCharacterRun(await prepareCharacterModel(bs[0].s),{...bs[0].d,orderedInputs:enc(list(rows))})).rejects.toThrow('route');
 console.info('finalScope ADMISSION PASS legacy/new context, no unsupported causal polarity, immutable acquisition, authority, original-support and invalid input checks.');
},570000);
it('finalScope absent acquisition is not repaired by later context or hidden truth',async()=>{await group(['noContext','hidden','recovery'],true);},570000);
function snapshot(a:ReturnType<Run['snapshot']>,b:ReturnType<Run['snapshot']>){const {state:as,outputs:ao,trace:at,...am}=a,{state:bs,outputs:bo,trace:bt,...bm}=b;expect(am).toEqual(bm);bytes(as,bs);bytes(ao,bo);bytes(at,bt);}
function exact(a:Run,b:Run){snapshot(view(a).snapshot,view(b).snapshot);bytes(a.save(),b.save());bytes(a.runIdentity(),b.runIdentity());bytes(a.decisionHistory(),b.decisionHistory());bytes(a.decisionPresentation(),b.decisionPresentation());}
it('finalScope acquisition and witness survive atomic rollback and exact continuation',async()=>{
 const b=fixture('witness'),m=await prepareCharacterModel(b.s),a=await createCharacterRun(m,b.d),repeat=await createCharacterRun(m,b.d);
 activeRuns.push(a,repeat);
 await through(a,12n);await through(repeat,12n);exact(a,repeat);
 // Actual same-instant acquisition + direct witness, not an authored state row.
 const h=interferenceJournal(view(repeat).state.read(interferencePath(taskB)).value,taskB,LIMIT,b.people,true),o=h.map(v=>interferenceObservation(v,taskB,LIMIT,b.people,true));
 expect(o.filter(x=>x.at===10n).map(x=>x.acquisition)).toEqual([true,false]);expect(items(h[1],'list')[0]).toEqual(text(INTERFERENCE_WITNESS));expect(o[1].positive).toBe(true);
 const joint=view(repeat).traces.find(t=>{const e=rec(f(t,4n),130n);return eq(f(e,2n),signed(10))&&uint(f(e,3n))===140n&&items(f(t,13n),'list').some(v=>eq(v,list([text(INTERFERENCE),list(h.slice(0,2))])));});
 expect(joint,'joint acquired+witness learning trace').toBeDefined();const input=items(f(joint!,12n),'list');expect(items(input[1],'list')).toEqual(h.slice(0,2));
 const saved=a.save();await through(a,13n);const before=view(a).snapshot;let reached=false;const originalTrace=traceModule.traceRecordValue;
 const spy=vi.spyOn(traceModule,'traceRecordValue').mockImplementation(v=>{const row=originalTrace(v);if(eq(v.event.eventTypeId,INTERFERENCE_ACQUIRE_LEARN)&&v.event.dueAt===14n){reached=true;throw Error('finalScope acquisition140');}return row;});
 try{await expect(next(a)).rejects.toThrow('finalScope acquisition140');expect(reached).toBe(true);snapshot({...a.snapshot(),status:before.status},before);}finally{spy.mockRestore();}
 const restored=await restoreCharacterRun(b.s,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:saved});exact(repeat,restored);
 for(let n=0;;n++){expect(n).toBeLessThan(64);const more=await next(repeat);expect(await next(restored)).toBe(more);exact(repeat,restored);if(!more)break;}
 expect(view(repeat).snapshot.clock).toBe(101n);
 const final=labelled(repeat,INTERFERENCE_APPRAISAL).find(a=>uint(a[1])===17n)!;expect(final[5]).toEqual(u(3));expect(final[6]).toEqual(q(2,3));
 put('witness-continuation',{receiving:b.receiving,restore12:true,reachedRollback14:reached,jointWitness:key(h[1]),terminal:zipped(repeat.save())});
 console.info('finalScope CONTINUATION PASS acquisition/direct witness atomic10; repeat/save12/reached acquisition14 rollback/recovery every later full byte101.');
},570000);

/* Final correspondence: every accepted record's non-block values equal; every save (initial and terminal) by the shared
 * final-save reader; the candidate header names final0.186. */
const isBlockF=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
const stripF=(v:any):any=>Array.isArray(v)?v.map(stripF):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([,x])=>!isBlockF(x)).map(([k,x])=>[k,stripF(x)])):v;
function blocksF(old:any,now:any,p:string,saves:any[]){
 if(!now||typeof now!=='object')return;
 for(const [k,v] of Object.entries(now)){const q=p+'/'+k;
  if(isBlockF(v)){expect(isBlockF(old?.[k]),'accepted block '+q).toBe(true);saves.push(correspondSave(old[k],v,q));continue;}
  blocksF(old?.[k],v,q,saves);}
}
function correspondFinal(n:number,accepted:string){
 const file='docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json',acceptedFile='docs/planning/ASSEMBLED_CHARACTER_'+accepted+'_EVIDENCE.json';
 const w=JSON.parse(readEvidence(file,'utf8')),old=JSON.parse(readEvidence(acceptedFile,'utf8')),header=['candidate','production'];
 const names=Object.keys(old).filter(k=>!header.includes(k)&&!k.startsWith('failed-')),retained=Object.keys(w).filter(k=>k.startsWith('failed-'));
 expect(Object.keys(w).filter(k=>!header.includes(k)&&!retained.includes(k)&&k!=='correspondence'+n).sort()).toEqual([...names].sort());
 const saves:any[]=[];
 for(const k of names){expect(stripF(w[k]),accepted+' '+k+' semantic values').toEqual(stripF(old[k]));blocksF(old[k],w[k],'m'+accepted.slice(1)+'/'+k,saves);}
 const rows=saves.reduce((a:number,x:any)=>a+x.traceRows,0),strict=saves.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=saves.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M'+n+' correspondence',saves.length,rows,JSON.stringify(strict),JSON.stringify(order));
 expect(w['correspondence'+n]).toBeUndefined();
 w.candidate='0.186';w.production='063bdd72';
 w['correspondence'+n]={accepted:acceptedFile,saves,retainedFailures:retained,traceRows:rows,strict,descriptionOrder:order,classification:'Every non-block value equal; initial and terminal saves by the shared final-save reader; candidate header final0.186.'};
 writeEvidence(file,JSON.stringify(w,null,2)+'\n');
}
it('correspondence535 final scope358 against accepted M358 0.167',()=>{correspondFinal(535,'M358');});
