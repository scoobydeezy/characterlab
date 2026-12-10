import {it,expect} from 'vitest';
import {profiles,selectProfile,defaultSetup,situations,freezeSetup,FULL_IMPLEMENTATION} from '../ui/setup';
import {needsSuccessor,parseProfileNumber} from '../ui/profile';
import {scenario} from '../ui/scenario';
import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {recordRun} from '../ui/execution';
import {experiment,parseExperiment} from '../ui/archive';
const varied=profiles.filter(p=>p.recommended);
it('UI8 every profile and situation enters the same public model',async()=>{
 expect(varied).toHaveLength(10);expect(situations).toHaveLength(8);
 for(const p of profiles)for(const situation of situations){
  const setup=freezeSetup({...selectProfile(defaultSetup,p.id),situation:situation.id});
  const s=scenario(setup),model=await prepareCharacterModel(s.source),run=await createCharacterRun(model,s.input);
  expect(run.snapshot().clock,p.id+'/'+situation.id).toBe(0n);
  if(needsSuccessor(p.settings.profile))expect(()=>freezeSetup({...setup,implementation:FULL_IMPLEMENTATION})).toThrow(/configurable/);
 }
 console.info('UI8 admitted '+profiles.length*situations.length+' preset/situation combinations.');
},300000);
// Every arm uses the same ordinary social task declarations/report channel. New
// profiles enable execution; physiology and biography are stated in each preset.
// Situation supplies body/readiness/practice/reward evidence, never learned S0.
// Seed0 fixed. Compare live metrics/probabilities, not unmatched sampled winners.
it('UI8 varied characters produce live physiological and learned outcomes',async()=>{
 const summaries:any[]=[];
 for(const p of varied){
  const setup={...selectProfile(defaultSetup,p.id),situation:p.recommended!};
  const result=await recordRun(setup),frames=result.record.frames,last=frames.at(-1)!;
  expect(frames.length,p.id).toBe(situations.find(s=>s.id===setup.situation)!.end);
  expect(frames.some(f=>f.metrics?.some(m=>m.id==='sensedReserve')),p.id).toBe(true);
  expect(parseExperiment(JSON.stringify(experiment(result.record))).current.setup).toEqual(setup);
  const summary={id:p.id,situation:setup.situation,settings:p.settings,metrics:last.metrics,
   choices:frames.flatMap(f=>f.decisions).map(d=>({at:d.at,chosen:d.chosen,options:d.options.map(o=>({action:o.action,probability:o.probability.exact}))})),
   peaks:Object.fromEntries(['stress','reward','satiation','burden'].map(id=>[id,Math.max(...frames.map(f=>Number(f.metrics!.find(m=>m.id===id)!.value)))]))};
  summaries.push(summary);console.info('UI8 profile '+JSON.stringify(summary));
 }
 const find=(id:string)=>summaries.find(s=>s.id===id),value=(id:string,metric:string)=>find(id).metrics.find((m:any)=>m.id===metric)?.value;
 const interval=(id:string)=>value(id,'sensedReserve').split(' – ').map(parseProfileNumber);
 expect(interval('health-worried')[1].compare(parseProfileNumber(value('health-worried','reserve')))).toBeLessThan(0);
 const calm=interval('calm'),physical=parseProfileNumber(value('calm','reserve'));
 expect(calm[0].compare(physical)).toBeLessThanOrEqual(0);expect(calm[1].compare(physical)).toBeGreaterThanOrEqual(0);
 expect(find('reward-driven').peaks.burden).toBe(300);expect(find('abstainer').peaks.burden).toBe(300);
 expect(Number(value('reward-driven','burden'))).toBeGreaterThan(Number(value('abstainer','burden')));
 for(const id of ['fast-learner','distracted-learner'])expect(Number(value(id,'practices')),id).toBeGreaterThan(0);
 const skill=(id:string)=>find(id).metrics.filter((m:any)=>m.id.startsWith('skill/')).map((m:any)=>parseProfileNumber(m.value)).reduce((a:any,b:any)=>a.add(b));
 expect(skill('fast-learner').compare(skill('distracted-learner'))).toBeGreaterThan(0);
 // Satiation can remain absent if the character never executes the rewarding
 // action. Record that mechanistic boundary; do not invent a reward history.
},580000);

it('UI8 compatible presets also admit under the retained reference implementation',async()=>{
 let count=0;for(const p of profiles.filter(p=>!needsSuccessor(p.settings.profile)))for(const situation of situations){
  const setup=freezeSetup({...selectProfile(defaultSetup,p.id),implementation:FULL_IMPLEMENTATION,situation:situation.id});
  const s=scenario(setup),model=await prepareCharacterModel(s.source),run=await createCharacterRun(model,s.input);
  expect(run.snapshot().clock,p.id+'/'+situation.id).toBe(0n);count++;
 }
 console.info('UI8 admitted '+count+' compatible reference combinations.');
},300000);
