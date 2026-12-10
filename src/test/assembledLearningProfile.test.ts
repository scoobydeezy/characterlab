import {it,expect} from 'vitest';
import {ExactRational as Q} from '../substrate/exactMath';
import {canonicalEncode as enc,list,text,unsigned as u,rational,typedIdentifier,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {dataItems as items} from '../campaign2/canonicalData';
import {readQ} from '../campaign2/cognitiveMath';
import {decodeCognitive as decode} from '../assembled/codecs';
import {restoreAuthoritativeState} from '../substrate/state';
import {LEARNING_PROFILE,FORMATION,compileFormation,formDisposition,appendFormation,formationValue} from '../assembled/formation';
import {practiced,interferedPractice,disusedSkill,DISUSE_PROCEDURES} from '../assembled/skill';
import {updateExpectation,appendExpectation,expectationValue} from '../assembled/performanceExpectation';
import {EXTENDED_TIME_LIMIT} from '../assembled/timeDomain';
import {scenario} from '../ui/scenario';
import {defaultSetup} from '../ui/setup';
import {defaultProfile} from '../ui/profile';
import {prepareCharacterModel,createCharacterRun,restoreCharacterRun} from '../assembled/character';
const q=(n:number,d=1)=>rational(n,d);
const declaration=(rate=1,den=8)=>list([text(LEARNING_PROFILE),list([text(FORMATION)]),list([q(rate,den),q(1,4),q(1,2),q(1,2),u(2),q(3,4)])]);
const profile=()=>compileFormation(declaration(),true)!;
it('UI6c learning coefficients preserve defaults and change actual update/fold equations',()=>{
 const defaults=compileFormation(list([text(LEARNING_PROFILE),list([text(FORMATION)]),list([q(1,8),q(1,8),q(1,4),q(1,4),u(4),q(1,2)])]),true)!;
 for(let phase=0;phase<=4;phase++){
  expect(practiced(Q.of(1n,4n),2n,phase).value).toEqual(practiced(Q.of(1n,4n),2n,phase,undefined,defaults).value);
  expect(formDisposition(Q.of(0n),Q.of(1n),phase)).toEqual(formDisposition(Q.of(0n),Q.of(1n),phase,defaults.formationRate));
  expect(updateExpectation(Q.of(1n),false,phase)).toEqual(updateExpectation(Q.of(1n),false,phase,defaults.expectationRate));
 }
 expect(practiced(Q.of(0n),0n,0,undefined,{...defaults,practiceRate:Q.of(0n)}).after.equals(Q.of(0n))).toBe(true);
 const invalid=items(declaration(),'list'),bad=[...items(invalid[2],'list')];bad[1]=q(1,2);expect(()=>compileFormation(list([invalid[0],invalid[1],list(bad)]),true)).toThrow();
 const p=profile(),fast={...p,practiceRate:Q.of(1n,4n)};
 expect(practiced(Q.of(0n),0n,0,undefined,fast).after.equals(Q.of(1n))).toBe(true);
 expect(interferedPractice(Q.of(3n,4n),1n,0,false,true,undefined,p).after.equals(Q.of(1n,4n))).toBe(true);
 const proc=typedIdentifier(1027,text('definition/procedure/test')),anchor=list([text(DISUSE_PROCEDURES),q(1,2),u(1),proc,u(0)]);
 expect(disusedSkill(anchor,proc,4n,EXTENDED_TIME_LIMIT,p).K.equals(Q.of(9n,32n))).toBe(true);
 expect(disusedSkill(anchor,proc,4n,EXTENDED_TIME_LIMIT,defaults).K.equals(Q.of(1n,4n))).toBe(true);
 const formed=appendFormation(undefined,typedIdentifier(1138,u(1)),1n,Q.of(1n),4,EXTENDED_TIME_LIMIT,p.formationRate).value;
 expect(formationValue(formed,EXTENDED_TIME_LIMIT,p.formationRate).P.equals(Q.of(1n,2n))).toBe(true);
 expect(()=>formationValue(formed,EXTENDED_TIME_LIMIT)).toThrow();
 const observation=(n:number,report:boolean)=>list([text('assembled-performance-observation/0.1'),typedIdentifier(1164,u(n)),u(n),text('task'),u(0),text('action'),report,true]);
 const first=appendExpectation(undefined,observation(1,true),4,EXTENDED_TIME_LIMIT,p.expectationRate);
 const second=appendExpectation(first,observation(2,false),4,EXTENDED_TIME_LIMIT,p.expectationRate);
 expect(expectationValue(second,EXTENDED_TIME_LIMIT,p.expectationRate).mean!.equals(Q.of(3n,4n))).toBe(true);
 expect(()=>expectationValue(second,EXTENDED_TIME_LIMIT)).toThrow();
 expect(()=>compileFormation(declaration())).toThrow();
 for(const n of [-1,2])expect(()=>compileFormation(declaration(n,1),true)).toThrow();
 console.info('UI6c: defaults exact; practice1; interference1/4; disused skill9/32; formed1/2; expectation3/4; wrong fold rates rejected.');
});
function fixture(rate:number,den:number){
 const b=scenario({...defaultSetup,profile:{...defaultProfile,executionPermitted:'1'}}),slots=[...items(decode(b.source.registry),'list')];
 slots[24]=declaration(rate,den);b.source.registry=enc(list(slots));return b;
}
// Social reports/recognition1–3, body reserve10, practice phase0/impairment0/difficulty0.
// Execution enabled in both arms. The same two actions are eligible. Seed0 fixed.
it('UI6c native practice and exact configured continuation',async()=>{
 const a=fixture(1,8),b=fixture(1,4),model=await prepareCharacterModel(a.source);
 const first=await createCharacterRun(model,a.input),second=await createCharacterRun(await prepareCharacterModel(b.source),b.input);
 for(let i=0;i<4;i++){expect(await first.settleNextInstant()).toBe(true);expect(await second.settleNextInstant()).toBe(true);}
 const skill=(r:typeof first)=>restoreAuthoritativeState(decode(r.snapshot().state)).entries().filter(e=>e.path.rootStateTypeId===785n).map(e=>readQ(items(e.value,'list')[1]));
 expect(skill(first)).toHaveLength(1);expect(skill(second)).toHaveLength(1);
 expect(skill(first)[0].equals(Q.of(1n,2n))).toBe(true);expect(skill(second)[0].equals(Q.of(1n))).toBe(true);
 const saved=second.save(),restored=await restoreCharacterRun(b.source,{initialState:b.input.initialState,orderedInputs:b.input.orderedInputs,save:saved});
 expect(restored.save()).toEqual(saved);
 expect(await restored.settleNextInstant()).toBe(await second.settleNextInstant());
 expect(restored.snapshot()).toEqual(second.snapshot());expect(restored.save()).toEqual(second.save());
 await expect(restoreCharacterRun(a.source,{initialState:a.input.initialState,orderedInputs:a.input.orderedInputs,save:saved})).rejects.toThrow();
 console.info('UI6c actual acquired skill1/2 vs1 (Ramp gain4 at phase0); configured save and next instant exact; changed coefficients rejected.');
},300000);
