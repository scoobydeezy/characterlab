/** M470/M471: M370/M371 craving gates on final0.186 through finalRelief, and the package correspondence. */
import {it,expect,afterEach,vi} from 'vitest';
import {fixture,start,cases,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type Case,type CanonicalValue} from './fixtures/assembledCraving';
import {finalRelief} from './fixtures/assembledHabitFinal';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
import {RELIEF,RELIEF_VERSION,reliefPath,reliefHistory} from '../assembled/relief';
import {readQ} from '../campaign2/cognitiveMath';
import {ExactRational as Q} from '../substrate/exactMath';
import {AuthoritativeState,restoreAuthoritativeState,statePathValue} from '../substrate/state';
import {restorePreparedCharacterRun,prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {compileTimedComparison} from '../assembled/timedComparison';
import {comparisonAddress} from '../assembled/comparison';
import {coupledRandomKeyValue} from '../substrate/random';
import {randomDrawRecord} from '../assembled/codecs';
import {sid} from '../assembled/skill';
import * as traceProducer from '../substrate/trace';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless bytes.
import {deflateRawSync} from 'node:zlib';
// @ts-expect-error Bounded package routing, not simulation input.
const packageId=process.env.CHARACTER_MEMORY_PACKAGE==='M471'?'M471':'M470';
const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const accepted370=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M370_EVIDENCE.json','utf8')),accepted371=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M371_EVIDENCE.json','utf8')),groupOf=(k:string)=>k in accepted370?'m370':'m371';
const saved=()=>Object.assign({},...['M470','M471'].map(n=>'docs/planning/ASSEMBLED_CHARACTER_'+n+'_EVIDENCE.json').filter(p=>existsSync(p)).flatMap(p=>{const w=JSON.parse(readFileSync(p,'utf8'));return [w.m370??{},w.m371??{}];}));
function put(k:string,v:unknown){expect(saved()[k]).toBeUndefined();const w=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',plan:packageId==='M470'?'8472612b':'3b6adb41'},e=(w[groupOf(k)]??={});e[k]=v;writeFileSync(file,JSON.stringify(w,null,2)+'\n');}
const receive=(name:Case)=>{const n=finalRelief(fixture(name)),a=(groupOf(name)==='m370'?accepted370:accepted371)[name];expect(hash(n.prior.registry)).toBe(a.registry);expect(hash(n.d.initialState)).toBe(a.initial);expect(hash(n.d.orderedInputs)).toBe(a.inputs);return n;};
type X=Awaited<ReturnType<typeof start<ReturnType<typeof receive>>>>;type Run=X['r'];let active:X|undefined;
const fraction=(v:CanonicalValue)=>{const x=readQ(v);return x.numerator+'/'+x.denominator;},rat=(s:string)=>{const [a,b]=s.split('/').map(BigInt);return Q.of(a,b);},qs=(v:Q)=>v.numerator+'/'+v.denominator;
const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
const state=(r:Run)=>restoreAuthoritativeState(decode(r.snapshot().state)),all=(r:Run)=>items(decode(r.snapshot().outputs),'list');
const traces=(r:Run,n:number)=>items(decode(r.snapshot().trace),'list').map(v=>rec(v,160n)).filter(t=>key(f(rec(f(t,4n),130n),2n))===key(signed(n)));
const binding=(x:X)=>({action:x.b.actions[0],instruction:sid(1027,'definition/task-instruction-one'),proposition:sid(1027,'definition/relief-outcome')});
function exact(a:Run,b:Run){expect(a.snapshot().clock).toBe(b.snapshot().clock);for(const k of ['state','outputs','trace'] as const)expect(hash(a.snapshot()[k])).toBe(hash(b.snapshot()[k]));expect(hash(a.save())).toBe(hash(b.save()));}
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const s=active.r.snapshot();put('failure-'+Object.keys(saved()).filter(k=>k.startsWith('failure-')).length,{test:task.name,name:active.b.name,clock:String(s.clock),state:pack(s.state),outputs:pack(s.outputs),trace:pack(s.trace)});}active=undefined;});
function capture(x:X,n:number){
 const out=all(x.r),a=items(out.find(v=>tag(v)===RELIEF+'/appraisal'&&uint(items(v,'list')[1])===BigInt(n))!,'list');
 const accepted=x.b.frames.slice(0,n-1).filter(v=>v.report!==null&&v.reportVisible).map(v=>v.report!),frame=x.b.frames[n-1],expectation=accepted.length?Q.of(BigInt(accepted.reduce<number>((a,b)=>a+b,0)),BigInt(accepted.length)):undefined,pressure=frame.body===null?undefined:rat(frame.body),access=frame.cue||frame.deliberateRecall;
 const urge=pressure===undefined||expectation===undefined||!access?undefined:pressure.multiply(expectation),eligible=urge!==undefined&&urge.numerator>0n&&frame.available&&!frame.restrained;
 expect(a[2]).toEqual(text(urge===undefined?'Unavailable':urge.numerator?'Positive':'KnownZero'));expect(urge===undefined?items(a[3],'list').length:fraction(a[3])).toBe(urge===undefined?0:qs(urge));expect(expectation===undefined?items(a[4],'list').length:fraction(a[4])).toBe(expectation===undefined?0:qs(expectation));expect(pressure===undefined?items(a[5],'list').length:fraction(a[5])).toBe(pressure===undefined?0:qs(pressure));expect(a[6]).toBe(access);expect(a[7]).toBe(eligible);
 if(n<=2)expect(state(x.r).entries().filter(e=>[821n,823n].includes(e.path.rootStateTypeId))).toHaveLength(0);
 const history=reliefHistory(state(x.r).read(reliefPath(C,binding(x))).value,C,1000000n);expect(history).toHaveLength(x.b.frames.slice(0,n).filter(v=>v.report!==null&&v.reportVisible).length);
 const tr=traces(x.r,n),appraise=tr.find(t=>items(f(t,13n),'list').some(v=>tag(v)===RELIEF+'/appraisal'))!;expect(appraise).toBeDefined();expect(items(f(appraise,11n),'list').map(v=>f(rec(v,147n),2n))).toEqual([statePathValue(reliefPath(C,binding(x)))]);
 const d=rec(out.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n&&key(f(rec(v,409n),2n))===key(signed(n)))!,409n),status=rec(f(d,4n),419n),chosen=uint(f(status,1n))===3n?rec(f(status,2n),420n):undefined;
 const action=(c:CanonicalValue)=>x.b.actions.findIndex(v=>key(v)===key(f(rec(c,395n),2n)));
 const probabilities=chosen?items(f(chosen,2n),'list').map(v=>({action:action(f(rec(v,421n),1n)),p:fraction(f(rec(v,421n),2n))})):[],pA=probabilities.find(v=>v.action===0)?.p??'0/1';
 if(n===3&&x.b.name==='reliable')expect(rat(pA).numerator,'live learned relief reaches decision').toBeGreaterThan(0n);
 if(!eligible)expect(pA).toBe('0/1');
 const rr=items(out.find(v=>tag(v)===RELIEF+'/reason'&&uint(items(v,'list')[1])===BigInt(n))!,'list');expect(rr[2]).toBe(eligible);
 if(eligible){const raw=rec(f(rec(f(d,3n),408n),2n),403n),descriptions=items(f(raw,7n),'list').filter(v=>key(f(rec(f(rec(f(rec(items(v,'list')[2],402n),1n),401n),1n),395n),2n))===key(x.b.actions[0]));expect(descriptions).toHaveLength(1);expect(fraction(f(rec(items(descriptions[0],'list')[2],402n),2n))).toBe(qs(urge!));}
 const schedule=compileTimedComparison(x.b.header),draws=tr.flatMap(t=>items(f(t,14n),'list')).map(randomDrawRecord).map(d=>{const address=comparisonAddress(f(d,1n)),mapped=schedule.bind(BigInt(n),address.causalRootId).resolve(address);expect(mapped).toBeDefined();expect(f(d,2n)).toEqual(coupledRandomKeyValue(mapped!));const first=rec(items(f(d,7n),'list')[0],410n);return {key:key(f(d,2n)),span:String(uint(f(d,4n))),result:String(uint(f(d,3n))),firstCandidate:String(uint(f(first,2n)))};});
 return {at:n,urge:urge===undefined?null:qs(urge),expectation:expectation===undefined?null:qs(expectation),pressure:frame.body,eligible,pA,probabilities,choice:chosen?action(f(chosen,1n)):null,history:history.length,appraisal:pack(enc(list(a))),draws};
}
function safe(x:X){const s=new AuthoritativeState(state(x.r).entries().filter(e=>e.path.rootStateTypeId!==455n)),out=all(x.r).filter(v=>!(typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===479n)).map(v=>tag(v)==='assembled-action-body/0.1'?list(items(v,'list').map((x,i)=>i===6?list([]):x)):v);return enc(list([s.canonicalValue(),list(out),decode(x.r.decisionHistory()),decode(x.r.decisionPresentation())]));}
it.each(cases)('final craving %s',async name=>{
 const x=await start(receive(name));active=x;expect(state(x.r).entries().filter(e=>[362n,821n,823n].includes(e.path.rootStateTypeId))).toHaveLength(0);
 const peers:Run[]=[],prefixes:unknown[]=[],probes=[];let save2:Uint8Array|undefined;
 for(let i=0;i<64;i++){const save=x.r.save(),restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save}));exact(x.r,restored);peers.push(restored);prefixes.push({at:String(x.r.snapshot().clock),save:hash(save)});const more=await x.r.settleNextInstant();for(const peer of peers){expect(await peer.settleNextInstant()).toBe(more);exact(x.r,peer);}if(!more)break;expect(i).toBeLessThan(63);const n=Number(x.r.snapshot().clock);if(n>=1&&n<=4){probes.push(capture(x,n));if(n===2)save2=x.r.save();}}
 expect(probes).toHaveLength(4);expect(x.r.diagnostic()).toBeUndefined();
 put(name,{registry:hash(x.b.s.registry),priorRegistry:hash(x.b.prior.registry),initial:hash(x.b.d.initialState),inputs:hash(x.b.d.orderedInputs),header:hash(enc(x.b.header)),probes,prefixes,save2:pack(save2!),terminal:pack(x.r.save()),safe:pack(safe(x)),state:pack(x.r.snapshot().state),allPrefixesExact:true});
 console.info(packageId+' PASS',name,JSON.stringify(probes.map(v=>({at:v.at,urge:v.urge,eligible:v.eligible,pA:v.pA}))),prefixes.length);
},560000);
it('final craving comparisons',()=>{
 const e=saved();for(const n of cases){expect(e[n].allPrefixesExact).toBe(true);expect(e[n].header).toBe(e.mixed.header);}
 for(const [a,b] of [['mixed','falseReports'],['hidden6','hidden9']]){expect(e[a].safe.sha256).toBe(e[b].safe.sha256);const draws=e[a].probes.flatMap((v:any)=>v.draws),other=new Map<string,any>(e[b].probes.flatMap((v:any)=>v.draws).map((v:any)=>[v.key,v]));expect(draws.length).toBeGreaterThan(0);for(const d of draws){const o=other.get(d.key);expect(o).toBeDefined();expect(d.firstCandidate).toBe(o.firstCandidate);expect(d.span).toBe(o.span);expect(d.result).toBe(o.result);}}
 expect(e.mixed.state.sha256).toBe(e.falseReports.state.sha256);expect(e.hidden6.state.sha256).not.toBe(e.hidden9.state.sha256);
 expect(e.reliable.probes[2].pA).not.toBe(e.ineffective.probes[2].pA);expect(e.ineffective.probes[2].pA).toBe('0/1');
 expect(e.correction.probes[2].urge).toBe(e.mixed.probes[2].urge);expect(e.correction.probes[3].expectation).toBe('1/3');
 for(const n of ['unavailable','restrained'])expect(e[n].probes[2].urge).toBe(e.mixed.probes[2].urge);
 expect(e.recall.probes[2].urge).toBe(e.mixed.probes[2].urge);expect(e.noCue.probes[2].urge).toBeNull();
 put('comparison',{pass:true,liveDecisionProbability:true,privacy:true,all15:true});
});
it('final craving repeat and rollback',async()=>{
 const x=await start(receive('mixed'));active=x;while(await x.r.settleNextInstant());expect(hash(x.r.save())).toBe(saved().mixed.terminal.sha256);
 const b=await start(receive('mixed'));active=b;const before=b.r.snapshot(),save=b.r.save(),original=traceProducer.traceRecordValue;let hit=false;
 const spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{const out=original(v);if(v.seamVersion===RELIEF_VERSION&&v.statePatch.operations.length){hit=true;throw Error('M370 after relief belief patch');}return out;});
 try{await expect(b.r.settleNextInstant()).rejects.toThrow('M370 after relief belief patch');expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(b.r.snapshot()[k])).toBe(hash(before[k]));expect(b.r.snapshot().clock).toBe(before.clock);expect(()=>b.r.save()).toThrow('only an active quiescent run');}finally{spy.mockRestore();}
 const restored=cachedMemory(await restorePreparedCharacterRun(b.m,{initialState:b.b.d.initialState,orderedInputs:b.b.d.orderedInputs,save}));while(await restored.settleNextInstant());expect(hash(restored.save())).toBe(saved().mixed.terminal.sha256);
 put('repeatRollback',{pass:true,checkpoint:pack(save),unchanged:pack(before.state),faultedSaveRejected:true});
},560000);

it('final craving core comparison',()=>{
 const e=saved();for(const n of ['mixed','reliable','ineffective'])expect(e[n].allPrefixesExact).toBe(true);
 expect(e.reliable.probes[2].pA).not.toBe(e.ineffective.probes[2].pA);expect(e.ineffective.probes[2].pA).toBe('0/1');
 expect(e.ineffective.probes[2].draws).toHaveLength(0);expect(e.mixed.probes[2].pA).not.toBe(e.reliable.probes[2].pA);const a=e.reliable.probes[2].draws,b=e.mixed.probes[2].draws;const shared=a.flatMap((x:any)=>b.filter((y:any)=>y.key===x.key).map((y:any)=>{expect(x.firstCandidate).toBe(y.firstCandidate);if(x.span===y.span)expect(x.result).toBe(y.result);return x.key;}));expect(shared.length).toBeGreaterThan(0);
 put('core',{pass:true,ineffectiveAutomatic:true,probabilityA:{mixed:e.mixed.probes[2].pA,reliable:e.reliable.probes[2].pA,ineffective:e.ineffective.probes[2].pA},sharedKeys:shared});
});

// M470/M471 correspondence of this package's craving records with accepted M370/M371 (0.168).
it('correspondence'+packageId.slice(1)+' final craving against accepted M370/M371 0.168',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),old:Record<string,any>={m370:accepted370,m371:accepted371};
 const expected:Record<string,string[]>=packageId==='M470'?{m370:['admission','core','ineffective','mixed','reliable','repeatRollback'],m371:['denied','full','unknown','withheld']}:{m371:['comparison','correction','falseReports','finite','hidden6','hidden9','noCue','recall','restrained','unavailable']};
 expect(Object.keys(w).filter(k=>/^m37[01]$/.test(k)).sort()).toEqual(Object.keys(expected).sort());
 const ID=new Set(['registry','priorRegistry','prefixes']);
 const isBlock=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!ID.has(k)&&!isBlock(x)).map(([k,x])=>[k,strip(x)])):v;
 const before:Record<string,any>={},after:Record<string,any>={},safeEqualPrior:Record<string,boolean>={};
 for(const [g,keys] of Object.entries(expected)){expect(Object.keys(w[g]).sort()).toEqual(keys);
  for(const k of keys){const a=old[g][k],b=w[g][k];expect(a,g+' '+k+' accepted').toBeDefined();
   expect(strip(b),g+' '+k+' semantic values').toEqual(strip(a));
   if(b.prefixes){expect(b.prefixes.map((p:any)=>p.at),g+' '+k+' prefix instants').toEqual(a.prefixes.map((p:any)=>p.at));expect(b.priorRegistry,g+' '+k+' prior registry').toBe(a.registry);}
   if(b.safe)safeEqualPrior[g+'/'+k]=b.safe.sha256===a.safe.sha256;
   before[g+'/'+k]=a;after[g+'/'+k]=b;}}
 const r=correspondEvidence(before,after,p=>/\/(save2|terminal|checkpoint)$/.test(p)?'save':/\/(state|unchanged)$/.test(p)?'state':/\/safe$/.test(p)?'within':/\/appraisal$/.test(p)?'exact':undefined);
 const rows=r.rows.reduce((n:number,x:any)=>n+x.traceRows,0),strict=r.rows.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=r.rows.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info(packageId+' correspondence',r.rows.length,rows,r.exact.length,r.within.length,JSON.stringify(strict),JSON.stringify(order),JSON.stringify((r as any).stateDescriptionOrder??[]),JSON.stringify(safeEqualPrior));
 const key='correspondence'+packageId.slice(1);expect(w[key]).toBeUndefined();w[key]={saves:r.rows,exact:r.exact,within:r.within,stateDescriptionOrder:(r as any).stateDescriptionOrder??[],traceRows:rows,strict,descriptionOrder:order,safeEqualPrior,classification:r.classification};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
