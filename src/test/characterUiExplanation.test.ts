import {it,expect} from 'vitest';
import {recordRun} from '../ui/execution';
import {defaultSetup} from '../ui/setup';
// Social evidence1–3, reserve10, seed0; compare execution permission alone.
it('UI9 frozen response operands and linked execution preserve their distinction',async()=>{
 expect(defaultSetup.profile.executionPermitted).toBe('1');
 const off=await recordRun({...defaultSetup,profile:{...defaultSetup.profile,executionPermitted:'0'}}),on=await recordRun(defaultSetup);
 for(const r of [off,on]){const frame=r.record.frames.at(-1)!,response=frame.responses![0];expect(response.id).toBe(frame.decisions[0].id);expect(response.forecast).not.toBeNull();expect(response.appraisals.length).toBeGreaterThan(0);expect(response.candidates.length).toBeGreaterThan(0);expect(response.execution).toHaveLength(1);expect(Number(response.execution[0].requested)).toBeGreaterThan(0);}
 expect(off.record.frames.at(-1)!.responses![0].execution[0].completed).toBe('0');
 expect(Number(on.record.frames.at(-1)!.responses![0].execution[0].completed)).toBeGreaterThan(0);
 const old=JSON.stringify(on.record.frames);await on.run.settleNextInstant();expect(JSON.stringify(on.record.frames)).toBe(old);
},180000);
it('UI9 empty workspace explains no candidate without inventing knowledge',async()=>{
 const result=await recordRun({...defaultSetup,workspace:'0'}),r=result.record.frames.at(-1)!.responses![0];
 expect(r.verdict).toBe('No candidate actions');expect(r.forecast).toBeNull();expect(r.tasks).toEqual([]);expect(r.candidates).toEqual([]);expect(r.execution).toEqual([]);
},90000);
