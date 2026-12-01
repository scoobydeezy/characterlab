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
import {deflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M369_EVIDENCE.json';
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const saved=()=>JSON.parse(readFileSync(file,'utf8'));
function put(k:string,v:unknown){const e=existsSync(file)?saved():{candidate:'0.167',production:'133043a5',plan:'9a2b8723'};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');}
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;
let active:X|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const s=active.r.snapshot();put('failed-'+Object.keys(existsSync(file)?saved():{}).filter(k=>k.startsWith('failed-')).length,{name:active.b.name,test:task.name,state:pack(s.state),trace:pack(s.trace),outputs:pack(s.outputs),clock:String(s.clock)});}active=undefined;});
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
it.each(CASES.map(v=>v.name))('absence369 %s',async name=>{
 const x=await start(fixture(name));active=x;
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
 put(name,{terminalAssessment,registry:hash(x.b.s.registry),initial:hash(x.b.d.initialState),inputs:hash(x.b.d.orderedInputs),probes,patches:patches.length,trace5:pack(enc(list(trace))),protected5,save3:pack(save3!),at5,terminal:pack(x.r.save()),restored:!!restored});
 console.info('M369 PASS',name,JSON.stringify(probes[4]));
},560000);
it('absence369 repeat',async()=>{
 const x=await start(fixture('acquiredAbsent'));active=x;for(let n=0;x.r.snapshot().clock<3n;n++){expect(n).toBeLessThan(128);expect(await step(x.r)).toBe(true);}expect(hash(x.r.save())).toBe(saved().acquiredAbsent.save3.sha256);await finish(x.r);expect(hash(x.r.save())).toBe(saved().acquiredAbsent.terminal.sha256);put('repeat',{pass:true});
},560000);
it('absence369 finite and comparisons',()=>{
 let checks=0;for(const law of LAWS)for(let d=0;d<=10;d++)for(let x=40;x<=60;x++)for(let s=0;s<=10;s++){
  const v=absenceResponse(law,BigInt(d),Q.of(BigInt(x)),Q.of(BigInt(s))),gap=Math.max(0,50+(law==='FixedReference'?0:d)-x-s);
  expect(v.gap.equals(Q.of(BigInt(gap)))).toBe(true);expect(v.response.equals(Q.of(BigInt(Math.max(0,gap-(law==='ThresholdGap'?2:0))),10n))).toBe(true);checks++;
 }
 for(const [d,x,s] of [[-1,50,0],[11,50,0],[0,39,0],[0,61,0],[0,50,-1],[0,50,11]])expect(()=>absenceResponse('LinearGap',BigInt(d),Q.of(BigInt(x)),Q.of(BigInt(s)))).toThrow();
 const e=saved();for(const c of CASES){expect(e[c.name].probes).toHaveLength(5);expect(e[c.name].registry).toBe(e.acquiredAbsent.registry);}
 expect(e.otherLeaves.probes).toEqual(e.acquiredAbsent.probes);
 for(const k of ['state','outputs'])expect(e.acquiredAbsent.protected5[k].sha256).toBe(e.naiveAbsent.protected5[k].sha256);
 expect(e.acquiredAbsent.restored&&e.otherLeaves.restored&&e.repeat.pass).toBe(true);
 put('comparison',{pass:true,finiteChecks:checks,domainRejects:6,originalCaseLawPrefixes:135,privacy:true,restores:['acquiredAbsent','otherLeaves'],repeat:true});
});

// Complete native prefix restore coverage, including housekeeping and terminal.
it('absence369 all-prefix continuation',async()=>{
 const receipt=[];
 for(const c of CASES){const x=await start(fixture(c.name));active=x;const entries=items(items(decode(x.b.s.registry),'list')[0],'set').filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n).map(v=>dataRecord(v,171n)),entry=entries.find(e=>key(f(e,1n))===key(typedIdentifier(1029,text('variable/fixture-regulation'))))!;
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
