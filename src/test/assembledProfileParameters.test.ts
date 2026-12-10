import {rational} from '../substrate/canonicalEncoding';
import {compileAssociation} from '../assembled/learnedAssociation';
import {compileAffectMemory,MEMORY_PROFILE} from '../assembled/affectMemory';
import {settleEventAssociation} from '../campaign3/eventAssociationSettlement';
import {presentationAccessibility} from '../campaign3/encodingAccessMath';
import {fixture as stressFixture} from './fixtures/assembledRegulatoryStress';
import {carryMemory} from './fixtures/assembledAffectFinal';
import {it,expect} from 'vitest';
import image from '../ui/scenario.json';
import {canonicalEncode as enc,list,text,unsigned as u,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {ExactRational as Q} from '../substrate/exactMath';
import {dataItems as items} from '../campaign2/canonicalData';
import {decodeCognitive as decode} from '../assembled/codecs';
import {AuthoritativeState,restoreAuthoritativeState} from '../substrate/state';
import {compileStress,stressTransition,stressValue,stressAnchor} from '../assembled/regulatoryStress';
import {compileReward,rewardTransition,rewardValue,rewardAnchor} from '../assembled/rewardExperience';
import {REGULATORY_PROFILE,regulatoryValue,regulatoryAnchor} from '../assembled/regulatoryProfile';
import {prepareCharacterModel,createCharacterRun,restoreCharacterRun} from '../assembled/character';
import {PROFILE_RULES,PROFILE_REGISTRY} from '../assembled/model';
const bytes=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const slots=items(decode(bytes(image.source.registry)),'list');
const wrap=(v:V,gain=1000,threshold=0,satiation=500,recovery=100)=>list([text(REGULATORY_PROFILE),v,list([gain,threshold,satiation,recovery].map(u))]);
function source(gain=1000,satiation=500,recovery=100){
 const b=carryMemory(stressFixture('risk')),registry=[...items(decode(b.s.registry),'list')];registry[54]=wrap(registry[54],gain,0,satiation,recovery);registry[57]=wrap(registry[57],gain,0,satiation,recovery);
 const source={...b.s,rulesVersion:PROFILE_RULES,registrySchemaVersion:PROFILE_REGISTRY,registry:enc(list(registry))};
 const initial=restoreAuthoritativeState(decode(b.d.initialState));
 const input={...b.d,initialState:enc(new AuthoritativeState(initial.entries().map(e=>e.path.rootStateTypeId===455n&&[2n,4n].includes(e.path.fieldId)?{...e,value:regulatoryValue(e.value,0)}:e)).canonicalValue())};return {source,input};
}

it('UI6a regulatory parameters preserve old behavior and retain satiation through recovery',()=>{
 const oldReward=compileReward(slots[57],true),oldStress=compileStress(slots[54]);
 const newReward=compileReward(wrap(slots[57],1000,0,0),true,false,false,false,false,false,true);
 const newStress=compileStress(wrap(slots[54],1000,0,0),true);
 let r=rewardValue(0n,300),nr=regulatoryValue(r,0),s=stressValue(0n,0),ns=regulatoryValue(s,0);
 for(let t=1n;t<=4n;t++){
  r=rewardTransition(r,t,oldReward,true).value;nr=rewardTransition(nr,t,newReward,true).value;
  s=stressTransition(s,t,Q.of(1n),oldStress).value;ns=stressTransition(ns,t,Q.of(1n),newStress).value;
  expect(enc(regulatoryAnchor(nr).original)).toEqual(enc(r));expect(enc(regulatoryAnchor(ns).original)).toEqual(enc(s));
 }
 const result=[];
 for(const recovery of [0,100]){
  const d=compileReward(wrap(slots[57],1000,0,500,recovery),true,false,false,false,false,false,true);
  const first=rewardTransition(regulatoryValue(rewardValue(0n,300),0),0n,d,true);
  expect(rewardAnchor(first.value).level).toBe(900);expect(regulatoryAnchor(first.value).satiation).toBe(300);
  const next=rewardTransition(first.value,2n,d,true);result.push(rewardAnchor(next.value).level);
  expect(next.quant.length).toBeGreaterThan(0);expect(regulatoryAnchor(first.value).satiation).toBe(300);
 }
 expect(result).toEqual([870,990]);
 const stress=compileStress(wrap(slots[54],1000,0,500,0),true);
 const a=stressTransition(regulatoryValue(stressValue(0n,0),0),0n,Q.of(1n),stress);
 const b=stressTransition(a.value,1n,Q.of(1n),stress);
 expect(stressAnchor(a.value).level).toBe(500);expect(regulatoryAnchor(a.value).satiation).toBe(250);
 expect(stressAnchor(b.value).level).toBe(625);
 for(const [gain,threshold]of [[0,0],[1000,1000]]){
  const d=compileStress(wrap(slots[54],gain,threshold),true);
  expect(stressAnchor(stressTransition(regulatoryValue(stressValue(0n,0),0),0n,Q.of(1n),d).value).level).toBe(0);
 }
 console.info('UI6a: repeated reward recovery 0/100 ->870/990; stress second response625; default levels byte-equivalent.');
});
it('UI6a rejects unknown profiles, out-of-domain coefficients and old-version wrappers',()=>{
 expect(()=>compileStress(wrap(slots[54]))).toThrow();
 expect(()=>compileReward(wrap(slots[57]),true)).toThrow();
 for(const bad of [1001,-1,0.5])expect(()=>compileStress(wrap(slots[54],bad),true)).toThrow();
 expect(()=>compileStress(list([text(REGULATORY_PROFILE),slots[54],list([u(1)])]),true)).toThrow();
 expect(()=>compileStress(wrap(wrap(slots[54])),true)).toThrow();
});
// One holder; two social tasks. Perception/recognition1–3, body reserve10,
// Proven M179/M445 risk source: live appraisal10, stress11. Original laws/seed; no dice claim.
it('UI6a native owner, strict starting state and exact saved continuation',async()=>{
 const a=source(),b=source(0),model=await prepareCharacterModel(a.source),run=await createCharacterRun(model,a.input);
 const muted=await createCharacterRun(await prepareCharacterModel(b.source),b.input);
 for(let i=0;run.snapshot().clock<11n;i++){expect(i).toBeLessThan(24);expect(await run.settleNextInstant()).toBe(true);expect(await muted.settleNextInstant()).toBe(true);}
 const state=(r:typeof run)=>restoreAuthoritativeState(decode(r.snapshot().state));
 const stress=(r:typeof run)=>state(r).entries().find(e=>e.path.rootStateTypeId===455n&&e.path.fieldId===2n)!.value;
 const reports=items(decode(run.snapshot().outputs),'list').filter(v=>typeof v!=='boolean'&&v.kind==='list'&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'&&v.items[0].value==='assembled-reappraisal/0.2/appraisal').map(v=>items(v,'list'));
 expect(reports.length).toBeGreaterThan(0);expect(reports.at(-1)![5]).toEqual(text('Known'));
 expect(stressAnchor(stress(run)).at).toBe(11n);
 expect(stressAnchor(stress(run)).level).toBeGreaterThan(stressAnchor(stress(muted)).level);
 expect(regulatoryAnchor(stress(run)).satiation).toBeGreaterThan(0);
 const save=run.save(),restored=await restoreCharacterRun(a.source,{initialState:a.input.initialState,orderedInputs:a.input.orderedInputs,save});
 expect(restored.save()).toEqual(save);
 expect(await restored.settleNextInstant()).toBe(await run.settleNextInstant());
 expect(restored.snapshot()).toEqual(run.snapshot());expect(restored.save()).toEqual(run.save());
 const invalid=source();invalid.input.initialState=enc(new AuthoritativeState(restoreAuthoritativeState(decode(invalid.input.initialState)).entries().map(e=>e.path.rootStateTypeId===455n&&e.path.fieldId===4n?{...e,value:regulatoryValue(regulatoryAnchor(e.value).original,1)}:e)).canonicalValue());
 await expect(createCharacterRun(model,invalid.input)).rejects.toThrow();
 await expect(prepareCharacterModel({...a.source,rulesVersion:image.source.rulesVersion,registrySchemaVersion:image.source.registrySchemaVersion})).rejects.toThrow();
 console.info('UI6a native stress '+JSON.stringify({level:stressAnchor(stress(run)).level,satiation:regulatoryAnchor(stress(run)).satiation,muted:stressAnchor(stress(muted)).level,restore:true}));
},300000);

it('UI6a memory coefficients use admitted acquisition, decay and recall equations',()=>{
 const configured=(eta:number,lambda:number)=>{
  const a=[...items(items(slots[29],'list')[2],'list')];a[2]=rational(eta,1);a[3]=rational(lambda,1);return list(a);
 };
 const off=compileAssociation(configured(0,1),true),on=compileAssociation(configured(1,1),true);
 expect(()=>compileAssociation(configured(0,1))).toThrow();
 const prior={keys:[] as string[],weights:[] as Q[][],lastUpdatedAt:0n};
 const acquire=(p:typeof on)=>settleEventAssociation({prior,now:1n,formation:[{key:'a',strength:Q.of(1n)},{key:'b',strength:Q.of(1n)}],calibration:{scale:1000n,eta:p.eta!,lambda:p.lambda!},capacity:p});
 expect(acquire(off).keys).toHaveLength(0);const learned=acquire(on);expect(learned.keys).toHaveLength(2);expect(learned.weights[0][1].equals(Q.of(1n))).toBe(true);
 const age=(lambda:Q)=>settleEventAssociation({prior:learned,now:3n,formation:[{key:'a',strength:Q.of(1n)}],calibration:{scale:1000n,eta:Q.of(0n),lambda},capacity:on});
 expect(age(Q.of(0n)).weights[0][1].equals(Q.of(1n))).toBe(true);
 expect(age(Q.of(1n)).weights[0][1].compare(Q.of(1n))).toBeLessThan(0);
 const memory=(beta:Q,lambda:Q,weight:Q)=>list([text(MEMORY_PROFILE),slots[29],list([rational(beta.numerator,beta.denominator),rational(lambda.numerator,lambda.denominator),rational(weight.numerator,weight.denominator),rational(1,1),u(1)])]);
 const c=compileAffectMemory(memory(Q.of(1n,2n),Q.of(2n),Q.of(3n)),[],8,true,true,true,true).calibration!;
 expect(presentationAccessibility([1n],3n,c.lambda,c.exponent).equals(Q.of(1n,5n))).toBe(true);
 expect(()=>compileAffectMemory(memory(Q.of(1n),Q.of(1n),Q.of(1n)),[],8,true,true,true,true)).toThrow();
 expect(()=>compileAffectMemory(memory(Q.of(1n,2n),Q.of(1n),Q.of(1n)),[],8,true,true,true)).toThrow();
 expect(()=>compileAssociation(configured(-1,1),true)).toThrow();
 console.info('UI6a memory eta0/1: no edges/two edges; admitted elapsed decay and presentation accessibility1/5.');
});
