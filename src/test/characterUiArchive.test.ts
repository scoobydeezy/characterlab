import {it,expect} from 'vitest';
import {recordRun,restoreRecordedRun} from '../ui/execution';
import {experiment,parseExperiment,toBase64,validateExperiment} from '../ui/archive';
import {defaultSetup} from '../ui/setup';
import {fromBase64} from '../ui/scenario';
import {firstDifference,decisionRows} from '../ui/Comparison';
// Same declared holder/tasks/actions and seed0; reserve10/workspace5/goals1+1.
// Person observation channel live. Only own participation changes between A/B.
it('UI4 live A/B, complete import, rebuilt history, repeat and exact queued continuation',async()=>{
 const a=await recordRun(defaultSetup),b=await recordRun({...defaultSetup,history:'witness'});
 const af=a.record.frames.at(-1)!,bf=b.record.frames.at(-1)!;
 expect(af.decisions).toHaveLength(1);expect(bf.decisions).toHaveLength(1);
 expect(af.estimate?.exact).toBe('2/3');expect(bf.estimate?.exact).toBe('2/3');
 expect([af.cooperations,bf.cooperations]).toEqual([2,0]);expect(firstDifference(a.record,b.record)).toBe(1);
 const probabilities=decisionRows(af,bf).filter(r=>r.key.startsWith('probability'));
 expect(probabilities.find(r=>r.label==='Make 1 contact probability')).toMatchObject({a:'47/72',b:'25/72',delta:'-11/36'});
 expect(probabilities.find(r=>r.label==='Make 2 contacts probability')).toMatchObject({a:'25/72',b:'47/72',delta:'+11/36'});
 const text=JSON.stringify(experiment(b.record,a.record)),parsed=parseExperiment(text);
 expect(parsed.current.setup.history).toBe('witness');expect(parsed.pinned!.setup.history).toBe('history');
 const restoredA=await restoreRecordedRun(parsed.pinned!),restoredB=await restoreRecordedRun(parsed.current);
 expect(restoredA.record).toEqual({...a.record,measurement:undefined});expect(restoredB.record).toEqual({...b.record,measurement:undefined});
 expect(firstDifference(a.record,restoredA.record)).toBeUndefined();
 expect(restoredA.run.save()).toEqual(a.run.save());expect(restoredB.run.save()).toEqual(b.run.save());
 expect(await a.run.settleNextInstant()).toBe(true);expect(await restoredA.run.settleNextInstant()).toBe(true);
 expect(restoredA.run.snapshot()).toEqual(a.run.snapshot());expect(restoredA.run.save()).toEqual(a.run.save());
 console.info('UI4 native '+JSON.stringify({archiveBytes:new TextEncoder().encode(text).length,A:{estimate:af.estimate?.exact,owned:af.cooperations},B:{estimate:bf.estimate?.exact,owned:bf.cooperations},probabilities,firstDifference:1,restoredRecordsEqual:true,continuationAt:String(a.run.snapshot().clock)}));
 // Altered settings cannot be passed off as the saved character.
 await expect(restoreRecordedRun({...parsed.current,setup:{...defaultSetup,history:'witness',reserve:'11'}})).rejects.toThrow();
 const corrupt=fromBase64(parsed.current.save);corrupt[corrupt.length-1]^=1;
 await expect(restoreRecordedRun({...parsed.current,save:toBase64(corrupt)})).rejects.toThrow();
 console.info('UI4 rejects changed S0 commitments and tampered canonical save.');
},420000);
it('UI4 rejects unsupported archives and never accepts supplied display history',()=>{
 expect(()=>parseExperiment('not json')).toThrow(/JSON/);
 const current={setup:defaultSetup,save:'AAAA'};
 const good={format:'characterlab-experiment/3',scene:'character-studio/2',current};
 expect(validateExperiment(good).current.setup).toEqual(defaultSetup);
 const precise={...defaultSetup,importanceA:'0.4'+'0'.repeat(300)};
 expect(validateExperiment({...good,current:{...current,setup:precise}}).current.setup).toEqual(precise);
 for(const patch of [{format:'future'},{scene:'different-world'},{frames:[]},{current:{...current,frames:[]}},{current:{...current,save:'bad!'}},{current:{...current,setup:{...defaultSetup,workspace:'33'}}},{current:{...current,setup:null}}])expect(()=>validateExperiment({...good,...patch})).toThrow();
});
