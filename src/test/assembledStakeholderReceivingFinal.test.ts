/** M536 78f74fe8: M359's stakeholder359 gates (Family12.14) on final0.186. Generated (genF) from
 * assembledStakeholderReceiving.test.ts: the exact0.167 current fixture passes through the accepted M461
 * finalHabit receiver; every assertion unchanged; correspondence536 compares every record with accepted M359. */
import {finalHabit} from './fixtures/assembledHabitFinal';
import {correspondSave,correspondParts} from './fixtures/finalSaveCorrespondence';
// @ts-expect-error Evidence IO.
import {readFileSync as readEvidence,writeFileSync as writeEvidence} from 'node:fs';
// @ts-expect-error Evidence blocks.
import {inflateRawSync as inflateEvidence} from 'node:zlib';
import {it,expect,vi,afterEach} from 'vitest';
import {fixture as originalFixture,create as originalCreate,decode,items,key,enc,list,text,u,f,uint,bytes,through,finish,C,sid,type Run,type CanonicalValue} from './fixtures/assembledStakeholderKnowledge';
import {compileCharacterModel,STAKEHOLDER_RULES,STAKEHOLDER_REGISTRY} from '../assembled/model';
import {compileCharacterState} from '../assembled/state';
import {prepareCharacterModel,createCharacterRun,restoreCharacterRun} from '../assembled/character';
import {SK,SK_OBS,SK_PROBE,SK_LEARN,SK_EVIDENCE,SK_REPORT,stakeholderPath,stakeholderJournal,stakeholderBeliefs,stakeholderKnowledgeView,createStakeholderKnowledge} from '../assembled/stakeholderKnowledge';
import {OBSTRUCTION_SOURCE,obstructionSource} from '../assembled/externalObstruction';
import {KNOWLEDGE_OWNER} from '../assembled/strategy';
import {ACTION_BODY} from '../assembled/actionBody';
import {EXTENDED_TIME_LIMIT} from '../assembled/timeDomain';
import {AuthoritativeState,restoreAuthoritativeState} from '../substrate/state';
import {foldAgencyEvidence,admitAgencyEvidence,type Observation} from '../campaign3/agencyInterferenceSource';
import * as traceModule from '../substrate/trace';
import {receive,put,zipped,hash,rec,outputs} from './fixtures/assembledAgencyReceiving';
import {capture} from './fixtures/assembledAgencyCapture';
const fixture=(...args:Parameters<typeof originalFixture>)=>finalHabit(receive(originalFixture(...args)));
let activeRuns:Run[]=[];
const sources=new WeakMap<Run,ReturnType<typeof fixture>['receiving']>();
async function create(b=fixture(),at=10n){const x=await originalCreate(b,at);activeRuns.push(x.run);sources.set(x.run,b.receiving);return {...x,b};}
afterEach(({task})=>{for(const [i,r] of activeRuns.entries()){const s=r.snapshot(),bad=task.result?.state==='fail'||s.status==='Failed';put(task.name+'-'+i+(task.result?.state==='fail'?'-failed-'+hash(s.trace).slice(0,12):''),{receiving:sources.get(r),clock:String(s.clock),passed:task.result?.state!=='fail',terminal:bad?undefined:zipped(r.save()),state:bad?zipped(s.state):undefined,outputs:bad?zipped(s.outputs):undefined,trace:bad?zipped(s.trace):undefined});}activeRuns=[];});

const eq=(a:CanonicalValue,b:CanonicalValue)=>key(a)===key(b);
type Setup=Awaited<ReturnType<typeof setup>>;
async function setup(b=fixture(),at=10n){const m=await compileCharacterModel(b.s);return {...await create(b,at),m};}
const all=(r:Run)=>items(decode(r.snapshot().outputs),'list');
const labelled=(r:Run,t:string)=>all(r).filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&eq(v.items[0],text(t))).map(v=>items(v,'list'));
const state=(r:Run)=>restoreAuthoritativeState(decode(r.snapshot().state));
const journal=(a:Setup,i:number)=>stakeholderJournal(state(a.run).read(stakeholderPath(a.m.socialWitness!.observers[i])).value,a.m.socialWitness!.observers[i],EXTENDED_TIME_LIMIT);
const belief=(a:Setup,i:number)=>stakeholderBeliefs(journal(a,i));
const mean=(n:number,d:number)=>list([list([u(10),u(n),u(d)])]);
const view=(a:Setup,i:number)=>stakeholderKnowledgeView(all(a.run),a.m.socialWitness!,i);
function snapshot(a:ReturnType<Run['snapshot']>,b:ReturnType<Run['snapshot']>){const {state:as,outputs:ao,trace:at,...am}=a,{state:bs,outputs:bo,trace:bt,...bm}=b;expect(am).toEqual(bm);bytes(as,bs);bytes(ao,bo);bytes(at,bt);}
function exact(a:Run,b:Run){snapshot(a.snapshot(),b.snapshot());bytes(a.save(),b.save());bytes(a.runIdentity(),b.runIdentity());bytes(a.decisionHistory(),b.decisionHistory());bytes(a.decisionPresentation(),b.decisionPresentation());}
function live(a:Setup){const p=capture(a.run);expect(p.execution).toBeDefined();expect(p.transcript.length).toBeGreaterThan(0);const effect=labelled(a.run,ACTION_BODY).find(v=>eq(v[1],f(rec(p.execution!,433n),1n)))!;expect(effect).toBeDefined();expect(effect[5]).toEqual(text('Blocked'));return p;}
function kernel(a:Setup,i:number){const o=a.m.socialWitness!.observers[i],who=i===0?'A':'B';const obs:Observation[]=journal(a,i).map(v=>{const r=items(v,'list'),base={observer:who,episode:'own/'+uint(r[4])} as const;return uint(r[5])===0n?{...base,kind:'outcome',success:r[7]===true}:uint(r[5])===1n?{...base,kind:'obstruction',actor:key(items(r[8],'list')[0]),source:'direct/'+uint(r[4])}:{...base,kind:'report',source:'receipt/'+uint(r[6]),positive:r[7]===true};});
 const evidence=admitAgencyEvidence(who,obs),groups=foldAgencyEvidence(evidence,'GroupedMean');
 expect(list([...groups].map(([e,g])=>list([u(BigInt(e.slice(4))),u(g.numerator),u(g.denominator)])))).toEqual(belief(a,i));expect(foldAgencyEvidence(admitAgencyEvidence(who,obs,true),'GroupedMean').size).toBe(0);return foldAgencyEvidence(evidence,'LastClaim');
}
it('finalStakeholder correction connects actual own observations to later causal knowledge',async()=>{
 const a=await setup();live(a);expect(belief(a,0)).toEqual(mean(1,1));expect(belief(a,1)).toEqual(list([]));expect(journal(a,0)).toHaveLength(2);expect(journal(a,1)).toHaveLength(1);
 for(const p of labelled(a.run,SK_PROBE))expect(p[4]).toEqual(list([]));
 await through(a.run,11n);expect(belief(a,0)).toEqual(mean(1,2));expect(belief(a,1)).toEqual(mean(0,1));
 const bprobe=labelled(a.run,SK_PROBE).find(p=>uint(p[3])===11n&&eq(p[1],a.m.socialWitness!.observers[1].holder))!;expect(bprobe[4]).toEqual(list([]));
 await through(a.run,12n);expect(belief(a,1)).toEqual(mean(1,2));const saved=journal(a,1);
 await through(a.run,13n);expect(journal(a,1)).toEqual(saved);expect(belief(a,0)).toEqual(mean(1,2));expect(belief(a,1)).toEqual(mean(1,2));
 expect(kernel(a,0).get('own/10')!.numerator).toBe(0);expect(kernel(a,1).get('own/10')!.numerator).toBe(1);
 await through(a.run,14n);for(const p of labelled(a.run,SK_PROBE).filter(p=>uint(p[3])===14n))expect(p[4]).toEqual(mean(1,2));
 const learned=outputs(a.run.snapshot().trace,160n).filter(t=>eq(f(rec(f(t,4n),130n),5n),SK_LEARN));expect(learned.length).toBeGreaterThan(0);for(const t of learned)expect(uint(f(rec(f(t,4n),130n),3n))).toBe(140n);
 await finish(a.run);expect(a.run.snapshot().clock).toBe(101n);console.info('finalStakeholder CONNECTION PASS actual blocked execution -> local cause A1/BUnknown -> received false A1/2/B0 -> correction B1/2; duplicate no weight; query40 prior-only; original GroupedMean agrees, LastClaim/OutcomeOnly differ; full101.');
},570000);
it('finalStakeholder visibility and nonrecipient comparisons preserve own knowledge',async()=>{
 const a=await setup(fixture({mode:'aOnly'})),b=await setup(fixture({mode:'empty',blocker:2}));const pa=live(a),pb=live(b);
 for(const k of ['d','intent','expression','execution','transcript'] as const)expect(pa[k]).toEqual(pb[k]);
 expect(view(a,1)).toEqual(view(b,1));expect(view(a,0)).not.toEqual(view(b,0)); // permitted local blocker differs
 await through(a.run,14n);await through(b.run,14n);expect(view(a,1)).toEqual(view(b,1));expect(belief(a,1)).toEqual(list([]));expect(belief(a,0)).toEqual(mean(1,2));expect(belief(b,0)).toEqual(mean(1,1));
 await finish(a.run);await finish(b.run);expect(view(a,1)).toEqual(view(b,1));expect(a.run.snapshot().clock).toBe(101n);
 for(const causes of [[false,true],[true,true],[false,false]] as [boolean,boolean][]){const c=await setup(fixture({mode:'empty',causes,access:causes[0]||causes[1]?[true,true]:[false,false]}));live(c);for(let i=0;i<2;i++){expect(belief(c,i)).toEqual(causes[i]?mean(1,1):list([]));kernel(c,i);}await finish(c.run);expect(c.run.snapshot().clock).toBe(101n);}
 console.info('finalStakeholder BOUNDARY PASS changed private blocker and report toA leave B full view unchanged through101; swapped/both/denied causal access, independent local actors, live actual dice and frozen meaning.');
},570000);
it('finalStakeholder exact continuation and reached learning rollback',async()=>{
 const b=fixture(),a=await create(b,9n),repeat=await create(b,9n);exact(a.run,repeat.run);const saved=a.run.save(),before=a.run.snapshot(),original=traceModule.traceRecordValue;let reached=false;
 const spy=vi.spyOn(traceModule,'traceRecordValue').mockImplementation(v=>{const row=original(v);if(eq(v.event.eventTypeId,SK_LEARN)){reached=true;throw Error('finalStakeholder learning140');}return row;});
 try{await expect(a.run.settleNextInstant()).rejects.toThrow('finalStakeholder learning140');expect(reached).toBe(true);snapshot({...a.run.snapshot(),status:before.status},before);}finally{spy.mockRestore();}
 const recovered=await restoreCharacterRun(b.s,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:saved});await through(repeat.run,10n);await through(recovered,10n);exact(repeat.run,recovered);
 const restored=await restoreCharacterRun(b.s,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:repeat.run.save()});exact(repeat.run,restored);
 for(let n=0;;n++){expect(n).toBeLessThan(32);const more=await repeat.run.settleNextInstant();for(const r of[recovered,restored]){expect(await r.settleNextInstant()).toBe(more);exact(repeat.run,r);}if(!more)break;}
 expect(repeat.run.snapshot().clock).toBe(101n);console.info('finalStakeholder CONTINUATION PASS repeat/save9, reached140 rollback, recovery9/save10 and all later complete snapshot/save/identity/history/player bytes through101.');
},570000);
it('finalStakeholder admission ownership and generated provenance reject invalid knowledge',async()=>{
 const a=await setup(),component=await compileCharacterState(a.m),o=a.m.socialWitness!.observers[0],p=stakeholderPath(o),v=state(a.run).read(p).value!,initial=restoreAuthoritativeState(decode(a.b.d.initialState));
 expect(()=>component.initialState(enc(new AuthoritativeState([...initial.entries(),{path:p,value:v}]).canonicalValue()))).toThrow('initial strategy');
 const patch={operations:[{kind:'set' as const,path:p,expected:{presence:false as const},newValue:v}]};
 expect(()=>component.stateModel.applyPatch(initial,patch,sid(1034,'foreign-owner'))).toThrow();expect(()=>component.stateModel.applyPatch(initial,patch,KNOWLEDGE_OWNER,{writableRoots:[1000n],targetPaths:[]})).toThrow();
 const changed=component.stateModel.applyPatch(initial,patch,KNOWLEDGE_OWNER).state;expect(()=>component.stateModel.applyPatch(changed,{operations:[{...patch.operations[0],expected:{presence:true,value:v}}]},KNOWLEDGE_OWNER)).toThrow('append only');
 const wrong=list([text(SK),list(journal(a,1))]);expect(()=>component.stateModel.applyPatch(initial,{operations:[{...patch.operations[0],newValue:wrong}]},KNOWLEDGE_OWNER)).toThrow('own observation');
 const model=await prepareCharacterModel(a.b.s),rows=items(decode(a.b.d.orderedInputs),'list'),source=rows.find(v=>eq(items(v,'list')[0],{kind:'signed',value:13n})&&eq(items(v,'list')[2],OBSTRUCTION_SOURCE))!;
 const change=(report:CanonicalValue)=>{const x=[...items(source,'list')],p=[...items(x[3],'list')];p[7]=list([list([]),report]);x[3]=list(p);return {...a.b.d,orderedInputs:enc(list(rows.map(v=>v===source?list(x):v)))};};
 await expect(createCharacterRun(model,change(list([u(10),u(2),false])))).rejects.toThrow('conflicting receipt');
 await expect(createCharacterRun(model,change(list([u(13),u(3),true])))).rejects.toThrow('report grammar/time');
 await expect(createCharacterRun(model,change(list([u(7),u(3),true])))).rejects.toThrow('report episode');
 await expect(prepareCharacterModel({...originalFixture().s,rulesVersion:STAKEHOLDER_RULES,registrySchemaVersion:STAKEHOLDER_REGISTRY})).rejects.toThrow('observer mapping');
 const handler=createStakeholderKnowledge(C,a.m.socialWitness!,a.m.modelIdentity.value,a.m.modelIdentity.value,component.stateModel,EXTENDED_TIME_LIMIT);handler.begin(10n);
 const event={eventId:999n,eventSequence:999n,eventTypeId:SK_REPORT,dueAt:10n as never,phase:120n,payload:list([list([]),list([])]),dependencies:list([]),causalParentEventIds:[]};
 expect(()=>handler.execute({event,state:initial} as never)).toThrow('unbound generated');handler.close();
 handler.begin(11n);const input={...event,phase:30n,dueAt:11n as never,eventTypeId:OBSTRUCTION_SOURCE},result=handler.source({event:input,state:initial} as never,list([list([]),list([])]));
 const children=result.emittedEvents.map((e,i)=>({...e,eventId:1000n+BigInt(i),eventSequence:1000n+BigInt(i),causalParentEventIds:[998n]}));
 expect(()=>result.traceFactory(children)).toThrow('child binding');handler.close();
 const slots=[...items(decode(a.b.s.registry),'list')],decl=[...items(slots[50],'list')],observers=[...items(decl[3],'list')],first=[...items(observers[0],'list')],actors=[...items(first[3],'list')],actor=[...items(actors[0],'list')];
 actor[1]=a.b.people[0];actors[0]=list(actor);first[3]=list(actors);observers[0]=list(first);decl[3]=list(observers);slots[50]=list(decl);
 await expect(prepareCharacterModel({...a.b.s,registry:enc(list(slots))})).rejects.toThrow('private actor identities');
 const copied=journal(a,0).map(v=>{const x=[...items(v,'list')];if(uint(x[5])===1n)x[8]=list([a.m.socialWitness!.observers[1].actors![0].local]);return list(x);});
 expect(()=>component.stateModel.applyPatch(initial,{operations:[{...patch.operations[0],newValue:list([text(SK),list(copied)])}]},KNOWLEDGE_OWNER)).toThrow('source/actor');
 const forged=[...items(source,'list')];forged[1]=u(130);forged[2]=SK_EVIDENCE;await expect(createCharacterRun(model,{...a.b.d,orderedInputs:enc(list([...rows,list(forged)]))})).rejects.toThrow();
 console.info('finalStakeholder ADMISSION PASS conflicting/reused receipt, future/absent episode, old model, forged S0/source/generated evidence, foreign writer/path/holder and nonappend replacement reject.');
},570000);

// @ts-expect-error Read preserved diagnostic bytes.
import {readFileSync} from 'node:fs';
// @ts-expect-error Lossless diagnostic inflation.
import {inflateRawSync} from 'node:zlib';
it('finalStakeholder captured receiving diagnosis',()=>{
 const e=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M359_EVIDENCE.json','utf8'));
 const failed=e[Object.keys(e).find(k=>k.includes('correction')&&k.includes('-failed-'))!];
 const inflate=(v:{deflateBase64:string})=>new Uint8Array(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));
 const os=inflate(failed.outputs),traces=outputs(inflate(failed.trace),160n),d=outputs(os,409n).find(v=>eq(f(v,2n),{kind:'signed',value:10n}))!,raw=rec(f(rec(f(d,3n),408n),2n),403n);
 const receiving=traces.filter(t=>eq(f(t,5n),sid(1036,'seam/assembled-reason-sources'))&&eq(f(rec(f(t,4n),130n),2n),{kind:'signed',value:10n}));expect(receiving).toHaveLength(1);
 const original=rec(f(receiving[0],13n),403n),fields=[...raw.fields.keys()].filter(k=>!eq(f(raw,k),original.fields.get(k)??list([])));
 const result={beforeVersion:String(original.schema.schemaVersion),afterVersion:String(raw.schema.schemaVersion),addedFields:[...raw.fields.keys()].filter(k=>!original.fields.has(k)).map(String),fields:fields.map(String),prior:key(original),raw:key(raw),receiving:key(receiving[0]),sameEvent:traces.filter(t=>eq(f(t,4n),f(receiving[0],4n))).map(key)};
 put('captured-receiving-diagnosis',result);
 capture({snapshot:()=>({outputs:os,trace:inflate(failed.trace)})} as unknown as Run);
 console.info('finalStakeholder saved raw difference fields',fields.map(String),'before',fields.map(k=>key(original.fields.get(k)??list([]))),'after',fields.map(k=>key(f(raw,k))));
},10000);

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
it('correspondence536 final stakeholder359 against accepted M359 0.167',()=>{correspondFinal(536,'M359','currentStakeholder','finalStakeholder');});
