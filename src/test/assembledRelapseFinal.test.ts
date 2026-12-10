/** M472–M476: M372–M376 relapse pairs, cohort and boundary restores on final0.186 through finalRelief, and each package's correspondence. */
import {it,expect,afterEach} from 'vitest';
import {fixture,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type Case,type CanonicalValue} from './fixtures/assembledRelapse';
import {finalRelief} from './fixtures/assembledHabitFinal';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
import {habitPath,rewardPath,habitJournal,rewardValue,cueStrength} from '../assembled/habit';
import {actionRewardSubject} from '../assembled/actionReward';
import {readQ} from '../campaign2/cognitiveMath';
import {CONTROL_VIEW,CONTROL_OPTIONS} from '../assembled/control';
import {PROTECTION} from '../assembled/protectiveIdentity';
import {ACTION_BODY} from '../assembled/actionBody';
import {restorePreparedCharacterRun,createCharacterRun} from '../assembled/character';
import {restoreAuthoritativeState} from '../substrate/state';
import {compileTimedComparison} from '../assembled/timedComparison';
import {comparisonAddress} from '../assembled/comparison';
import {coupledRandomKeyValue} from '../substrate/random';
import {randomDrawRecord} from '../assembled/codecs';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless evidence.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error Bounded verification package routing only.
const packageId=((v:string|undefined)=>v&&['M473','M474','M475','M476'].includes(v)?v:'M472')(process.env.CHARACTER_MEMORY_PACKAGE);
const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const local=()=>JSON.parse(readFileSync(file,'utf8')),PLAN:Record<string,string>={M472:'de5a88a0',M473:'ea0bf693',M474:'9b61ff52',M475:'8a594fc4',M476:'cf52089d'};
const acceptedFile:Record<string,string>={'0':'M372','1':'M373','2':'M375','3':'M375','4':'M375','5':'M376','6':'M376','7':'M376',cohort:'M376',boundaryRestore:'M374'},acceptedCache:Record<string,any>={};
const accepted=(k:string)=>{const n=acceptedFile[k.startsWith('boundaryRestore')?'boundaryRestore':k.includes('-')?k.split('-')[1]:k];return (acceptedCache[n]??=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_'+n+'_EVIDENCE.json','utf8')))[k];};
const saved=()=>Object.assign({},...['M472','M473','M474','M475','M476'].map(n=>{const p='docs/planning/ASSEMBLED_CHARACTER_'+n+'_EVIDENCE.json';return existsSync(p)?JSON.parse(readFileSync(p,'utf8')):{};}));
function put(k:string,v:unknown){expect(saved()[k]).toBeUndefined();const e=existsSync(file)?local():{candidate:'0.186',production:'063bdd726b',plan:PLAN[packageId]};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');}
const receive=(name:Case,seed:number)=>{const n=finalRelief(fixture(name,seed)),a=accepted(name+'-'+seed);expect(hash(n.prior.registry)).toBe(a.registry);expect(hash(n.d.initialState)).toBe(a.initial);expect(hash(n.d.orderedInputs)).toBe(a.input);expect(hash(enc(n.header))).toBe(a.header);return n;};
type X=Awaited<ReturnType<typeof start<ReturnType<typeof receive>>>>;type Run=X['r'];let active:X|undefined;
const tag=(v:CanonicalValue,s:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&key(v.items[0])===key(text(s));
const fraction=(v:CanonicalValue)=>{const a=readQ(v);return a.numerator+'/'+a.denominator;};
function learned(x:X){const state=restoreAuthoritativeState(decode(x.r.snapshot().state));return x.b.actions.map(action=>{const subject=actionRewardSubject(C,action),journal=habitJournal(state.read(habitPath(subject)).value,1000000n,'informed'),belief=rewardValue(state.read(rewardPath(subject)).value,1000000n,'informed'),h=cueStrength(journal,true,1,1000000n,'informed');return {count:journal.length,mean:belief?.mean===undefined?null:String(belief.mean),strength:h.numerator+'/'+h.denominator,samples:belief?.samples.map(v=>{const a=items(v,'list');return {at:String(uint(a[2])),performed:a[4],amount:String(uint(a[6]))};})??[]};});}
function exact(a:Run,b:Run){expect(a.snapshot().clock).toBe(b.snapshot().clock);for(const k of ['state','outputs','trace']as const)expect(hash(a.snapshot()[k])).toBe(hash(b.snapshot()[k]));expect(hash(a.save())).toBe(hash(b.save()));}
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const s=active.r.snapshot();put('failure-'+Object.keys(existsSync(file)?saved():{}).filter(k=>k.startsWith('failure-')).length,{test:task.name,name:active.b.name,seed:active.b.seed,at:String(s.clock),state:pack(s.state),outputs:pack(s.outputs),trace:pack(s.trace),inputs:pack(active.b.d.orderedInputs)});}active=undefined;});
function drawView(x:X,n:number,trace:readonly CanonicalValue[]){const map=compileTimedComparison(x.b.header);return trace.map(v=>rec(v,160n)).filter(t=>key(f(rec(f(t,4n),130n),2n))===key(signed(n))).flatMap(t=>items(f(t,14n),'list')).map(randomDrawRecord).map(d=>{const a=comparisonAddress(f(d,1n)),k=map.bind(BigInt(n),a.causalRootId).resolve(a);expect(k).toBeDefined();expect(f(d,2n)).toEqual(coupledRandomKeyValue(k!));return {key:key(f(d,2n)),span:String(uint(f(d,4n))),result:String(uint(f(d,3n))),firstCandidate:String(uint(f(rec(items(f(d,7n),'list')[0],410n),2n)))};});}
function capture(x:X,n:number,os:readonly CanonicalValue[]){
 const cv=items(os.find(v=>tag(v,CONTROL_VIEW))!,'list'),held=x.b.name==='noLoad'||n!==12;
 expect(cv[2],'retained goal').toBe(true);expect(cv[3],'maintained goal').toBe(true);expect(cv[4],'neutral card').toBe(!held);expect(uint(cv[8])).toBe(held?1n:0n);expect(cv[9]).toBe(held);
 const cs=items(os.find(v=>tag(v,'assembled-action-reward/candidates'))!,'list');expect(fraction(cs[2]),'live reward task').toBe('1/1');
 const protection=items(os.find(v=>tag(v,PROTECTION))!,'list');expect(protection[1],'protective reason live').toBe(true);expect(fraction(protection[4])).toBe('3/5');
 const d=rec(os.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)!,409n),status=rec(f(d,4n),419n);expect(uint(f(status,1n)),'actual choice').toBe(3n);const c=rec(f(status,2n),420n);
 const action=(v:CanonicalValue)=>x.b.actions.findIndex(a=>key(a)===key(f(rec(v,395n),2n))),choice=action(f(c,1n)),probabilities=items(f(c,2n),'list').map(v=>({action:action(f(rec(v,421n),1n)),p:fraction(f(rec(v,421n),2n))})),pA=probabilities.find(v=>v.action===0)?.p??'0/1';
 if(held){expect(choice).toBe(1);expect(pA).toBe('0/1');}else expect(pA).not.toBe('0/1');
 const effect=items(os.find(v=>tag(v,ACTION_BODY))!,'list');expect(effect[3]).toEqual(x.b.actions[choice]);expect(effect[5]).toEqual(text(choice===1?'Withheld':'Applied'));
 const draws:ReturnType<typeof drawView>=[];
 const appraisals=os.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===384n);expect(appraisals).toHaveLength(1);
 return {at:n,appraisal:pack(enc(appraisals[0])),active:cv[2],maintained:cv[3],held,spare:String(uint(cv[8])),pA,choice,probabilities,draws,control:pack(enc(list(cv))),protection:pack(enc(list(protection))),decision:pack(enc(d)),effect:pack(enc(list(effect)))};
}
for(const seed of [0,1,2,3,4,5,6,7])for(const name of ['main','noLoad'] as const)it('final relapse '+name+' '+seed,async()=>{
 const x=await start(receive(name,seed));active=x;expect(learned(x).map(v=>v.count)).toEqual([0,0]);const peer=cachedMemory(await createCharacterRun(x.m,x.b.d)),prefixes=[],probes=[],boundaries:Record<string,ReturnType<typeof pack>>={};let acquired:ReturnType<typeof learned>|undefined,outputCount=0;
 let save=x.r.save();expect(hash(peer.save())).toBe(hash(save));
 // Save132 contains the complete state/output/trace/clock/queue/RNG commitments.
 // Encode each complete save once per instant; do not redundantly encode it four times.
 for(let i=0;i<128;i++){
  const more=await x.r.settleNextInstant();expect(await peer.settleNextInstant()).toBe(more);const after=x.r.save();expect(hash(peer.save())).toBe(hash(after));prefixes.push({before:hash(save),after:hash(after),at:String(x.r.snapshot().clock),more});save=after;
  if(!more)break;expect(i).toBeLessThan(127);const n=Number(x.r.snapshot().clock);
  if(n===8){outputCount=items(decode(x.r.snapshot().outputs),'list').length;acquired=learned(x);expect(acquired.map(v=>v.count)).toEqual([4,0]);expect(acquired.map(v=>v.mean)).toEqual(['200',null]);}
  console.info(packageId+' prefix',name,seed,n);if(name==='main'&&seed===0&&[9,12,13].includes(n))boundaries[String(n)]=pack(save);
  if(n>=9&&n<=13){expect(acquired).toBeDefined();expect(learned(x)).toEqual(acquired);const out=items(decode(x.r.snapshot().outputs),'list');probes.push(capture(x,n,out.slice(outputCount)));outputCount=out.length;}
 }
 expect(probes).toHaveLength(5);expect(x.r.diagnostic()).toBeUndefined();const trace=items(decode(x.r.snapshot().trace),'list');for(const probe of probes)probe.draws=drawView(x,probe.at,trace);
 put(name+'-'+seed,{initial:hash(x.b.d.initialState),registry:hash(x.b.s.registry),priorRegistry:hash(x.b.prior.registry),header:hash(enc(x.b.header)),input:hash(x.b.d.orderedInputs),seed,acquired,probes,prefixes,boundaries,proof:'independent complete runs, exact every-prefix reconstruction equivalence; direct restore boundaries tested separately',terminal:pack(save)});
 console.info(packageId+' PASS',name,seed,JSON.stringify(probes.map(v=>({at:v.at,pA:v.pA,choice:v.choice}))),prefixes.length);
},560000);
it('final relapse cohort',()=>{
 const e=saved(),returned=[];for(let seed=0;seed<8;seed++){const a=e['main-'+seed],b=e['noLoad-'+seed];expect(a.acquired).toEqual(b.acquired);expect(a.probes[3].appraisal.sha256).toBe(b.probes[3].appraisal.sha256);for(const k of ['initial','registry','header'])expect(a[k]).toBe(b[k]);expect(a.probes.map((v:any)=>v.choice).filter((_:any,i:number)=>i!==3)).toEqual([1,1,1,1]);expect(b.probes.map((v:any)=>v.choice)).toEqual([1,1,1,1,1]);if(a.probes[3].choice===0)returned.push(seed);}
 expect(returned.length).toBeGreaterThan(0);put('cohort',{pass:true,returned,allSeeds:Array.from({length:8},(_,i)=>i),actualWithholding:true});
});
it.each([9,12,13])('final relapse boundary restore %i',async(n)=>{
 const e=saved()['main-0'],b=receive('main',0),x=await start(b),results=[];
 {
  const raw=new Uint8Array(inflateRawSync(Uint8Array.from(atob(e.boundaries[String(n)].deflateBase64),(c:string)=>c.charCodeAt(0))));expect(hash(raw)).toBe(e.boundaries[String(n)].sha256);
  const peer=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:raw}));expect(hash(peer.save())).toBe(hash(raw));
  let i=e.prefixes.findIndex((v:any)=>v.more&&v.at===String(n))+1;expect(i).toBeGreaterThan(0);
  for(;i<e.prefixes.length;i++){const row=e.prefixes[i];expect(hash(peer.save())).toBe(row.before);expect(await peer.settleNextInstant()).toBe(row.more);expect(hash(peer.save())).toBe(row.after);}
  expect(hash(peer.save())).toBe(e.terminal.sha256);results.push({at:n,exactPrefix:true,exactFullContinuation:true});
 }
 put('boundaryRestore-'+n,{pass:true,results,sourceHash:hash(new TextEncoder().encode(readFileSync('src/assembled/character.ts','utf8')))});
},560000);

// M472–M476 correspondence of this package's relapse records with accepted M372–M376 (0.168).
it('correspondence'+packageId.slice(1)+' final relapse against accepted M372–M376 0.168',()=>{
 const w=JSON.parse(readFileSync(file,'utf8'));
 const pairs=(...s:number[])=>s.flatMap(n=>['main-'+n,'noLoad-'+n]);
 const expected=({M472:pairs(0,1),M473:pairs(2,3),M474:pairs(4,5),M475:[...pairs(6,7),'cohort'],M476:['boundaryRestore-12','boundaryRestore-13','boundaryRestore-9']} as Record<string,string[]>)[packageId];
 expect(Object.keys(w).filter(k=>!['candidate','production','plan'].includes(k)).sort()).toEqual([...expected].sort());
 const ID=new Set(['registry','priorRegistry','prefixes','sourceHash']);
 const isBlock=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!ID.has(k)&&!isBlock(x)).map(([k,x])=>[k,strip(x)])):v;
 const before:Record<string,any>={},after:Record<string,any>={},identity:Record<string,unknown>={};
 for(const k of expected){const a=accepted(k),b=w[k];expect(a,k+' accepted').toBeDefined();
  expect(strip(b),k+' semantic values').toEqual(strip(a));
  if(b.prefixes){expect(b.prefixes.map((p:any)=>[p.at,p.more]),k+' prefix instants').toEqual(a.prefixes.map((p:any)=>[p.at,p.more]));expect(b.priorRegistry,k+' prior registry').toBe(a.registry);}
  if(b.sourceHash)identity[k]={sourceHash:{accepted:a.sourceHash,final:b.sourceHash}};
  before[k]=a;after[k]=b;}
 const hasBlock=(v:any):boolean=>isBlock(v)||(!!v&&typeof v==='object'&&Object.values(v).some(hasBlock));
 const r=hasBlock(after)?correspondEvidence(before,after,p=>/\/(terminal|boundaries\/\d+)$/.test(p)?'save':/\/decision$/.test(p)?'state':/\/(appraisal|control|protection|effect)$/.test(p)?'exact':undefined):{rows:[] as any[],exact:[] as string[],within:[] as string[],classification:'No compressed blocks; semantic values only.'};
 const rows=r.rows.reduce((n:number,x:any)=>n+x.traceRows,0),strict=r.rows.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=r.rows.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info(packageId+' correspondence',r.rows.length,rows,r.exact.length,r.within.length,JSON.stringify(strict),JSON.stringify(order),JSON.stringify((r as any).stateDescriptionOrder??[]),JSON.stringify(identity));
 const key='correspondence'+packageId.slice(1);expect(w[key]).toBeUndefined();w[key]={saves:r.rows,exact:r.exact,within:r.within,stateDescriptionOrder:(r as any).stateDescriptionOrder??[],traceRows:rows,strict,descriptionOrder:order,identity,classification:r.classification};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
