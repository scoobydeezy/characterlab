/** M517 339579c6: M328's priority gates (Family12.2) on final0.186. Generated from assembledPriorityCarry.test.ts: the exact
 * 0.167 priority fixture passes through the accepted M461 finalHabit receiver, keeping the original0.160 prior that the
 * gate reads; assertions unchanged; the original M248/M267 comparisons stay; correspondence517 compares with accepted M328. */
import {it,expect,afterEach} from 'vitest';
import {finalHabit} from './fixtures/assembledHabitFinal';
import {correspondParts,correspondSave} from './fixtures/finalSaveCorrespondence';
// @ts-expect-error Lossless bytes.
import {deflateRawSync} from 'node:zlib';
import {priorityFixture as priorFixture,start as nativeStart,through,restore,exact,capture as snapshot,gate,original,summary,rec,f,items,key,uint,decode,list,text,q,unpack,tags,hash,enc,type Run} from './fixtures/assembledActivationNative';
import {capture as priorityCapture} from './fixtures/assembledPriorityCurrent';
import {importancePath} from '../assembled/priority';
import {NEED_MOTIVE} from '../assembled/need';
import {restoreAuthoritativeState} from '../substrate/state';
import {GENERAL_HABIT_RULES,GENERAL_HABIT_REGISTRY} from '../assembled/model';
import {BENEFIT} from '../assembled/delayedBenefit';
import {COUNT} from '../assembled/countedGoal';
// @ts-expect-error Node-only current receipts.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const file='docs/planning/ASSEMBLED_CHARACTER_M517_PRIORITY_EVIDENCE.json',acceptedFile='docs/planning/ASSEMBLED_CHARACTER_M328_PRIORITY_EVIDENCE.json';
const saved=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',production:'063bdd72',plan:'339579c6'};
function priorityFixture(...args:Parameters<typeof priorFixture>){
 const b=priorFixture(...args),slots=items(decode(b.s.registry),'list');expect(slots).toHaveLength(61);
 const s={...b.s,rulesVersion:GENERAL_HABIT_RULES,registrySchemaVersion:GENERAL_HABIT_REGISTRY,registry:enc(list([...slots,list([text(BENEFIT),list([])]),list([text(COUNT),list([])])]))};
 expect(enc(list(items(decode(s.registry),'list').slice(0,61)))).toEqual(b.s.registry);
 const current={...b,s,mapping:{...b.mapping,registry:hash(s.registry),delta:b.mapping.delta+'; empty BENEFIT/COUNT; current0.167'}},received=finalHabit(current);
 // M517: the gate reads the original0.160 prior; finalHabit's prior (the0.167 s) is kept as current167.
 return {...received,prior:b.prior,current167:received.prior};
}
let active:Run|undefined;
async function start<T extends Parameters<typeof nativeStart>[0]>(b:T){const x=await nativeStart(b);active=x.r;return x;}
function put(name:string,v:any){
 v=JSON.parse(JSON.stringify(v,(_k,x)=>typeof x==='bigint'?String(x):x));const d=saved();expect(d[name]).toBeUndefined();d[name]=v;writeFileSync(file,JSON.stringify(d,null,2)+'\n');
 if(name.startsWith('failure-'))return;
 const path='docs/planning/ASSEMBLED_CHARACTER_M267_EVIDENCE.json',raw=readFileSync(path),old=JSON.parse(raw.toString())[name];expect(old,name+' original0.160').toBeDefined();
 if(v.mapping)for(const k of ['priorRegistry','parameters','initial','inputs','seed'])expect(v.mapping[k],name+'/'+k).toEqual(old.mapping[k]);
 for(const k of ['rows','controls','missing','returned','initialEqual','laterDifferent','initial','laterHigh','laterLow','all24Consumed','zeroAbsentDistinct','deniedAdoptionAndUrgency','retainedImportanceSurvivesGap','checkpoints','clocks','repeatFullStateOutputTraceSave'])if(k in v)expect(v[k],name+'/'+k).toEqual(old[k]);
 d[name].correspondence={pass:true,path,hash:hash(raw),candidate:'0.186'};writeFileSync(file,JSON.stringify(d,null,2)+'\n');
}
function failure(name:string){if(active)put('failure-'+Object.keys(saved()).filter(k=>k.startsWith('failure-')).length,{test:name,...snapshot(active)});active=undefined;}
afterEach(c=>{if(c.task.result?.state==='fail')failure(c.task.name);});
async function native(name:string,o:Parameters<typeof priorityFixture>[0],at:number){const x=await start(priorityFixture(o));await through(x.r,at);put(name,{...snapshot(x.r),mapping:x.b.mapping});return x;}
function observe(x:Awaited<ReturnType<typeof native>>,t:number){const c=priorityCapture(x.r,x.b.task,t),g=gate(x.r.snapshot().outputs,x.b.s,t);expect(g.result,'live decision/execution').toBeDefined();expect(items(f(c.raw,7n),'list')).toHaveLength(2);expect(c.ns.length).toBeGreaterThan(0);return {c,g,row:{at:t,operand:key(list(c.operand)),motive:key(c.operand[3]),...summary(g)}};}
it('final517 priority328 four cells retain importance distinction with all motives active',async()=>{
 const cells=new Map<string,ReturnType<typeof observe>[]>();
 for(const I of [500,1000])for(const U of [0,1000]){
  const name='matrix/'+I+'/'+U,x=await start(priorityFixture({importance:I,initialUrgency:U})),rows=[],old=original(248,name);expect(x.b.mapping.priorRegistry).toBe(old.record.registry);expect(x.b.mapping.inputs).toBe(old.record.input);expect(x.b.mapping.initial).toBe(old.record.initial);
  for(let i=0;i<6;i++){await through(x.r,i+2);const v=observe(x,i+2);rows.push(v);expect(v.c.operand[1]).toEqual(list([q(I,1000)]));expect(v.c.operand[3]).toEqual(q(old.record.summary.controls.Factored[i],1000));
   const prior=gate(old.outputs,x.b.prior,i+2);expect(f(v.c.raw,3n),'actual task producer semantics').toEqual(f(rec(prior.raw,403n),3n));
   const referent=f(rec(x.b.task,371n),2n),receiving=items(items(v.g.compiled.report,'list')[1],'list').map(v=>items(v,'list')).filter(row=>key(f(rec(row[0],404n),3n))===key(referent));
   if(key(v.c.operand[3])===key(q(0,1))){expect(receiving.length).toBeLessThanOrEqual(1);for(const r of receiving)expect(r[1]).toEqual(text('ZeroBase'));expect(v.c.ns.filter(n=>key(f(rec(f(rec(n,407n),1n),404n),3n))===key(referent))).toHaveLength(0);}else{expect(receiving).toHaveLength(1);expect(receiving[0][1]).toEqual(text('Active'));}
  }
  put(name,{...snapshot(x.r),mapping:x.b.mapping,rows:rows.map(v=>v.row),original:old.source,controls:old.record.summary.controls});cells.set(I+'/'+U,rows);
 }
 const a=cells.get('1000/0')!,b=cells.get('500/1000')!;
 expect(a[0].c.operand[3]).toEqual(b[0].c.operand[3]);expect(a[0].g.prob).toEqual(b[0].g.prob);
 expect(a[3].c.operand[3]).not.toEqual(b[3].c.operand[3]);expect(a[3].g.prob,'retained importance still changes actual probabilities').not.toEqual(b[3].g.prob);
 expect(a[2].c.operand[2]).toEqual(list([]));expect(a[2].c.operand[3]).toEqual(q(0,1));
 put('priority-matrix-finding',{initialEqual:true,laterDifferent:true,initial:a[0].g.prob.map(key),laterHigh:a[3].g.prob.map(key),laterLow:b[3].g.prob.map(key),all24Consumed:true,classification:'Factored producer equivalence; global activation-policy changes weak receiving without erasing retained importance'});
 console.info('M328 priority24 native motives/decisions/executions PASS; initial collision and later separation retained');
},590000);
it('final517 priority328 boundaries preserve known zero unknown and denied evidence',async()=>{
 const zero=await native('priority-zero',{importance:0},2),absent=await native('priority-absent',{importance:null},2);
 for(const x of [zero,absent]){const {c}=observe(x,2);expect(c.operand[3]).toEqual(q(0,1));const referent=f(rec(x.b.task,371n),2n);expect(c.ns.filter(n=>{const k=rec(f(rec(n,407n),1n),404n);return key(f(k,2n))!==key(NEED_MOTIVE)&&key(f(k,3n))===key(referent);})).toHaveLength(0);}
 expect(observe(zero,2).c.operand[1]).toEqual(list([q(0,1)]));expect(observe(absent,2).c.operand[1]).toEqual(list([]));
 expect(restoreAuthoritativeState(decode(zero.r.snapshot().state)).read(importancePath(zero.b.task)).presence).toBe(true);expect(restoreAuthoritativeState(decode(absent.r.snapshot().state)).read(importancePath(absent.b.task)).presence).toBe(false);
 for(const mode of ['adoption','urgency'] as const){const a=await native(mode+'-a',mode==='adoption'?{importance:1000,adoptionVisible:false}:{initialUrgency:1000,urgencyVisible:false},2),b=await native(mode+'-b',mode==='adoption'?{importance:500,adoptionVisible:false}:{initialUrgency:0,urgencyVisible:false},2);
  const x=observe(a,2),y=observe(b,2);expect(x.c.operand.slice(1,4)).toEqual(y.c.operand.slice(1,4));expect(x.c.operand[mode==='adoption'?1:2]).toEqual(list([]));expect(x.c.operand[3]).toEqual(q(0,1));expect(x.c.raw).toEqual(y.c.raw);expect(x.c.ns).toEqual(y.c.ns);expect(x.g.prob).toEqual(y.g.prob);
 }
 const gap=await start(priorityFixture({omitAt:3}));await through(gap.r,3);const missing=observe(gap,3);expect(missing.c.operand[1]).toEqual(list([q(1,1)]));expect(missing.c.operand[2]).toEqual(list([]));expect(missing.c.operand[3]).toEqual(q(0,1));await through(gap.r,5);const returned=observe(gap,5);expect(returned.c.operand[2]).toEqual(list([q(1,1)]));expect(returned.c.operand[3]).toEqual(q(1,1));put('gap-return',{...snapshot(gap.r),mapping:gap.b.mapping,missing:missing.row,returned:returned.row});
 put('priority-boundaries',{zeroAbsentDistinct:true,deniedAdoptionAndUrgency:true,retainedImportanceSurvivesGap:true,classification:'Equivalent evidence distinctions, independently live Need; no invented motive'});
 console.info('M328 priority7 controls PASS zero/absence, privacy and omission/return');
},590000);
it('final517 priority328 repeat restore1 and restore5 match all settled bytes',async()=>{
 const a=await start(priorityFixture({importance:500})),b=await start(priorityFixture({importance:500}));await through(a.r,1);await through(b.r,1);exact(a.r,b.r);const early=await restore(a);exact(a.r,early);const clocks=[];
 while(a.r.snapshot().clock<5n){expect(clocks.length).toBeLessThan(32);const more=await a.r.settleNextInstant();expect(more).toBe(true);for(const r of [b.r,early]){expect(await r.settleNextInstant()).toBe(more);exact(a.r,r);}clocks.push(String(a.r.snapshot().clock));}
 const late=await restore(a);exact(a.r,late);for(let n=0;n<128;n++){const more=await a.r.settleNextInstant();for(const r of [b.r,early,late]){expect(await r.settleNextInstant()).toBe(more);exact(a.r,r);}clocks.push(String(a.r.snapshot().clock));if(!more)break;if(n===127)throw Error('queue cap');}
 put('priority-continuation',{...snapshot(a.r),checkpoints:[1,5],clocks,repeatFullStateOutputTraceSave:true});console.info('M328 priority repeat/save1/save5 through termination PASS');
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

// M517 correspondence with accepted M328 (0.167).
it('correspondence517 priority final priority against accepted M328 0.167',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),old=JSON.parse(readFileSync(acceptedFile,'utf8'));
 const names=Object.keys(old).filter(k=>!['candidate','production'].includes(k));expect(names).toHaveLength(14);
 expect(Object.keys(w).filter(k=>!['candidate','production','plan','correspondence517'].includes(k)).sort()).toEqual([...names].sort());
 expect(Object.keys(w).filter(k=>k.startsWith('failure-'))).toEqual([]);
 const out={parts:[] as any[],saves:[] as any[]};
 for(const n of names){expect(strip517(w[n]),'m328 '+n+' semantic values').toEqual(strip517(old[n]));blocks517(old[n],w[n],'m328/'+n,out);}
 const all=[...out.parts,...out.saves],rows=all.reduce((n:number,x:any)=>n+x.traceRows,0),strict=all.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=all.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M517 priority correspondence',out.parts.length,out.saves.length,rows,JSON.stringify(strict),JSON.stringify(order));
 expect(w.correspondence517).toBeUndefined();w.correspondence517={accepted:acceptedFile,...out,traceRows:rows,strict,descriptionOrder:order,classification:'Every non-block value equal except identity hashes (mapping describes the0.160→0.167 lift and is equal); native state exact (or ruled canonical description order); trace rows/outputs by the shared final-save reader.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
