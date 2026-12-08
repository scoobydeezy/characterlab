/** M526 0fc15182: M345's delayed controls/rollback (Family12.7) on final0.186. Generated from assembledDelayedRollbackCarry.test.ts:
 * the exact0.167 current fixture passes through the accepted M461 finalHabit receiver; assertions unchanged; the
 * original M274 comparisons stay; reads of accepted M344 evidence read its final replay M525 instead. */
// M345 current0.167 controls; all original source histories and seed7 retained.
import {current as liftCurrent} from './fixtures/assembledProspectionCarry';
import {start} from './fixtures/assembledActivationNative';
import {finalHabit} from './fixtures/assembledHabitFinal';
import {it,expect,vi} from 'vitest';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Hashing.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless evidence.
import {inflateSync} from 'node:zlib';
import {dataText,dataIdentity} from '../campaign2/canonicalData';
import type {CanonicalValue} from '../substrate/canonicalEncoding';
import {fixture as originalFixture,through,finish,rec,f,uint,items,key,decode,enc,list,text,signed,sid,q,u,restorePreparedCharacterRun,cachedMemory} from './fixtures/assembledDelayedBenefit';
const fixture=(...args:Parameters<typeof originalFixture>)=>finalHabit(liftCurrent(originalFixture(...args)));
import {BENEFIT_SOURCE} from '../assembled/delayedBenefit';
import {createCharacterRun} from '../assembled/character';
import {DeterministicScheduler} from '../substrate/scheduler';
import {restoreAuthoritativeState,type AuthoritativeState} from '../substrate/state';
import {scheduledEventValue} from '../substrate/persistence';
const file='docs/planning/ASSEMBLED_CHARACTER_M526_ROLLBACK.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
it('final526 benefit345 all reached choice phases and delivery rollback',async()=>{
 const b=fixture('main'),rows=items(decode(b.d.orderedInputs),'list'),context=rows.map(v=>items(v,'list')).filter(a=>key(a[0])===key(signed(2))&&key(a[2])!==key(BENEFIT_SOURCE));b.d={...b.d,orderedInputs:enc(list([...rows,...context.map(a=>list([signed(8),...a.slice(1)]))]))};
 const x=await start(b);await through(x.r,1);const save1=x.r.save();await through(x.r,2);const save2=x.r.save(),traces=items(decode(x.r.snapshot().trace),'list').map(v=>rec(v,160n)),phases=[...new Set(traces.map(t=>rec(f(t,4n),130n)).filter(e=>key(f(e,2n))===key(signed(2))).map(e=>uint(f(e,3n))))];expect(phases.length).toBeGreaterThanOrEqual(12);
 const waiting=restoreAuthoritativeState(decode(x.r.snapshot().state)).entries().find(e=>e.path.rootStateTypeId===1610n);expect(waiting,'actual pending later delivery').toBeDefined();expect(items(waiting!.value,'list')[2]).toBe(false);await through(x.r,3);const delivered=restoreAuthoritativeState(decode(x.r.snapshot().state)).entries().find(e=>e.path.rootStateTypeId===1610n)!;expect(items(delivered.value,'list')[2]).toBe(true);expect(uint(items(delivered.value,'list')[3])).toBe(3n);const save3=x.r.save();await finish(x.r);const terminal=x.r.save(),results:unknown[]=[];
 const targets=[...phases.map(phase=>({at:2n,phase,commit:false,delivery:false})),{at:2n,phase:0n,commit:true,delivery:false},{at:3n,phase:110n,commit:false,delivery:true},{at:3n,phase:0n,commit:true,delivery:false}];
 for(const target of targets){
  const beforeSave=target.at===2n?save1:save2,run=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:beforeSave}));let reached=false,rolledBack=false;
  const regular=DeterministicScheduler.prototype.settleNextInstant,spy=vi.spyOn(DeterministicScheduler.prototype,'settleNextInstant').mockImplementation(async function(this:DeterministicScheduler<unknown>){
   const before=this.exportQuiescentSnapshot();if(before.queue[0]?.dueAt!==target.at)return regular.call(this);
   try{return await this.settleNextInstantForConformance({onBoundary(boundary,event){if(target.commit?boundary==='before-commit':boundary==='after-trace-validation'&&!!event&&event.phase===target.phase&&(!target.delivery||key(event.eventTypeId)===key(sid(1001,'event/assembled-delayed-tick')))){reached=true;throw Error('M275 injected transaction fault');}}});}
   finally{const after=this.exportQuiescentSnapshot();expect(enc((after.state as AuthoritativeState).canonicalValue())).toEqual(enc((before.state as AuthoritativeState).canonicalValue()));expect(after.allocators).toEqual(before.allocators);expect(after.queue.map(scheduledEventValue)).toEqual(before.queue.map(scheduledEventValue));expect(after.outputs).toEqual(before.outputs);expect(after.committedTrace).toEqual(before.committedTrace);expect(after.clock).toBe(before.clock);expect(after.status).toBe('Failed');rolledBack=true;}
  });
  try{await expect(run.settleNextInstant()).rejects.toThrow('M275 injected transaction fault');expect(reached).toBe(true);expect(rolledBack).toBe(true);expect(()=>run.save()).toThrow();results.push({...target,at:String(target.at),phase:String(target.phase),reached,rolledBack,before:hash(beforeSave),diagnostic:hash(run.diagnostic()!)});}finally{spy.mockRestore();}
 }
 const restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:save1}));await through(restored,2);expect(restored.save()).toEqual(save2);await through(restored,3);expect(restored.save()).toEqual(save3);await finish(restored);expect(restored.save()).toEqual(terminal);
 await expect(createCharacterRun({} as typeof x.m,b.d)).rejects.toThrow('prepared cognitive model');const edited=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')];if(key(a[2])===key(BENEFIT_SOURCE)&&key(a[0])===key(signed(1))){const p=[...items(a[3],'list')];p[4]=false;a[3]=list(p);}return list(a);});await expect(restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:enc(list(edited)),save:save2})).rejects.toThrow('commitments differ');const decoded=rec(decode(save2),132n),corrupt=enc({...decoded,fields:new Map(decoded.fields).set(11n,list([]))});await expect(restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:corrupt})).rejects.toThrow('whole-save prefix equality');const wrong=await start(fixture('main',2));await expect(restorePreparedCharacterRun(wrong.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:save2})).rejects.toThrow('commitments differ');
 for(const change of ['zeroOffer','conflictingMode']){const badRows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')];if(key(a[2])===key(BENEFIT_SOURCE)&&key(a[0])===key(signed(1))){const p=[...items(a[3],'list')];if(change==='conflictingMode')p[9]=u(1);else{const o=[...items(items(p[1],'list')[0],'list')];o[0]=q(0,1);p[1]=list([list(o)]);}a[3]=list(p);}return list(a);});await expect(createCharacterRun(x.m,{...b.d,orderedInputs:enc(list(badRows))})).rejects.toThrow(change==='zeroOffer'?'offer domain':'fixed receipt mode');}
 const receipt={zeroOfferRejected:true,conflictingModeRejected:true,forgedHandle:true,editedInputs:true,editedSave:true,wrongModel:true,phases:phases.map(String),results,fullStateQueueAllocatorsTraceOutputsClock:true,cleanRestoreContinuation:true,terminal:hash(terminal)};if(existsSync(file))expect(receipt).toEqual(JSON.parse(readFileSync(file,'utf8')));else writeFileSync(file,JSON.stringify(receipt,null,2)+'\n');console.info('M345 rollback',results.length,'reached boundaries PASS');
},590000);

it('final526 benefit345 preserved source correspondence and observer boundaries',()=>{
 const file='docs/planning/ASSEMBLED_CHARACTER_M525_EVIDENCE.json',e=JSON.parse(readFileSync(file,'utf8')),plan=JSON.parse(readFileSync('docs/planning/DELAYED_PUBLIC_PLAN_REV1.json','utf8'));
 const hex=(s:string)=>Uint8Array.from(s.match(/../g)!.map(v=>parseInt(v,16)));
 const unzip=(v:{deflate:string;hash:string;bytes:number})=>{const b=new Uint8Array(inflateSync(Uint8Array.from(atob(v.deflate),c=>c.charCodeAt(0))));expect(hash(b)).toBe(v.hash);expect(b.length).toBe(v.bytes);return b;};
 const terminal=(name:string,law=1)=>rec(decode(unzip(e[law+'/'+name].terminal)),132n);
 const sourceArtifacts=[];for(const a of plan.artifacts){const b=readFileSync(a.path);const exact=hash(b)===a.sha256;expect(exact||hash(new TextEncoder().encode(new TextDecoder().decode(b).replaceAll('\r\n','\n')))===a.sha256,a.path).toBe(true);sourceArtifacts.push({path:a.path,expected:a.sha256,exact,crlfOnly:!exact});}
 const cognition=(t:ReturnType<typeof terminal>)=>restoreAuthoritativeState(f(t,5n)).entries().filter(e=>e.path.rootStateTypeId!==1610n);
 const observerPairs=[['missing','hiddenMissing'],['falseReceipt','truePromised'],['lateReceipt','hiddenLate'],['deniedOffer','hiddenOffer']];
 for(const [a,b]of observerPairs){expect(enc(f(terminal(a),12n)),a+'/'+b).toEqual(enc(f(terminal(b),12n)));expect(cognition(terminal(a))).toEqual(cognition(terminal(b)));}
 expect(enc(f(terminal('main'),12n))).toEqual(enc(f(terminal('lateWorldChange'),12n)));expect(enc(f(terminal('main'),5n))).toEqual(enc(f(terminal('lateWorldChange'),5n)));
 const label=(candidate:CanonicalValue)=>{const action=dataText(dataIdentity(f(rec(candidate,395n),2n)).payload);return action.endsWith('one')?'now':action.endsWith('two')?'later':action.split('/').at(-1)!;};
 const probabilities=(value:string|null)=>value?Object.fromEntries(items(decode(hex(value)),'list').map(v=>{const row=rec(v,421n);return [label(f(row,1n)),key(f(row,2n))];})):{};
 const nuclei=(packet:{deflate:string;hash:string;bytes:number})=>items(decode(unzip(packet)),'list').map(v=>{const n=rec(v,407n),k=rec(f(n,1n),404n);return {option:label(f(k,1n)),roleSummary:key(f(n,2n)),relevance:key(f(n,3n)),die:String(uint(f(n,4n))),standing:key(f(n,5n)),situation:key(f(n,6n)),distribution:key(f(n,7n)),context:n.fields.has(8n)?key(f(n,8n)):null,upper:n.fields.has(9n)?key(f(n,9n)):null,threshold:n.fields.has(10n)?key(f(n,10n)):null};});
 const prior=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M274_EVIDENCE.json','utf8'));let priorDecisions=0;for(const original of plan.runs.filter((r:{law:number})=>r.law===1)){const before=prior[original.name+'-1-choice'],after=e['1/'+original.name];expect(after.raw.hash).toBe(before.raw.hash);expect(after.currentChoice).toBe(before.selected===null?'wait':before.selected==='1'?'now':'later');const oldOutputs=decode(unzip(prior[original.name+'-1-terminal'].outputs)),newOutputs=f(terminal(original.name),12n),decision=(outputs:CanonicalValue)=>items(outputs,'list').find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n&&key(f(v,2n))===key(signed(2)))!;expect(enc(decision(newOutputs))).toEqual(enc(decision(oldOutputs)));priorDecisions++;}
 const rows=plan.runs.map((r:{name:string;law:number})=>{const x=e[r.law+'/'+r.name];expect(x).toBeDefined();expect(x.prefixHashes).toHaveLength(9);expect(x.nativeTerminalRestores).toBe(1);expect(x.originalSource).toBe(hash(hex(plan.runs.find((p:{name:string;law:number})=>p.name===r.name&&p.law===r.law).orderedInputs)));return {name:r.name,law:r.law,originalChoice:x.originalChoice,currentChoice:x.currentChoice,originalProbability:probabilities(x.originalProbability),currentProbability:probabilities(x.currentProbability),originalNuclei:nuclei(x.originalNuclei),currentNuclei:nuclei(x.currentNuclei),disposition:x.choiceDisposition};});
 expect(rows).toHaveLength(26);const probability=(name:string,law:number)=>rows.find((r:{name:string;law:number})=>r.name===name&&r.law===law)!.currentProbability;
 expect(probability('main',1)).not.toEqual(probability('main',2));expect(probability('delay2',1)).not.toEqual(probability('delay2',2));expect(probability('delay4',1)).not.toEqual(probability('delay4',2));
 const receipt={priorDecisionsUnchanged:priorDecisions,sourceArtifacts,originalRuns:26,retainedOriginalPrefixes:234,currentCheckpoint8AndTerminalRestores:52,observerPairs,wholeCognition:true,noRedelivery:true,rows,policy:'Reference0.167 uses adopted current shared receiving/dice/address grammar. Original local nucleus/option identities and sampler are preserved as controls, not per-member production paths. Values agree; all sampled and distribution differences are retained with actual nuclei. No cross-model coupled-draw claim or identical-choice requirement is inferred.'};
 const out='docs/planning/ASSEMBLED_CHARACTER_M526_CORRESPONDENCE.json';if(existsSync(out))expect(receipt).toEqual(JSON.parse(readFileSync(out,'utf8')));else writeFileSync(out,JSON.stringify(receipt,null,2)+'\n');console.info('M345 original26 with retained234 prefixes/current52 restores and complete observer boundaries PASS');
});
