/** M463/M464: M293/M364 reinforcement cohort pairs replayed on final0.186 through the version-only receiver. */
import {it,expect,afterEach} from 'vitest';
import {start,through,rec,f,uint,items,key,decode,enc,list,at,cachedMemory,type Arm,type CanonicalValue} from './fixtures/assembledReinforcementFinal';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
import {capture,learned,hash,exact,finish,fullProbability} from './assembledRewardReportSet.test';
import {restorePreparedCharacterRun} from '../assembled/character';
import {compileTimedComparison} from '../assembled/timedComparison';
import {comparisonAddress} from '../assembled/comparison';
import {coupledRandomKeyValue} from '../substrate/random';
import {randomDrawRecord} from '../assembled/codecs';
import {ExactRational as Q,roundEven} from '../substrate/exactMath';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Lossless evidence.
import {deflateRawSync} from 'node:zlib';
// @ts-expect-error Evidence package only; never a model selector.
import {env} from 'node:process';
const packageName=env.CHARACTER_MEMORY_PACKAGE??'M463';
const plan:Record<string,{plan:string;group:string;prior:number;seeds:number[]}>={M463:{plan:'9c818c1b',group:'m293',prior:293,seeds:[0,1,2,3]},M464:{plan:'f2f9db2c',group:'m364',prior:364,seeds:[4,5,6,7]}};
const pkg=plan[packageName];expect(pkg,'known final reinforcement package').toBeDefined();
const file='docs/planning/ASSEMBLED_CHARACTER_'+packageName+'_EVIDENCE.json',group=pkg.group,priorFile='docs/planning/ASSEMBLED_CHARACTER_M'+pkg.prior+'_EVIDENCE.json',accepted=JSON.parse(readFileSync(priorFile,'utf8'));
const all=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',plan:pkg.plan},saved=()=>all()[group]??{};
const put=(k:string,v:unknown)=>{const w=all(),e=(w[group]??={});expect(e[k],'no overwrite '+k).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(w,null,2)+'\n');};
let active:{b:{seed:number;arm:string};run:{snapshot():{clock:bigint};save():Uint8Array}}|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active)put('failed-'+task.name+'-'+active.b.seed+'-'+active.b.arm,{clock:String(active.run.snapshot().clock),save:pack(active.run.save())});active=undefined;});
const pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const rational=(v:string)=>{const [n,d]=v.split('/').map(BigInt);return Q.of(n,d);};
const fraction=(v:string)=>{const q=Q.of(BigInt(v),1000n);return q.numerator+'/'+q.denominator;};
type X=Awaited<ReturnType<typeof start>>;
export function observed(x:X,n:number){
 const out=items(decode(x.run.snapshot().outputs),'list'),d=out.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n&&at(f(v,2n))===BigInt(n))!;
 const expression=out.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===426n&&at(f(rec(f(rec(f(v,2n),425n),2n),409n),2n))===BigInt(n))!;
 expect(d).toBeDefined();expect(expression).toBeDefined();
 const trace=items(decode(x.run.snapshot().trace),'list').map(v=>rec(v,160n)).filter(t=>at(f(rec(f(t,4n),130n),2n))===BigInt(n)&&uint(f(rec(f(t,4n),130n),3n))===80n);
 const schedule=compileTimedComparison(x.b.header),draws=trace.flatMap(t=>items(f(t,14n),'list')).map(randomDrawRecord);
 expect(draws.length).toBeGreaterThanOrEqual(2);
 const rows=draws.map(d=>{const address=comparisonAddress(f(d,1n)),mapped=schedule.bind(BigInt(n),address.causalRootId).resolve(address);expect(mapped,'every actual draw predeclared').toBeDefined();expect(f(d,2n)).toEqual(coupledRandomKeyValue(mapped!));const first=rec(items(f(d,7n),'list')[0],410n);return {key:key(f(d,2n)),local:key(f(d,1n)),span:String(uint(f(d,4n))),result:String(uint(f(d,3n))),firstCandidate:String(uint(f(first,2n))),record:hash(enc(d))};});
 return {resolution:hash(enc(d)),expression:hash(enc(expression)),draws:rows};
}
async function arm(seed:number,arm:Arm){
 const x=await start(seed,arm);active=x;{const a=accepted[seed+'-'+arm];expect(hash(x.b.prior.registry)).toBe(a.registry);expect(hash(x.b.d.initialState)).toBe(a.initial);expect(hash(x.b.d.orderedInputs)).toBe(a.inputs);}for(const s of learned(x)){expect(s.count).toBe(0);expect(s.mean).toBe(null);}
 await through(x.run,4n);expect(learned(x).map(v=>[v.count,v.mean])).toEqual([[0,'0'],[0,'0']]);
 await through(x.run,6n);const acquired=learned(x);expect(acquired.map(v=>[v.count,v.mean])).toEqual([[1,'500'],[1,'500']]);
 expect([5,6].map(t=>capture(x,t).chosen)).toEqual([0,1]);
 const prefix=x.run.save();let restored:typeof x.run|undefined;
 if(seed===0&&arm==='full'){restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:prefix}));exact(x.run,restored);}
 const probes=[],counts=[1,1];
 for(const n of[7,8,9,10,11]){
  const before=learned(x);
  while(x.run.snapshot().clock<BigInt(n)){expect(await x.run.settleNextInstant()).toBe(true);if(restored){expect(await restored.settleNextInstant()).toBe(true);exact(x.run,restored);}}
  const p=capture(x,n),o=observed(x,n);expect(p.motive,'live task').toBe('1/1');expect(p.admitted).toEqual([true,true]);expect(p.chosen).toBeGreaterThanOrEqual(0);expect(p.effects).toEqual([{action:p.chosen,status:'Applied'}]);
  expect(p.beliefs).toEqual(counts.map(c=>String(roundEven(BigInt(c)*1000n,BigInt(c+1)))));
  const bases=p.signals.filter(v=>v.role===1);expect(bases.map(v=>v.value)).toEqual(p.beliefs.map(v=>fraction(v!)));
  for(const b of bases)expect(b.supports.slice().sort()).toEqual(before[b.action].supports.slice().sort());
  const after=learned(x);
  if(arm==='full'){counts[p.chosen]++;expect(after[p.chosen].samples.at(-1)).toEqual({at:n,attempted:true,amount:'1000'});}
  else expect(after).toEqual(acquired);
  expect(after.map(v=>v.count)).toEqual(counts);expect(after.map(v=>v.mean)).toEqual(counts.map(c=>String(roundEven(BigInt(c)*1000n,BigInt(c+1)))));
  probes.push({...p,...o,after});console.info('M293 probe',seed,arm,n,JSON.stringify({means:p.beliefs,p:fullProbability(p.probabilities),chosen:p.chosen,draws:o.draws.length}));
 }
 let done=false;for(let i=0;i<128;i++){const more=await x.run.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);exact(x.run,restored);}if(!more){done=true;break;}}expect(done).toBe(true);expect(x.run.diagnostic()).toBeUndefined();
 const result={registry:hash(x.b.s.registry),priorRegistry:hash(x.b.prior.registry),initial:hash(x.b.d.initialState),inputs:hash(x.b.d.orderedInputs),header:pack(enc(x.b.header)),seed,arm,acquired,probes,prefix6:seed===0&&arm==='full'?pack(prefix):undefined,restored:!!restored,terminal:pack(x.run.save())};put(seed+'-'+arm,result);return result;
}
export async function reinforcementPair(seed:number){
 const a=await arm(seed,'full'),b=await arm(seed,'withheld');expect(a.registry).toBe(b.registry);expect(a.initial).toBe(b.initial);
 expect(a.probes[0].resolution).toBe(b.probes[0].resolution);expect(a.probes[0].expression).toBe(b.probes[0].expression);
 expect(fullProbability(a.probes[0].probabilities)).toEqual(['1/2','1/2']);
 let shared=0;for(let i=0;i<5;i++){
  const m=new Map(b.probes[i].draws.map(v=>[v.key,v]));let matched=0;
  for(const x of a.probes[i].draws){const y=m.get(x.key);if(!y)continue;matched++;shared++;expect(x.firstCandidate).toBe(y.firstCandidate);if(x.span===y.span)expect(x.result).toBe(y.result);if(i===0)expect(x.record).toBe(y.record);}
  expect(matched).toBeGreaterThanOrEqual(2);expect(fullProbability(b.probes[i].probabilities)).toEqual(['1/2','1/2']);
 }
 const first=a.probes[0].chosen,pa=fullProbability(a.probes[1].probabilities)[first];expect(rational(pa).compare(Q.of(1n,2n)),'experienced success raises later probability').toBeGreaterThan(0);
 const choices=a.probes.map(p=>p.chosen),control=b.probes.map(p=>p.chosen),changed=choices.some((v,i)=>v!==control[i]);
 put('pair-'+seed,{shared,firstProbabilityEqual:true,firstResolutionEqual:true,firstExpressionEqual:true,reinforced:first,nextProbability:pa,choices,withheldChoices:control,changed});
 console.info('M293 PAIR PASS',seed,JSON.stringify({shared,pa,choices,control,changed}));
}
it.each(pkg.seeds)('final reinforcement pair seed%s',reinforcementPair,560000);
it('correspondence final reinforcement',()=>{
 const oldBytes=readFileSync(priorFile),old={[group]:JSON.parse(oldBytes)},now=all();
 expect(Object.keys(now)).toEqual(['candidate','plan',group]);expect(Object.keys(now[group]).filter(k=>k.startsWith('failed-'))).toEqual([]);
 const names=pkg.seeds.flatMap(s=>[s+'-full',s+'-withheld','pair-'+s]);expect(Object.keys(now[group]).sort()).toEqual([...names].sort());
 // Every non-block value is equal except the registry hash, which embeds the version identity.
 const identity=['registry','priorRegistry'];
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?(typeof v.deflateBase64==='string'?'block':Object.fromEntries(Object.entries(v).filter(([k])=>!identity.includes(k)).map(([k,x])=>[k,strip(x)]))):v;
 for(const n of names){expect(strip(now[group][n]),n+' semantic values').toEqual(strip(old[group][n]));if(now[group][n].initial)expect(now[group][n].priorRegistry).toBe(old[group][n].registry);}
 const classify=(p:string)=>/\/(prefix6|terminal)$/.test(p)?'save' as const:/\/header$/.test(p)?'exact' as const:undefined;
 const c=correspondEvidence(old,now,classify);
 now.correspondence={prior:pkg.prior,priorEvidence:{[priorFile]:hash(oldBytes)},candidate:'0.186',semanticValuesEqual:true,identityHashes:identity,...c};
 writeFileSync(file,JSON.stringify(now,null,2)+'\n');
 console.info(packageName+' correspondence',c.rows.length,c.rows.reduce((n:number,r:any)=>n+r.traceRows,0),c.exact.length,c.within.length,c.rows.filter((r:any)=>r.positiveFormation).map((r:any)=>r.path));
},300000);
it('combined final reinforcement cohort',()=>{
 expect(packageName).toBe('M464');
 const firstFile='docs/planning/ASSEMBLED_CHARACTER_M463_EVIDENCE.json',firstBytes=readFileSync(firstFile),first=JSON.parse(firstBytes).m293,second=saved(),prior=accepted.combinedCohort;
 const runs=[0,1,2,3,4,5,6,7].flatMap(s=>(['full','withheld'] as const).map(a=>({seed:s,arm:a,run:(s<4?first:second)[s+'-'+a]})));
 expect(runs.every(r=>r.run)).toBe(true);
 for(const r of runs){for(const k of ['registry','initial'])expect(r.run[k],r.seed+r.arm+' '+k).toBe(runs[0].run[k]);expect(r.run.header.sha256).toBe(runs[0].run.header.sha256);expect(r.run.inputs).toBe(runs.find(x=>x.arm===r.arm)!.run.inputs);}
 const rows=[0,1,2,3,4,5,6,7].map(s=>({seed:s,...(s<4?first:second)['pair-'+s]}));
 expect(rows).toEqual(prior.rows);
 const combined={sources:{[firstFile]:hash(firstBytes)},rows,changedSeeds:rows.filter(r=>r.changed).map(r=>r.seed),unchangedSeeds:rows.filter(r=>!r.changed).map(r=>r.seed),sharedDraws:rows.reduce((n,r)=>n+r.shared,0),runs:runs.length,freeProbes:runs.reduce((n,r)=>n+r.run.probes.length,0),singleRegistryInitialHeader:true,sourceByArmIdentical:true,equalsM364:true};
 for(const k of ['changedSeeds','unchangedSeeds','sharedDraws','runs','freeProbes'] as const)expect(combined[k],k).toEqual(prior[k]);
 put('combinedCohort',combined);console.info('M464 COMBINED',JSON.stringify({changed:combined.changedSeeds,unchanged:combined.unchangedSeeds,shared:combined.sharedDraws,runs:combined.runs,probes:combined.freeProbes}));
});
