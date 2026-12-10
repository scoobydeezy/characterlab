import {it,expect} from 'vitest';
import {scenario} from '../ui/scenario';
import {extendedSituations} from '../ui/situations';
import {defaultSetup,situationEnd} from '../ui/setup';
import {defaultProfile} from '../ui/profile';
import {recordRun,restoreRecordedRun} from '../ui/execution';
import {prepareCharacterModel} from '../assembled/character';
import {experiment,parseExperiment} from '../ui/archive';
const metric=(r:Awaited<ReturnType<typeof recordRun>>,id:string)=>r.record.frames.at(-1)!.metrics!.find(m=>m.id===id)!.value;
// Existing social histories/channels, reserve10, seed0. Enable ordinary execution.
// Reward positive control gives the non-reward task zero goal importance; no forced action.
it.each(extendedSituations)('UI8 situation $id',async situation=>{
 const setup={...defaultSetup,situation:situation.id,importanceB:situation.reward?'0':'1',profile:{...defaultProfile,executionPermitted:'1'}};
 const s=scenario(setup);await prepareCharacterModel(s.source);
 const result=await recordRun(setup),frames=result.record.frames,metrics=frames.at(-1)!.metrics!;
 expect(frames).toHaveLength(situation.end);expect(frames.at(-1)!.at).toBe(situationEnd(setup));
 expect(metrics.some(m=>m.id==='sensedReserve')).toBe(true);
 expect(metrics.some(m=>m.id==='sensedSleep/0')).toBe(situation.id!=='body-check');
 const summary={id:situation.id,choices:frames.flatMap(f=>f.decisions).map(d=>({at:d.at,chosen:d.chosen,options:d.options.map(o=>[o.action,o.probability.exact])})),
  metrics:metrics.map(m=>[m.id,m.value,m.at]),maxReward:Math.max(...frames.map(f=>Number(f.metrics!.find(m=>m.id==='reward')!.value))),maxBurden:Math.max(...frames.map(f=>Number(f.metrics!.find(m=>m.id==='burden')!.value)))};
 console.info('UI8 situation '+JSON.stringify(summary));
 if(situation.reward){expect(summary.maxReward).toBeGreaterThan(300);expect(summary.maxBurden).toBe(300);expect(Number(metric(result,'practices'))).toBeGreaterThan(0);}
 if(situation.id==='late-shift')expect(metric(result,'sleepDebt')).toBe('800');
 if(situation.id==='rest-break')expect(metric(result,'sleepDebt')).toBe('500');
},180000);
it('UI8 new situation archive repeats and continues exactly',async()=>{
 const result=await recordRun({...defaultSetup,situation:'rest-break',profile:{...defaultProfile,executionPermitted:'1'}});
 const restored=await restoreRecordedRun(parseExperiment(JSON.stringify(experiment(result.record))).current);
 expect(restored.record.frames).toEqual(result.record.frames);expect(restored.run.save()).toEqual(result.run.save());
 expect(await restored.run.settleNextInstant()).toBe(await result.run.settleNextInstant());expect(restored.run.save()).toEqual(result.run.save());
},300000);
