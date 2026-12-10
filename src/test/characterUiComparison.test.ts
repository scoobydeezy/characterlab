import {it,expect,vi} from 'vitest';
import {initialSession,RunSession,type Session} from '../ui/session';
import {defaultSetup} from '../ui/setup';
import {pinRun,experiment,type RunRecord} from '../ui/archive';
import {decisionRows,firstDifference,setupRows} from '../ui/Comparison';
const record=():RunRecord=>({setup:defaultSetup,save:'AAAA',fingerprint:'fingerprint',frames:[{at:1,evidence:[],events:[],estimate:null,reports:0,cooperations:0,decisions:[]}]});
it('UI4 pins detached results and distinguishes unknown, absent and declaration-aligned quantities',()=>{
 const a=record(),pin=pinRun(a);a.frames[0].cooperations=9;expect(pin.frames[0].cooperations).toBe(0);
 const x=record(),y=record();y.frames[0].estimate={exact:'0/1',value:0};
 expect(firstDifference(x,y)).toBe(1);
 expect(setupRows(defaultSetup,{...defaultSetup,history:'witness'}).filter(r=>r.a!==r.b)).toHaveLength(1);
 const base={at:4,id:'dynamic-A',chosen:'Contact',chosenId:'declared-action',mode:'Visible roll',observedOutcomes:0,reasons:[],options:[{action:'Contact',actionId:'declared-action',probability:{exact:'1/2',value:.5}}]};
 const fa={...x.frames[0],at:4,decisions:[base]},fb={...fa,decisions:[{...base,id:'unrelated-dynamic-B',options:[{action:'Contact',actionId:'different-declaration',probability:{exact:'1/1',value:1}}]}]};
 const rows=decisionRows(fa,fb).filter(r=>r.key.startsWith('probability'));
 expect(rows).toHaveLength(2);expect(rows.every(r=>r.delta===undefined)).toBe(true);
 expect(rows.map(r=>[r.a,r.b])).toEqual([['1/2','Unavailable'],['Unavailable','1/1']]);
 expect(decisionRows({...fa,decisions:[base,base]},undefined)).toEqual([]);
});
it('UI4 import failures, cancellation and stale replies preserve the previous completed run',()=>{
 class FakeWorker{static all:FakeWorker[]=[];onmessage?:(e:{data:any})=>void;onerror?:(e:any)=>void;sent:any;terminated=false;constructor(){FakeWorker.all.push(this);}postMessage(v:any){this.sent=v;}terminate(){this.terminated=true;}}
 vi.stubGlobal('Worker',FakeWorker);
 try{
  let state:Session=initialSession;const c=new RunSession(s=>state=s),r=record(),timing={startup:0,prepare:0,settle:0,project:0,total:0};
  c.start(defaultSetup);let w=FakeWorker.all.at(-1)!;w.onmessage!({data:{id:w.sent.id,kind:'done',record:r,fingerprint:r.fingerprint,timing}});
  expect(state.status).toBe('paused');expect(state.save).toBe(r.save);
  c.importExperiment(experiment(r));w=FakeWorker.all.at(-1)!;
  expect(state.importing).toBe(true);expect(state.frames).toEqual([]);
  w.onmessage!({data:{id:w.sent.id,kind:'error',message:'tampered'}});
  expect(state.status).toBe('paused');expect(state.frames).toEqual(r.frames);expect(state.error).toContain('Import rejected');
  c.importExperiment(experiment(r));w=FakeWorker.all.at(-1)!;c.cancel();
  expect(state.status).toBe('paused');expect(state.save).toBe(r.save);expect(state.notice).toContain('Import cancelled');
  w.onmessage!({data:{id:w.sent.id,kind:'done',record:{...r,fingerprint:'stale'},fingerprint:'stale',timing,imported:{}}});
  expect(state.fingerprint).toBe('fingerprint');
  c.importExperiment(experiment(r));w=FakeWorker.all.at(-1)!;w.onmessage!({data:{id:w.sent.id,kind:'done',record:r,fingerprint:r.fingerprint,timing,imported:{pinned:r}}});
  expect(state.imported?.pinned).toEqual(r);expect(state.status).toBe('paused');c.dispose();
 }finally{vi.unstubAllGlobals();}
});
