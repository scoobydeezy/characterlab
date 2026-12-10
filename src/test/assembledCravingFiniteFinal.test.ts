/** M470/M471: M370/M371 craving finite matrices and admission domains on final0.186. */
import {it,expect} from 'vitest';
import {finalRelief} from './fixtures/assembledHabitFinal';
import {cravingValue,reliefSource,RELIEF,RELIEF_SOURCE,reliefPath,reliefHistory} from '../assembled/relief';
import {LAWS,createCravingRun,restoreCravingRun,type Frame} from '../campaign3/craving';
import {cravingCases} from './cravingFixtures';
import {fixture,start,originalCases,cases,items,key,decode,enc,list,text,u,signed,C,type CanonicalValue} from './fixtures/assembledCraving';
import {ExactRational as Q} from '../substrate/exactMath';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun} from '../assembled/character';
import {AuthoritativeState,restoreAuthoritativeState} from '../substrate/state';
import {comparisonAddress} from '../assembled/comparison';
import {randomAddressValue} from '../substrate/random';
import {NEED_CRITERION} from '../assembled/need';
import {typedIdentifier} from '../substrate/canonicalEncoding';
import {sid} from '../assembled/skill';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Bounded package routing, not simulation input.
const packageId=process.env.CHARACTER_MEMORY_PACKAGE==='M471'?'M471':'M470';
const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const ratio=(s:string)=>{const [a,b]=s.split('/').map(BigInt);return Q.of(a,b);},str=(v:Q|undefined)=>v===undefined?null:v.numerator+'/'+v.denominator;
const accepted370=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M370_EVIDENCE.json','utf8')),accepted371=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M371_EVIDENCE.json','utf8')),groupOf=(k:string)=>k in accepted370?'m370':'m371';
const saved=()=>Object.assign({},...['M470','M471'].map(n=>'docs/planning/ASSEMBLED_CHARACTER_'+n+'_EVIDENCE.json').filter(p=>existsSync(p)).flatMap(p=>{const w=JSON.parse(readFileSync(p,'utf8'));return [w.m370??{},w.m371??{}];}));
function put(k:string,v:unknown){expect(saved()[k]).toBeUndefined();const w=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',plan:packageId==='M470'?'8472612b':'3b6adb41'},e=(w[groupOf(k)]??={});e[k]=v;writeFileSync(file,JSON.stringify(w,null,2)+'\n');}
it('final craving finite original and native operand matrices',()=>{
 const source=JSON.parse(readFileSync('docs/planning/CRAVING_SOURCES_REV1.json','utf8')),original=cravingCases(source.packets),native=saved(),rows=[];let originalPrefixes=0,nativePrefixes=0;
 for(const [domain,roster,observer] of [['original',original,source.packets.depleted.observer],['native',originalCases,'observer/assembled-body']] as const)for(const name of cases)for(const law of LAWS){
  const frames=roster[name],run=createCravingRun(law,observer,frames),probes=[];const reports:bigint[]=[];
  for(let i=0;i<=4;i++){const save=run.save();expect(restoreCravingRun(law,observer,frames,save).save()).toEqual(save);if(domain==='original')originalPrefixes++;else nativePrefixes++;if(i===4)break;
   const frame=frames[i],body=frame.body===null?undefined:ratio(frame.body),candidate=cravingValue(body,reports,frame.cue||frame.deliberateRecall,law);
   expect(run.step()).toBe(true);const old=run.snapshot().rows[i];expect(str(candidate.expectation)).toBe(old.belief);expect(str(candidate.urge)).toBe(old.urge);expect(candidate.urge!==undefined&&candidate.urge.numerator>0n&&frame.available&&!frame.restrained).toBe(old.eligible);
   if(domain==='native'&&law==='MeanProduct'){const actual=native[name].probes[i];expect(actual.pressure).toBe(frame.body);expect(actual.urge).toBe(old.urge);expect(actual.expectation).toBe(old.belief);expect(actual.eligible).toBe(old.eligible);}
   probes.push(old);if(frame.reportVisible&&frame.report!==null)reports.push(BigInt(frame.report));
  }
  const end=run.save();expect(run.step()).toBe(false);expect(run.save()).toEqual(end);rows.push({domain,name,law,probes,save:hash(end)});
 }
 expect(originalPrefixes).toBe(300);expect(nativePrefixes).toBe(300);
 put('finite',{pass:true,source:hash(new TextEncoder().encode(readFileSync('docs/planning/CRAVING_SOURCES_REV1.json','utf8'))),originalPrefixes,nativePrefixes,rows});
});
it('final craving admission and epistemic domains',async()=>{
 for(const p of [Q.of(-1n),Q.of(2n)])expect(()=>cravingValue(p,[1n],true)).toThrow();
 expect(()=>cravingValue(Q.of(1n),[2n],true)).toThrow();
 expect(()=>reliefSource(list([text(RELIEF),true,list([u(2)]),true,false,true,false,true]))).toThrow();
 const b=finalRelief(fixture('mixed')),m=await prepareCharacterModel(b.s),rows=items(decode(b.d.orderedInputs),'list'),source=rows.slice(1).find(v=>key(items(v,'list')[2])===key(RELIEF_SOURCE))!;
 const address=(purpose:string,actor:CanonicalValue,criterion:CanonicalValue)=>randomAddressValue({causalRootId:typedIdentifier(1135,u(1)),purposeId:sid(1042,'purpose/'+purpose),drawIndex:0n,subjectBindings:[{subjectRoleId:sid(1043,'subject/actor'),subjectId:actor as ReturnType<typeof sid>},{subjectRoleId:sid(1043,'subject/action'),subjectId:b.actions[0] as ReturnType<typeof sid>},{subjectRoleId:sid(1043,'subject/task'),subjectId:criterion as ReturnType<typeof sid>}]});
 for(const purpose of ['task-reason-face','task-standing-rounding']){expect(()=>comparisonAddress(address(purpose,C,NEED_CRITERION))).not.toThrow();expect(()=>comparisonAddress(address(purpose,C,sid(1027,'foreign-criterion')))).toThrow();expect(()=>comparisonAddress(address(purpose,NEED_CRITERION,NEED_CRITERION))).toThrow();}
 expect(()=>comparisonAddress(address('value-reason-face',C,NEED_CRITERION))).toThrow();
 const overflow=enc(list([...Array.from({length:17},(_,i)=>list(items(source,'list').map((v,j)=>j===0?signed(i+1):v)))]));await expect(createCharacterRun(m,{...b.d,orderedInputs:overflow})).rejects.toThrow('capacity16');
 const duplicate=enc(list([...rows,source]));await expect(createCharacterRun(m,{...b.d,orderedInputs:duplicate})).rejects.toThrow();
 const malformed=enc(list(rows.map(v=>v===source?list(items(v,'list').map((x,i)=>i===1?u(20):x)):v)));await expect(createCharacterRun(m,{...b.d,orderedInputs:malformed})).rejects.toThrow();
 const slots=items(decode(b.s.registry),'list'),empty=slots.map((v,i)=>i===63?list([text(RELIEF),list([])]):v),noBinding=await prepareCharacterModel({...b.s,registry:enc(list(empty))});await expect(createCharacterRun(noBinding,b.d)).rejects.toThrow('relief source binding');
 const binding=items(items(slots[63],'list')[1],'list')[0],duplicateNeed=slots.map((v,i)=>i===58?list([items(v,'list')[0],list([items(binding,'list')[0]])]):v);await expect(prepareCharacterModel({...b.s,registry:enc(list(duplicateNeed))})).rejects.toThrow('duplicate unconditional Need');
 const x=await start(b);while(x.r.snapshot().clock<2n)expect(await x.r.settleNextInstant()).toBe(true);
 const path=reliefPath(C,{instruction:items(binding,'list')[0],action:b.actions[0],proposition:sid(1027,'definition/relief-outcome')}),learned=restoreAuthoritativeState(decode(x.r.snapshot().state)).read(path).value!;
 for(const mutate of [(a:CanonicalValue[])=>a.map((v,i)=>i===5?u(1):v),(a:CanonicalValue[])=>a.map((v,i)=>i===1?typedIdentifier(1115,u(0)):v)]){
  const h=items(learned,'list'),history=items(h[1],'list'),row=items(history[0],'list'),bad=list([h[0],list([list([list(mutate([...items(row[0],'list')])),row[1]]),...history.slice(1)])]);expect(()=>reliefHistory(bad,C,1000000n)).toThrow();
 }
 const badInitial=enc(new AuthoritativeState([...restoreAuthoritativeState(decode(b.d.initialState)).entries(),{path,value:learned}]).canonicalValue());await expect(createCharacterRun(m,{...b.d,initialState:badInitial})).rejects.toThrow('initial learned');
 await expect(restorePreparedCharacterRun(m,{initialState:b.d.initialState,orderedInputs:fixture('falseReports').d.orderedInputs,save:x.r.save()})).rejects.toThrow();
 put('admission',{pass:true,pressureDomain:true,binaryReports:true,needAddressAdmission:true,foreignCriterionActorValueRejected:true,acceptedReportCapacity:true,duplicateSource:true,wrongPhase:true,missingBinding:true,duplicateNeed:true,initialLearned:true,changedInputRestore:true});
},560000);
