import {it,expect,vi} from 'vitest';
import {planBatch,validateBatch,type BatchRow} from '../ui/batch';
import {runBatch} from '../ui/batchRunner';
import {BatchSession,initialBatch,type BatchState} from '../ui/batchSession';
import {defaultSetup} from '../ui/setup';
import type {RunRecord} from '../ui/archive';
import {firstDivergence} from '../ui/Comparison';
const record=():RunRecord=>({setup:defaultSetup,save:'AAAA',fingerprint:'x',frames:[{at:1,evidence:[],events:[],estimate:null,reports:0,cooperations:0,decisions:[]}]});
it('UI11 bounds and freezes the complete run matrix',()=>{
 const draft={...defaultSetup,profile:{...defaultSetup.profile}},plan=planBatch(draft,['current','observer'],['current'],'0,1',4);
 draft.profile.executionPermitted='0';expect(plan).toHaveLength(4);expect(plan[0].setup.profile.executionPermitted).toBe('1');
 expect(()=>planBatch(draft,['current','observer'],['mixed','rest-break'],'0,1',4)).toThrow(/six/);
 expect(()=>planBatch(draft,['current'],['mixed'],'0,00',4)).toThrow(/distinct/);
 expect(()=>planBatch(draft,['current'],['mixed'],'1,2,3',24)).toThrow(/48/);
 expect(()=>planBatch(draft,['current'],['missing'],'0',4)).toThrow(/Unknown situation/);
 expect(()=>validateBatch([])).toThrow();
});
it('UI11 serial execution publishes only completed runs and stops on failure',async()=>{
 let active=0,max=0,called=0;const rows:BatchRow[]=[],plan=planBatch(defaultSetup,['current'],['current'],'0,1,2',4);
 await expect(runBatch(plan,r=>rows.push(r),async()=>{called++;active++;max=Math.max(max,active);await Promise.resolve();active--;if(called===2)throw Error('failure');return record();})).rejects.toThrow('failure');
 expect(max).toBe(1);expect(called).toBe(2);expect(rows).toHaveLength(1);expect(rows[0].index).toBe(0);
});
it('UI11 cancelled, failed and timed-out sets retain completed rows and ignore stale output',()=>{
 class W{static all:W[]=[];onmessage?:(e:{data:any})=>void;onerror?:(e:any)=>void;sent:any;terminated=false;constructor(){W.all.push(this)}postMessage(v:any){this.sent=v}terminate(){this.terminated=true}}
 vi.stubGlobal('Worker',W);vi.useFakeTimers();try{let state:BatchState=initialBatch;const c=new BatchSession(s=>state=s),plan=planBatch(defaultSetup,['current'],['current'],'0,1',4);
 c.start(plan);let w=W.all.at(-1)!;w.onmessage!({data:{id:w.sent.id,kind:'batch-row',row:{index:0,record:record()}}});c.cancel();expect(state.rows).toHaveLength(1);expect(state.status).toBe('cancelled');expect(w.terminated).toBe(true);
 c.start(plan);const old=w;w=W.all.at(-1)!;old.onmessage!({data:{id:old.sent.id,kind:'batch-row',row:{index:1,record:record()}}});expect(state.rows).toHaveLength(0);
 w.onmessage!({data:{id:w.sent.id,kind:'batch-row',row:{index:0,record:record()}}});w.onmessage!({data:{id:w.sent.id,kind:'error',message:'failed second run'}});expect(state.rows).toHaveLength(1);expect(state.status).toBe('error');
 c.start(plan);w=W.all.at(-1)!;w.onmessage!({data:{id:w.sent.id,kind:'batch-row',row:{index:0,record:record()}}});vi.advanceTimersByTime(600000);expect(state.status).toBe('error');expect(state.rows).toHaveLength(1);expect(state.error).toContain('ten-minute');c.dispose();
 }finally{vi.useRealTimers();vi.unstubAllGlobals();}
});
it('UI11 divergence ignores dynamic identities and distinguishes appraisal from execution',()=>{
 const a=record(),b=record(),r={id:'a',at:1,verdict:'No candidate actions',forecast:null,tasks:[],appraisals:[],candidates:[],execution:[{requested:'1',completed:'0'}]};
 a.frames[0].responses=[r];b.frames[0].responses=[{...r,id:'b'}];expect(firstDivergence(a,b)).toBeUndefined();
 b.frames[0].responses[0].execution=[{requested:'1',completed:'1'}];expect(firstDivergence(a,b)).toEqual({at:1,area:'Execution'});
 b.frames[0].responses[0].forecast='1/2';expect(firstDivergence(a,b)).toEqual({at:1,area:'Workspace and appraisal'});
});
// Same control, original mixed evidence1–3 and choice4; seed alone changes.
it('UI11 runs two actual cases through the public engine and records options',async()=>{
 const rows:BatchRow[]=[],plan=planBatch(defaultSetup,['current'],['current'],'0,1',4);await runBatch(plan,r=>rows.push(r));
 expect(rows).toHaveLength(2);expect(rows.map(r=>r.record.options)).toEqual([{seed:'0',steps:4},{seed:'1',steps:4}]);
 for(const {record:r}of rows){expect(r.frames).toHaveLength(4);expect(r.frames.at(-1)!.responses!.length).toBeGreaterThan(0);expect(r.frames.at(-1)!.decisions.length).toBeGreaterThan(0);expect(r.fingerprint).toMatch(/^[0-9a-f]{64}$/);}
 expect(rows[0].record.save).not.toBe(rows[1].record.save);
},180000);
