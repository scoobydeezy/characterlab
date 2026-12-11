import {it,expect,vi} from 'vitest';
import {BreadthSession,initialBreadth,type BreadthState} from '../ui/breadthSession';
import type {BreadthResult} from '../ui/breadthTypes';
it('UI12 queue preserves completed arms, rejects stale/incomplete results and enforces limits',()=>{
 class W{static all:W[]=[];onmessage?:(e:{data:any})=>void;onerror?:(e:any)=>void;sent:any;terminated=false;constructor(){W.all.push(this)}postMessage(v:any){this.sent=v}terminate(){this.terminated=true}}
 const row=(arm=0):BreadthResult=>({caseId:'need',arm,label:'test',model:'x',run:'x',save:'x',checkpoints:[{at:4,state:'x',outputs:'x',trace:'x',decisions:'x'}],readings:[],signals:[],elapsedMs:0});
 vi.stubGlobal('Worker',W);vi.useFakeTimers();try{
 let state:BreadthState=initialBreadth;const s=new BreadthSession(v=>state=v),post=(w:W,m:any)=>w.onmessage!({data:{id:w.sent.id,...m}});
 expect(()=>s.start([])).toThrow();expect(()=>s.start(['missing'])).toThrow();expect(()=>s.start(['need','need'])).toThrow();
 s.start(['need']);let w=W.all.at(-1)!;post(w,{kind:'row',result:row()});s.cancel();expect(state.status).toBe('cancelled');expect(state.rows).toHaveLength(1);expect(w.terminated).toBe(true);
 s.start(['need']);const old=w;w=W.all.at(-1)!;post(old,{kind:'row',result:row(1)});expect(state.rows).toHaveLength(0);post(w,{kind:'row',result:row(1)});expect(state.status).toBe('error');expect(state.error).toContain('Out-of-order');
 s.start(['need']);w=W.all.at(-1)!;post(w,{kind:'row',result:{...row(),checkpoints:undefined}});expect(state.status).toBe('error');
 s.start(['need']);w=W.all.at(-1)!;post(w,{kind:'row',result:row()});post(w,{kind:'done'});expect(state.status).toBe('error');expect(state.rows).toHaveLength(1);
 s.start(['need']);w=W.all.at(-1)!;post(w,{kind:'row',result:row()});post(w,{kind:'start',caseId:'need',arm:1});vi.advanceTimersByTime(600000);expect(state.error).toContain('ten-minute');expect(state.rows).toHaveLength(1);
 s.start(['need']);w=W.all.at(-1)!;vi.advanceTimersByTime(1800000);expect(state.error).toContain('thirty-minute');expect(w.terminated).toBe(true);
 s.start(['need']);w=W.all.at(-1)!;post(w,{kind:'row',result:row()});post(w,{kind:'row',result:row(1)});post(w,{kind:'done'});expect(state.status).toBe('complete');expect(state.rows).toHaveLength(2);s.dispose();
 }finally{vi.useRealTimers();vi.unstubAllGlobals();}
});

import manifest from '../ui/breadth.json';
import baseline from '../ui/breadthBaseline.json';
import {manifestHash,readBreadthManifest} from '../ui/breadthRunner';
import type {BreadthManifest} from '../ui/breadthTypes';
it('UI12 delivered reference covers every fixed arm and retains measured nulls',async()=>{
 expect(baseline.manifest).toBe(await manifestHash(readBreadthManifest(manifest)));expect(manifest.cases).toHaveLength(15);expect(baseline.results).toHaveLength(30);
 for(const c of manifest.cases)for(let arm=0;arm<2;arm++){const rs=baseline.results.filter(r=>r.caseId===c.id&&r.arm===arm);expect(rs).toHaveLength(1);const r=rs[0];expect(r.checkpoints.at(-1)?.at).toBe(c.endpoint);expect(r.save).toMatch(/^[a-f0-9]{64}$/);for(const w of c.watch)expect(r.signals.some(s=>s.name.includes(w)&&s.count>0)).toBe(true);}
 const read=(id:string,arm:number,label:string)=>baseline.results.find(r=>r.caseId===id&&r.arm===arm)!.readings.find(r=>r.label===label)?.value;
 expect(read('need',0,'Physical reserve')).toBe('6/1');expect(read('need',1,'Physical reserve')).toBe('96/1');expect(read('need',0,'Latest probability · protocol contact one')).toBe(read('need',1,'Latest probability · protocol contact one'));
 expect(read('sleep',0,'Sleep debt')).toBe('800');expect(read('sleep',1,'Sleep debt')).toBe('500');
 expect(read('sensing',0,'Physical reserve')).toBe(read('sensing',1,'Physical reserve'));expect(read('sensing',0,'Sensed reserve interval')).not.toBe(read('sensing',1,'Sensed reserve interval'));
});

import {validateDecisionView} from '../assembled/decisionView';
import {cognitiveRecord as r} from '../assembled/codecs';
import {list,text,unsigned as u,signed,typedIdentifier as tid,record} from '../substrate/canonicalEncoding';
it('UI12 decision history admits only the accepted safe-self atom version',()=>{
 const C=tid(1002,text('character/test')),observation=list([text('assembled-self-belief/0.1/observation'),C,C,text('positive-task-fidelity'),u(1),signed(-1)]),atom=r(399,[u(4),observation],3);
 expect(()=>validateDecisionView(atom)).not.toThrow();
 expect(()=>validateDecisionView(r(399,[u(3),observation],3))).toThrow();
 const fields=(observation as {items:readonly any[]}).items;
 expect(()=>validateDecisionView(r(399,[u(4),list(fields.map((v,i)=>i===2?tid(1002,text('character/foreign')):v))],3))).toThrow();
 expect(()=>validateDecisionView(r(399,[u(4),list(fields.map((v,i)=>i===5?signed(2):v))],3))).toThrow();
 expect(()=>validateDecisionView(r(399,[u(4),list(fields.map((v,i)=>i===4?u(0):v))],3))).toThrow();
 const privateRecord=record({typeId:9000n,schemaVersion:1n,name:'Private',fields:[]},new Map());
 expect(()=>validateDecisionView(tid(1002,privateRecord))).toThrow('unsupported nested record');
 if(typeof atom==='boolean'||atom.kind!=='record')throw Error('test atom');expect(()=>validateDecisionView({...atom,schema:{...atom.schema,schemaVersion:4n}})).toThrow('unsupported nested record');
});
