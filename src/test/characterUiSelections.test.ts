import {it,expect} from 'vitest';
import {profiles,selectProfile,defaultSetup,freezeSetup,profileFor,situations} from '../ui/setup';
import {recordRun,restoreRecordedRun,implementation} from '../ui/execution';
import {experiment,parseExperiment,validateExperiment} from '../ui/archive';
import {scenario} from '../ui/scenario';
import {firstDifference,decisionRows} from '../ui/Comparison';

it('UI5 independent selectors, custom settings and explicit implementation admission',()=>{
 for(const p of profiles){
  const s=selectProfile({...defaultSetup,situation:'unfavorable',reportsVisible:false},p.id);
  expect(s.situation).toBe('unfavorable');expect(s.reportsVisible).toBe(false);expect(profileFor(s)?.id).toBe(p.id);
  expect(freezeSetup({...s,situation:'favorable'})).toMatchObject({...p.settings,situation:'favorable'});
 }
 expect(profileFor({...defaultSetup,reserve:'37.5'})).toBeUndefined();
 expect(()=>selectProfile(defaultSetup,'missing')).toThrow();
 expect(()=>freezeSetup({...defaultSetup,situation:'missing' as any})).toThrow();
 expect(()=>implementation('optimized')).toThrow(/unavailable/);
 expect(()=>freezeSetup({...defaultSetup,implementation:'optimized' as any})).toThrow(/unavailable/);
 const {implementation:_,situation:__,...legacy}=defaultSetup;
 const v1={format:'characterlab-experiment/1',scene:'familiar-person-ui/1',current:{setup:legacy,save:'AAAA'}};
 expect(validateExperiment(v1).current.setup).toEqual(defaultSetup);
 const v2={format:'characterlab-experiment/2',scene:'character-studio/1',current:{setup:{...defaultSetup,situation:'favorable'},save:'AAAA'}};
 expect(validateExperiment(v2).current.setup.situation).toBe('favorable');
 for(const patch of [{implementation:'optimized'},{situation:'unknown'}])expect(()=>validateExperiment({...v2,current:{...v2.current,setup:{...v2.current.setup,...patch}}})).toThrow();
 expect(()=>validateExperiment({...v2,scene:'character-studio/2'})).toThrow();
});

// Shared one-holder/two-social-task source. Body/workspace/goals shown per preset.
// Reports + rich recognition live at1–3; owned experiences1/2; decision4. Seed0.
// No changed sampled winner required, no seed or calibration search.
it('UI5 all starter profiles and evidence situations run with live decision projections',async()=>{
 const results=[];
 for(const p of profiles){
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
 for(const situation of situations.filter(s=>s.id!=='mixed')){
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
