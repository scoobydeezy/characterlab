import image from '../ui/scenario.json';
import {changedProfile,defaultProfile,profileFields,profileErrors,parseProfileNumber} from '../ui/profile';
import {setupRows} from '../ui/Comparison';
import {fromBase64} from '../ui/scenario';
import {ExactRational as Q} from '../substrate/exactMath';
import {restoreAuthoritativeState} from '../substrate/state';
import {decodeCognitive as decode} from '../assembled/codecs';
import {dataRecord as record,dataField as field} from '../campaign2/canonicalData';
import {readQ} from '../campaign2/cognitiveMath';
import {it,expect} from 'vitest';
import {profiles,selectProfile,defaultSetup,freezeSetup,profileFor,situations,FULL_IMPLEMENTATION,PROFILE_IMPLEMENTATION} from '../ui/setup';
import {recordRun,restoreRecordedRun,implementation} from '../ui/execution';
import {experiment,parseExperiment,validateExperiment} from '../ui/archive';
import {scenario} from '../ui/scenario';
import {firstDifference,decisionRows} from '../ui/Comparison';

it('UI5 independent selectors, custom settings and explicit implementation admission',()=>{
 for(const p of profiles){
  const s=selectProfile({...defaultSetup,situation:'unfavorable',reportsVisible:false},p.id);
  expect(s.situation).toBe('unfavorable');expect(s.reportsVisible).toBe(true);expect(profileFor(s)?.id).toBe(p.id);
  expect(freezeSetup({...s,situation:'favorable'})).toMatchObject({...p.settings,situation:'favorable'});
 }
 expect(profileFor({...defaultSetup,reserve:'37.5'})).toBeUndefined();
 expect(()=>selectProfile(defaultSetup,'missing')).toThrow();
 expect(()=>freezeSetup({...defaultSetup,situation:'missing' as any})).toThrow();
 expect(()=>implementation('optimized')).toThrow(/unavailable/);
 expect(()=>freezeSetup({...defaultSetup,implementation:'optimized' as any})).toThrow(/unavailable/);
 const {implementation:_,situation:__,profile:___,...legacy}=defaultSetup;
 const v1={format:'characterlab-experiment/1',scene:'familiar-person-ui/1',current:{setup:legacy,save:'AAAA'}};
 expect(validateExperiment(v1).current.setup).toEqual({...defaultSetup,implementation:FULL_IMPLEMENTATION,profile:defaultProfile});
 const v2={format:'characterlab-experiment/2',scene:'character-studio/1',current:{setup:{...legacy,implementation:FULL_IMPLEMENTATION,situation:'favorable'},save:'AAAA'}};
 expect(validateExperiment(v2).current.setup.situation).toBe('favorable');
 for(const patch of [{implementation:'optimized'},{situation:'unknown'}])expect(()=>validateExperiment({...v2,current:{...v2.current,setup:{...v2.current.setup,...patch}}})).toThrow();
 expect(()=>validateExperiment({...v2,scene:'character-studio/2'})).toThrow();
});

// Shared one-holder/two-social-task source. Body/workspace/goals shown per preset.
// Reports + rich recognition live at1–3; owned experiences1/2; decision4. Seed0.
// No changed sampled winner required, no seed or calibration search.
it('UI5 all starter profiles and evidence situations run with live decision projections',async()=>{
 const results=[];
 for(const p of profiles.filter(p=>['control','observer','first','second','breach'].includes(p.id))){
  const setup=selectProfile(defaultSetup,p.id),result=await recordRun(setup),last=result.record.frames.at(-1)!;
  expect(last.decisions).toHaveLength(1);expect(last.decisions[0].options.length).toBeGreaterThan(0);
  expect(last.estimate?.exact).toBe('2/3');
  expect(last.cooperations).toBe(p.id==='breach'?1:p.settings.history==='witness'?0:2);
  if(p.id==='breach')expect(result.record.frames.flatMap(f=>f.events).some(e=>e.text.includes('breach'))).toBe(true);
  const make1=last.decisions[0].options.find(o=>o.action==='Make 1 contact')!;
  if(p.id==='control')expect(make1.probability.exact).toBe('47/72');
  if(p.id==='observer')expect(make1.probability.exact).toBe('25/72');
  results.push({profile:p.id,situation:setup.situation,estimate:last.estimate?.exact,owned:last.cooperations,options:last.decisions[0].options});
 }
 let favorable:Awaited<ReturnType<typeof recordRun>>|undefined;
 for(const situation of situations.filter(s=>['favorable','unfavorable'].includes(s.id))){
  const setup={...defaultSetup,situation:situation.id},result=await recordRun(setup),last=result.record.frames.at(-1)!;
  expect(scenario(setup).source).toEqual(scenario().source);
  expect(last.decisions).toHaveLength(1);expect(last.estimate?.exact).toBe(situation.id==='favorable'?'1/1':'0/1');
  expect(last.reports).toBe(3);expect(last.cooperations).toBe(2);
  if(situation.id==='favorable')favorable=result;
  results.push({profile:'control',situation:situation.id,estimate:last.estimate?.exact,owned:last.cooperations,options:last.decisions[0].options});
 }
 console.info('UI5 native selections '+JSON.stringify(results));
 const saved=parseExperiment(JSON.stringify(experiment(favorable!.record)));
 const restored=await restoreRecordedRun(saved.current);
 expect(restored.record.save).toBe(favorable!.record.save);
 expect(restored.record.frames).toEqual(favorable!.record.frames);
 expect(restored.record.measurement).toBeUndefined();
 expect(firstDifference(restored.record,favorable!.record)).toBeUndefined();
 expect(await favorable!.run.settleNextInstant()).toBe(true);expect(await restored.run.settleNextInstant()).toBe(true);
 expect(restored.run.snapshot()).toEqual(favorable!.run.snapshot());expect(restored.run.save()).toEqual(favorable!.run.save());
 const hidden=await recordRun({...selectProfile(defaultSetup,'breach'),situation:'unfavorable',reportsVisible:false});
 const hf=hidden.record.frames.at(-1)!;expect(hf.estimate).toBeNull();expect(hf.cooperations).toBe(0);
 expect(hidden.record.frames.flatMap(f=>f.evidence)).toHaveLength(0);
 console.info('UI5 nondefault archive/repeat/continuation and hidden-evidence boundary passed.');
},600000);

it('UI6 profile domains, exact binding, migration and detached drafts',()=>{
 expect(profileFields.length).toBe(85);expect(profileErrors(defaultProfile)).toEqual({});
 for(const f of profileFields){
  const below=parseProfileNumber(f.min).subtract(Q.of(1n));
  expect(Object.keys(profileErrors({...defaultProfile,[f.id]:below.numerator+'/'+below.denominator})).length,f.id).toBeGreaterThan(0);
  if(f.max){const above=parseProfileNumber(f.max).add(Q.of(1n));expect(Object.keys(profileErrors({...defaultProfile,[f.id]:String(above.numerator)})).length,f.id).toBeGreaterThan(0);}
 }
 for(const patch of [{capacity:'20'},{band:'3'},{rewardResolution:'3'},{associationNodes:'2'},{retrievalSpread:'1'},{taskAFrom:'60'},{stressGain:'1/2'},{unknown:'1'}] as Record<string,string>[])expect(Object.keys(profileErrors({...defaultProfile,...patch})).length).toBeGreaterThan(0);
 expect(profileErrors({...defaultProfile,concernGain:'1/3',associationGain:'3/2'})).toEqual({});
 const mutable={...defaultSetup,profile:{...defaultSetup.profile,stressGain:'500'}},frozen=freezeSetup(mutable);mutable.profile.stressGain='900';expect(frozen.profile.stressGain).toBe('500');expect(Object.isFrozen(frozen.profile)).toBe(true);
 expect(profileFor(frozen)).toBeUndefined();expect(selectProfile(frozen,'control').profile).toEqual(defaultSetup.profile);
 const original=scenario({...defaultSetup,implementation:FULL_IMPLEMENTATION,profile:defaultProfile});
 for(const k of ['content','registry','parameters']as const)expect(original.source[k]).toEqual(fromBase64(image.source[k]));
 for(const k of ['initialState','orderedInputs','runSeed']as const)expect(original.input[k]).toEqual(fromBase64(image.input[k]));
 const v3={format:'characterlab-experiment/3',scene:'character-studio/2',current:{setup:frozen,save:'AAAA'}};
 expect(validateExperiment(v3).current.setup).toEqual(frozen);
 expect(()=>validateExperiment({...v3,current:{setup:{...frozen,profile:{...frozen.profile,unknown:'1'}},save:'AAAA'}})).toThrow();
 expect(()=>freezeSetup({...frozen,implementation:FULL_IMPLEMENTATION})).toThrow(/configurable/);
 expect(setupRows(defaultSetup,frozen).filter(x=>x.a!==x.b).map(x=>x.label)).toEqual(['Stress & reward · Stress response gain']);
});
// Social tasks and person evidence1–3; reserve10, no passive drain in edited arm;
// actual action effects20, same two actions/seed0. No new sampled-choice claim.
it('UI6 configured profile runs, changes physical state and restores every profile value',async()=>{
 const legacy=await recordRun({...defaultSetup,implementation:FULL_IMPLEMENTATION});
 expect(legacy.record.frames.at(-1)!.decisions[0].options.find(o=>o.action==='Make 1 contact')!.probability.exact).toBe('47/72');
 const profile={...defaultProfile,practiceRate:'0.25',expectationRate:'0.25',formationRate:'0.5',interferenceLoss:'0.1',disuseInterval:'2',disuseRetention:'0.75',toleranceCeiling:'20',exposureCeiling:'20',threatSeverity:'0.75',evidenceWeight0:'0.5',evidenceWeight1:'0.25',executionPermitted:'1',outcomesPermitted:'1',drain:'0',firstGain:'20',secondGain:'20',waterGain:'20',stressGain:'500',stressSatiationGain:'500',stressSatiationRecovery:'20',rewardSatiationGain:'500',associationGain:'0.5',associationDecay:'0.25',retrievalSpread:'0.25',presentationDecay:'0.5',retrievalBase:'0.8',retrievalAffect:'1.5',retrievalExponent:'2',encodingSlots:'2',concernGain:'0.5',motivePressure:'0.75'};
 const configured=await recordRun({...defaultSetup,profile});
 expect(configured.record.frames.at(-1)!.decisions).toHaveLength(1);
 const physical=(r:typeof configured)=>{const e=restoreAuthoritativeState(decode(r.run.snapshot().state)).entries().find(e=>e.path.rootStateTypeId===455n&&e.path.fieldId===1n)!;return readQ(field(record(e.value,454n),1n));};
 expect(physical(configured).compare(physical(legacy))).toBeGreaterThan(0);
 expect(physical(configured).equals(Q.of(30n))).toBe(true);
 const archive=parseExperiment(JSON.stringify(experiment(configured.record,legacy.record)));
 expect(archive.current.setup.profile).toEqual(profile);expect(archive.pinned!.setup.implementation).toBe(FULL_IMPLEMENTATION);
 const restored=await restoreRecordedRun(archive.current);
 expect(restored.record.save).toBe(configured.record.save);expect(restored.record.frames).toEqual(configured.record.frames);
 expect(await restored.run.settleNextInstant()).toBe(await configured.run.settleNextInstant());
 expect(restored.run.save()).toEqual(configured.run.save());
 console.info('UI6 public profile: 85 values, reference47/72, actual reserve30 vs legacy, v3 restore/continuation exact.');
},300000);

it('UI7 every preset is exactly reproducible through editable settings',()=>{
 for(const p of profiles){
  const selected=selectProfile({...defaultSetup,implementation:PROFILE_IMPLEMENTATION,situation:'unfavorable',reportsVisible:false,profile:{...defaultProfile,stressGain:'500'}},p.id);
  expect(selected.implementation).toBe(PROFILE_IMPLEMENTATION);expect(selected.situation).toBe('unfavorable');
  expect(selected.reportsVisible).toBe(true);expect(profileFor(selected)?.id).toBe(p.id);
  expect(Object.isFrozen(p.settings)).toBe(true);expect(Object.isFrozen(p.settings.profile)).toBe(true);
  const manual={...defaultSetup,implementation:PROFILE_IMPLEMENTATION,situation:'unfavorable' as const,
   reserve:p.settings.reserve,workspace:p.settings.workspace,importanceA:p.settings.importanceA,importanceB:p.settings.importanceB,
   history:p.settings.history,reportsVisible:p.settings.reportsVisible,
   profile:Object.fromEntries(profileFields.map(f=>[f.id,p.settings.profile[f.id]]))};
  expect(freezeSetup(manual)).toEqual(selected);
  expect(scenario(manual)).toEqual(scenario(selected));
  const equivalent={...manual,reserve:manual.reserve+'.0',workspace:manual.workspace+'.0',importanceA:manual.importanceA+'0'.repeat(manual.importanceA.includes('.')?1:0)+(manual.importanceA.includes('.')?'':'.0'),
   profile:Object.fromEntries(profileFields.map(f=>{const q=parseProfileNumber(manual.profile[f.id]);return [f.id,q.numerator+'/'+q.denominator];}))};
  expect(profileFor(equivalent)?.id).toBe(p.id);expect(changedProfile(equivalent.profile)).toEqual(changedProfile(manual.profile));
  expect(profileFor({...manual,reportsVisible:false})).toBeUndefined();
  for(const f of profileFields){
   const q=parseProfileNumber(manual.profile[f.id]).add(Q.of(1n));
   expect(profileFor({...manual,profile:{...manual.profile,[f.id]:q.numerator+'/'+q.denominator}}),p.id+': '+f.id).toBeUndefined();
  }
  for(const k of ['reserve','workspace','importanceA','importanceB']as const){
   expect(profileFor({...manual,[k]:'0.123456'}),p.id+': '+k).toBeUndefined();
  }
  expect(profileFor({...manual,reserve:''})).toBeUndefined();
  expect(profileFor({...manual,profile:{...manual.profile,stressGain:'oops'}})).toBeUndefined();
  expect(profileFor({...manual,profile:{...manual.profile}})?.id).toBe(p.id);
 }
 expect(profileFor({...defaultSetup,history:'witness'})?.id).toBe('observer');
 expect(profileFor({...defaultSetup,history:'breach'})?.id).toBe('breach');
});
