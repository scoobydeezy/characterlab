/** M538 e31c67ee: M361's competence361 gates (Family12.14) on final0.186. Generated (genF) from
 * assembledAgencyCompetenceReceiving.test.ts: the exact0.167 current fixture passes through the accepted M461
 * finalHabit receiver; every assertion unchanged; correspondence538 compares every record with accepted M361. */
import {finalHabit} from './fixtures/assembledHabitFinal';
import {correspondSave,correspondParts} from './fixtures/finalSaveCorrespondence';
// @ts-expect-error Evidence IO.
import {readFileSync as readEvidence,writeFileSync as writeEvidence} from 'node:fs';
// @ts-expect-error Evidence blocks.
import {inflateRawSync as inflateEvidence} from 'node:zlib';
import {it,expect,vi,afterEach} from 'vitest';
import {competence as originalFixture} from './fixtures/assembledAgencyCurrent';
import {decode,items,key,list,text,u,q,f,uint,time,bytes,C,target,skillPath,skillValue,type Run,type CanonicalValue} from './fixtures/assembledAgencyCompetence';
import {prepareCharacterModel,createCharacterRun,restoreCharacterRun} from '../assembled/character';
import {compileCharacterModel} from '../assembled/model';
import {SKILL_ACTUAL} from '../assembled/skill';
import {ACTION_BODY} from '../assembled/actionBody';
import {PERFORMANCE_OBS,outcomePath} from '../assembled/performance';
import {expectationPath,expectationValue} from '../assembled/performanceExpectation';
import {SK_OBS as STAKEHOLDER_OBS,SK_EVIDENCE as STAKEHOLDER_EVIDENCE,stakeholderKnowledgeView as stakeholderView,stakeholderPath,stakeholderJournal,stakeholderBeliefs} from '../assembled/stakeholderKnowledge';
import {interferenceJournal,interferencePath,interferenceObservation,INTERFERENCE_CONTEXT} from '../assembled/interferenceExpectation';
import {EXTENDED_TIME_LIMIT} from '../assembled/timeDomain';
import {restoreAuthoritativeState,statePathValue} from '../substrate/state';
import {projectAttempt,admitAgencyEvidence,foldAgencyEvidence} from '../campaign3/agencyInterferenceSource';
import * as traceModule from '../substrate/trace';
import {receive,put,zipped,hash,rec,outputs} from './fixtures/assembledAgencyReceiving';
const fixture=(...args:Parameters<typeof originalFixture>)=>finalHabit(receive(originalFixture(...args)));
let activeRuns:Run[]=[];
const sources=new WeakMap<Run,ReturnType<typeof fixture>['receiving']>();
afterEach(({task})=>{for(const [i,r] of activeRuns.entries()){const s=r.snapshot(),bad=task.result?.state==='fail'||s.status==='Failed';put(task.name+'-'+i+(task.result?.state==='fail'?'-failed-'+hash(s.trace).slice(0,12):''),{receiving:sources.get(r),clock:String(s.clock),passed:task.result?.state!=='fail',terminal:bad?undefined:zipped(r.save()),state:bad?zipped(s.state):undefined,outputs:bad?zipped(s.outputs):undefined,trace:bad?zipped(s.trace):undefined});}activeRuns=[];});

const eq=(a:CanonicalValue,b:CanonicalValue)=>key(a)===key(b);
const cache=new WeakMap<Run,{snapshot:ReturnType<Run['snapshot']>;state:ReturnType<typeof restoreAuthoritativeState>;out:readonly CanonicalValue[];traces:ReturnType<typeof outputs>}>();
function view(r:Run){let v=cache.get(r);if(!v){const snapshot=r.snapshot();v={snapshot,state:restoreAuthoritativeState(decode(snapshot.state)),out:items(decode(snapshot.outputs),'list'),traces:outputs(snapshot.trace,160n)};cache.set(r,v);}return v;}
const event=(v:CanonicalValue)=>rec(f(rec(v,160n),4n),130n);
async function next(r:Run){try{return await r.settleNextInstant();}finally{cache.delete(r);}}
async function through(r:Run,at:bigint){for(let n=0;view(r).snapshot.clock<at;n++){expect(n).toBeLessThan(64);expect(await next(r)).toBe(true);}expect(view(r).snapshot.clock).toBe(at);}
async function finish(r:Run){for(let n=0;n<64;n++){if(!await next(r)){expect(view(r).snapshot.clock).toBe(101n);return;}}throw Error('finalCompetence settle cap');}
function rows(r:Run,at:bigint){return view(r).traces.filter(t=>time(f(event(t),2n))===at).flatMap(t=>{const p=f(t,13n);return typeof p!=='boolean'&&p.kind==='list'?p.items:[p];});}
function labelled(r:Run,label:string,at=14n){return rows(r,at).filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&eq(v.items[0],text(label))).map(v=>items(v,'list'));}
function typed(r:Run,t:bigint,at=14n){return outputs(list(rows(r,at)),t);}
function snap(a:ReturnType<Run['snapshot']>,b:ReturnType<Run['snapshot']>){const {state:as,outputs:ao,trace:at,...am}=a,{state:bs,outputs:bo,trace:bt,...bm}=b;expect(am).toEqual(bm);bytes(as,bs);bytes(ao,bo);bytes(at,bt);}
function exact(a:Run,b:Run){snap(view(a).snapshot,view(b).snapshot);bytes(a.save(),b.save());bytes(a.runIdentity(),b.runIdentity());bytes(a.decisionHistory(),b.decisionHistory());bytes(a.decisionPresentation(),b.decisionPresentation());}
async function start(trained=true,blocked=true,access=true){const b=fixture(trained,blocked,access),m=await prepareCharacterModel(b.s),r=await createCharacterRun(m,b.d),s=(await compileCharacterModel(b.s)).socialWitness!;activeRuns.push(r);sources.set(r,b.receiving);expect(restoreAuthoritativeState(decode(b.d.initialState)).read(skillPath(C,b.procedure)).presence).toBe(false);await through(r,12n);const k=skillValue(view(r).state.read(skillPath(C,b.procedure)).value,b.procedure,true,true,EXTENDED_TIME_LIMIT);expect(q(k.K.numerator,k.K.denominator)).toEqual(q(trained?1:0,2));expect(k.count).toBe(trained?1n:0n);expect(expectationValue(view(r).state.read(expectationPath(b.task,0n)).value).mean?.numerator).toBe(1n);return {b,m,r,s};}
function actual(x:Awaited<ReturnType<typeof start>>,trained:boolean,blocked:boolean,access=true){
 const {r,b,s}=x,d=typed(r,409n)[0]!;expect(d).toBeDefined();expect(uint(f(rec(f(d,4n),419n),1n))).toBe(3n);
 const intent=typed(r,425n)[0]!,expression=typed(r,426n)[0]!,plan=typed(r,431n)[0]!,execution=typed(r,433n)[0]!;
 for(const v of[intent,expression,plan,execution])expect(v).toBeDefined();
 const skill=labelled(r,SKILL_ACTUAL)[0]!,effect=labelled(r,ACTION_BODY)[0]!;expect(skill).toBeDefined();expect(effect).toBeDefined();expect(effect[3]).toEqual(target);
 expect(skill[3]).toEqual(q(trained?1:0,2));expect(skill[4]).toEqual(q(0,1));expect(skill[5]).toEqual(q(1,2));expect(skill[6]).toBe(true);expect(skill[7]).toBe(trained);expect(skill[8]).toBe(false);expect(effect[5]).toEqual(text(trained&&!blocked?'Applied':'Blocked'));
 const trace=view(r).traces.find(t=>time(f(event(t),2n))===14n&&uint(f(event(t),1n))===uint(skill[1])&&items(f(t,11n),'list').some(v=>eq(f(rec(v,147n),2n),statePathValue(skillPath(C,b.procedure)))));expect(trace,'actual procedure consumption').toBeDefined();
 const obs=labelled(r,PERFORMANCE_OBS).filter(a=>eq(a[3],b.task));expect(obs).toHaveLength(1);expect(obs[0][6]).toBe(trained&&!blocked);expect(items(items(view(r).state.read(outcomePath(b.task)).value!,'list')[1],'list')).toContainEqual(list(obs[0]));
 const journal=interferenceJournal(view(r).state.read(interferencePath(b.task)).value,b.task,EXTENDED_TIME_LIMIT,b.people,true),parsed=journal.map(v=>interferenceObservation(v,b.task,EXTENDED_TIME_LIMIT,b.people,true)),acquisitions=parsed.filter(o=>o.acquisition),causal=parsed.filter(o=>!o.acquisition);
 const outcomes=items(items(view(r).state.read(outcomePath(b.task)).value!,'list')[1],'list'),inputs=items(decode(b.d.orderedInputs),'list').filter(v=>typeof v!=='boolean'&&v.kind==='list').map(v=>items(v,'list'));
 expect(acquisitions).toHaveLength(outcomes.length);
 for(const a of acquisitions){expect(outcomes).toContainEqual(a.outcome);const context=inputs.find(v=>time(v[0])===a.at&&eq(v[2],INTERFERENCE_CONTEXT)&&eq(items(v[3],'list')[1],b.task));expect(a.scope===null?list([]):u(a.scope)).toEqual(context?items(context[3],'list')[2]:list([]));}
 expect(acquisitions.map(a=>a.outcome)).toContainEqual(list(obs[0]));
 expect(causal).toHaveLength(blocked?1:0);for(const c of causal){expect(c.outcome).toEqual(list(obs[0]));expect(c.positive).toBe(true);}
 const local=labelled(r,STAKEHOLDER_OBS);expect(local).toHaveLength(access?1:0);
 if(access){expect(local[0]).toEqual([text(STAKEHOLDER_OBS),s.observers[0].holder,s.observers[0].target,u(14),u(14),u(0),u(0),trained&&!blocked,list([])]);const evidence=admitAgencyEvidence('A',[{observer:'A',episode:'local14',kind:'outcome',success:local[0][7]===true}]);expect(foldAgencyEvidence(evidence,'GroupedMean').size).toBe(0);}
 const own=stakeholderJournal(view(r).state.read(stakeholderPath(s.observers[0])).value,s.observers[0],EXTENDED_TIME_LIMIT);expect(own).toHaveLength(access?1:0);expect(stakeholderBeliefs(own)).toEqual(list([]));
 const old=projectAttempt({attempt:1,frozenIntent:'deliver',competent:skill[7]===true,blocker:blocked?'blocker-a':null,access:{A:{outcome:access,obstruction:false},B:{outcome:false,obstruction:false}}});expect(old.truth.success).toBe(obs[0][6]);expect(old.views.A.map(v=>v.kind==='outcome'?v.success:undefined)).toEqual(local.map(v=>v[7]));expect(old.views.B).toEqual([]);
 const dt=view(r).traces.find(t=>eq(f(t,13n),d))!;expect(dt).toBeDefined();return {d,intent,expression,plan,execution,draws:f(dt,14n),local:stakeholderView(view(r).out,s,0)};
}
it('finalCompetence four real skill and obstruction cells preserve outcome-only privacy',async()=>{
 const cases=[{trained:true,blocked:false},{trained:true,blocked:true},{trained:false,blocked:false},{trained:false,blocked:true}],seen:ReturnType<typeof actual>[]=[];
 for(const c of cases){const x=await start(c.trained,c.blocked);await through(x.r,14n);const a=actual(x,c.trained,c.blocked);seen.push(a);const initial=a.local;
  for(let n=0;;n++){expect(n).toBeLessThan(64);expect(stakeholderView(view(x.r).out,x.s,0)).toEqual(initial);if(!await next(x.r))break;}expect(view(x.r).snapshot.clock).toBe(101n);
  expect(outputs(list(view(x.r).out),425n)).toContainEqual(a.intent);expect(outputs(list(view(x.r).out),426n)).toContainEqual(a.expression);
  const nativeExpressions=typed(x.r,426n),successAsIntent=nativeExpressions.filter(()=>eq(labelled(x.r,ACTION_BODY)[0][5],text('Applied')));if(c.blocked||!c.trained)expect(successAsIntent).not.toContainEqual(a.expression);else expect(successAsIntent).toContainEqual(a.expression);
 }
 for(const a of seen.slice(1))for(const k of['d','intent','expression','plan','draws'] as const)expect(a[k]).toEqual(seen[0][k]);
 expect(seen[1].local).toEqual(seen[2].local);expect(seen[1].local).toEqual(seen[3].local);expect(seen[0].local).not.toEqual(seen[1].local);
 console.info('finalCompetence MATRIX PASS actual practiced K1/2 versus untrained0, common belief1/difficulty1/2; intrinsic T/T/F/F, physical T/F/F/F. Same whole decision/intent/expression/plan and actual draws; all failed outcome-only views identical through101. Original agency projection agrees; failed expressions retained. Draw count',items(seen[0].draws,'list').length);
},570000);
it('finalCompetence denied success and failure do not become observer knowledge',async()=>{
 const a=await start(true,false,false),b=await start(true,true,false);await through(a.r,14n);await through(b.r,14n);actual(a,true,false,false);actual(b,true,true,false);
 for(let n=0;;n++){expect(n).toBeLessThan(64);for(const i of[0,1]){const av=stakeholderView(view(a.r).out,a.s,i);const publicRows=items(items(av,'list')[3],'list');expect(publicRows).toHaveLength(1);expect(items(publicRows[0],'list')[0]).toEqual(text('stakeholder-knowledge/0.1/probe'));expect(items(publicRows[0],'list')[4]).toEqual(list([]));expect(view(a.r).state.read(stakeholderPath(a.s.observers[i])).presence).toBe(false);expect(view(b.r).state.read(stakeholderPath(b.s.observers[i])).presence).toBe(false);expect(av).toEqual(stakeholderView(view(b.r).out,b.s,i));}const more=await next(a.r);expect(await next(b.r)).toBe(more);if(!more)break;}
 expect(view(a.r).snapshot.clock).toBe(101n);console.info('finalCompetence DENIED PASS actual success versus blocked failure remains absent to both denied stakeholders through101.');
},570000);
it('finalCompetence current acquired-skill continuation and stakeholder rollback',async()=>{
 const a=await start(),repeat=await createCharacterRun(a.m,a.b.d);await through(repeat,12n);exact(a.r,repeat);
 const saved=a.r.save(),original=traceModule.traceRecordValue;let reached=false;
 const spy=vi.spyOn(traceModule,'traceRecordValue').mockImplementation(v=>{const row=original(v);if(v.event.dueAt===14n&&eq(v.event.eventTypeId,STAKEHOLDER_EVIDENCE)){reached=true;throw Error('finalCompetence evidence14');}return row;});
 try{for(let n=0;!reached;n++){expect(n).toBeLessThan(64);const before=view(a.r).snapshot;try{expect(await next(a.r)).toBe(true);expect(view(a.r).snapshot.clock).toBeLessThan(14n);}catch(error){expect(reached).toBe(true);expect(String(error)).toContain('finalCompetence evidence14');snap({...a.r.snapshot(),status:before.status},before);}}expect(reached).toBe(true);}finally{spy.mockRestore();}
 const recovered=await restoreCharacterRun(a.b.s,{initialState:a.b.d.initialState,orderedInputs:a.b.d.orderedInputs,save:saved});exact(repeat,recovered);
 for(let n=0;;n++){expect(n).toBeLessThan(64);const more=await next(repeat);expect(await next(recovered)).toBe(more);exact(repeat,recovered);if(!more)break;}
 expect(view(repeat).snapshot.clock).toBe(101n);activeRuns.push(repeat);sources.set(repeat,a.b.receiving);actual({...a,r:repeat},true,true);console.info('finalCompetence CONTINUATION PASS acquired skill repeat12, reached14 evidence rollback, public save12 recovery every later full byte through101.');
},570000);

/* Final correspondence (genF v2): every accepted record (historical failed records excluded) has a final record under the
 * same name with the final test prefix; every non-block value equal; saves by the shared final-save reader; a run captured
 * as state/outputs/trace blocks by correspondParts; the candidate header names final0.186. */
const isBlockF=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';
const unpackF=(v:any)=>{const b=new Uint8Array(inflateEvidence(Uint8Array.from(atob(v.deflateBase64),(c:string)=>c.charCodeAt(0))));expect(b.length).toBe(v.length);return b;};
const stripF=(v:any):any=>Array.isArray(v)?v.map(stripF):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([,x])=>!isBlockF(x)).map(([k,x])=>[k,stripF(x)])):v;
const PARTS=['state','outputs','trace'];
function blocksF(old:any,now:any,p:string,saves:any[],parts:any[]){
 if(!now||typeof now!=='object')return;
 if(PARTS.every(k=>isBlockF(now[k]))){expect(PARTS.every(k=>isBlockF(old?.[k])),'accepted parts '+p).toBe(true);
  const u=(x:any)=>({state:unpackF(x.state),outputs:unpackF(x.outputs),trace:unpackF(x.trace)});parts.push(correspondParts(u(old),u(now),p));}
 for(const [k,v] of Object.entries(now)){const q=p+'/'+k;if(PARTS.includes(k)&&PARTS.every(j=>isBlockF(now[j])))continue;
  if(isBlockF(v)){expect(isBlockF(old?.[k]),'accepted block '+q).toBe(true);saves.push(correspondSave(old[k],v,q));continue;}
  blocksF(old?.[k],v,q,saves,parts);}
}
function correspondFinal(n:number,accepted:string,from:string,to:string){
 const file='docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json',acceptedFile='docs/planning/ASSEMBLED_CHARACTER_'+accepted+'_EVIDENCE.json';
 const w=JSON.parse(readEvidence(file,'utf8')),old=JSON.parse(readEvidence(acceptedFile,'utf8')),header=['candidate','production'],failed=(k:string)=>k.startsWith('failed-')||k.includes('-failed-');
 const rename=(k:string)=>k.startsWith(from)?to+k.slice(from.length):k;
 const names=Object.keys(old).filter(k=>!header.includes(k)&&!failed(k)),retained=Object.keys(w).filter(failed);
 expect(Object.keys(w).filter(k=>!header.includes(k)&&!retained.includes(k)&&k!=='correspondence'+n).sort()).toEqual(names.map(rename).sort());
 const saves:any[]=[],parts:any[]=[];
 for(const k of names){expect(stripF(w[rename(k)]),accepted+' '+k+' semantic values').toEqual(stripF(old[k]));blocksF(old[k],w[rename(k)],'m'+accepted.slice(1)+'/'+k,saves,parts);}
 const all=[...saves,...parts],rows=all.reduce((a:number,x:any)=>a+x.traceRows,0),strict=all.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=all.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M'+n+' correspondence',saves.length,parts.length,rows,JSON.stringify(strict),JSON.stringify(order));
 expect(w['correspondence'+n]).toBeUndefined();
 w.candidate='0.186';w.production='063bdd72';
 w['correspondence'+n]={accepted:acceptedFile,historicalFailedExcluded:Object.keys(old).filter(failed),saves,parts,retainedFailures:retained,traceRows:rows,strict,descriptionOrder:order,classification:'Every non-block value equal under the final test prefix; saves by the shared final-save reader; state/outputs/trace runs by correspondParts; candidate header final0.186.'};
 writeEvidence(file,JSON.stringify(w,null,2)+'\n');
}
it('correspondence538 final competence361 against accepted M361 0.167',()=>{correspondFinal(538,'M361','currentCompetence','finalCompetence');});
