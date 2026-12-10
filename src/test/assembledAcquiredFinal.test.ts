/** M518 794956f7: M329's acquired-motive gates (Family12.2) on final0.186. Generated from assembledAcquiredCarry.test.ts: the
 * exact positive0.167 lift passes through the accepted M461 finalHabit receiver, keeping the original0.160 prior the gate
 * reads; the negative159 control stays on0.159 as originally; assertions unchanged; the original M246/M267 comparisons
 * stay; correspondence518 compares every record with accepted M329. */
import {it,expect,afterEach,vi} from 'vitest';
import {finalHabit} from './fixtures/assembledHabitFinal';
import {correspondParts,correspondSave} from './fixtures/finalSaveCorrespondence';
// @ts-expect-error Lossless bytes.
import {deflateRawSync} from 'node:zlib';
import {acquired,lift as priorLift,start as nativeStart,through,finish,restore,exact,capture,gate,original,summary,semantic,records,tags,rec,f,items,key,uint,decode,list,text,q,signed,unpack,hash,enc,type Run} from './fixtures/assembledActivationNative';
import {rows} from './fixtures/assembledMultiComparison';
import {RECEIPT_REASONS} from '../assembled/receiptReasonSources';
import {PERFORMANCE_OBS} from '../assembled/performance';
import {JOINT_APPRAISAL} from '../assembled/appraisal';
import {sid} from '../assembled/skill';
import {readQ,ZERO} from '../campaign2/cognitiveMath';
import {GENERAL_HABIT_RULES,GENERAL_HABIT_REGISTRY,ITEM_EXECUTION_RULES,ITEM_EXECUTION_REGISTRY} from '../assembled/model';
import {BENEFIT} from '../assembled/delayedBenefit';
import {COUNT} from '../assembled/countedGoal';
import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {AuthoritativeState,restoreAuthoritativeState} from '../substrate/state';
import {compileItemWorld,ITEM_WORLD} from '../assembled/itemWorld';
import * as receiptProducer from '../assembled/receiptReasonSources';
// @ts-expect-error Node-only current receipts.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const file='docs/planning/ASSEMBLED_CHARACTER_M518_ACQUIRED_EVIDENCE.json',acceptedFile='docs/planning/ASSEMBLED_CHARACTER_M329_ACQUIRED_EVIDENCE.json';
const saved=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',production:'063bdd72',plan:'794956f7'};
function lift<T extends Parameters<typeof priorLift>[0]>(base:T,positive=true){
 const b=priorLift(base,positive);if(!positive)return b;
 const slots=items(decode(b.s.registry),'list');expect(slots).toHaveLength(61);
 const s={...b.s,rulesVersion:GENERAL_HABIT_RULES,registrySchemaVersion:GENERAL_HABIT_REGISTRY,registry:enc(list([...slots,list([text(BENEFIT),list([])]),list([text(COUNT),list([])])]))};
 expect(enc(list(items(decode(s.registry),'list').slice(0,61)))).toEqual(b.s.registry);
 const current={...b,s,mapping:{...b.mapping,registry:hash(s.registry),delta:b.mapping.delta+'; empty BENEFIT/COUNT; current0.167'}},received=finalHabit(current);
 // M518: the gate reads the original0.160 prior; finalHabit's prior (the0.167 s) is kept as current167.
 return {...received,prior:b.prior,current167:received.prior};
}
let active:Run|undefined;
async function start<T extends Parameters<typeof nativeStart>[0]>(b:T){const x=await nativeStart(b);active=x.r;return x;}
function put(name:string,v:any){
 v=JSON.parse(JSON.stringify(v,(_k,x)=>typeof x==='bigint'?String(x):x));const d=saved();expect(d[name]).toBeUndefined();d[name]=v;writeFileSync(file,JSON.stringify(d,null,2)+'\n');
 if(name.startsWith('failure-')||['rollback','admission','joint-scalar'].includes(name))return;
 const path='docs/planning/ASSEMBLED_CHARACTER_M267_EVIDENCE.json',raw=readFileSync(path),old=JSON.parse(raw.toString())[name];expect(old,name+' original0.160').toBeDefined();
 if(v.mapping)for(const k of ['priorRegistry','parameters','initial','inputs','seed'])expect(v.mapping[k],name+'/'+k).toEqual(old.mapping[k]);
 for(const k of ['kind','prob','nuclei','oldNuclei','oldProb','sources','originalProb','sameProducedSemantics','candidate','control','sameSources6','oldNoReasons6','newExecutionAndPerceivedReceipt6','receiptConsumed8','valueOnly','hiddenEqual','unknownZeroNegativeAbsentDistinct','negative159Matches155','checkpoint','clocks','fullStateOutputTraceSave'])if(k in v)expect(v[k],name+'/'+k).toEqual(old[k]);
 d[name].correspondence={pass:true,path,hash:hash(raw)};writeFileSync(file,JSON.stringify(d,null,2)+'\n');
}
function failure(name:string){if(active)put('failure-'+Object.keys(saved()).filter(k=>k.startsWith('failure-')).length,{test:name,...capture(active)});active=undefined;}
afterEach(c=>{if(c.task.result?.state==='fail')failure(c.task.name);});
function received(p:ReturnType<typeof gate>,at=8){const r=tags(p.os,RECEIPT_REASONS).find(v=>key(v[1])===key(signed(at)));expect(r,'live receipt receiver').toBeDefined();return {produced:items(r![2],'list'),rejected:items(r![3],'list')};}
async function native(name:string,mode:Parameters<typeof acquired>[0]='collective',permitted=true,truth=true,linked=true,positive=true){
 const b=lift(acquired(mode,permitted,truth,linked),positive),x=await start(b);await through(x.r,8);
 put(name,{...capture(x.r),mapping:b.mapping});
 const p=gate(x.r.snapshot().outputs,b.s,8),traces=records(items(decode(x.r.snapshot().trace),'list'),160n);
 const at=traces.filter(t=>key(f(rec(f(t,4n),130n),2n))===key(signed(8)));
 const app=at.flatMap(t=>{const v=f(t,13n);return typeof v!=='boolean'&&v.kind==='list'?[...v.items]:[];}).find(v=>typeof v!=='boolean'&&v.kind==='list'&&key(v.items[0])===key(text(JOINT_APPRAISAL)));
 expect(app,'live joint appraisal').toBeDefined();for(const task of [b.taskA,b.taskB])expect(items(items(app!,'list')[4],'list').map(v=>items(v,'list')).find(v=>key(v[0])===key(task))).toHaveLength(5);
 expect(p.result,'resolved decision8').toBeDefined();return {x,p,...received(p)};
}
it('final518 acquired329 primary histories retain grounds and coverage',async()=>{
 for(const mode of ['first','last','collective','duplicate'] as const){
  const {x,p,produced}=await native(mode,mode),old=original(246,mode),prior=gate(old.outputs,x.b.prior,8);
  expect(semantic(p.raw),'same actually acquired semantics').toEqual(semantic(prior.raw));
  const obs=tags(p.os,PERFORMANCE_OBS);expect(obs.map(v=>[v[2],v[6]])).toEqual([[{kind:'unsigned',value:4n},true],[{kind:'unsigned',value:6n},true]]);
  for(const receipt of produced.flatMap(v=>items(items(v,'list')[2],'list')))expect(obs.map(list)).toContainEqual(receipt);
  const value=rows(p.raw).filter(r=>r.family===key(sid(1040,'Value')));expect(value).toHaveLength(1);expect(value[0].strength.compare(ZERO)).toBe(1);
  const first=rows(p.raw).find(r=>key(r.d[0])===key(text('receiptFirst')))!;expect(first.candidate).toEqual(value[0].candidate);expect(first.ground).not.toBe(value[0].ground);expect([...first.basis.keys()].some(k=>value[0].basis.has(k))).toBe(mode==='last');
  if(mode==='collective'||mode==='duplicate'){const coverage=items(items(p.compiled.report,'list')[1],'list').flatMap(v=>items(items(v,'list')[3],'list').map(v=>items(v,'list'))),r=coverage.find(v=>key(items(v[0],'list')[0])===key(text(mode==='collective'?'receiptUnion':'receiptDuplicate')))!;expect(r[4]).toEqual(q(1,1));expect(r[6]).toEqual(q(0,1));}
  expect(p.prob).toEqual(prior.prob);put(mode+'-finding',{...summary(p),original:old.source,classification:'Equivalent produced semantics and probability; distinct Commitment/Value grounds retained'});
 }
 console.info('M329 acquired primary4 PASS independent grounds/ancestry/covered duplicates/current execution');
},590000);
it('final518 acquired329 controls classify negative history and preserve evidence boundaries',async()=>{
 const retained=(name:string,mode:Parameters<typeof acquired>[0])=>{const b=lift(acquired(mode));return gate(unpack(saved()[name].outputs),b.s,8);};
 const linked=retained('last','last'),first=retained('first','first');
 const no=await native('unlinked','last',true,true,false);expect(tags(no.p.os,PERFORMANCE_OBS)).toEqual(tags(linked.os,PERFORMANCE_OBS));expect(f(rec(no.p.raw,403n),3n)).toEqual(f(rec(linked.raw,403n),3n));expect(items(f(rec(no.p.raw,403n),5n),'set')).toHaveLength(0);expect(no.p.prob).not.toEqual(linked.prob);
 const hidden=await native('hidden','first',true,false);expect(hidden.p.raw).toEqual(first.raw);expect(hidden.p.result).toEqual(first.result);
 const denied=await native('denied','first',false);expect(tags(denied.p.os,PERFORMANCE_OBS)).toHaveLength(0);expect(denied.produced).toHaveLength(0);expect(denied.rejected.map(v=>items(v,'list')[1])).toContainEqual(text('MissingEvidence'));
 const zero=await native('zero','zero');expect(zero.produced).toHaveLength(0);expect(zero.rejected.map(v=>items(v,'list')[1])).toContainEqual(text('Zero'));
 const negative=await native('negative','negative');expect(rows(negative.p.raw).find(r=>key(r.d[0])===key(text('receiptFirst')))!.strength).toEqual(readQ(q(-3,4)));
 const absent=await native('none','none');expect(absent.produced).toHaveLength(0);expect(absent.rejected).toHaveLength(0);expect(items(f(rec(absent.p.raw,403n),5n),'set')).toHaveLength(1);
 for(const [name,x]of [['unlinked',no],['hidden',hidden],['denied',denied],['zero',zero],['negative',negative],['none',absent]] as const){
  const old=original(246,name),prior=gate(old.outputs,x.x.b.prior,8);
  put(name+'-finding',{...summary(x.p),original:old.source,originalProb:prior.prob.map(key),sameProducedSemantics:JSON.stringify(semantic(x.p.raw))===JSON.stringify(semantic(prior.raw)),classification:name==='negative'?'Activation-policy difference; prior null/opposition classification revisited':'Evidence/source boundary preserved'});
 }
 const control=await native('negative159','negative',true,true,true,false),old=original(246,'negative'),prior=gate(old.outputs,control.x.b.prior,8);
 expect(semantic(control.p.raw)).toEqual(semantic(prior.raw));expect(control.p.prob).toEqual(prior.prob);
 expect(negative.p.prob).not.toEqual(control.p.prob);
 for(const t of [4,6,8]){const a=gate(negative.x.r.snapshot().outputs,negative.x.b.s,t),b=gate(control.x.r.snapshot().outputs,control.x.b.s,t);put('negative-at'+t,{candidate:summary(a),control:summary(b),sameProducedSemantics:JSON.stringify(semantic(a.raw))===JSON.stringify(semantic(b.raw))});}
 negativeChain(negative.p,control.p,negative.x.r.snapshot().outputs,control.x.r.snapshot().outputs,negative.x.b.s,control.x.b.s);
 put('controls',{valueOnly:true,hiddenEqual:true,unknownZeroNegativeAbsentDistinct:true,negative159Matches155:true});
 console.info('M329 acquired controls PASS; negative0.159 control isolates activation difference');
},590000);
it('final518 acquired329 repeat and save6 continue exactly',async()=>{
 const a=await start(lift(acquired())),b=await start(lift(acquired()));await through(a.r,6);await through(b.r,6);exact(a.r,b.r);const restored=await restore(a);exact(a.r,restored);const clocks=[];
 for(let n=0;n<128;n++){const more=await a.r.settleNextInstant();for(const r of [b.r,restored]){expect(await r.settleNextInstant()).toBe(more);exact(a.r,r);}clocks.push(String(a.r.snapshot().clock));if(!more)break;if(n===127)throw Error('queue cap');}
 put('acquired-continuation',{...capture(a.r),checkpoint:6,clocks,fullStateOutputTraceSave:true});console.info('M329 acquired exact repeat/save6 continuation PASS');
},590000);


function negativeChain(negative:ReturnType<typeof gate>,control:ReturnType<typeof gate>,negativeBytes:Uint8Array,controlBytes:Uint8Array,negativeSource:ReturnType<typeof lift>['s'],controlSource:ReturnType<typeof lift>['s']){
 const sameLater=JSON.stringify(semantic(negative.raw))===JSON.stringify(semantic(control.raw));
 if(!sameLater){
  const a6=gate(negativeBytes,negativeSource,6),b6=gate(controlBytes,controlSource,6);
  expect(semantic(a6.raw)).toEqual(semantic(b6.raw));expect(a6.result).toBeDefined();expect(b6.result).toBeUndefined();
  const new6=tags(negative.os,PERFORMANCE_OBS).filter(v=>key(v[2])===key({kind:'unsigned',value:6n}));expect(new6).toHaveLength(1);expect(tags(control.os,PERFORMANCE_OBS).filter(v=>key(v[2])===key({kind:'unsigned',value:6n}))).toHaveLength(0);
  const value=rows(negative.raw).filter(r=>r.family===key(sid(1040,'Value')));expect(value).toHaveLength(1);
  const basis=f(rec(f(value[0].s,3n),400n),1n);if(typeof basis==='boolean'||basis.kind!=='map')throw Error('Value basis');expect(basis.entries.some(([atom])=>typeof atom!=='boolean'&&atom.kind==='record'&&atom.schema.typeId===399n&&atom.schema.schemaVersion===2n&&key(f(atom,2n))===key(new6[0][1])),'new receipt consumed by Value source').toBe(true);
  const learning=tags(negative.os,'assembled-values/0.1').find(v=>key(v[1])===key({kind:'unsigned',value:6n}));expect(learning,'actual Value learning6').toBeDefined();expect(learning![2]).toEqual(list([list(new6[0]),true]));
  expect(negative.ns.some(n=>key(f(rec(f(rec(n,407n),1n),404n),2n))===key(sid(1040,'Value'))),'acquired Value actually active8').toBe(true);
  put('negative-history-chain',{sameSources6:true,oldNoReasons6:true,newExecutionAndPerceivedReceipt6:true,receiptConsumed8:true,classification:'Activation-policy change -> new attempt -> permitted receipt -> acquired source at8; not a same-history probability comparison'});
 }else put('negative-history-chain',{sameSources8:true,classification:'Direct activation-policy difference on matching produced sources'});
}
it('final518 acquired329 rollback admission and joint scalar receiving',async()=>{
 const x=await start(lift(acquired()));await through(x.r,6);
 const state=restoreAuthoritativeState(decode(x.r.snapshot().state)),initial=restoreAuthoritativeState(decode(x.b.d.initialState)),receipt=state.entries().find(e=>e.path.rootStateTypeId===1000n&&e.path.fieldId===3n)!;expect(receipt).toBeDefined();
 await expect(createCharacterRun(x.m,{...x.b.d,initialState:enc(new AuthoritativeState([...initial.entries(),receipt]).canonicalValue())})).rejects.toThrow('initial strategy state must be absent');
 const fault=await restore(x),fn=receiptProducer.receiptReasonSources;let hit=false,rolledBack=false;
 const spy=vi.spyOn(receiptProducer,'receiptReasonSources').mockImplementation((...args)=>{fn(...args);hit=true;throw Error('M329 injected receiving failure');});
 try{for(let n=0;n<16&&fault.snapshot().clock<8n;n++){const before=fault.snapshot();try{expect(await fault.settleNextInstant()).toBe(true);expect(fault.snapshot().clock).toBeLessThan(8n);}catch(e){if(!(e instanceof Error)||!e.message.includes('M329 injected'))throw e;expect(hit).toBe(true);const after=fault.snapshot();expect(after.clock).toBe(before.clock);for(const k of ['state','outputs','trace']as const)expect(after[k]).toEqual(before[k]);expect(()=>fault.save()).toThrow('only an active quiescent run');put('rollback',{clock:String(after.clock),stateHash:hash(after.state),outputHash:hash(after.outputs),traceHash:hash(after.trace),fullRollback:true,faultedSaveRejected:true});rolledBack=true;break;}}expect(rolledBack).toBe(true);}finally{spy.mockRestore();}
 await expect(prepareCharacterModel({...x.b.s,rulesVersion:ITEM_EXECUTION_RULES,registrySchemaVersion:ITEM_EXECUTION_REGISTRY})).rejects.toThrow();
 const declaration=items(x.b.declaration,'list');expect(()=>compileItemWorld(list([...declaration.slice(0,4),list([x.b.taskA])]),[x.b.action],[x.b.taskA],true)).toThrow('criterion task/item/place');expect(()=>compileItemWorld(list([text(ITEM_WORLD),...declaration.slice(1)]),[x.b.action],[x.b.taskA],true)).toThrow('criterion task/item/place');
 const inputs=items(decode(x.b.d.orderedInputs),'list').map(v=>{const a=items(v,'list');return key(a[2])===key(sid(1001,'event/regulatory-diagnostic-probe'))?list([a[0],{kind:'unsigned',value:120n},...a.slice(2)]):v;});await expect(createCharacterRun(x.m,{...x.b.d,orderedInputs:enc(list(inputs))})).rejects.toThrow('time/phase domain');put('admission',{oldVersionRejected:true,malformedAndLegacyEmptyRejected:true,wrongScalarPhaseRejected:true,learnedS0Rejected:true});
 const b=lift(acquired()),frames=items(decode(b.d.orderedInputs),'list'),probe=items(frames.find(v=>key(items(v,'list')[2])===key(sid(1001,'event/regulatory-diagnostic-probe')))!,'list'),d={...b.d,orderedInputs:enc(list([...frames,list([signed(8),...probe.slice(1)])]))},joint=await start({...b,d});
 await through(joint.r,6);const other=await restore(joint);exact(joint.r,other);await through(joint.r,8);await through(other,8);exact(joint.r,other);const p=gate(joint.r.snapshot().outputs,joint.b.s,8);expect(p.prob).toEqual([q(485,576),q(91,576)]);
 const observation=records(p.os,203n).filter(v=>key(f(v,5n))===key(signed(8))&&key(f(v,11n))===key(text('assembled-criterion-sensing/0.1')));expect(observation).toHaveLength(1);const truth=records(p.os,334n).find(v=>key(f(v,3n))===key(signed(8)))!;expect(truth).toBeDefined();const n=f(truth,4n),interval=rec(f(observation[0],6n),204n);if(typeof n==='boolean'||n.kind!=='signed')throw Error('measurement grammar');expect(f(interval,1n)).toBe(true);expect(f(interval,3n)).toBe(true);expect(f(interval,2n)).toEqual(q(n.value,10n));expect(f(interval,4n)).toEqual(q(n.value,10n));
 const ts=records(items(decode(joint.r.snapshot().trace),'list'),160n),t=ts.find(v=>key(f(rec(f(v,4n),130n),5n))===key(sid(1001,'event/regulatory-diagnostic-probe'))&&key(f(rec(f(v,4n),130n),2n))===key(signed(8)))!;expect(uint(f(rec(f(t,4n),130n),3n))).toBe(110n);
 put('joint-scalar',{...capture(joint.r),sameInstantDecisionExecutionObservation:true,exactRestore:true,truthInteger:String(n.value),observedPoint:String(n.value)+'/10',probePhase110:true});console.info('M329 rollback/admission/joint scalar PASS');
},590000);

const ID518=new Set(['rules','registry','priorRegistry','save','candidate','production','outputHash','traceHash']);
const isBlock518=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflate==='string';
const strip518=(v:any):any=>Array.isArray(v)?v.map(strip518):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!ID518.has(k)&&!isBlock518(x)).map(([k,x])=>[k,strip518(x)])):v;
const raw518=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
function blocks518(old:any,now:any,p:string,out:{parts:any[];saves:any[]}){
 if(!now||typeof now!=='object')return;
 if(isBlock518(now.state)&&isBlock518(now.outputs)&&isBlock518(now.trace)){expect(isBlock518(old?.state),'accepted parts '+p).toBe(true);out.parts.push(correspondParts({state:unpack(old.state),outputs:unpack(old.outputs),trace:unpack(old.trace)},{state:unpack(now.state),outputs:unpack(now.outputs),trace:unpack(now.trace)},p));}
 for(const [k,v]of Object.entries(now)){
  if(['state','outputs','trace'].includes(k)&&isBlock518(now.state)&&isBlock518(now.outputs)&&isBlock518(now.trace))continue;
  if(isBlock518(v)){expect(isBlock518(old?.[k]),'accepted block '+p+'/'+k).toBe(true);out.saves.push(correspondSave(raw518(unpack(old[k])),raw518(unpack(v as any)),p+'/'+k));}
  else blocks518(old?.[k],v,p+'/'+k,out);
 }
}

// M518 correspondence with accepted M329 (0.167).
it('correspondence518 acquired final acquired motives against accepted M329 0.167',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),old=JSON.parse(readFileSync(acceptedFile,'utf8'));
 const names=Object.keys(old).filter(k=>!['candidate','production'].includes(k));expect(names).toHaveLength(30);
 expect(Object.keys(w).filter(k=>!['candidate','production','plan','correspondence518'].includes(k)).sort()).toEqual([...names].sort());
 const out={parts:[] as any[],saves:[] as any[]};
 const exact:string[]=[];
 // M518 (after the first correspondence518 failure): negative159 is the original0.159 control (activation37/100), not the
 // final character; the final-save reader does not apply. It must be byte-identical to accepted M329.
 for(const n of names){expect(strip518(w[n]),'m329 '+n+' semantic values').toEqual(strip518(old[n]));
  if(n==='negative159'){for(const k of ['state','outputs','trace'])expect(w[n][k].hash,'negative159 '+k+' byte-identical').toBe(old[n][k].hash);exact.push('m329/negative159');continue;}
  blocks518(old[n],w[n],'m329/'+n,out);}
 expect(w.negative159.mapping,'negative159 stays the original0.159 control').toEqual(old.negative159.mapping);
 const all=[...out.parts,...out.saves],rows=all.reduce((n:number,x:any)=>n+x.traceRows,0),strict=all.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=all.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M518 acquired correspondence',out.parts.length,out.saves.length,rows,JSON.stringify(strict),JSON.stringify(order));
 expect(w.correspondence518).toBeUndefined();w.correspondence518={accepted:acceptedFile,...out,exact,traceRows:rows,strict,descriptionOrder:order,classification:'Every non-block value equal except identity hashes (rules/registry/save and the rollback raw output/trace hashes; rollback state hash equal); the0.159 negative159 control byte-identical; native state exact (or ruled canonical description order); trace rows/outputs by the shared final-save reader.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
