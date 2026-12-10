import {it,expect,vi} from 'vitest';
import {scenario,END_INSTANT} from '../ui/scenario';
import {defaultSetup,decimal,validateSetup,freezeSetup,type Setup} from '../ui/setup';
import {RunSession,type Session} from '../ui/session';
import {projectFrame} from '../ui/view';
import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {decodeCognitive as decode,receivingRecord as rec} from '../assembled/codecs';
import {dataItems as items,dataField as f,dataKey as key,dataUnsigned as uint} from '../campaign2/canonicalData';
import {restoreAuthoritativeState} from '../substrate/state';
import {importancePath,importanceValue} from '../assembled/priority';
import {bodyPath} from '../assembled/body';
import {readQ} from '../campaign2/cognitiveMath';

async function runSetup(setup:Setup){
 const s=scenario(setup),model=await prepareCharacterModel(s.source),run=await createCharacterRun(model,s.input);
 const frames=[];
 for(let at=1;at<=END_INSTANT;at++){expect(await run.settleNextInstant()).toBe(true);const snapshot=run.snapshot();expect(snapshot.clock).toBe(BigInt(at));frames.push(projectFrame(snapshot,run.decisionHistory(),s));}
 return {s,run,frames,last:frames.at(-1)!};
}
it('UI2 rejects invalid fields, preserves exact decimals and accepts legal endpoints',()=>{
 expect(decimal('0.4000000000000000001').numerator).toBe(4000000000000000001n);
 expect(decimal('0.4000000000000000001').denominator).toBe(10000000000000000000n);
 for(const reserve of ['0','100','37.5'])expect(validateSetup({...defaultSetup,reserve})).toEqual({});
 for(const workspace of ['0','32','6.0'])expect(validateSetup({...defaultSetup,workspace})).toEqual({});
 for(const patch of [{reserve:''},{reserve:'-1'},{reserve:'100.01'},{workspace:'1.5'},{workspace:'33'},{importanceA:'NaN'},{importanceB:'1.1'},{importanceA:'1e-3'},{importanceB:'1/2'}]){
  const setup={...defaultSetup,...patch};expect(Object.keys(validateSetup(setup)).length).toBeGreaterThan(0);expect(()=>scenario(setup)).toThrow();
 }
});
it('UI2 submitted settings stay frozen through edits, repeat, cancellation and late replies',()=>{
 class FakeWorker {
  static all:FakeWorker[]=[];onmessage?: (e:{data:any})=>void;onerror?: (e:any)=>void;sent:any;terminated=false;
  constructor(){FakeWorker.all.push(this);}postMessage(v:any){this.sent=v;}terminate(){this.terminated=true;}
 }
 vi.stubGlobal('Worker',FakeWorker);
 try{
  let state:Session|undefined;const controller=new RunSession(s=>{state=s;});
  const draft={...defaultSetup};controller.start(draft);const first=FakeWorker.all[0],saved=state!.setup!;
  draft.reserve='27.5';expect(saved.reserve).toBe('10');expect(first.sent.setup.reserve).toBe('10');expect(Object.isFrozen(saved)).toBe(true);
  controller.cancel();expect(first.terminated).toBe(true);expect(state!.status).toBe('cancelled');
  controller.start(saved);const repeated=FakeWorker.all[1];expect(repeated.sent.setup).toEqual(saved);
  first.onmessage!({data:{id:first.sent.id,kind:'error',message:'late'}});expect(state!.status).toBe('running');
  const before=state;expect(()=>controller.start({...draft,workspace:'33'})).toThrow();expect(state).toBe(before);expect(repeated.terminated).toBe(false);
  controller.dispose();expect(repeated.terminated).toBe(true);
 }finally{vi.unstubAllGlobals();}
});
it('UI2 witness uses the same model and reproduces the live M488 witness probabilities',async()=>{
 const {s,last,frames}=await runSetup({...defaultSetup,history:'witness'});
 expect(s.source).toEqual(scenario().source);
 expect(last.estimate?.exact).toBe('2/3');expect(last.cooperations).toBe(0);expect(last.decisions).toHaveLength(1);
 const options=last.decisions[0].options;
 expect(options.find(o=>o.action==='Make 1 contact')?.probability.exact).toBe('25/72');
 expect(options.find(o=>o.action==='Make 2 contacts')?.probability.exact).toBe('47/72');
 expect(frames[2].reports).toBe(3);
 console.info('UI2 witness '+JSON.stringify({estimate:last.estimate,cooperations:last.cooperations,options}));
},180000);
it('UI2 legal non-preset values prepare and run through the public boundary',async()=>{
 const setup={...defaultSetup,reserve:'37.5',workspace:'6',importanceA:'0.4',importanceB:'0.7'};
 const {s,run,last}=await runSetup(setup),state=restoreAuthoritativeState(decode(run.snapshot().state));
 const initial=restoreAuthoritativeState(decode(s.input.initialState));
 expect(readQ(f(rec(initial.read(bodyPath(s.bindings.holder)).value!,454n),1n)).numerator).toBe(75n);
 expect(readQ(f(rec(initial.read(bodyPath(s.bindings.holder)).value!,454n),1n)).denominator).toBe(2n);
 const adopted=[s.bindings.taskA,s.bindings.taskB].map(t=>importanceValue(state.read(importancePath(t)).value!).I);
 expect(adopted.map(q=>q.numerator+'/'+q.denominator)).toEqual(['2/5','7/10']);
 const definitions=items(items(decode(s.source.registry),'list')[0],'set').filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n).map(v=>f(rec(v,171n),4n));
 const workspace=definitions.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===378n)!;
 expect(uint(f(rec(workspace,378n),2n))).toBe(6n);expect(last.estimate?.exact).toBe('2/3');expect(last.cooperations).toBe(2);
 console.info('UI2 non-preset '+JSON.stringify({setup,estimate:last.estimate,cooperations:last.cooperations,decisions:last.decisions.map(d=>d.options)}));
},180000);
it('UI2 denied person access leaves belief unknown and prevents unobserved encounter learning',async()=>{
 const {last,frames}=await runSetup({...defaultSetup,reportsVisible:false});
 expect(last.estimate).toBeNull();expect(last.reports).toBe(0);expect(last.cooperations).toBe(0);
 expect(frames.flatMap(f=>f.events).filter(e=>e.kind==='observation')).toHaveLength(0);
 console.info('UI2 hidden '+JSON.stringify({estimate:last.estimate,reports:last.reports,cooperations:last.cooperations,choices:last.decisions.length}));
},180000);
