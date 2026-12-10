/** M459: final0.186 replay of accepted M246 MULTI (acquired Commitment and Value) through the accepted
 * M423 finalCandidate receiver. Probabilities/alternatives are predicted from M246's own captured raw
 * under the final definition (adopted activation0); historical version-boundary controls stay at M246. */
import {it,expect,vi} from 'vitest';
import {fixture,start,through,rec,f,uint,items,key,decode,enc,list,text,signed,q,outputs,C,u,set,sid,type Mode,type CanonicalValue} from './fixtures/assembledMultiFinal';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun} from '../assembled/character';
import {cachedMemory} from './fixtures/assembledMemoryFinal';
import {compileItemWorld,ITEM_WORLD} from '../assembled/itemWorld';
import {compileDescribedReasons} from '../assembled/reasons';
import {rows,definition,analyze,compare,descriptionDice,originalCorrespondence} from './fixtures/assembledMultiComparison';
import {RECEIPT_REASONS} from '../assembled/receiptReasonSources';
import * as receiptProducer from '../assembled/receiptReasonSources';
import {PERFORMANCE_OBS} from '../assembled/performance';
import {JOINT_APPRAISAL} from '../assembled/appraisal';
import {readQ,ZERO} from '../campaign2/cognitiveMath';
import {AuthoritativeState,restoreAuthoritativeState} from '../substrate/state';
import {validateDecisionView} from '../assembled/decisionView';
// @ts-expect-error Node evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Exact evidence hashes.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless evidence.
import {deflateSync,inflateSync} from 'node:zlib';
type X=Awaited<ReturnType<typeof start>>;type Run=X['run'];
const file='docs/planning/ASSEMBLED_CHARACTER_M459_EVIDENCE.json',saved=()=>JSON.parse(readFileSync(file,'utf8'));
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),zip=(b:Uint8Array)=>({hash:hash(b),bytes:b.length,deflate:deflateSync(b).toString('base64')}),unzip=(v:{hash:string;deflate:string})=>{const b=new Uint8Array(inflateSync(Uint8Array.from(atob(v.deflate),c=>c.charCodeAt(0))));expect(hash(b)).toBe(v.hash);return b;};
const put=(n:string,v:unknown)=>{const d=existsSync(file)?saved():{candidate:'0.186',plan:'a0163df6'};expect(d[n]).toBeUndefined();d[n]=v;writeFileSync(file,JSON.stringify(d,null,2)+'\n');};
const bytes=(a:Uint8Array,b:Uint8Array)=>expect(a.length===b.length&&a.every((v,i)=>v===b[i])).toBe(true);
const exact=(a:Run,b:Run)=>{const x=a.snapshot(),y=b.snapshot();expect(y.clock).toBe(x.clock);expect(y.status).toBe(x.status);for(const k of ['state','outputs','trace']as const)bytes(x[k],y[k]);bytes(a.save(),b.save());};
const records=(xs:readonly CanonicalValue[],n:bigint)=>xs.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===n).map(v=>rec(v,n));
function capture(s:{outputs:Uint8Array;trace:Uint8Array},b:ReturnType<typeof fixture>,at=8n){
 const os=items(decode(s.outputs),'list'),tag=(t:string)=>os.filter(v=>typeof v!=='boolean'&&v.kind==='list'&&key(v.items[0])===key(text(t))).map(v=>items(v,'list'));
 const d=records(os,409n).find(v=>key(f(v,2n))===key(signed(at)))!;expect(d,'live decision').toBeDefined();const status=rec(f(d,4n),419n);expect(uint(f(status,1n))).toBe(3n);
 const traces=outputs(s.trace,160n),atTraces=traces.filter(v=>key(f(rec(f(v,4n),130n),2n))===key(signed(at))),joint=atTraces.flatMap(t=>{const v=f(t,13n);return typeof v!=='boolean'&&v.kind==='list'?[...v.items]:[];}).find(v=>typeof v!=='boolean'&&v.kind==='list'&&key(v.items[0])===key(text(JOINT_APPRAISAL)));expect(joint,'live appraisal').toBeDefined();for(const task of[b.taskA,b.taskB])expect(items(items(joint!,'list')[4],'list').map(v=>items(v,'list')).find(r=>key(r[0])===key(task))).toHaveLength(5);
 const context=rec(f(d,3n),408n),raw=rec(f(context,2n),403n),ns=items(f(context,3n),'list'),data=rec(f(status,2n),420n),compiled=compileDescribedReasons(raw,definition(b.s),3,'SourceCoverage',true,true);expect(ns).toEqual(compiled.nuclei);
 const report=tag(RECEIPT_REASONS).find(v=>key(v[1])===key(signed(at)))!;expect(report).toBeDefined();const analytical=analyze(raw,ns,b.s),prob=items(f(data,2n),'list').map(v=>f(rec(v,421n),2n));expect(analytical.probabilities.map(p=>q(p.probability.numerator,p.probability.denominator))).toEqual(prob);
 expect(records(os,433n).some(o=>key(f(rec(f(rec(f(rec(f(o,2n),432n),2n),431n),2n),425n),2n))===key(d)),'decision consumed by execution').toBe(true);
 return {os,tag,d,data,raw,ns,compiled,report,produced:items(report[2],'list'),rejected:items(report[3],'list'),prob,analytical,traces};
}
function persist(n:string,x:X,extra:object={}){const s=x.run.snapshot();put(n,{receiving:x.b.receiving,rules:x.b.s.rulesVersion,registry:hash(x.b.s.registry),initial:hash(x.b.d.initialState),inputs:hash(x.b.d.orderedInputs),clock:String(s.clock),state:zip(s.state),outputs:zip(s.outputs),trace:zip(s.trace),save:hash(x.run.save()),...extra});}
function retained(name:string,b:ReturnType<typeof fixture>){const d=saved()[name];expect(hash(b.s.registry)).toBe(d.registry);expect(hash(b.d.initialState)).toBe(d.initial);expect(hash(b.d.orderedInputs)).toBe(d.inputs);return capture({outputs:unzip(d.outputs),trace:unzip(d.trace)},b);}
async function native(name:string,mode:Mode='collective',permitted=true,truth=true,linked=true){const x=await start(mode,permitted,truth,linked);try{await through(x.run,8n);const p=capture(x.run.snapshot(),x.b);persist(name,x,{prob:p.prob.map(key)});return {x,p};}catch(e){persist(name+'-failure',x,{error:String(e)});throw e;}}
const semanticRaw=(raw:CanonicalValue)=>rows(raw).map(r=>[key(r.d[0]),r.family,r.ground,r.role.toString(),r.strength.numerator.toString(),r.strength.denominator.toString(),r.basis.size]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
const semantic=(p:ReturnType<typeof capture>)=>semanticRaw(p.raw);
// Accepted M246 receipts: captured raw403 at choice8 and recorded probabilities, read without simulation.
const m246=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M246_EVIDENCE.json','utf8'));
function decisionAt(os:readonly CanonicalValue[],at:bigint){const d=records(os,409n).find(v=>key(f(v,2n))===key(signed(at)))!,context=rec(f(d,3n),408n),status=rec(f(d,4n),419n),code=uint(f(status,1n));return {raw:rec(f(context,2n),403n) as CanonicalValue,code,prob:code===3n?items(f(rec(f(status,2n),420n),2n),'list').map(v=>f(rec(v,421n),2n)):[]};}
function historical(name:string,at=8n){return decisionAt(items(decode(unzip(m246[name].outputs)),'list'),at);}
const fr=(v:{numerator:bigint;denominator:bigint})=>v.numerator+'/'+v.denominator;
function probabilities(raw:CanonicalValue,s:{registry:Uint8Array}){return analyze(raw,compileDescribedReasons(raw,definition(s),3,'SourceCoverage',true,true).nuclei,s).probabilities.map(p=>q(p.probability.numerator,p.probability.denominator));}
/** Predeclared (a)/(b): equal source semantics with M246; final probabilities predicted from M246 raw under the final definition. */
function predicted(name:string,b:ReturnType<typeof fixture>,p:ReturnType<typeof capture>){const h=historical(name);expect(JSON.stringify(semanticRaw(p.raw)),name+' M246 source semantics').toBe(JSON.stringify(semanticRaw(h.raw)));expect(probabilities(h.raw,b.prior.s).map(key),name+' M246 definition reproduces M246').toEqual(h.prob.map(key));return probabilities(h.raw,b.s);}
const LAWS=['GroundAggregate','GroundPairwise','GroundUncovered','FamilyNormalized'] as const;
const alternatives=(raw:CanonicalValue,s:{registry:Uint8Array})=>({laws:LAWS.map(law=>{const a=compare(raw,s,law);return [law,a.analysis.probabilities.map(p=>fr(p.probability)),a.witnesses.filter(w=>key(w.row.d[0])===key(text('receiptUnion'))).map(w=>fr(w.effective))];}),dice:(()=>{const d=descriptionDice(raw,s);return [d.count,d.analysis.probabilities.map(p=>fr(p.probability))];})()});
const all=(laws:string[][])=>LAWS.map((law,i)=>[law,laws[i]?.[0]?laws[i]:['485/576','91/576'],[]]);
const M223:Record<string,unknown>={first:{laws:all([]),dice:[4,['1271/1296','25/1296']]},last:{laws:LAWS.map(l=>[l,l==='FamilyNormalized'?['341/432','91/432']:['485/576','91/576'],[]]),dice:[4,['1271/1296','25/1296']]},collective:{laws:LAWS.map((l,i)=>[l,['485/576','91/576'],[['1/8'],['1/8'],['1/4'],['3/32']][i]]),dice:[5,['575/576','1/576']]},duplicate:{laws:all([]),dice:[5,['575/576','1/576']]}};
it('multi459 primary acquired families retain independent shared and covered sources',async()=>{
 const kept:Record<string,{raw:CanonicalValue;s:{registry:Uint8Array}}>={};
 for(const mode of ['first','last','collective','duplicate']as const){const {x,p}=await native(mode,mode);try{
  const prediction=predicted(mode,x.b,p);expect(p.prob).toEqual(prediction);kept[mode]={raw:p.raw,s:x.b.s};
  const h=historical(mode),alt=alternatives(p.raw,x.b.s);expect(alt).toEqual(alternatives(h.raw,x.b.s));expect(alternatives(h.raw,x.b.prior.s),mode+' M223 logged alternative table').toEqual(M223[mode]);const crossFamily=originalCorrespondence(p.raw,x.b.s);expect(items(f(p.raw,7n),'list')).toHaveLength(0);const obs=p.tag(PERFORMANCE_OBS);expect(obs.map(v=>[v[2],v[6]])).toEqual([[u(4),true],[u(6),true]]);
  const value=rows(p.raw).filter(r=>r.family===key(sid(1040,'Value')));expect(value).toHaveLength(1);expect(value[0].strength.compare(ZERO)).toBe(1);expect(value[0].basis.size).toBe(1);const first=rows(p.raw).find(r=>key(r.d[0])===key(text('receiptFirst')))!;expect(first.candidate).toEqual(value[0].candidate);expect(first.ground).not.toBe(value[0].ground);expect([...first.basis.keys()].some(k=>value[0].basis.has(k))).toBe(mode==='last');
  for(const receipt of p.produced.flatMap(v=>items(items(v,'list')[2],'list')))expect(obs.map(list)).toContainEqual(receipt);
  const coverage=items(items(p.compiled.report,'list')[1],'list').flatMap(v=>items(items(v,'list')[3],'list').map(v=>items(v,'list')));if(mode==='collective'||mode==='duplicate'){const row=coverage.find(v=>key(items(v[0],'list')[0])===key(text(mode==='collective'?'receiptUnion':'receiptDuplicate')))!;expect(row[4]).toEqual(q(1,1));expect(row[6]).toEqual(q(0,1));}
  const probe=p.traces.find(v=>key(f(rec(f(v,4n),130n),5n))===key(sid(1001,'event/regulatory-diagnostic-probe')))!;expect(probe).toBeDefined();expect(uint(f(rec(f(probe,4n),130n),3n))).toBe(110n);expect(f(probe,6n)).toEqual(text('assembled-criterion-sensing/0.1'));const read=rec(items(f(probe,11n),'list')[0],147n),path=f(read,2n);if(typeof path==='boolean'||path.kind!=='record')throw Error('probe path');expect(uint(path.fields.get(1n)!)).toBe(302n);
  validateDecisionView(decode(x.run.decisionHistory()));put(mode+'-checks',{sources:semantic(p),prob:p.prob.map(v=>fr(v as any)),m246Prob:historical(mode).prob.map(v=>fr(v as any)),alternatives:alt,originalKernelCrossFamily:crossFamily,scalarProbe110:true,sharedActionDistinctGrounds:true});
 }catch(e){put(mode+'-assertion-failure',{error:String(e)});throw e;}}
 const norm=(m:string)=>compare(kept[m].raw,kept[m].s,'FamilyNormalized').witnesses.find(w=>key(w.row.d[0])===key(text('receiptFirst')))!.normalization;expect(fr(norm('first'))).toBe('1/1');expect(fr(norm('last'))).toBe('1/2');
 const unions=(law:typeof LAWS[number])=>compare(kept.collective.raw,kept.collective.s,law).witnesses.find(w=>key(w.row.d[0])===key(text('receiptUnion')))!.effective;expect(unions('GroundPairwise').compare(ZERO)).toBe(1);expect(unions('GroundUncovered').compare(ZERO)).toBe(1);
 console.info('M459 PRIMARY PASS four acquired source arrangements; M246 semantics; predicted probabilities; alternatives/DescriptionDice; original kernel; actual execution');
},590000);
it('multi459 controls value linkage privacy sign unknown zero and historical correspondence',async()=>{
 const linked=retained('last',fixture('last')),first=retained('first',fixture('first'));
 const no=await native('unlinked','last',true,true,false);expect(no.p.tag(PERFORMANCE_OBS)).toEqual(linked.tag(PERFORMANCE_OBS));expect(f(no.p.raw,3n)).toEqual(f(linked.raw,3n));expect(items(f(no.p.raw,5n),'set')).toHaveLength(0);expect(no.p.prob).toEqual(predicted('unlinked',no.x.b,no.p));expect(no.p.prob).not.toEqual(linked.prob);
 const h=await native('hidden','first',true,false);expect(h.p.prob).toEqual(predicted('hidden',h.x.b,h.p));expect(h.p.raw).toEqual(first.raw);expect(h.p.data).toEqual(first.data);
 const d=await native('denied','first',false);expect(d.p.prob).toEqual(predicted('denied',d.x.b,d.p));expect(d.p.tag(PERFORMANCE_OBS)).toHaveLength(0);expect(d.p.produced).toHaveLength(0);expect(d.p.rejected.map(v=>items(v,'list')[1])).toContainEqual(text('MissingEvidence'));
 const z=await native('zero','zero');expect(z.p.produced).toHaveLength(0);expect(z.p.rejected.map(v=>items(v,'list')[1])).toContainEqual(text('Zero'));expect(z.p.prob).toEqual(predicted('zero',z.x.b,z.p));
 const n=await native('negative','negative');expect(rows(n.p.raw).find(r=>key(r.d[0])===key(text('receiptFirst')))!.strength).toEqual(readQ(q(-3,4)));
 // Owner ruling2026-12-06 (d): adopted activation0 acts at the earlier decision6; checked mechanically against M246.
 const h6=historical('negative',6n),f6=decisionAt(n.p.os,6n),h8=historical('negative');
 expect(JSON.stringify(semanticRaw(f6.raw)),'identical instant-6 reasons').toBe(JSON.stringify(semanticRaw(h6.raw)));expect(h6.code,'M246 withheld at6').toBe(2n);expect(f6.code,'final chooses at6').toBe(3n);
 expect(probabilities(h6.raw,n.x.b.s).map(key),'final definition on M246 raw6 predicts final decision6').toEqual(f6.prob.map(key));
 expect(historical('negative').prob.map(key)).toEqual([q(0,1),q(1,1)].map(key));
 const perf=(os:readonly CanonicalValue[])=>os.filter(v=>typeof v!=='boolean'&&v.kind==='list'&&key(v.items[0])===key(text(PERFORMANCE_OBS))).map(v=>key(items(v,'list')[2]));
 expect(perf(items(decode(unzip(m246.negative.outputs)),'list'))).toEqual([key(u(4))]);expect(perf(n.p.os)).toEqual([key(u(4)),key(u(6))]);
 const valueRows=rows(n.p.raw).filter(r=>r.family===key(sid(1040,'Value')));expect(valueRows).toHaveLength(1);expect(valueRows[0].strength).toEqual(readQ(q(1,2)));expect(valueRows[0].basis.size).toBe(1);
 const withoutValue=JSON.stringify(semanticRaw(n.p.raw).filter(r=>r[1]!==key(sid(1040,'Value'))));expect(withoutValue,'raw8 equals M246 plus exactly the learned Value').toBe(JSON.stringify(semanticRaw(h8.raw)));expect(rows(h8.raw).some(r=>r.family===key(sid(1040,'Value')))).toBe(false);
 const one=(p:readonly CanonicalValue[])=>readQ(p[0]);expect(one(linked.prob).compare(one(z.p.prob))).toBe(1);expect(one(z.p.prob).compare(one(n.p.prob))).toBe(1);expect(one(n.p.prob).compare(ZERO)).toBe(1);
 put('negative-activation',{ruling:'owner2026-12-06',m246Decision6:'withheld (status2)',finalDecision6:f6.prob.map(v=>fr(v as any)),attempt6Receipt:true,learnedValue:'1/2',m246Choice8:h8.prob.map(v=>fr(v as any)),finalChoice8:n.p.prob.map(v=>fr(v as any)),optionOneOrder:'positive>zero>negative>0',supersededM246Outcome:'negative selects opposite option'});
 const absent=await native('none','none');expect(absent.p.produced).toHaveLength(0);expect(absent.p.rejected).toHaveLength(0);expect(items(f(absent.p.raw,5n),'set')).toHaveLength(1);expect(absent.p.prob).toEqual(predicted('none',absent.x.b,absent.p));
 put('controls',{valueOffOnly:true,hiddenRawAndDecisionEqual:true,unknownZeroNegativeAbsentDistinct:true,m246Semantics:true,predictedProbabilities:true,original145:'M246 control145 receipts'});console.info('M459 CONTROLS PASS M246 semantics/predicted probabilities; Value-only change; hidden exact; missing/zero/opposite/absent distinctions');
},590000);
it('multi459 persistence repeat restore and learned-state rejection',async()=>{
 const x=await start(),repeat=cachedMemory(await createCharacterRun(x.m,x.b.d));await through(x.run,6n);await through(repeat,6n);exact(x.run,repeat);const checkpoint=x.run.save(),s=restoreAuthoritativeState(decode(x.run.snapshot().state)),initial=restoreAuthoritativeState(decode(x.b.d.initialState)),receipt=s.entries().find(e=>e.path.rootStateTypeId===1000n&&e.path.fieldId===3n)!;expect(receipt).toBeDefined();
 await expect(createCharacterRun(x.m,{...x.b.d,initialState:enc(new AuthoritativeState([...initial.entries(),receipt]).canonicalValue())})).rejects.toThrow('initial strategy state must be absent');
 const report=items(decode(x.run.snapshot().outputs),'list').filter(v=>typeof v!=='boolean'&&v.kind==='list'&&key(v.items[0])===key(text(RECEIPT_REASONS))).map(v=>items(v,'list'));expect(items(report.find(v=>key(v[1])===key(signed(4)))![2],'list')).toHaveLength(0);const at6=items(report.find(v=>key(v[1])===key(signed(6)))![2],'list');expect(at6).toHaveLength(1);expect(items(items(items(at6[0],'list')[2],'list')[0],'list')[2]).toEqual(u(4));
 const restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:checkpoint}));exact(x.run,restored);let done=false,prefixes=0;for(let n=0;n<96;n++){const more=await x.run.settleNextInstant();for(const r of [repeat,restored]){expect(await r.settleNextInstant()).toBe(more);exact(x.run,r);}prefixes++;if(!more){done=true;break;}}expect(done).toBe(true);expect(x.run.snapshot().clock).toBe(101n);persist('continuation',x,{checkpoint:zip(checkpoint),prefixes,learnedS0Rejected:true});
 console.info('M459 PERSISTENCE PASS repeat/save6 every settled byte through101; acquired S0 rejection; strict later evidence',prefixes);
},590000);
it('multi459 rollback and admission follow-up',async()=>{
 const x=await start(),receipt=saved().continuation;expect(hash(x.b.s.registry)).toBe(receipt.registry);expect(hash(x.b.d.orderedInputs)).toBe(receipt.inputs);const checkpoint=unzip(receipt.checkpoint),fault=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:checkpoint})),fn=receiptProducer.receiptReasonSources;let hit=false,rolledBack=false;
 const spy=vi.spyOn(receiptProducer,'receiptReasonSources').mockImplementation((...args)=>{fn(...args);hit=true;throw Error('M459 injected receiving failure');});
 try{for(let n=0;n<16&&fault.snapshot().clock<8n;n++){const before=fault.snapshot();try{expect(await fault.settleNextInstant()).toBe(true);expect(fault.snapshot().clock,'must intercept receiving by choice8').toBeLessThan(8n);}catch(e){if(!(e instanceof Error)||!e.message.includes('M459 injected'))throw e;expect(hit).toBe(true);const after=fault.snapshot();expect(after.clock).toBe(before.clock);for(const k of ['state','outputs','trace']as const)bytes(after[k],before[k]);expect(()=>fault.save()).toThrow('only an active quiescent run');put('rollback',{clock:String(after.clock),before:{state:zip(before.state),outputs:zip(before.outputs),trace:zip(before.trace)},after:{state:zip(after.state),outputs:zip(after.outputs),trace:zip(after.trace)},faultedSaveRejected:true});rolledBack=true;break;}}expect(rolledBack).toBe(true);}finally{spy.mockRestore();}
 const declaration=items(x.b.declaration,'list');expect(()=>compileItemWorld(list([...declaration.slice(0,4),list([x.b.taskA])]),[x.b.action],[x.b.taskA],true)).toThrow('criterion task/item/place');expect(()=>compileItemWorld(list([text(ITEM_WORLD),...declaration.slice(1)]),[x.b.action],[x.b.taskA],true)).toThrow('criterion task/item/place');
 const inputs=items(decode(x.b.d.orderedInputs),'list').map(v=>{const a=items(v,'list');return key(a[2])===key(sid(1001,'event/regulatory-diagnostic-probe'))?list([a[0],u(120),...a.slice(2)]):v;});await expect(createCharacterRun(x.m,{...x.b.d,orderedInputs:enc(list(inputs))})).rejects.toThrow('time/phase domain');put('admission',{oldVersionBoundary:'M246 historical control',malformedAndLegacyEmptyRejected:true,wrongScalarPhaseRejected:true});
 console.info('M459 ROLLBACK/ADMISSION PASS fault intercepted at receiving, exact prior instant restored; malformed bindings and wrong scalar phase reject');
},590000);
it('multi459 joint scalar observation and action settle together',async()=>{
 const b=fixture(),inputs=items(decode(b.d.orderedInputs),'list'),probe=items(inputs.find(v=>key(items(v,'list')[2])===key(sid(1001,'event/regulatory-diagnostic-probe')))!,'list'),d={...b.d,orderedInputs:enc(list([...inputs,list([signed(8),...probe.slice(1)])]))},m=await prepareCharacterModel(b.s),run=cachedMemory(await createCharacterRun(m,d));
 try{await through(run,6n);const checkpoint=run.save(),restored=cachedMemory(await restorePreparedCharacterRun(m,{initialState:d.initialState,orderedInputs:d.orderedInputs,save:checkpoint}));exact(run,restored);await through(run,8n);await through(restored,8n);exact(run,restored);const p=capture(run.snapshot(),b);expect(p.prob.map(key)).toEqual(saved().collective.prob);
  const observation=records(p.os,203n).filter(v=>key(f(v,5n))===key(signed(8))&&key(f(v,11n))===key(text('assembled-criterion-sensing/0.1')));expect(observation).toHaveLength(1);const truth=records(p.os,334n).find(v=>key(f(v,3n))===key(signed(8)))!;expect(truth).toBeDefined();const n=f(truth,4n),interval=f(observation[0],6n);if(typeof n==='boolean'||n.kind!=='signed'||typeof interval==='boolean'||interval.kind!=='record')throw Error('M459 measurement grammar');expect(interval.fields.get(1n)).toBe(true);expect(interval.fields.get(3n)).toBe(true);expect(interval.fields.get(2n)).toEqual(q(n.value,10n));expect(interval.fields.get(4n)).toEqual(q(n.value,10n));
  const t=p.traces.find(v=>key(f(rec(f(v,4n),130n),5n))===key(sid(1001,'event/regulatory-diagnostic-probe'))&&key(f(rec(f(v,4n),130n),2n))===key(signed(8)))!;expect(uint(f(rec(f(t,4n),130n),3n))).toBe(110n);persist('joint-scalar',{b:{...b,d},m,run},{checkpoint:zip(checkpoint),sameInstantDecisionExecutionObservation:true,exactRestore:true});
 }catch(e){const s=run.snapshot();put('joint-scalar-failure',{error:String(e),clock:String(s.clock),state:zip(s.state),outputs:zip(s.outputs),trace:zip(s.trace)});throw e;}
 console.info('M459 JOINT SCALAR PASS action and scalar probe8; actual R0+D observation; shared settlement; exact save6->8');
},590000);

it('comparison459 final MULTI receipts against accepted M246 and M223',()=>{
 const d=saved(),bytes=readFileSync('docs/planning/ASSEMBLED_CHARACTER_M246_EVIDENCE.json');
 expect(Object.keys(d).filter(k=>/failure/.test(k))).toEqual(['failure-controls-1']);
 const runs=['first','last','collective','duplicate','unlinked','hidden','denied','zero','negative','none'];
 const table=runs.map(n=>{const now=d[n],old=m246[n];expect(now.clock).toBe(old.clock);const prob=now.prob,was=old.prob;return {run:n,clock:now.clock,prob,m246:was,sameAsM246:JSON.stringify(prob)===JSON.stringify(was)};});
 expect(d.continuation.clock).toBe(m246.continuation.clock);expect(d.continuation.prefixes).toBe(m246.continuation.prefixes);expect(d.rollback.clock).toBe(m246.rollback.clock);
 const changed=table.filter(r=>!r.sameAsM246).map(r=>r.run);expect(changed).toEqual(['negative']);
 put('comparison',{prior:246,priorEvidence:createHash('sha256').update(bytes).digest('hex'),candidate:'0.186',receiver:'M423 finalCandidate',adoptedLaw:'0.160 positive activation: task-reason-dice threshold0',table,changedFromM246:changed,m223AlternativeTable:true,
  classification:'Receipts and source semantics equal M246; probabilities/alternatives equal the unchanged compile of M246 raw under the final definition; differences from M246 values arise only through adopted activation0.'});
 console.info('M459 COMPARISON',JSON.stringify(table.map(r=>[r.run,r.prob,r.sameAsM246])));
});
