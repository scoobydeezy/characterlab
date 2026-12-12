import {it,expect} from 'vitest';
import {assignmentFor,changeSituation,effectiveProfile} from '../ui/tasks';
import {planBatch} from '../ui/batch';
import {selectProfile,FULL_IMPLEMENTATION} from '../ui/setup';
import {dataKey as key} from '../campaign2/canonicalData';
import {scenario} from '../ui/scenario';
import {extendedSituations} from '../ui/situations';
import {defaultSetup,situationEnd} from '../ui/setup';
import {defaultProfile} from '../ui/profile';
import {recordRun,restoreRecordedRun} from '../ui/execution';
import {prepareCharacterModel} from '../assembled/character';
import {experiment,parseExperiment} from '../ui/archive';
const metric=(r:Awaited<ReturnType<typeof recordRun>>,id:string)=>r.record.frames.at(-1)!.metrics!.find(m=>m.id===id)!.value;
// Common history, reserve 10, seed 0. Practical work does not require person evidence.
// Reward positive control gives the non-reward task zero goal importance; no forced action.
it.each(extendedSituations)('UI8 situation $id',async situation=>{
 const setup={...defaultSetup,situation:situation.id,importanceB:situation.reward?'0':'1',profile:{...defaultProfile,executionPermitted:'1'}};
 const s=scenario(setup);await prepareCharacterModel(s.source);
 const result=await recordRun(setup),frames=result.record.frames,metrics=frames.at(-1)!.metrics!;
 expect(frames).toHaveLength(situation.end);expect(frames.at(-1)!.at).toBe(situationEnd(setup));
 expect(metrics.some(m=>m.id==='sensedReserve')).toBe(true);
 expect(metrics.some(m=>m.id==='sensedSleep/0')).toBe(situation.id!=='body-check');
 const goals=assignmentFor(setup).goals;
 const first=frames.find(f=>f.at===4)!;
 const active=first.responses![0].appraisals;
 expect(active.map(t=>t.task)).toEqual(expect.arrayContaining(goals.map(g=>g.name)));
 expect(active.filter(t=>goals.some(g=>g.name===t.task)).every(t=>!t.status.includes('Unavailable'))).toBe(true);
 const decisions=frames.flatMap(f=>f.decisions);
 expect(decisions.length).toBeGreaterThan(0);
 expect(decisions[0].options.every(o=>goals.some(g=>g.action===o.action))).toBe(true);
 expect(decisions[0].reasons.some(r=>goals.some(g=>g.name===r.task))).toBe(true);
 if(situation.id==='demanding-work'){
   expect(decisions[0].options.map(o=>o.action).sort()).toEqual(['Fit 1 part','Process 2 parts']);
   expect(active.find(t=>t.task==='Meet the tolerance')!.distance).toBe('3/2');
   expect(metric(result,'practices')).toBe('2');
 }
 if(situation.id==='body-check')expect(Number(metric(result,'reserve').split('/')[0])).toBeGreaterThan(2);
 const summary={id:situation.id,choices:frames.flatMap(f=>f.decisions).map(d=>({at:d.at,chosen:d.chosen,options:d.options.map(o=>[o.action,o.probability.exact])})),
  metrics:metrics.map(m=>[m.id,m.value,m.at]),maxReward:Math.max(...frames.map(f=>Number(f.metrics!.find(m=>m.id==='reward')!.value))),maxBurden:Math.max(...frames.map(f=>Number(f.metrics!.find(m=>m.id==='burden')!.value)))};
 console.info('UI8 situation '+JSON.stringify(summary));
 if(situation.reward){expect(summary.maxReward).toBeGreaterThan(300);expect(summary.maxBurden).toBe(300);expect(Number(metric(result,'practices'))).toBeGreaterThan(0);}
 if(situation.id==='late-shift')expect(metric(result,'sleepDebt')).toBe('800');
 if(situation.id==='rest-break')expect(metric(result,'sleepDebt')).toBe('500');
},180000);
it('UI16 mixed reports keep live social tasks and the original control probabilities',async()=>{
 const {record}=await recordRun(defaultSetup);
 const f=record.frames.at(-1)!;
 expect(f.estimate?.exact).toBe('2/3');
 expect(f.responses![0].tasks).toEqual(expect.arrayContaining(['Seek cooperation','Check for conflict']));
 expect(f.decisions[0].options.find(o=>o.action==='Make 1 contact')?.probability.exact).toBe('47/72');
 expect(()=>scenario({...defaultSetup,taskEdits:{firstDelay:'1'}})).toThrow(/immediately/);
},120000);
it('UI8 new situation archive repeats and continues exactly',async()=>{
 const result=await recordRun({...defaultSetup,situation:'rest-break',taskEdits:{taskBMinimum:'7.5'},profile:{...defaultProfile,executionPermitted:'1'}});
 const restored=await restoreRecordedRun(parseExperiment(JSON.stringify(experiment(result.record))).current);
 expect(restored.record.frames).toEqual(result.record.frames);expect(restored.run.save()).toEqual(result.run.save());
 expect(await restored.run.settleNextInstant()).toBe(await result.run.settleNextInstant());expect(restored.run.save()).toEqual(result.run.save());
},300000);

it('UI16 task identity, controlled pairs, editable targets, batch and old archives', async()=>{
 const work=changeSituation(defaultSetup,'demanding-work'), source=scenario(work);
 const social=scenario(), socialKey=key(social.bindings.taskA);
 expect(key(source.bindings.taskA)).not.toBe(socialKey);
 expect(key(scenario(changeSituation(work,'unfavorable')).bindings.taskA)).toBe(socialKey);
 const taskKeys=extendedSituations.map(s=>key(scenario(changeSituation(work,s.id)).bindings.taskA));
 expect(new Set(taskKeys).size).toBe(4);
 expect(taskKeys[2]).toBe(taskKeys[3]);
 const edited={...work,taskEdits:{taskAMinimum:'4',taskAMaximum:'6'}};
 expect(scenario(edited).source.registry).not.toEqual(source.source.registry);
 expect(effectiveProfile(selectProfile(work,'perfectionist')).taskAMinimum).toBe('4.8');
 const plans=planBatch(edited,['current'],['current','body-check'],'0',4);
 expect(effectiveProfile(plans[0].setup).taskAMinimum).toBe('4');
 expect(plans[1].setup.taskEdits).toBeUndefined();
 const old=parseExperiment(JSON.stringify({format:'characterlab-experiment/4',scene:'character-studio/2',current:{setup:work,options:{seed:'0',steps:4},save:'AAAA'}}));
 expect(scenario(old.current.setup).source).toEqual(social.source);
 expect(parseExperiment(JSON.stringify(old)).current.setup.legacyTasks).toBe(true);
 await prepareCharacterModel(scenario({...work,implementation:FULL_IMPLEMENTATION}).source);
},60000);
it('UI16 work remains live without person reports, unlike the social preparation',async()=>{
 const setup={...defaultSetup,situation:'demanding-work' as const,reportsVisible:false};
 const {record}=await recordRun(setup,undefined,{steps:4,seed:'0'});
 const f=record.frames.at(-1)!;
 expect(f.estimate).toBeNull();
 expect(f.decisions[0].options.length).toBeGreaterThan(0);
 expect(f.decisions[0].reasons.some(r=>r.task==='Fill the quota'||r.task==='Meet the tolerance')).toBe(true);
},120000);
