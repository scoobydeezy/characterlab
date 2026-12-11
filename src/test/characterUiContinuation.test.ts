import {it,expect,vi} from 'vitest';
import {recordRun,continueRecordedRun,restoreRecordedRun} from '../ui/execution';
import {defaultSetup} from '../ui/setup';
import {experiment,parseExperiment,type RunRecord} from '../ui/archive';
import {runOptions,seededInput} from '../ui/runOptions';
import {RunSession,initialSession,type Session} from '../ui/session';
it('UI10 validates options and migrates old archives without changing seed zero',()=>{
 expect(runOptions(defaultSetup,{seed:'0001',steps:8})).toEqual({seed:'1',steps:8});
 for(const v of [{seed:'-1',steps:1},{seed:'4294967296',steps:1},{seed:'1',steps:25},{seed:'1',steps:0},{seed:'1',steps:1.5}])expect(()=>runOptions(defaultSetup,v)).toThrow();
 const input={runSeed:new Uint8Array([7,8])};expect(seededInput(input,'0')).toBe(input);expect([...seededInput(input,'258').runSeed]).toEqual([...Array(28).fill(0),0,0,1,2]);
 const old={format:'characterlab-experiment/3',scene:'character-studio/2',current:{setup:defaultSetup,save:'AAAA'}};
 expect(parseExperiment(JSON.stringify(old)).current.options).toEqual({seed:'0',steps:4});
});
it('UI10 continuation passes the original checkpoint and preserves it on cancellation/stale replies',()=>{
 class W{static all:W[]=[];onmessage?:(e:{data:any})=>void;onerror?:(e:any)=>void;sent:any;constructor(){W.all.push(this)}postMessage(v:any){this.sent=v}terminate(){}}
 vi.stubGlobal('Worker',W);try{let state:Session=initialSession;const c=new RunSession(s=>state=s),timing={startup:0,prepare:0,settle:0,project:0,total:0};
 const r:RunRecord={setup:defaultSetup,options:{seed:'7',steps:4},save:'AAAA',fingerprint:'old',frames:[{at:4,decisions:[],events:[],evidence:[],estimate:null,reports:0,cooperations:0}]};
 c.start(defaultSetup,r.options);let w=W.all.at(-1)!;expect(w.sent.options).toEqual(r.options);w.onmessage!({data:{id:w.sent.id,kind:'done',record:r,fingerprint:'old',timing}});
 c.continue();w=W.all.at(-1)!;expect(w.sent.continuation).toEqual({setup:r.setup,save:r.save,options:r.options});expect(state.frames).toEqual(r.frames);expect(state.options?.steps).toBe(5);
 c.cancel();expect(state.save).toBe('AAAA');expect(state.options).toEqual(r.options);
 w.onmessage!({data:{id:w.sent.id,kind:'done',record:{...r,save:'stale'},fingerprint:'stale',timing}});expect(state.save).toBe('AAAA');c.dispose();
 }finally{vi.unstubAllGlobals()}
});
// Same biological/social schedule, executing character, seed1. Only pause differs.
it('UI10 continues and reopens exactly, rejecting altered seed or checkpoint count',async()=>{
 const setup={...defaultSetup,situation:'rest-break' as const,profile:{...defaultSetup.profile,executionPermitted:'1'}};
 const partial=await recordRun(setup,undefined,{seed:'1',steps:4}),before=JSON.stringify(partial.record.frames);
 const continued=await continueRecordedRun(partial.record),direct=await recordRun(setup,undefined,{seed:'1',steps:8});
 expect(continued.record.frames).toEqual(direct.record.frames);expect(continued.record.save).toBe(direct.record.save);expect(JSON.stringify(partial.record.frames)).toBe(before);
 expect(continued.run.runIdentity()).toEqual(partial.run.runIdentity());
 const saved=parseExperiment(JSON.stringify(experiment(continued.record))).current;
 expect((await restoreRecordedRun(saved)).record.save).toBe(direct.record.save);
 await expect(restoreRecordedRun({...saved,options:{seed:'2',steps:8}})).rejects.toThrow(/seed or checkpoint count/);
 await expect(restoreRecordedRun({...saved,options:{seed:'1',steps:7}})).rejects.toThrow(/seed or checkpoint count/);
 // This fixture's native checkpoints are continuous; do not invent a gap.
 expect(continued.record.frames.every((f,i,a)=>i===0||f.at>a[i-1].at)).toBe(true);
 expect(continued.record.frames.at(-1)!.at).toBe(Number(continued.run.snapshot().clock));
},550000);
