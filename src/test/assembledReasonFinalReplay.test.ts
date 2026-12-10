/** M432: current grouping/coverage; M95 original fixtures and assertions retained. */
import {vi,beforeAll,afterEach,it,expect} from 'vitest';
type Module=typeof import('./fixtures/assembledReasonReference');
type Source=Parameters<Module['create']>[0];
type Run=Awaited<ReturnType<Module['create']>>['run'];
const receiving=vi.hoisted(()=>({active:false,adapt:undefined as undefined|((b:Source)=>Source),runs:[] as Run[],faults:new Set<Run>()}));
vi.mock('./fixtures/assembledReasonReference',async original=>{
 const prior=await original<Module>();return {...prior,create:async(b:Source,at=10n)=>{
  if(!receiving.active)return prior.create(b,at);if(!receiving.adapt)throw Error('M432 receiver absent');
  const x=await prior.create(receiving.adapt(b),at);receiving.runs.push(x.run);return x;
 }};
});
import {receiveRoles} from './fixtures/assembledAttentionRolesFinal';
import './assembledReasonReplay.test';
import {fixture as evidence} from './fixtures/assembledReasonEvidence';
import {promote,create,capture,sourceCorrespondence,replace,decode,items,key,rec,f,q,list,set,text,definition} from './fixtures/assembledReasonReference';
import {projection} from './fixtures/assembledContextReasons';
import {prepareCharacterModel,createCharacterRun,restoreCharacterRun} from '../assembled/character';
import * as reasons from '../assembled/reasons';
receiving.adapt=receiveRoles;
beforeAll(()=>{expect(receiving.adapt).toBe(receiveRoles);receiving.active=true;});
async function finish(run:Run){for(let n=0;n<32;n++){if(!await run.settleNextInstant()){expect(run.snapshot().clock).toBe(101n);expect(run.diagnostic()).toBeUndefined();return;}}throw Error('M432 full calendar cap');}
afterEach(async()=>{const runs=receiving.runs.splice(0);for(const run of runs)if(!receiving.faults.has(run))await finish(run);},500000);
function exact(a:Run,b:Run){const x=a.snapshot(),y=b.snapshot();expect([y.clock,y.status]).toEqual([x.clock,x.status]);for(const k of ['state','outputs','trace'] as const)expect(y[k]).toEqual(x[k]);expect(b.save()).toEqual(a.save());expect(b.runIdentity()).toEqual(a.runIdentity());}
it('M432 collective/privacy: exact zero coverage, permutation, hidden and denied sources',async()=>{
 const a=await create(promote(evidence(2))),b=await create(promote(evidence(3))),p=capture(a.run,a.b.s),c=capture(b.run,b.b.s);sourceCorrespondence(p);sourceCorrespondence(c);
 expect(c.samples).toHaveLength(2);expect(c.produced).toHaveLength(3);expect(p.produced).toHaveLength(2);
 expect(set(p.ns.map(projection))).toEqual(set(c.ns.map(projection)));expect(p.probabilities).toEqual(c.probabilities);
 const combined=c.groups.flatMap(g=>items(g[3],'list').map(v=>items(v,'list'))).find(v=>key(items(v[0],'list')[0])===key(text('combined')))!;
 expect(combined).toBeDefined();expect(combined[4]).toEqual(q(1,1));expect(combined[6]).toEqual(q(0,1));
 const permuted=replace(c.raw,6n,list([...items(f(c.raw,6n),'list')].reverse()));expect(reasons.compileDescribedReasons(permuted,definition(b.b.s),3,'SourceCoverage',true,true)).toEqual(c.compiled);
 const hidden=await create(promote(evidence(3,[true,true],true))),denied=await create(promote(evidence(3,[false,false]))),h=capture(hidden.run,hidden.b.s),d=capture(denied.run,denied.b.s);
 expect(h.raw).toEqual(c.raw);expect(h.data).toEqual(c.data);expect(d.produced).toHaveLength(0);expect(d.rejected).toHaveLength(3);expect(d.probabilities).toEqual([q(23,32),q(9,32)]);
 console.info('M432 COLLECTIVE PRIVACY PASS exact-zero/full-source/permutation; hidden exact; denied removes three sources; current0.186');
},500000);
it('M432 recovery: every-boundary repeat/save9 and reached compiler rollback',async()=>{
 const a=await create(promote(evidence()),9n),b=await create(promote(evidence()),9n);exact(a.run,b.run);
 const restored=await restoreCharacterRun(a.b.s,{initialState:a.b.d.initialState,orderedInputs:a.b.d.orderedInputs,save:a.run.save()});exact(a.run,restored);
 for(let i=0;;i++){expect(i).toBeLessThan(32);const more=await a.run.settleNextInstant();for(const peer of [b.run,restored]){expect(await peer.settleNextInstant()).toBe(more);exact(a.run,peer);}if(!more)break;}
 expect(a.run.snapshot().clock).toBe(101n);
 const fault=await create(promote(evidence()),9n),before=fault.run.snapshot(),saved=fault.run.save(),original=reasons.compileDescribedReasons;receiving.faults.add(fault.run);let reached=false;
 const spy=vi.spyOn(reasons,'compileDescribedReasons').mockImplementation((...args)=>{original(...args);reached=true;throw Error('M432 after compiler');});
 try{await expect(fault.run.settleNextInstant()).rejects.toThrow('M432 after compiler');expect(reached).toBe(true);expect({...fault.run.snapshot(),status:before.status}).toEqual(before);}finally{spy.mockRestore();}
 const recovered=await restoreCharacterRun(fault.b.s,{initialState:fault.b.d.initialState,orderedInputs:fault.b.d.orderedInputs,save:saved});await finish(recovered);exact(a.run,recovered);
 console.info('M432 RECOVERY PASS exact repeat/save9/every later boundary through101; reached post-compiler whole-instant rollback; exact recovered full run');
},500000);
