/** M468/M469: M332 learned-outcome alternatives on final0.186; all22 reads the final M467/M468 records. */
import {nativeCarry} from './fixtures/assembledAlternativesCarry';
import {startOutcome as finalStart} from './fixtures/assembledAlternativesFinal';
import {correspondParts} from './fixtures/finalSaveCorrespondence';
// @ts-expect-error Node-only package selector.
import {env} from 'node:process';
import {it,expect} from 'vitest';
import {fixture,blocked,through,rec,f,uint,items,key,decode,enc,list,text,signed,u,at,type Case} from './fixtures/assembledRewardOutcomeBoundaries';
import {capture,learned,hash,exact,finish} from './assembledRewardReportSet.test';
import {start as priorStart} from './fixtures/assembledRewardReportSet';
import {safe} from './assembledIntoxicationCohort.test';
import {ACTION_REWARD,REWARD_PAIRED_SENSING,compileReward,rewardSource} from '../assembled/rewardExperience';
import {createSubstitutionRun} from '../campaign3/dependenceSubstitutes';
import {substitutionCases} from './substitutionFixtures';
import {createCharacterRun,restorePreparedCharacterRun} from '../assembled/character';
import {cachedMemory} from './fixtures/assembledMemoryFinal';
// @ts-expect-error Node evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Lossless evidence compression.
import {deflateSync,inflateSync} from 'node:zlib';
// M468 runs group A; M469 runs group B, safe views, failed delivery and all22. Group m332 is read across both.
const pkg=env.CHARACTER_MEMORY_PACKAGE==='M469'?'M469':'M468',plan=pkg==='M468'?'114379ee':'6b13baea',group='m332';
const file='docs/planning/ASSEMBLED_CHARACTER_'+pkg+'_EVIDENCE.json',accepted=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M332_OUTCOME_EVIDENCE.json','utf8'));
const current=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',plan};
const saved=()=>Object.assign({},...['M468','M469'].map(n=>'docs/planning/ASSEMBLED_CHARACTER_'+n+'_EVIDENCE.json').filter(p=>existsSync(p)).map(p=>JSON.parse(readFileSync(p,'utf8'))[group]??{}));
const put=(name:string,value:unknown)=>{expect(saved()[name]).toBeUndefined();const w=current(),d=(w[group]??={});d[name]=value;writeFileSync(file,JSON.stringify(w,null,2)+'\n');};
const start=async(name:Case)=>{const x=await finalStart(name),a=accepted[name];expect(hash(x.b.prior.registry)).toBe(a.registry);expect(hash(x.b.d.initialState)).toBe(a.initial);expect(hash(x.b.d.orderedInputs)).toBe(a.inputs);return x;};
type X=Awaited<ReturnType<typeof start>>;
function receipt(x:X,t:number){return items(decode(x.run.snapshot().outputs),'list').filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length===9&&key(v.items[0])===key(text(ACTION_REWARD+'/receipt'))&&at(v.items[2])===BigInt(t)).map(v=>{const a=items(v,'list');return {id:key(a[1]),gain:items(a[6],'list').map(v=>String(uint(v))),attempts:items(a[7],'list').map(key),actions:items(a[8],'list').map(v=>x.b.actions.findIndex(a=>key(a)===key(v)))};});}
function expression(x:X,t:number){const e=items(decode(x.run.snapshot().outputs),'list').find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===426n&&at(f(rec(f(rec(f(v,2n),425n),2n),409n),2n))===BigInt(t));expect(e).toBeDefined();return hash(enc(e!));}
async function original(name:Case,law:'MeanHistory'|'LatestHistory'){const r=createSubstitutionRun(law,substitutionCases()[name],0);while(await r.step()){}const s=r.snapshot();return {observer:hash(new TextEncoder().encode(JSON.stringify(r.observerView()))),terminal:hash(r.save()),rows:s.rows.map(v=>({at:v.at,belief:v.beliefBefore,habit:v.habitBefore,admitted:v.admitted,values:v.values,chosen:v.intent,receipt:v.receipt,expression:v.expression?hash(new TextEncoder().encode(v.expression)):null}))};}
async function check(name:Case){
 const x=await start(name);await through(x.run,7n);const acquired=learned(x),training=[4,5,6,7].map(t=>({...capture(x,t),receipts:receipt(x,t)}));
 expect(acquired.map(v=>({count:v.count,mean:v.mean}))).toEqual([{count:2,mean:'1000'},{count:2,mean:'1000'}]);expect(training.map(p=>p.chosen)).toEqual([0,1,0,1]);
 for(const p of training){expect(p.effects).toEqual([{action:p.chosen,status:blocked(name,p.at)?'Blocked':'Applied'}]);expect(p.receipts.map(r=>r.gain)).toEqual([['1000']]);}
 await through(x.run,11n);const probes=[9,10,11].map(t=>({...capture(x,t),receipts:receipt(x,t),expression:expression(x,t)})),denied=['deniedFeedback','hiddenBlocked'].includes(name);
 expect(probes.map(p=>p.chosen)).toEqual([1,1,1]);
 for(const [i,p]of probes.entries()){
  expect(p.effects).toEqual([{action:1,status:blocked(name,p.at)?'Blocked':'Applied'}]);
  expect(p.receipts).toHaveLength(1);expect(p.receipts[0].gain).toEqual(denied?[]:[name==='failure'&&i===0?'0':'1000']);expect(p.receipts[0].actions).toEqual([1]);expect(p.receipts[0].attempts).toHaveLength(1);
  expect(p.beliefs).toEqual(['1000',name==='failure'?['1000','667','750'][i]:'1000']);
  const bases=p.signals.filter(v=>v.role===1);expect(bases.map(v=>[v.action,v.value])).toEqual([[1,name==='failure'?['1/1','667/1000','3/4'][i]:'1/1']]);
  const supports=[...acquired[1].supports,...(denied?[]:probes.slice(0,i).map(v=>v.receipts[0].id))];expect(bases[0].supports.slice().sort()).toEqual(supports.sort());
 }
 // M468: candidate-independent original-law controls are read from M332's receipt, not rerun.
 const controls:Record<'MeanHistory'|'LatestHistory',{observer:string;terminal:string;rows:any[]}>=accepted[name].controls;expect(Object.keys(controls).sort()).toEqual(['LatestHistory','MeanHistory']);
 for(const [i,p]of probes.entries()){const o=controls.MeanHistory.rows[i+5];expect(p.admitted).toEqual(o.admitted);expect(p.habit).toEqual(o.habit);expect(p.chosen).toBe(o.chosen);expect(o.belief).toEqual(['1/1',name==='failure'?['1/1','2/3','3/4'][i]:'1/1']);}
 if(name==='failure')expect(controls.LatestHistory.rows.slice(5).map(v=>v.chosen)).toEqual([1,-1,-1]);
 const final=learned(x),native=nativeCarry(x.b,x.run);if(denied)expect(final).toEqual(acquired);await finish(x);const observer=safe(x.run,items(decode(x.run.snapshot().outputs),'list'));
 put(name,{...native,acquired,training,probes,final,controls,observer:{hash:hash(observer),bytes:observer.length,deflate:deflateSync(observer).toString('base64')},initial:hash(x.b.d.initialState),registry:hash(x.b.s.registry),priorRegistry:hash(x.b.prior.registry),inputs:hash(x.b.d.orderedInputs),terminal:hash(x.run.save())});console.info(pkg+' M332 PASS',name,JSON.stringify({means:probes.map(p=>p.beliefs[1]),effects:probes.map(p=>p.effects[0].status),observerBytes:observer.length}));
}
for(const name of ['diversified','falseTraining','deniedFeedback','hiddenBlocked']as const)it('final m332 A '+name,()=>check(name),200000);
for(const name of ['falseSuccess','trueSuccess','failure']as const)it('final m332 B '+name,()=>check(name),200000);
it('final m332 whole safe views and pre-outcome meaning',()=>{
 const d=saved(),pairs=[['diversified','falseTraining'],['deniedFeedback','hiddenBlocked'],['falseSuccess','trueSuccess']];
 for(const field of ['registry','initial'])expect(new Set(['diversified','falseTraining','deniedFeedback','hiddenBlocked','falseSuccess','trueSuccess','failure'].map(name=>d[name][field])).size).toBe(1);
 for(const [a,b]of pairs){expect(d[a].registry).toBe(d[b].registry);expect(d[a].initial).toBe(d[b].initial);const ab=inflateSync(Uint8Array.from(atob(d[a].observer.deflate),c=>c.charCodeAt(0))),bb=inflateSync(Uint8Array.from(atob(d[b].observer.deflate),c=>c.charCodeAt(0)));expect(ab.length===bb.length&&ab.every((v:number,i:number)=>v===bb[i])).toBe(true);for(const law of ['MeanHistory','LatestHistory'])expect(d[a].controls[law].observer).toBe(d[b].controls[law].observer);}
 const a=d.diversified.probes[0],b=d.failure.probes[0];for(const field of ['expression','raw','probabilities','chosen','signals'])expect(b[field]).toEqual(a[field]);expect(d.diversified.controls.MeanHistory.rows[5].expression).toBe(d.failure.controls.MeanHistory.rows[5].expression);
 put('comparisons',{fullSafePairs:pairs,preOutcomeMeaning:true,quantization:'MeanHistory2/3 -> integer667/1000; B-only probability remains1'});
});
it('final m332 failed delivery repeat and restore',async()=>{
 const x=await start('failure'),repeat=cachedMemory(await createCharacterRun(x.m,x.b.d));await through(x.run,9n);await through(repeat,9n);exact(x.run,repeat);console.info(pkg+' M332 repeated9');const save=x.run.save(),restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save}));exact(x.run,restored);console.info(pkg+' M332 restored9');
 let done=false;for(let n=0;n<48;n++){const more=await x.run.settleNextInstant();for(const r of [repeat,restored]){expect(await r.settleNextInstant()).toBe(more);expect(r.snapshot().clock).toBe(x.run.snapshot().clock);if(more&&[11n,101n].includes(x.run.snapshot().clock))exact(x.run,r);}if(!more){done=true;break;}}expect(done).toBe(true);expect(x.run.snapshot().clock).toBe(101n);expect(hash(x.run.save())).toBe(saved().failure.terminal);put('continuation',{checkpoint:hash(save),terminal:hash(x.run.save())});
},350000);

it('final m332 all22 correspondence',()=>{
 const d=saved(),read=(p:string)=>JSON.parse(readFileSync(p,'utf8')),a=read('docs/planning/ASSEMBLED_CHARACTER_M467_EVIDENCE.json').m330,b=read('docs/planning/ASSEMBLED_CHARACTER_M468_EVIDENCE.json').m331,old=read('docs/planning/ASSEMBLED_CHARACTER_M250_EVIDENCE.json');
 const names=['diversified','falseTraining','deniedFeedback','hiddenBlocked','falseSuccess','trueSuccess','failure'];
 for(const name of names){const v=d[name],p=old[name];expect(v.native.rules).toBe('rules/assembled-character/0.186-candidate');expect(v.native.mapping).toEqual(p.native.mapping);expect(v.initial).toBe(p.initial);expect(v.inputs).toBe(p.inputs);
  for(const field of ['acquired','final'])expect(v[field]).toEqual(p[field]);for(let i=0;i<3;i++)for(const field of ['motive','beliefs','habit','admitted','chosen','probabilities','signals','effects','receipts'])expect(v.probes[i][field]).toEqual(p.probes[i][field]);
 }
 expect(d.diversified.terminal).toBe(a.diversified.terminal);
 for(let i=0;i<3;i++)for(const field of ['motive','beliefs','habit','admitted','chosen','probabilities','signals','raw','effects'])expect(d.diversified.probes[i][field]).toEqual(a.diversified.probes[i][field]);
 const unique=new Set([...Object.keys(a).filter(k=>a[k]?.native),...Object.keys(b).filter(k=>b[k]?.native),...names]);expect(unique.size).toBe(22);expect(a.mapping330.privacy).toBe(true);expect(d.comparisons.fullSafePairs).toHaveLength(3);expect(d.comparisons.preOutcomeMeaning).toBe(true);expect(d.continuation.terminal).toBe(d.failure.terminal);
 put('mapping332',{nativeCases:22,names:[...unique].sort(),candidate:'0.186',fullPrivacyPairs:4,preOutcomeMeaning:true,exactFailureContinuation:true,baselineRepeatExact:true,sourceHash:hash(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M250_EVIDENCE.json')),classification:'Equivalent original learned alternatives, perceived-outcome receiving and current probabilities; original law controls retained'});
});

// M468/M469 correspondence of this package's m331/m332 records with accepted M331/M332 (0.167).
it('correspondence'+pkg.slice(1)+' final corrections/outcomes against accepted M331/M332 0.167',()=>{
 const w=current(),read=(p:string)=>JSON.parse(readFileSync(p,'utf8')),old:Record<string,any>={m331:read('docs/planning/ASSEMBLED_CHARACTER_M331_CORRECTIONS_EVIDENCE.json'),m332:accepted};
 const ID=new Set(['registry','priorRegistry','terminal','checkpoint','save','observer','rules','candidate']);
 const isBlock=(v:any)=>!!v&&typeof v==='object'&&(typeof v.deflateBase64==='string'||typeof v.deflate==='string');
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!ID.has(k)&&!isBlock(x)).map(([k,x])=>[k,strip(x)])):v;
 const unz=(b:any)=>{const x=new Uint8Array(inflateSync(Uint8Array.from(atob(b.deflate),(ch:string)=>ch.charCodeAt(0))));expect(x.length).toBe(b.bytes);expect(hash(x)).toBe(b.hash);return x;};
 const expected=pkg==='M468'?{m331:['correctedConcentrated','correctedDiversified','mapping331','otherCue','restoredA','unseenTraining'],m332:['deniedFeedback','diversified','falseTraining','hiddenBlocked']}:{m332:['comparisons','continuation','failure','falseSuccess','mapping332','trueSuccess']};
 expect(Object.keys(w).filter(k=>k.startsWith('m')).sort()).toEqual(Object.keys(expected).sort());
 const parts=[],observerEqualPrior:Record<string,boolean>={};
 for(const [g,keys] of Object.entries(expected)){expect(Object.keys(w[g]).sort()).toEqual(keys);
  for(const k of keys){const a=old[g][k],b=w[g][k];expect(a,g+' '+k+' accepted').toBeDefined();
   if(b.native){expect(a.native.rules).toBe('rules/assembled-character/0.167-candidate');expect(b.native.rules).toBe('rules/assembled-character/0.186-candidate');expect(b.priorRegistry,g+' '+k+' prior registry').toBe(a.registry);
    parts.push(correspondParts({state:unz(a.native.state),outputs:unz(a.native.outputs),trace:unz(a.native.trace4to11)},{state:unz(b.native.state),outputs:unz(b.native.outputs),trace:unz(b.native.trace4to11)},g+'/'+k));}
   if(b.observer)observerEqualPrior[g+'/'+k]=b.observer.hash===a.observer.hash;
   if(k.startsWith('mapping')){expect(a.candidate).toBe('0.167');expect(b.candidate).toBe('0.186');}
   expect(strip(b),g+' '+k+' semantic values').toEqual(strip(a));
  }}
 const rows=parts.reduce((n:number,x:any)=>n+x.traceRows,0),strict=parts.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=parts.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info(pkg+' correspondence',parts.length,rows,JSON.stringify(strict),JSON.stringify(order),JSON.stringify(observerEqualPrior));
 const key='correspondence'+pkg.slice(1);expect(w[key]).toBeUndefined();w[key]={parts,traceRows:rows,strict,descriptionOrder:order,observerEqualPrior,classification:'Every non-block value equal except identity hashes; native state exact (or ruled canonical description order); trace rows/outputs by the shared reader; observer views within-version.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
