import {it,expect} from 'vitest';
import {scenario,END_INSTANT,labelsFor} from '../ui/scenario';
import {projectFrame} from '../ui/view';
import {receive,initialSession,type Session} from '../ui/session';
import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {decodeCognitive as decode} from '../assembled/codecs';
import {dataItems as items} from '../campaign2/canonicalData';
it('UI1 real source produces the accepted live choice at instant four',async()=>{
 const s=scenario(),start=performance.now(),model=await prepareCharacterModel(s.source),run=await createCharacterRun(model,s.input);
 const frames=[];
 for(let at=1;at<=END_INSTANT;at++){expect(await run.settleNextInstant()).toBe(true);const snapshot=run.snapshot();expect(snapshot.clock).toBe(BigInt(at));frames.push(projectFrame(snapshot,run.decisionHistory(),s));}
 const final=frames.at(-1)!;
 expect(final.estimate?.exact).toBe('2/3');expect(final.cooperations).toBe(2);expect(final.decisions).toHaveLength(1);
 expect(final.decisions[0].options.map(o=>o.probability.exact).sort()).toEqual(['25/72','47/72']);
 expect(final.decisions[0].reasons.length).toBeGreaterThan(0);
 expect(frames.flatMap(f=>f.events).filter(e=>e.kind==='observation')).toHaveLength(3);
 expect(items(decode(s.input.orderedInputs),'list').some(v=>{const t=items(v,'list')[0];return typeof t!=='boolean'&&t.kind==='signed'&&t.value>4n;})).toBe(true);
 console.info('UI1 native '+JSON.stringify({milliseconds:performance.now()-start,frames}));
},180000);
it('UI1 cancellation and stale replies cannot overwrite a later run',()=>{
 const running:Session={...initialSession,id:2,status:'running'};
 expect(receive(running,{id:1,kind:'error',message:'stale'})).toBe(running);
 const cancelled:Session={...running,status:'cancelled'};
 expect(receive(cancelled,{id:2,kind:'done',timing:{startup:0,prepare:0,settle:0,project:0,total:0},fingerprint:'late'})).toBe(cancelled);
 const failed=receive(running,{id:2,kind:'error',message:'failure'});
 expect(failed.status).toBe('error');expect(failed.frames).toEqual([]);
});

import {receivingRecord as rec} from '../assembled/codecs';
import {dataField as f,dataKey as key,dataUnsigned as uint} from '../campaign2/canonicalData';
import {readQ} from '../campaign2/cognitiveMath';
import {restoreAuthoritativeState} from '../substrate/state';
import {bodyPath} from '../assembled/body';
import {personPath} from '../assembled/social';
import {relationshipPath} from '../assembled/relationship';
import {PRIORITY_DISPLAY} from '../assembled/priority';
import {SOCIAL_SOURCE} from '../assembled/social';
it('UI1 control mappings address admitted declarations and never learned starting state',()=>{
 const s=scenario();expect([...labelsFor(s).labels.values()]).toEqual(expect.arrayContaining(['Make 1 contact','Make 2 contacts']));const slots=items(decode(s.source.registry),'list'),state=restoreAuthoritativeState(decode(s.input.initialState));
 const anchor=rec(state.read(bodyPath(s.bindings.holder)).value!,454n),level=readQ(f(anchor,1n)),capacity=readQ(items(slots[6],'list')[1]);
 expect(level.numerator).toBe(10n);expect(level.denominator).toBe(1n);expect(capacity.compare(level)).toBeGreaterThanOrEqual(0);
 const definitions=items(slots[0],'set').filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n).map(v=>rec(v,171n));
 const workspace=definitions.map(v=>f(v,4n)).find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===378n)!;
 expect(uint(f(rec(workspace,378n),2n))).toBe(5n);
 expect(state.read(personPath(s.bindings.holder,s.bindings.person)).presence).toBe(false);
 expect(state.read(relationshipPath(s.bindings.holder,s.bindings.person)).presence).toBe(false);
 const inputs=items(decode(s.input.orderedInputs),'list').map(v=>items(v,'list'));
 const first=inputs.find(a=>typeof a[0]!=='boolean'&&a[0].kind==='signed'&&a[0].value===1n&&key(a[2])===key(PRIORITY_DISPLAY))!;
 const goals=items(items(first[3],'list')[1],'list').map(v=>items(v,'list'));
 for(const task of [s.bindings.taskA,s.bindings.taskB]){
  const goal=goals.find(a=>key(a[0])===key(task))!,importance=items(goal[1],'list');
  expect(importance).toHaveLength(1);expect(readQ(importance[0]).numerator).toBe(1n);expect(goal[2]).toBe(true);
 }
 const reports=inputs.filter(a=>key(a[2])===key(SOCIAL_SOURCE)&&typeof a[0]!=='boolean'&&a[0].kind==='signed'&&a[0].value<=3n);
 expect(reports).toHaveLength(3);
 for(const a of reports){const report=items(items(a[3],'list')[1],'list');expect(report[5]).toBe(true);expect(report[6]).toBe(true);}
 console.info('UI1 mappings '+JSON.stringify({initialReserve:'10',capacity:capacity.numerator+'/'+capacity.denominator,workspace:5,importance:['1/1','1/1'],reportAccess:'orderedInputs[matching SOCIAL_SOURCE].payload[1][5]',reports:reports.length}));
});
