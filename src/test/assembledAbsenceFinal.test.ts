/** M466: M369 absence gates on final0.186, and correspondence466 with accepted M325/M369. */
import {it,expect,afterEach} from 'vitest';
import {fixture,start,CASES,displacementKey,otherDisplacementKey,rec,f,items,key,decode,enc,list,signed,C,cachedMemory} from './fixtures/assembledAbsenceCurrent';
import {ExactRational as Q} from '../substrate/exactMath';
import {LAWS,absenceResponse,challengeAbsence} from '../campaign3/absenceDeficit';
import {bodyPath} from '../assembled/body';
import {readQ} from '../campaign2/cognitiveMath';
import {AuthoritativeState,restoreAuthoritativeState,statePathValue} from '../substrate/state';
import {restorePreparedCharacterRun} from '../assembled/character';
import {dataRecord} from '../campaign2/canonicalData';
import {typedIdentifier,text} from '../substrate/canonicalEncoding';
import {compileCharacterModel} from '../assembled/model';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless bytes.
import {deflateRawSync,inflateSync} from 'node:zlib';
import {finalHabit} from './fixtures/assembledHabitFinal';
import {correspondEvidence,correspondParts} from './fixtures/finalSaveCorrespondence';
const file='docs/planning/ASSEMBLED_CHARACTER_M466_EVIDENCE.json',group='m369',accepted=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M369_EVIDENCE.json','utf8'));
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const all=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',plan:'83bf9a6c'},saved=()=>all()[group]??{};
const receive=(name:typeof CASES[number]['name'])=>{const n=finalHabit(fixture(name)),a=accepted[name];expect(hash(n.prior.registry)).toBe(a.registry);expect(hash(n.d.initialState)).toBe(a.initial);expect(hash(n.d.orderedInputs)).toBe(a.inputs);return n;};
function put(k:string,v:unknown){const w=all(),e=(w[group]??={});expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(w,null,2)+'\n');}
type X=Awaited<ReturnType<typeof start<ReturnType<typeof receive>>>>;
let active:X|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const s=active.r.snapshot();put('failed-'+Object.keys(saved()).filter(k=>k.startsWith('failed-')).length,{name:active.b.name,test:task.name,state:pack(s.state),trace:pack(s.trace),outputs:pack(s.outputs),clock:String(s.clock)});}active=undefined;});
// Legacy challenge decoder admits only its registered ADAPT read domain.
// Preserve the complete native snapshot/save; project exact302 entries, no rewrites.
const challenge=(state:Uint8Array,...args:Parameters<typeof challengeAbsence> extends [Uint8Array,...infer R]?R:never)=>challengeAbsence(enc(new AuthoritativeState(restoreAuthoritativeState(decode(state)).entries().filter(e=>e.path.rootStateTypeId===302n)).canonicalValue()),...args);
const fraction=(x:Q)=>x.numerator+'/'+x.denominator;
function exact(a:X['r'],b:X['r']){expect(a.snapshot().clock).toBe(b.snapshot().clock);for(const k of ['state','outputs','trace'] as const)expect(hash(a.snapshot()[k])).toBe(hash(b.snapshot()[k]));expect(hash(a.save())).toBe(hash(b.save()));}
async function step(r:X['r'],other?:X['r']){const more=await r.settleNextInstant();if(other){expect(await other.settleNextInstant()).toBe(more);exact(r,other);}return more;}
async function finish(r:X['r'],other?:X['r']){for(let i=0;i<128;i++)if(!await step(r,other)){expect(r.diagnostic()).toBeUndefined();return;}throw Error('M369 settle cap');}
function assess(x:X,prefix:number){
 const st=x.r.snapshot().state,s=restoreAuthoritativeState(decode(st)),c=x.b.c;
 const level=readQ(f(rec(s.read(bodyPath(C)).value!,454n),1n));expect(fraction(level)).toBe(c.baseline+c.support+'/1');
 const d=c.wrong?0:c.counts.slice(0,prefix).reduce<number>((a,b)=>a+b,0),target=c.wrong?otherDisplacementKey:displacementKey;
 return LAWS.map(law=>{const v=challenge(st,target,law,Q.of(BigInt(c.baseline)),Q.of(BigInt(c.support))),gap=Math.max(0,50+(law==='FixedReference'?0:d)-c.baseline-c.support),response=Math.max(0,gap-(law==='ThresholdGap'?2:0));
  expect(v.displacement).toBe(BigInt(d));expect(fraction(v.level)).toBe(fraction(level));expect(fraction(v.reference)).toBe(50+(law==='FixedReference'?0:d)+'/1');
  expect(v.gap.equals(Q.of(BigInt(gap)))).toBe(true);expect(v.response.equals(Q.of(BigInt(response),10n))).toBe(true);
  return {law,d,reference:fraction(v.reference),level:fraction(v.level),gap:fraction(v.gap),response:fraction(v.response)};
 });
}
it.each(CASES.map(v=>v.name))('final466 m369 %s',async name=>{
 const x=await start(receive(name));active=x;
 expect(challenge(x.r.snapshot().state,displacementKey,'LinearGap',Q.of(50n),Q.of(0n)).displacement).toBe(0n);
 const probes=[assess(x,0)];let restored:X['r']|undefined,save3:Uint8Array|undefined;
 for(let i=0;i<4;i++){for(let n=0;x.r.snapshot().clock<BigInt(i+2);n++){expect(n).toBeLessThan(128);expect(await step(x.r,restored)).toBe(true);}expect(x.r.snapshot().clock).toBe(BigInt(i+2));probes.push(assess(x,i+1));if(i===1){save3=x.r.save();if(name==='acquiredAbsent'||name==='otherLeaves'){restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:save3}));exact(x.r,restored);}}}
 const trace=items(decode(x.r.snapshot().trace),'list').map(v=>rec(v,160n)),patches=trace.flatMap(t=>items(f(t,17n),'list'));
 const paths=new Set(restoreAuthoritativeState(decode(x.r.snapshot().state)).entries().filter(e=>e.path.rootStateTypeId===302n).map(e=>key(statePathValue(e.path))));
 const adaptationPatches=patches.filter(p=>paths.has(key(f(rec(p,148n),1n))));expect(adaptationPatches).toHaveLength(x.b.c.counts.reduce<number>((n,c)=>n+Number(c>0),0)*4);
 const roots=trace.filter(t=>key(f(rec(f(t,4n),130n),5n))===key(typedIdentifier(1001,text('event/authored-regulatory-adaptation'))));expect(roots).toHaveLength(4);
 for(const t of roots)expect(items(f(rec(f(t,4n),130n),8n),'list')).toHaveLength(1);
 const compiled=await compileCharacterModel(x.b.s),closure=compiled.learningProtection!;
 const protected5={state:pack(enc(closure.state(decode(x.r.snapshot().state)))),outputs:pack(enc(closure.outputs(decode(x.r.snapshot().outputs))))};
 const at5=pack(x.r.save());await finish(x.r,restored);
 const terminalAssessment=assess(x,4);expect(terminalAssessment).toEqual(probes[4]);
 put(name,{terminalAssessment,registry:hash(x.b.s.registry),priorRegistry:hash(x.b.prior.registry),initial:hash(x.b.d.initialState),inputs:hash(x.b.d.orderedInputs),probes,patches:patches.length,trace5:pack(enc(list(trace))),protected5,save3:pack(save3!),at5,terminal:pack(x.r.save()),restored:!!restored});
 console.info('M466 M369 PASS',name,JSON.stringify(probes[4]));
},560000);
it('final466 m369 finite and comparisons',()=>{
 let checks=0;for(const law of LAWS)for(let d=0;d<=10;d++)for(let x=40;x<=60;x++)for(let s=0;s<=10;s++){
  const v=absenceResponse(law,BigInt(d),Q.of(BigInt(x)),Q.of(BigInt(s))),gap=Math.max(0,50+(law==='FixedReference'?0:d)-x-s);
  expect(v.gap.equals(Q.of(BigInt(gap)))).toBe(true);expect(v.response.equals(Q.of(BigInt(Math.max(0,gap-(law==='ThresholdGap'?2:0))),10n))).toBe(true);checks++;
 }
 for(const [d,x,s] of [[-1,50,0],[11,50,0],[0,39,0],[0,61,0],[0,50,-1],[0,50,11]])expect(()=>absenceResponse('LinearGap',BigInt(d),Q.of(BigInt(x)),Q.of(BigInt(s)))).toThrow();
 const e=saved();for(const c of CASES){expect(e[c.name].probes).toHaveLength(5);expect(e[c.name].registry).toBe(e.acquiredAbsent.registry);}
 expect(e.otherLeaves.probes).toEqual(e.acquiredAbsent.probes);
 for(const k of ['state','outputs'])expect(e.acquiredAbsent.protected5[k].sha256).toBe(e.naiveAbsent.protected5[k].sha256);
 expect(e.acquiredAbsent.restored&&e.otherLeaves.restored).toBe(true);
 put('comparison',{pass:true,finiteChecks:checks,domainRejects:6,originalCaseLawPrefixes:135,privacy:true,restores:['acquiredAbsent','otherLeaves'],repeat:'kept at M369'});
});

// Complete native prefix restore coverage, including housekeeping and terminal.
it('final466 m369 all-prefix continuation',async()=>{
 const receipt=[];
 for(const c of CASES){const x=await start(receive(c.name));active=x;const entries=items(items(decode(x.b.s.registry),'list')[0],'set').filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n).map(v=>dataRecord(v,171n)),entry=entries.find(e=>key(f(e,1n))===key(typedIdentifier(1029,text('variable/fixture-regulation'))))!;
  const reference=dataRecord(f(dataRecord(f(entry,4n),283n),2n),282n),anchors=f(reference,1n),rates=f(reference,2n);if(typeof anchors==='boolean'||anchors.kind!=='map'||typeof rates==='boolean'||rates.kind!=='map')throw Error('REG declaration');
  expect(anchors.entries).toHaveLength(1);expect(rates.entries).toHaveLength(1);expect(f(dataRecord(anchors.entries[0][1],121n),1n)).toEqual(signed(50));expect(f(dataRecord(rates.entries[0][1],120n),2n)).toEqual(signed(0));
  const peers:X['r'][]=[];const prefixes=[];let steps=0;
  for(;;){expect(steps++).toBeLessThan(128);const save=x.r.save(),p=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save}));exact(x.r,p);peers.push(p);prefixes.push({at:String(x.r.snapshot().clock),save:hash(save)});
   const more=await x.r.settleNextInstant();for(const peer of peers){expect(await peer.settleNextInstant()).toBe(more);exact(x.r,peer);}if(!more)break;
  }
  const terminal=assess(x,4);expect(terminal).toEqual(saved()[c.name].probes[4]);expect(hash(x.r.save())).toBe(saved()[c.name].terminal.sha256);
  receipt.push({name:c.name,prefixes,terminal,exact:true});
 }
 put('allPrefixes',{cases:receipt,count:receipt.reduce((n,v)=>n+v.prefixes.length,0),pass:true});
},560000);

// M466 correspondence with accepted M325 (tolerance/reward-zero) and M369 (absence) on 0.167.
it('correspondence466 final tolerance and absence against accepted M325/M369 0.167',()=>{
 const w=all(),now325=w.m325,now369=w.m369,tol=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M325_TOLERANCE_EVIDENCE.json','utf8')),rew=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M325_REWARD_EVIDENCE.json','utf8')),old369=accepted;
 const ID=new Set(['registry','priorRegistry','terminal','checkpoint','save','safe','terminalSave','checkpointSave','correspondence','keptControl']);
 const isBlock=(v:any)=>!!v&&typeof v==='object'&&(typeof v.deflateBase64==='string'||typeof v.deflate==='string');
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!ID.has(k)&&!isBlock(x)).map(([k,x])=>[k,strip(x)])):v;
 const inflate=(b:any)=>{const x=inflateSync(Uint8Array.from(atob(b.deflate),(ch:string)=>ch.charCodeAt(0))) as Uint8Array;expect(x.length).toBe(b.bytes);expect(hash(x)).toBe(b.hash);return x;};
 expect(Object.keys(now325).sort()).toEqual(['continuation','hidden','tolerance','zero-finding','zero-slow','zero-sober']);
 for(const k of ['tolerance','continuation','hidden'])expect(strip(now325[k]),'m325 '+k+' semantic values').toEqual(strip(tol[k]));
 for(const law of ['Reciprocal','Unattenuated'])expect(now325.tolerance[law].priorRegistry,law+' prior registry').toBe(tol.tolerance[law].registry);
 const parts=[];
 for(const k of ['zero-sober','zero-slow']){expect(strip(now325[k]),'m325 '+k+' semantic values').toEqual(strip(rew[k]));expect(now325[k].priorRegistry).toBe(rew[k].mapping.registry);
  parts.push(correspondParts({state:inflate(rew[k].state),outputs:inflate(rew[k].outputs),trace:inflate(rew[k].trace)},{state:inflate(now325[k].state),outputs:inflate(now325[k].outputs),trace:inflate(now325[k].trace)},'m325/'+k));}
 expect(strip(now325['zero-finding']),'m325 zero-finding semantic values').toEqual(strip(rew['zero-finding']));expect(now325['zero-finding'].keptControl.outputs).toBe(rew['zero159-slow'].outputs.hash);
 const cases=CASES.map(c=>c.name);expect(Object.keys(now369).sort()).toEqual([...cases,'allPrefixes','comparison'].sort());
 // terminalAssessment was added to this test after M369 ran; it must equal M369's probes[4].
 for(const n of cases){const {terminalAssessment,...rest}=now369[n];expect(old369[n].terminalAssessment).toBeUndefined();expect(terminalAssessment,'m369 '+n+' terminalAssessment').toEqual(old369[n].probes[4]);expect(strip(rest),'m369 '+n+' semantic values').toEqual(strip(old369[n]));expect(now369[n].priorRegistry,n+' prior registry').toBe(old369[n].registry);}
 expect(strip(now369.comparison)).toEqual(strip({...old369.comparison,repeat:'kept at M369'}));expect(strip(now369.allPrefixes)).toEqual(strip(old369.allPrefixes));
 const pick=(e:any)=>Object.fromEntries(cases.map(n=>[n,e[n]]));
 const r=correspondEvidence(pick(old369),pick(now369),p=>/\/(save3|at5|terminal)$/.test(p)?'save':/\/protected5\/state$/.test(p)?'exact':/\/(trace5|protected5\/outputs)$/.test(p)?'within':undefined);
 const withinEqualPrior=Object.fromEntries(cases.flatMap(n=>[[n+'/trace5',now369[n].trace5.sha256===old369[n].trace5.sha256],[n+'/protected5/outputs',now369[n].protected5.outputs.sha256===old369[n].protected5.outputs.sha256]]));
 const rows=r.rows.reduce((n:number,x:any)=>n+x.traceRows,0)+parts.reduce((n:number,x:any)=>n+x.traceRows,0),strict=[...r.rows,...parts].filter((x:any)=>x.positiveFormation).map((x:any)=>x.path);
 console.info('M466 correspondence',r.rows.length,parts.length,rows,r.exact.length,r.within.length,JSON.stringify(strict),JSON.stringify(withinEqualPrior));
 expect(w.correspondence466).toBeUndefined();w.correspondence466={saves:r.rows,parts,exact:r.exact,within:r.within,withinEqualPrior,traceRows:rows,strict,hashOnlyTolerance:'M325 tolerance kept save hashes only; compared on every semantic value; final saves packed',classification:r.classification};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
