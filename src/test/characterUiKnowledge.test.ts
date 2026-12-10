import {it,expect} from 'vitest';
import {scenario,END_INSTANT} from '../ui/scenario';
import {defaultSetup,type Setup} from '../ui/setup';
import {projectFrame,consumersOf,observationReferences,type Frame} from '../ui/view';
import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {decodeCognitive as decode} from '../assembled/codecs';
import {restoreAuthoritativeState} from '../substrate/state';
import {personPath,personHistory} from '../assembled/social';
import {relationshipPath,relationshipHistory} from '../assembled/relationship';
import {dataItems as items,dataKey as key} from '../campaign2/canonicalData';
import {cognitiveRecord as r} from '../campaign2/cognitiveCodecs';
import {map,unsigned,rational,typedIdentifier,record,type CanonicalValue} from '../substrate/canonicalEncoding';

// One holder; two social tasks; person channel visible unless explicitly denied;
// reserve10/workspace5/goals1+1/seed0. Same laws and full ordered inputs in all arms.
async function inspect(setup:Setup){
 const s=scenario(setup),model=await prepareCharacterModel(s.source),run=await createCharacterRun(model,s.input);
 const frames:Frame[]=[],frozen:string[]=[];
 for(let at=1;at<=END_INSTANT;at++){
  expect(await run.settleNextInstant()).toBe(true);
  const snapshot=run.snapshot(),state=restoreAuthoritativeState(decode(snapshot.state));
  const frame=projectFrame(snapshot,run.decisionHistory(),s);
  const reports=personHistory(state.read(personPath(s.bindings.holder,s.bindings.person)).value);
  const owned=relationshipHistory(state.read(relationshipPath(s.bindings.holder,s.bindings.person)).value);
  expect(frame.evidence.filter(e=>e.kind==='observation').map(e=>e.id)).toEqual(reports.map(v=>key(items(v,'list')[0])));
  expect(frame.evidence.filter(e=>e.kind==='interaction').map(e=>e.id)).toEqual(owned.map(v=>key(items(v,'list')[0])));
  expect(frame.evidence.every(e=>e.at<=at)).toBe(true);
  expect(frames.map(f=>JSON.stringify(f))).toEqual(frozen);
  frames.push(frame);frozen.push(JSON.stringify(frame));
 }
 return frames;
}
it('UI3 participation preserves prior belief snapshots and explicit encounter-to-reason links',async()=>{
 const frames=await inspect(defaultSetup),last=frames.at(-1)!,decisions=frames.flatMap(f=>f.decisions);
 expect(last.estimate?.exact).toBe('2/3');expect(last.cooperations).toBe(2);
 expect(frames.map(f=>f.evidence.filter(e=>e.kind==='observation').length)).toEqual([1,2,3,3]);
 expect(new Set(frames.map(f=>f.estimate?.exact)).size).toBeGreaterThan(1);
 expect(frames.slice(0,3).flatMap(f=>f.decisions)).toHaveLength(0);
 const owned=last.evidence.filter(e=>e.kind==='interaction');
 expect(owned).toHaveLength(2);
 for(const e of owned){
  const links=consumersOf(e,decisions);expect(links.length).toBeGreaterThan(0);
  expect(links.every(c=>c.decision.at===4)).toBe(true);
  expect(links.some(c=>c.reason.role==='Standing')).toBe(true);
  expect(consumersOf({...e,id:'unrelated-record'},decisions)).toHaveLength(0);
 }
 expect(last.decisions[0].options.map(o=>o.probability.exact).sort()).toEqual(['25/72','47/72']);
 console.info('UI3 participation '+JSON.stringify(frames.map(f=>({at:f.at,estimate:f.estimate?.exact,sources:f.evidence.map(e=>({kind:e.kind,at:e.at,id:e.id,consumers:consumersOf(e,decisions.filter(d=>d.at<=f.at)).map(c=>({task:c.reason.task,action:c.reason.action,role:c.reason.role,strength:c.reason.strength.exact,at:c.decision.at}))}))}))));
},180000);
it('UI3 witnessing keeps live belief but does not invent personal experience or its consumers',async()=>{
 const frames=await inspect({...defaultSetup,history:'witness'}),last=frames.at(-1)!;
 expect(last.estimate?.exact).toBe('2/3');expect(last.cooperations).toBe(0);
 expect(frames.flatMap(f=>f.evidence).every(e=>e.kind==='observation')).toBe(true);
 expect(last.decisions[0].options.find(o=>o.action==='Make 1 contact')?.probability.exact).toBe('25/72');
 console.info('UI3 witness '+JSON.stringify({estimate:last.estimate,owned:last.cooperations,records:last.evidence.length,links:last.evidence.map(e=>consumersOf(e,last.decisions).length)}));
},180000);
it('UI3 hidden observations remain unknown at every instant despite supplied scenario events',async()=>{
 const frames=await inspect({...defaultSetup,reportsVisible:false});
 for(const f of frames){expect(f.estimate).toBeNull();expect(f.evidence).toEqual([]);expect(f.cooperations).toBe(0);}
 console.info('UI3 hidden: four unknown estimates, zero exposed sources.');
},180000);
it('UI3 basis projection admits only the supported observation provenance schema',()=>{
 const id=typedIdentifier(1115,unsigned(7)),atom=(kind:number,source:CanonicalValue)=>r(399,[unsigned(kind),source]);
 const observation=atom(1,r(237,[unsigned(1),id]));
 if(typeof observation==='boolean'||observation.kind!=='record')throw Error('test atom');
 // Deliberately unsupported forms test the projector's exclusion, not model admission.
 const other=record(observation.schema,new Map([[1n,unsigned(2)],[2n,id]]));
 const provenance=r(237,[unsigned(1),id]);if(typeof provenance==='boolean'||provenance.kind!=='record')throw Error('test source');
 const otherProvenance=record(observation.schema,new Map([[1n,unsigned(1)],[2n,record(provenance.schema,new Map([[1n,unsigned(2)],[3n,id]]))]]));
 const future=record({...observation.schema,schemaVersion:2n},new Map([[1n,unsigned(3)],[2n,typedIdentifier(1164,unsigned(1))]]));
 expect(observationReferences(map([[observation,rational(1,1)],[other,rational(1,1)],[otherProvenance,rational(1,1)],[future,rational(1,1)]]))).toEqual([key(id)]);
 expect(observationReferences(map([[other,rational(1,1)]]))).toEqual([]);
});
