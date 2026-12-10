/** M467: M330 alternatives/substitution gates on final0.186, and correspondence467 with accepted M330. */
import {groups249} from './fixtures/assembledSubstitutionCurrent';
import {nativeCarry} from './fixtures/assembledAlternativesCarry';
import {start as finalStart} from './fixtures/assembledAlternativesFinal';
import {correspondParts,correspondSave} from './fixtures/finalSaveCorrespondence';
import {it,expect,vi} from 'vitest';
import {groups,through,rec,f,uint,items,key,decode,enc,list,text,at,type Case} from './fixtures/assembledSubstitutionReplay';
import {capture,learned,hash,exact,finish,original,fullProbability} from './assembledRewardReportSet.test';
import {safe} from './assembledIntoxicationCohort.test';
import {createSubstitutionRun,restoreSubstitutionRun} from '../campaign3/dependenceSubstitutes';
import {restorePreparedCharacterRun} from '../assembled/character';
import {cachedMemory} from './fixtures/assembledMemoryFinal';
import {REWARD_PAIRED_SENSING_VERSION} from '../assembled/rewardExperience';
import {ExactRational as Q,roundEven} from '../substrate/exactMath';
import * as trace from '../substrate/trace';
import {HABIT_LEARN} from '../assembled/habit';
import {timeDomainVersion,EXTENDED_TIME_LIMIT} from '../assembled/timeDomain';
// @ts-expect-error Node evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Lossless evidence.
import {deflateSync,inflateSync,deflateRawSync} from 'node:zlib';
// @ts-expect-error Exact committed artifact bytes.
import {execFileSync} from 'node:child_process';
const file='docs/planning/ASSEMBLED_CHARACTER_M467_EVIDENCE.json',group='m330',read=(p:string)=>JSON.parse(readFileSync(p,'utf8')),accepted=read('docs/planning/ASSEMBLED_CHARACTER_M330_ALTERNATIVES_EVIDENCE.json');
const all=()=>existsSync(file)?read(file):{candidate:'0.186',plan:'1e817b41'},saved=()=>all()[group]??{};
const put=(name:string,value:unknown)=>{const w=all(),d=(w[group]??={});expect(d[name]).toBeUndefined();d[name]=value;writeFileSync(file,JSON.stringify(w,null,2)+'\n');};
const start=async(name:Case)=>{const x=await finalStart(name),a=accepted[name];expect(hash(x.b.prior.registry)).toBe(a.registry);expect(hash(x.b.d.initialState)).toBe(a.initial);expect(hash(x.b.d.orderedInputs)).toBe(a.inputs);return x;};
const compressed=(b:Uint8Array)=>({hash:hash(b),bytes:b.length,deflate:deflateSync(b).toString('base64')});
const unpack=(s:string)=>new Uint8Array(inflateSync(Uint8Array.from(atob(s),c=>c.charCodeAt(0))));
const bytes=(a:Uint8Array,b:Uint8Array)=>expect(a.length===b.length&&a.every((v,i)=>v===b[i])).toBe(true);
const quant=(s:string|null)=>{if(s===null)return null;const [n,d]=s.split('/').map(BigInt);return String(roundEven(n*1000n,d));};
const fraction=(v:string)=>{const q=Q.of(BigInt(v),1000n);return q.numerator+'/'+q.denominator;};
async function runCase(name:Case){
 const x=await start(name),withheld=['withheldLearning','withheldInformation'].includes(name),concentrated=['concentrated','knownAlternative','knownFailure','deniedInfo','absentInfo','correctedConcentrated','restoredA','withheldInformation'].includes(name);
 await through(x.run,7n);const trained=learned(x);expect(trained.map(v=>v.count)).toEqual(withheld||name==='unseenTraining'?[0,0]:concentrated?[4,0]:[2,2]);
 await through(x.run,8n);const acquired=learned(x),checkpoint=name==='bothAvailable'?compressed(x.run.save()):undefined;
 await through(x.run,11n);const probes=[9,10,11].map(t=>capture(x,t,name!=='noDemand'));
 // M467: the candidate-independent original-law control is read from M330's receipt, not rerun.
 const control=accepted[name].control;expect(control.rows.length).toBeGreaterThanOrEqual(8);
 for(const [i,p]of probes.entries()){
  const c=control.rows[i+5];expect(p.beliefs).toEqual(c.belief.map(quant));
  // Later uncoupled contest outcomes legitimately acquire different histories.
  const expectedHabit=name==='bothAvailable'&&i>0?[0,1].map(action=>{const n=2+probes.slice(0,i).filter(v=>v.chosen===action).length,den=2n**BigInt(n),v=Q.of(den-1n,den);return v.numerator+'/'+v.denominator;}):c.habit;
  expect(p.habit).toEqual(expectedHabit);expect(p.admitted).toEqual(c.admitted);if(name==='noDemand')expect(p.motive).toBe('0/1');
  if(!['bothAvailable','correctedDiversified','otherCue'].includes(name))expect(p.chosen).toBe(c.chosen);
  if(i===0)expect(fullProbability(p.probabilities)).toEqual(fullProbability(c.probabilities));
  const bases=p.signals.filter(v=>v.role===1);expect(bases.map(v=>[v.action,v.value])).toEqual(p.admitted.flatMap((a,j)=>a&&p.beliefs[j]!==null&&p.beliefs[j]!=='0'?[[j,fraction(p.beliefs[j]!)]]:[]));
  if(i===0)for(const b of bases)expect(b.supports.slice().sort()).toEqual(acquired[b.action].supports.slice().sort());
  expect(p.effects).toEqual(p.chosen<0?[]:[{action:p.chosen,status:'Applied'}]);
 }
 const draws=items(decode(x.run.snapshot().trace),'list').map(v=>rec(v,160n)).filter(v=>at(f(rec(f(v,4n),130n),2n))>=9n).flatMap(v=>items(f(v,14n),'list').map(key));
 if(name==='bothAvailable')expect(draws.length).toBeGreaterThan(0);
 const final=learned(x),native=nativeCarry(x.b,x.run);await finish(x);const observer=['deniedInfo','absentInfo'].includes(name)?compressed(safe(x.run,items(decode(x.run.snapshot().outputs),'list'))):undefined;
 put(name,{...native,trained,acquired,probes,final,control,draws,checkpoint,observer,initial:hash(x.b.d.initialState),registry:hash(x.b.s.registry),priorRegistry:hash(x.b.prior.registry),inputs:hash(x.b.d.orderedInputs),terminal:hash(x.run.save())});console.info('M467 M330 PASS',name,probes.map(p=>p.chosen).join(','),probes[0].beliefs.join(','));
}
for(const [group,names] of Object.entries(groups249))for(const name of names)it('final467 m330 '+group+' '+name,()=>runCase(name),180000);
it('final467 m330 rollback after arbitration and learning',async()=>{
 const x=await start('bothAvailable'),save=unpack(saved().bothAvailable.checkpoint.deflate),restore=async()=>cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save}));
 const control=x.run;await through(control,8n);bytes(control.save(),save);const recovered:typeof control[]=[];const receipts:any[]=[];
 for(const boundary of ['after-arbitration','after-learning']){
  const bad=await restore(),before=bad.snapshot(),write=trace.traceRecordValue;let hit=false;
  const spy=vi.spyOn(trace,'traceRecordValue').mockImplementation(v=>{
   const arbitration=typeof v.event.eventTypeId.payload!=='boolean'&&v.event.eventTypeId.payload.kind==='text'&&v.event.eventTypeId.payload.value==='event/task-arbitration';
   const learning=key(v.event.eventTypeId)===key(HABIT_LEARN)&&v.event.phase===140n&&v.statePatch.operations.some(p=>p.path.rootStateTypeId===823n);
   if(v.event.dueAt===9n&&(boundary==='after-arbitration'?arbitration:learning)){
    if(arbitration)expect(v.randomDrawRecords.length).toBeGreaterThan(0);
    else {expect(v.seamVersion).toBe(timeDomainVersion('assembled-character-general-habit/0.1-candidate',EXTENDED_TIME_LIMIT));expect(v.structuralMutationDiffs.length).toBeGreaterThan(0);}
    hit=true;throw Error('M230 '+boundary);
   }return write(v);
  });
  try{await expect(bad.settleNextInstant()).rejects.toThrow('M230 '+boundary);expect(hit).toBe(true);expect(bad.snapshot().clock).toBe(before.clock);for(const k of ['state','outputs','trace']as const)bytes(bad.snapshot()[k],before[k]);expect(()=>bad.save()).toThrow('active quiescent');}finally{spy.mockRestore();}
  recovered.push(await restore());receipts.push({boundary,rolledBack:true});console.info('M230 recovered',boundary);
 }
 let done=false;for(let n=0;n<48;n++){const more=await control.settleNextInstant();for(const r of recovered){expect(await r.settleNextInstant()).toBe(more);expect(r.snapshot().clock).toBe(control.snapshot().clock);if(more&&[9n,11n,101n].includes(control.snapshot().clock))exact(control,r);}if(!more){done=true;break;}}
 expect(done).toBe(true);expect(control.snapshot().clock).toBe(101n);expect(hash(control.save())).toBe(saved().bothAvailable.terminal);put('rollback',{receipts,checkpoint:hash(save),terminal:hash(control.save()),recovery:'public restore from unchanged pre-instant save; failed runtime remains unusable'});
},440000);


it('final467 m330 saved correspondence and full privacy',()=>{
 const d=saved(),old=read('docs/planning/ASSEMBLED_CHARACTER_M249_EVIDENCE.json'),names=Object.values(groups249).flat();expect(names).toHaveLength(11);
 for(const name of names){const v=d[name],p=old[name];expect(v.native.rules).toBe('rules/assembled-character/0.186-candidate');expect(v.native.mapping).toEqual(p.native.mapping);expect(v.initial).toBe(p.initial);expect(v.inputs).toBe(p.inputs);
  for(const field of ['trained','acquired'])expect(v[field]).toEqual(p[field]);
  for(let i=0;i<3;i++){for(const field of ['motive','beliefs','admitted'])expect(v.probes[i][field]).toEqual(p.probes[i][field]);if(name!=='bothAvailable'||i===0)expect(v.probes[i].signals).toEqual(p.probes[i].signals);}
  expect(fullProbability(v.probes[0].probabilities)).toEqual(fullProbability(p.probes[0].probabilities));
  for(const field of ['state','outputs','trace4to11']){const pack=v.native[field],raw=unpack(pack.deflate);expect(raw.length).toBe(pack.bytes);expect(hash(raw)).toBe(pack.hash);}
 }
 bytes(unpack(d.deniedInfo.observer.deflate),unpack(d.absentInfo.observer.deflate));expect(d.deniedInfo.acquired).toEqual(d.absentInfo.acquired);
 expect(d.concentrated.acquired[1].mean).toBe(null);expect(d.knownFailure.acquired[1].mean).toBe('0');expect(d.knownAlternative.acquired[1].count).toBe(0);expect(d.knownAlternative.acquired[1].mean).toBe('1000');
 for(const name of ['diversified','knownAlternative'])expect(d[name].probes.map((p:any)=>p.chosen)).toEqual([1,1,1]);
 for(const name of ['concentrated','knownFailure','noDemand','unavailable','withheldLearning','withheldInformation'])expect(d[name].probes.map((p:any)=>p.chosen)).toEqual([-1,-1,-1]);
 expect(fullProbability(d.bothAvailable.probes[0].probabilities)).toEqual(['1/2','1/2']);expect(d.rollback.receipts).toHaveLength(2);
 put('mapping330',{nativeCases:11,candidate:'0.186',source:'M249',sourceHash:hash(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M249_EVIDENCE.json')),remaining:11,privacy:true,rollback:true,classification:'Equivalent producer, first probability and evidence boundaries; later habit follows actual native choice'});
});

// M467 correspondence with accepted M330 (0.167).
it('correspondence467 final alternatives against accepted M330 0.167',()=>{
 const w=all(),now=w.m330,old=accepted,names:string[]=Object.values(groups249).flat();
 expect(Object.keys(now).sort()).toEqual([...names,'rollback','mapping330'].sort());
 const ID=new Set(['registry','priorRegistry','terminal','checkpoint','save','observer','rules','candidate']);
 const isBlock=(v:any)=>!!v&&typeof v==='object'&&(typeof v.deflateBase64==='string'||typeof v.deflate==='string');
 const strip=(v:any):any=>Array.isArray(v)?v.map(strip):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!ID.has(k)&&!isBlock(x)).map(([k,x])=>[k,strip(x)])):v;
 const unz=(b:any)=>{const x=unpack(b.deflate);expect(x.length).toBe(b.bytes);expect(hash(x)).toBe(b.hash);return x;};
 const raw=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
 const parts=[];
 for(const n of names){
  expect(old[n].native.rules).toBe('rules/assembled-character/0.167-candidate');expect(now[n].native.rules).toBe('rules/assembled-character/0.186-candidate');
  expect(strip(now[n]),'m330 '+n+' semantic values').toEqual(strip(old[n]));expect(now[n].priorRegistry,n+' prior registry').toBe(old[n].registry);
  const a=old[n].native,b=now[n].native;
  parts.push(correspondParts({state:unz(a.state),outputs:unz(a.outputs),trace:unz(a.trace4to11)},{state:unz(b.state),outputs:unz(b.outputs),trace:unz(b.trace4to11)},'m330/'+n));
 }
 expect(strip(now.rollback)).toEqual(strip(old.rollback));
 expect(old.mapping330.candidate).toBe('0.167');expect(now.mapping330.candidate).toBe('0.186');expect(strip(now.mapping330)).toEqual(strip(old.mapping330));
 const saves=[correspondSave(raw(unz(old.bothAvailable.checkpoint)),raw(unz(now.bothAvailable.checkpoint)),'m330/bothAvailable/checkpoint8')];
 const observer={deniedInfo:now.deniedInfo.observer.hash===old.deniedInfo.observer.hash,absentInfo:now.absentInfo.observer.hash===old.absentInfo.observer.hash,finalPairEqual:now.deniedInfo.observer.hash===now.absentInfo.observer.hash};
 expect(observer.finalPairEqual).toBe(true);
 const rows=[...parts,...saves].reduce((n:number,x:any)=>n+x.traceRows,0),strict=[...parts,...saves].filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=[...parts,...saves].filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M467 correspondence',parts.length,saves.length,rows,JSON.stringify(strict),JSON.stringify(order),JSON.stringify(observer));
 expect(w.correspondence467).toBeUndefined();w.correspondence467={parts,saves,traceRows:rows,strict,descriptionOrder:order,observerEqualPrior:observer,classification:'Every non-block value equal except identity hashes; native state exact (or ruled canonical description order); trace rows/outputs by the shared reader; observer views within-version.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
