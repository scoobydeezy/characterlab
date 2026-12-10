/** M517 339579c6: M327's Need gates (Family12.2) on final0.186. Generated from assembledNeedCarry.test.ts: the exact0.167
 * current fixture passes through the accepted M461 finalHabit receiver; only version-identity assertions change
 * (0.167→0.186); the original M245/M270 comparisons stay; correspondence517 compares every record with accepted M327. */
import {lift,start as nativeStart,unpack} from './fixtures/assembledActivationNative';
import {finalHabit} from './fixtures/assembledHabitFinal';
import {ADAPT_CAPACITY_RULES} from '../assembled/model';
import {correspondParts,correspondSave} from './fixtures/finalSaveCorrespondence';
import {GENERAL_HABIT_RULES as POSITIVE_ACTIVATION_RULES,GENERAL_HABIT_REGISTRY} from '../assembled/model';
import {BENEFIT} from '../assembled/delayedBenefit';
import {COUNT} from '../assembled/countedGoal';
const replay270=true;
const path270=(_p:string)=>'docs/planning/ASSEMBLED_CHARACTER_M517_NEED_EVIDENCE.json',acceptedFile='docs/planning/ASSEMBLED_CHARACTER_M327_NEED_EVIDENCE.json';
function metadata270(path:string){return {candidate:'0.186',plan:'339579c6',production:'133043a5',prior:path,hash:hash(readFileSync(path)),prior270:'docs/planning/ASSEMBLED_CHARACTER_M270_NEED_EVIDENCE.json',delta:'established activation0 lift; empty BENEFIT/COUNT; sources/S0/seed unchanged'};}
function compare270(path:string,name:string,value:any){
 if(!['primary','joint','commitment','one','noResponse','zero','unknown','alias11','alias19'].includes(name))return;
 for(const prior of [path,'docs/planning/ASSEMBLED_CHARACTER_M270_NEED_EVIDENCE.json']){
  const old=JSON.parse(readFileSync(prior,'utf8'))[name];expect(old).toBeDefined();
  for(const field of ['options','initial','inputs','clock','prob','need','tasks'])expect(value[field],name+'/'+field+' '+prior).toEqual(old[field]);
 }
}
async function start270<T extends Parameters<typeof lift>[0]>(source:T){
 const b=lift(source),slots=items(decode(b.s.registry),'list');expect(slots).toHaveLength(61);
 const current={...b,s:{...b.s,rulesVersion:POSITIVE_ACTIVATION_RULES,registrySchemaVersion:GENERAL_HABIT_REGISTRY,registry:enc(list([...slots,list([text(BENEFIT),list([])]),list([text(COUNT),list([])])]))}};
 expect(enc(list(items(decode(current.s.registry),'list').slice(0,61)))).toEqual(b.s.registry);
 expect(current.d).toEqual(source.d);
 const x=await nativeStart(finalHabit(current));return {b:x.b,m:x.m,run:x.r};
}
import {it,expect,vi} from 'vitest';
import {start as historicalStart,fixture,through,rec,f,uint,items,key,decode,enc,list,text,q,at,sid,type Options,type CanonicalValue} from './fixtures/assembledNeedCurrent';
import {NEED,NEED_MOTIVE,NEED_CRITERION} from '../assembled/need';
import * as needProducer from '../assembled/need';
import {readQ} from '../campaign2/cognitiveMath';
import {restorePreparedCharacterRun} from '../assembled/character';
import {cachedMemory} from './fixtures/assembledMemoryFinal';
import {validateDecisionView} from '../assembled/decisionView';
import {ITEM_EXECUTION_RULES} from '../assembled/model';
// @ts-expect-error Node evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Exact evidence hashes.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless evidence.
import {deflateSync,inflateSync,deflateRawSync} from 'node:zlib';
const start=(...args:Parameters<typeof historicalStart>)=>replay270?start270(fixture(...args)):historicalStart(...args);
type X=Awaited<ReturnType<typeof start>>;
const originalFile='docs/planning/ASSEMBLED_CHARACTER_M245_EVIDENCE.json',file=path270(originalFile);
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),zip=(b:Uint8Array)=>({hash:hash(b),bytes:b.length,deflate:deflateSync(b).toString('base64')});
const put=(name:string,v:unknown)=>{const data=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};if(replay270){data._activationCarry=metadata270(originalFile);if(data[name]!==undefined){expect(data[name]).toEqual(v);compare270(originalFile,name,v);return;}}expect(data[name]).toBeUndefined();data[name]=v;writeFileSync(file,JSON.stringify(data,null,2)+'\n');compare270(originalFile,name,v);};
const bytes=(a:Uint8Array,b:Uint8Array)=>expect(a.length===b.length&&a.every((v,i)=>v===b[i])).toBe(true);
const exact=(a:X['run'],b:X['run'])=>{const x=a.snapshot(),y=b.snapshot();expect(y.clock).toBe(x.clock);expect(y.status).toBe(x.status);for(const k of ['state','outputs','trace']as const)bytes(x[k],y[k]);bytes(a.save(),b.save());};
const records=(xs:readonly CanonicalValue[],n:bigint)=>xs.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===n).map(v=>rec(v,n));
function captureOutputs(os:readonly CanonicalValue[],t=2n){
 const report=items(os.find(v=>typeof v!=='boolean'&&v.kind==='list'&&key(v.items[0])===key(text(NEED))&&at(v.items[1])===t)!,'list');
 const d=records(os,409n).find(v=>at(f(v,2n))===t)!;expect(d,'live actual decision').toBeDefined();
 const context=rec(f(d,3n),408n),raw=rec(f(context,2n),403n),ns=items(f(context,3n),'list'),status=rec(f(d,4n),419n);
 const actual=records(os,433n).find(v=>{const attempt=rec(f(v,2n),432n),plan=rec(f(attempt,2n),431n),intent=rec(f(plan,2n),425n);return key(f(intent,2n))===key(d);});
 const prob=uint(f(status,1n))===3n?items(f(rec(f(status,2n),420n),2n),'list').map(v=>f(rec(v,421n),2n)):[];
 return {os,report,d,raw,ns,status,actual,prob,need:items(f(raw,7n),'list'),tasks:items(f(raw,3n),'set')};
}
function capture(x:X,t=2n){return captureOutputs(items(decode(x.run.snapshot().outputs),'list'),t);}
function persist(name:string,x:X,extra:object={}){const s=x.run.snapshot();put(name,{rules:x.b.s.rulesVersion,options:x.b.options,registry:hash(x.b.s.registry),priorRegistry:hash((x.b as any).prior.registry),initial:hash(x.b.d.initialState),inputs:hash(x.b.d.orderedInputs),clock:String(s.clock),state:zip(s.state),outputs:zip(s.outputs),trace:zip(s.trace),save:hash(x.run.save()),...extra});}
async function witness(name:string,o:Options,t:bigint,check:(x:X,p:ReturnType<typeof capture>)=>void){const x=await start(o);try{await through(x.run,t);const p=capture(x,t);check(x,p);validateDecisionView(decode(x.run.decisionHistory()));validateDecisionView(decode(x.run.decisionPresentation()));persist(name,x,{prob:p.prob.map(key),need:p.need.length,tasks:p.tasks.length});return {x,p};}catch(e){persist(name+'-failure',x,{error:String(e)});throw e;}}
function positive(p:ReturnType<typeof capture>,count:number){expect(p.report[2]).toEqual(text('Positive'));expect(p.report[3]).toEqual(q(49,60));expect(p.need).toHaveLength(count);const ns=p.ns.filter(v=>key(f(rec(f(rec(v,407n),1n),404n),2n))===key(NEED_MOTIVE));expect(ns).toHaveLength(count);for(const n of ns){const k=rec(f(rec(n,407n),1n),404n);expect(f(k,3n)).toEqual(NEED_CRITERION);expect(readQ(f(rec(f(rec(n,407n),2n),406n),1n)).numerator).toBeGreaterThan(0n);}}
it('final517 need327 primary current Need acts without task adoption',async()=>{
 await witness('primary',{},2n,(x,p)=>{expect(x.b.s.rulesVersion).toBe(ADAPT_CAPACITY_RULES);positive(p,2);expect(p.tasks).toHaveLength(0);expect(p.ns).toHaveLength(2);expect(p.prob).toEqual([q(1,2),q(1,2)]);expect(p.actual).toBeDefined();});
 console.info('M517 M327 PRIMARY PASS final0.186; pressure49/60; two Need reasons/options; no task; P1/2 each; actual execution');
},590000);
it('final517 need327 joint independent sources change actual decision probabilities',async()=>{
 const a=await witness('joint',{goals:true},3n,(_x,p)=>{positive(p,2);expect(p.tasks.length,'live Commitment before comparison').toBeGreaterThan(0);expect(p.actual).toBeDefined();});
 const b=await witness('commitment',{goals:true,responses:0},3n,(_x,p)=>{expect(p.tasks.length,'live Commitment control').toBeGreaterThan(0);expect(p.need).toHaveLength(0);expect(p.actual).toBeDefined();});
 compareJoint(a.p,b.p);
 console.info('M327 JOINT PASS same task source, same action with independent Need/Commitment grounds, changed exact production probabilities');
},590000);
// Source ordinals are runtime identities, not cross-run psychological evidence.
// Every differing reference must resolve to the actual producer with identical payload.
function taskMeaning(p:ReturnType<typeof capture>){return p.tasks.map(v=>{
 const row=rec(v,402n),basis=f(rec(f(row,3n),400n),1n);if(typeof basis==='boolean'||basis.kind!=='map')throw Error('M245 basis map');
 const sources=basis.entries.map(([atom,weight])=>{const a=rec(atom,399n);expect(uint(f(a,1n))).toBe(1n);const ref=rec(f(a,2n),237n);expect(uint(f(ref,1n))).toBe(1n);const id=f(ref,2n);if(typeof id==='boolean'||id.kind!=='typedIdentifier')throw Error('M245 observation identity');
  let payload:CanonicalValue;
  if(id.namespaceId===1164n){const rows=p.os.filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>=6&&key(v.items[1])===key(id)).map(v=>items(v,'list'));expect(rows).toHaveLength(1);expect(['assembled-priority-observation/0.1','assembled-priority-observation/0.2'].some(tag=>key(rows[0][0])===key(text(tag)))).toBe(true);payload=list([rows[0][0],...rows[0].slice(2)]);}
  else {expect(id.namespaceId).toBe(1115n);const rows=[...records(p.os,203n),...records(p.os,461n)].filter(v=>key(f(v,1n))===key(id));expect(rows).toHaveLength(1);const row=rows[0];payload=list([text('perceived/'+row.schema.typeId+'/'+row.schema.schemaVersion),...Array.from(row.fields).filter(([n])=>n!==1n).map(([,v])=>v)]);}
  return key(list([payload,weight]));
 }).sort();return {key:key(f(row,1n)),strength:key(f(row,2n)),sources};
}).sort((a,b)=>a.key.localeCompare(b.key));}
function compareJoint(a:ReturnType<typeof capture>,b:ReturnType<typeof capture>){
 positive(a,2);expect(a.tasks.length).toBeGreaterThan(0);expect(b.tasks.length).toBeGreaterThan(0);expect(b.need).toHaveLength(0);expect(a.actual).toBeDefined();expect(b.actual).toBeDefined();
 const keys=a.ns.map(v=>rec(f(rec(v,407n),1n),404n)),body=keys.filter(k=>key(f(k,2n))===key(NEED_MOTIVE)),psych=keys.filter(k=>key(f(k,2n))!==key(NEED_MOTIVE));expect(body.some(n=>psych.some(p=>key(f(n,1n))===key(f(p,1n))&&key(f(n,3n))!==key(f(p,3n))))).toBe(true);
 const left=taskMeaning(a),right=taskMeaning(b);expect(left).toEqual(right);expect(a.prob).not.toEqual(b.prob);
 return {joint:a.prob.map(key),commitment:b.prob.map(key),taskMeaning:left,distinctGrounds:true,sampledWinnerClaim:false};
}
it('final517 need327 correspondence resolves retained joint evidence identities',()=>{
 const d=JSON.parse(readFileSync(file,'utf8')),read=(name:string)=>{const x=d[name],out=new Uint8Array(inflateSync(Uint8Array.from(atob(x.outputs.deflate),c=>c.charCodeAt(0))));expect(hash(out)).toBe(x.outputs.hash);expect(x.rules).toBe(ADAPT_CAPACITY_RULES);return captureOutputs(items(decode(out),'list'),3n);};
 try{put('joint-correspondence-resolved',compareJoint(read('joint'),read('commitment')));}catch(e){put('joint-correspondence-resolved-failure',{error:String(e)});throw e;}
 console.info('M327 CORRESPONDENCE PASS saved native outputs; each source resolved; full task meaning equal; probabilities377/432,55/432 versus1');
});
it('final517 need327 response zero unknown boundaries',async()=>{
 for(const [name,o,status,count]of [['one',{responses:1},'Positive',1],['noResponse',{responses:0},'Positive',0],['zero',{reserve:100},'KnownZero',0],['unknown',{permitted:false},'Unavailable',0]]as const){await witness(name,o,2n,(_x,p)=>{expect(p.report[2]).toEqual(text(status));expect(p.need).toHaveLength(count);expect(p.ns).toHaveLength(count);expect(p.tasks).toHaveLength(0);if(count){expect(p.prob).toEqual([q(1,1)]);expect(p.actual).toBeDefined();}else expect(uint(f(p.status,1n))).not.toBe(3n);});}
 console.info('M327 BOUNDARY PASS one response vs positive/no-response vs known zero vs unknown; no surrogate task');
},590000);
it('final517 need327 hidden bodily truth aliases',async()=>{
 const a=await witness('alias11',{reserve:11,width:10},2n,(_x,p)=>expect(p.need).toHaveLength(2)),b=await witness('alias19',{reserve:19,width:10},2n,(_x,p)=>expect(p.need).toHaveLength(2));
 try{for(const k of ['report','need','ns','prob']as const)expect(a.p[k]).toEqual(b.p[k]);put('privacy',{sameReportNeedNucleiProbability:true});}catch(e){put('privacy-failure',{error:String(e)});throw e;}
 console.info('M327 PRIVACY PASS physical11/19, same selected bin, same Need/reason/probability');
},590000);
it('final517 need327 exact repeat restore rollback and current physical perception',async()=>{
 const a=await start({goals:true}),b=await start({goals:true});await through(a.run,1n);await through(b.run,1n);exact(a.run,b.run);const checkpoint=a.run.save(),restored=cachedMemory(await restorePreparedCharacterRun(a.m,{initialState:a.b.d.initialState,orderedInputs:a.b.d.orderedInputs,save:checkpoint}));exact(a.run,restored);
 const before=b.run.snapshot(),save=b.run.save(),raw=needProducer.needRaw;let hit=false;const spy=vi.spyOn(needProducer,'needRaw').mockImplementation((...args)=>{raw(...args);hit=true;throw Error('M245 injected after Need receiving');});
 try{await expect(b.run.settleNextInstant()).rejects.toThrow('M245 injected');expect(hit).toBe(true);const after=b.run.snapshot();expect(after.clock).toBe(before.clock);for(const k of ['state','outputs','trace']as const)bytes(before[k],after[k]);expect(()=>b.run.save()).toThrow('only an active quiescent run');put('rollback',{checkpoint:zip(save),before:{clock:String(before.clock),state:zip(before.state),outputs:zip(before.outputs),trace:zip(before.trace)},after:{clock:String(after.clock),state:zip(after.state),outputs:zip(after.outputs),trace:zip(after.trace)},faultedSaveRejected:true});}finally{spy.mockRestore();}
 const repeat=await start({goals:true});await through(repeat.run,1n);exact(a.run,repeat.run);
 let done=false,prefixes=0;try{for(let n=0;n<48;n++){const more=await a.run.settleNextInstant();expect(await restored.settleNextInstant()).toBe(more);expect(await repeat.run.settleNextInstant()).toBe(more);exact(a.run,restored);exact(a.run,repeat.run);prefixes++;if(!more){done=true;break;}}expect(done).toBe(true);
 const ts=items(decode(a.run.snapshot().trace),'list').map(v=>rec(v,160n));expect(ts.some(v=>key(f(v,5n))===key(sid(1036,'seam/item-location')))).toBe(true);expect(ts.some(v=>{const e=rec(f(v,4n),130n);return key(f(e,5n))===key(sid(1001,'event/regulatory-diagnostic-probe'))&&uint(f(e,3n))===120n;})).toBe(true);
 validateDecisionView(decode(a.run.decisionHistory()));validateDecisionView(decode(a.run.decisionPresentation()));persist('continuation',a,{checkpoint:zip(checkpoint),prefixes,repeat:true,rollback:true,restored:true});}catch(e){persist('continuation-failure',a,{error:String(e)});throw e;}
 console.info('M327 CONTINUATION PASS repeat/restore exact at every remaining instant; atomic receiving rollback; current movement and probe120',prefixes);
},590000);

const ID517=new Set(['rules','registry','priorRegistry','save','candidate','production']);
const isBlock517=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflate==='string';
const strip517=(v:any):any=>Array.isArray(v)?v.map(strip517):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!ID517.has(k)&&!isBlock517(x)).map(([k,x])=>[k,strip517(x)])):v;
const raw517=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
function blocks517(old:any,now:any,p:string,out:{parts:any[];saves:any[]}){
 if(!now||typeof now!=='object')return;
 if(isBlock517(now.state)&&isBlock517(now.outputs)&&isBlock517(now.trace)){expect(isBlock517(old?.state),'accepted parts '+p).toBe(true);out.parts.push(correspondParts({state:unpack(old.state),outputs:unpack(old.outputs),trace:unpack(old.trace)},{state:unpack(now.state),outputs:unpack(now.outputs),trace:unpack(now.trace)},p));}
 for(const [k,v]of Object.entries(now)){
  if(['state','outputs','trace'].includes(k)&&isBlock517(now.state)&&isBlock517(now.outputs)&&isBlock517(now.trace))continue;
  if(isBlock517(v)){expect(isBlock517(old?.[k]),'accepted block '+p+'/'+k).toBe(true);out.saves.push(correspondSave(raw517(unpack(old[k])),raw517(unpack(v as any)),p+'/'+k));}
  else blocks517(old?.[k],v,p+'/'+k,out);
 }
}

// M517 correspondence with accepted M327 (0.167).
it('correspondence517 need final Need against accepted M327 0.167',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),old=JSON.parse(readFileSync(acceptedFile,'utf8'));
 const names=['primary','joint','commitment','joint-correspondence-resolved','one','noResponse','zero','unknown','alias11','alias19','privacy','rollback','continuation'];
 expect(Object.keys(w).filter(k=>k!=='_activationCarry'&&k!=='correspondence517').sort()).toEqual([...names].sort());
 expect(w._activationCarry).toMatchObject({candidate:'0.186',prior:old._activationCarry.prior,prior270:old._activationCarry.prior270});expect(old._activationCarry.candidate).toBe('0.167');
 const out={parts:[] as any[],saves:[] as any[]};
 for(const n of names){
  if(w[n].rules){expect(old[n].rules).toBe('rules/assembled-character/0.167-candidate');expect(w[n].rules).toBe(ADAPT_CAPACITY_RULES);expect(w[n].priorRegistry,n+' prior registry').toBe(old[n].registry);}
  expect(strip517(w[n]),'m327 '+n+' semantic values').toEqual(strip517(old[n]));blocks517(old[n],w[n],'m327/'+n,out);
 }
 const all=[...out.parts,...out.saves],rows=all.reduce((n:number,x:any)=>n+x.traceRows,0),strict=all.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=all.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M517 need correspondence',out.parts.length,out.saves.length,rows,JSON.stringify(strict),JSON.stringify(order));
 expect(w.correspondence517).toBeUndefined();w.correspondence517={accepted:acceptedFile,...out,traceRows:rows,strict,descriptionOrder:order,classification:'Every non-block value equal except identity hashes; native state exact (or ruled canonical description order); trace rows/outputs and saves by the shared final-save reader.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
