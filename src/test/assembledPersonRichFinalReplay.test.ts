/** M455: final0.186 replay of accepted M390 (context, inferred goals and hearsay to native appraisal).
 * Assertions are M390's unchanged; only receiver, evidence path, version label and names differ. */
import {simInstant} from '../substrate/time';
import {it,expect,afterEach,vi} from 'vitest';
import {fixture,start,rec,f,uint,items,key,decode,enc,list,text,C,u,cachedMemory,type Case,type CanonicalValue} from './fixtures/assembledPersonRichFinal';
import {PERSON_INFERENCE_RICH as P,PERSON_SOURCE,personEstimates,personInferencePath,personInferenceHistory,validatePersonSources} from '../assembled/personInference';
import {restorePreparedCharacterRun,createCharacterRun} from '../assembled/character';
import {restoreAuthoritativeState,AuthoritativeState} from '../substrate/state';
import {record,signed,typedIdentifier as id} from '../substrate/canonicalEncoding';
import * as traceProducer from '../substrate/trace';
import {fearGuiltRecord as fr} from '../campaign3/fearGuiltCodecs';
import {personGoalRecord as gr} from '../campaign3/personGoalCodecs';
import {hearsayRecord as hr} from '../campaign3/hearsayCodecs';
import {infer as fear} from '../campaign3/fearGuiltMath';
import {infer as goal} from '../campaign3/personGoalMath';
import {infer as hearsay,learn as hear} from '../campaign3/hearsayMath';
import * as F from '../campaign3/fearGuiltModel';
import * as G from '../campaign3/personGoalModel';
import * as H from '../campaign3/hearsayModel';
import {correspondEvidence,correspondSave} from './fixtures/finalSaveCorrespondence';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless evidence.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M455_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const put=(k:string,v:unknown)=>{const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',plan:'bff53e12'};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:X|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(e).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result?.errors,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),trace:pack(active.r.snapshot().trace)});}active=undefined;vi.restoreAllMocks();});
const report=(x:X)=>items(decode(x.r.snapshot().outputs),'list').filter(v=>tag(v)==='assembled-social-people/0.1/appraisal').map(v=>items(items(items(v,'list').find(v=>tag(v)===P+'/factor')!,'list')[6],'list'));
const fraction=(v:CanonicalValue)=>items(v,'list').map(v=>{if(typeof v==='boolean'||v.kind!=='rational')throw Error('fraction');return v.numerator+'/'+v.denominator;}).join()||'unknown';
for(const name of ['fear','goal','mirror','hub','hearsay','denied','hiddenTrue','hiddenFalse'] as Case[])it('person455 native '+name,async()=>{
 const x=await start(fixture(name));active=x;let save2:Uint8Array|undefined;const prefixes:unknown[]=[];
 for(let i=0;i<32;i++){if(!await x.r.settleNextInstant())break;expect(i).toBeLessThan(31);if(x.r.snapshot().clock===2n)save2=x.r.save();prefixes.push({at:String(x.r.snapshot().clock),save:hash(x.r.save())});}
 const a=report(x);expect(a).toHaveLength(4);const at=(t:number,n:number)=>fraction(a[t-1][n]),col=x.b.factor==='wrongdoing'?9:x.b.factor==='goal'?10:11;
 const outputs=items(decode(x.r.snapshot().outputs),'list'),joint=outputs.filter(v=>tag(v)==='assembled-body-appraisal/0.1');
 const rows=joint.map(v=>items(items(v,'list')[4],'list').map(v=>items(v,'list')).find(v=>key(v[0])===key(x.b.task))??[]);
 // Liveness is required for every compared known estimate, before its assertion.
 expect(rows[0]).toEqual([]);for(let t=2;t<=4;t++){const known=at(t,col)!=='unknown';expect(rows[t-1].length, name+' native liveness at '+t).toBe(known?5:2);if(!known)expect(rows[t-1][1]).toEqual(text('Unavailable'));}
 if(name==='fear'||name.startsWith('hidden'))expect([at(1,9),at(2,9),at(3,9),at(4,9)]).toEqual(['unknown','3/4','3/8','3/28']);
 if(name==='goal')expect([at(1,10),at(2,10),at(3,10),at(4,10)]).toEqual(['unknown','unknown','3/4','9/10']);
 if(name==='mirror')expect([at(3,10),at(4,10)]).toEqual(['1/4','9/10']);
 if(name==='hub')expect([at(2,10),at(3,10),at(4,10)]).toEqual(['unknown','1/2','1/2']);
 if(name==='hearsay')expect([at(2,11),at(3,11),at(4,11),at(4,12),at(4,13)]).toEqual(['0/1','1/1','1/1','1/1','1/1']);
 if(name==='denied')expect(a.map(v=>fraction(v[11]))).toEqual(Array(4).fill('unknown'));
 const state=restoreAuthoritativeState(decode(x.r.snapshot().state)),history=personInferenceHistory(state.read(personInferencePath(C,x.b.target)).value,C,{target:x.b.target,tasks:[],rich:{destination:1n,speaker:x.b.speaker}},1000000n);expect(history).toHaveLength(4);
 const traces=items(decode(x.r.snapshot().trace),'list').map(v=>rec(v,160n)),safe=enc(list([state.canonicalValue(),list(outputs),list(traces.filter(t=>key(f(rec(f(t,4n),130n),5n))!==key(PERSON_SOURCE)).map(t=>record(t.schema,new Map([...t.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):v])))))]));
 expect(x.r.diagnostic()).toBeUndefined();expect(save2).toBeDefined();
 put(name,{pass:true,candidate:'0.186',registry:pack(x.b.s.registry),inputs:pack(x.b.d.orderedInputs),initial:pack(x.b.d.initialState),appraisals:pack(enc(list(a.map(list)))),taskRows:pack(enc(list(rows.map(list)))),safe:pack(safe),save2:pack(save2!),terminal:pack(x.r.save()),prefixes,draws:traces.flatMap(t=>items(f(t,14n),'list')).length});
},560000);
it('person455 privacy',()=>{const e=JSON.parse(readFileSync(file,'utf8'));expect(e.hiddenTrue.safe.sha256).toBe(e.hiddenFalse.safe.sha256);expect(e.hiddenTrue.draws).toBe(0);expect(e.hiddenFalse.draws).toBe(0);put('privacy',{pass:true,wholeStateOutputsPostSourceTrace:true,actualDraws:0});});
it('person455 persistence rollback admission',async()=>{
 const x=await start(fixture('fear'));active=x;
 const before=x.r.snapshot();let hit=false;const original=traceProducer.traceRecordValue,spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{const r=original(v);if(v.seamVersion===P+'-candidate'&&v.statePatch.operations.length){hit=true;throw Error('M455 owned rollback');}return r;});
 try{await expect(x.r.settleNextInstant()).rejects.toThrow('M455 owned rollback');expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(x.r.snapshot()[k])).toBe(hash(before[k]));}finally{spy.mockRestore();}
 const a=await start(fixture('hearsay'));active=a;while(a.r.snapshot().clock<2n)expect(await a.r.settleNextInstant()).toBe(true);
 const saved=a.r.save(),b=cachedMemory(await restorePreparedCharacterRun(a.m,{initialState:a.b.d.initialState,orderedInputs:a.b.d.orderedInputs,save:saved}));expect(hash(b.save())).toBe(hash(saved));let n=0;
 for(let i=0;i<32;i++){const more=await a.r.settleNextInstant();expect(await b.settleNextInstant()).toBe(more);expect(hash(b.save())).toBe(hash(a.r.save()));if(!more)break;n++;expect(i).toBeLessThan(31);}
 const initial=restoreAuthoritativeState(decode(a.b.d.initialState)),learned=restoreAuthoritativeState(decode(a.r.snapshot().state)).read(personInferencePath(C,a.b.target)).value!;
 const forged=new AuthoritativeState([...initial.entries(),{path:personInferencePath(C,a.b.target),value:learned}]);
 await expect(createCharacterRun(a.m,{...a.b.d,initialState:enc(forged.canonicalValue())})).rejects.toThrow('initial person belief must be absent');
 const source=items(decode(a.b.d.orderedInputs),'list').filter(v=>key(items(v,'list')[2])===key(PERSON_SOURCE)).map(v=>{const r=items(v,'list');return {dueAt:simInstant((r[0]as {value:bigint}).value),payload:r[3]};});
 const changed=source.map((e,i)=>{if(i!==1)return e;const p=[...items(e.payload,'list')],t=[...items(p[8],'list')];t[6]=u(1);p[8]=list(t);return {...e,payload:list(p)};});
 expect(()=>validatePersonSources(changed,{target:a.b.target,tasks:[],rich:{destination:1n,speaker:a.b.speaker}})).toThrow('conflicting delivered ticket');
 put('persistence',{pass:true,successors:n,rollback:true,forgedS0:true,conflictingTicket:true,terminal:pack(a.r.save())});
},560000);
it('person455 receiving exactness',()=>{
 const e=JSON.parse(readFileSync(file,'utf8'));
 const unpack=(v:any)=>decode(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));
 const expected:Record<string,string[]>={
  fear:['11/160','11/320','11/1120'],goal:['Unavailable','11/160','33/400'],
  mirror:['Unavailable','11/480','33/400'],hub:['Unavailable','11/240','11/240'],
  hearsay:['0/1','11/120','11/120'],denied:['Unavailable','Unavailable','Unavailable']
 };
 for(const [name,want]of Object.entries(expected)){
  const rows=items(unpack(e[name].taskRows),'list').map(v=>items(v,'list')).slice(1);
  const got=rows.map(v=>v.length===2?'Unavailable':fraction(list([v[3]])));
  expect(got).toEqual(want);for(const r of rows)if(r.length===5)expect(r[3]).toEqual(r[4]);
  const trace=items(f(rec(unpack(e[name].terminal),132n),11n),'list').map(v=>rec(v,160n));
  expect(trace.some(t=>items(f(t,11n),'list').some(r=>{const p=rec(f(rec(r,147n),2n),140n);return uint(f(p,1n))===810n&&uint(f(p,2n))===2n;}))).toBe(true);
 }
 put('receiving',{pass:true,actualTaskCoordinates:expected,ownedRead:true,scope:'native appraisal; no sampled action claim'});
});
const opt=(v:CanonicalValue|undefined)=>list(v===undefined?[]:[v]),rational=(v:{numerator:bigint;denominator:bigint}|undefined)=>v?v.numerator+'/'+v.denominator:'unknown';
const sample=(channels:CanonicalValue[])=>list([list([text('sample'),u(0),u(0),u(0),u(0),list([]),list([]),...channels]),list([])]);
it('person455 finite original correspondence',()=>{
 let fears=0,goals=0,hears=0;
 const values=[undefined,false,true],triples=values.flatMap(a=>values.flatMap(b=>values.map(c=>[a,b,c])));
 for(const a of triples)for(const b of triples){
  const old=fr(1171,[list([a,b].map((v,i)=>fr(1170,[id(1174,u(i+1)),F.HOLDERS[1],signed(i+1),F.TARGET,F.INCIDENT,...v.map(opt)])))]);
  const rows=[a,b].map(v=>sample([...v.map(opt),list([]),list([]),list([]),list([])])),x=personEstimates(rows,undefined),y=fear(old,1);
  expect(rational(x.wrongdoing)).toBe(rational(y.weight));expect(rational(x.wrongdoingOdds)).toBe(rational(y.odds));fears++;
 }
 const combos=[undefined,1,2,3,4,5].flatMap(r=>[undefined,1,2].map(d=>[r,d]));
 for(const a of combos)for(const b of combos){
  const old=gr(1184,[list([a,b].map((v,i)=>gr(1183,[id(1175,u(i+1)),G.HOLDERS[1],signed(i+1),G.TARGET,G.INCIDENT,...v.map(x=>opt(x===undefined?undefined:u(x)))])))]);
  const rows=[a,b].map(v=>sample([list([]),list([]),list([]),...v.map(x=>opt(x===undefined?undefined:u(x))),list([]),list([])])),x=personEstimates(rows,undefined),y=goal(old,1);
  expect(rational(x.goal)).toBe(rational(y.weight));expect(rational(x.goalOdds)).toBe(rational(y.odds));goals++;
 }
 for(const d1 of values)for(const h1 of values)for(const d2 of values)for(const h2 of values){
  let old:CanonicalValue=hr(1200,[list([])]);const rows:CanonicalValue[]=[];
  for(const [i,v]of [[d1,h1],[d2,h2]].entries()){
   for(const channel of [1,2]){const val=v[channel-1];old=hear(old,hr(1199,[id(1176,u(i*2+channel)),H.HOLDERS[1],signed(i+1),H.TARGET,H.INCIDENT,u(channel),channel===1?H.TARGET:H.HOLDERS[0],u(channel===1?0:i+1),opt(val)]),1,1);}
   rows.push(sample([list([]),list([]),list([]),list([]),list([]),opt(v[0]),list(v[1]===undefined?[]:[H.HOLDERS[0],u(i+1),v[1]])]));
  }
  const x=personEstimates(rows,undefined),y=hearsay(old,1);expect(rational(x.reputation)).toBe(rational(y.estimate));expect(rational(x.direct)).toBe(rational(y.direct));expect(rational(x.hearsay)).toBe(rational(y.hearsay));hears++;
 }
 expect([fears,goals,hears]).toEqual([729,324,81]);
 put('finite',{pass:true,fearVectors:fears,goalVectors:goals,hearsayVectors:hears,contracts:['FEAR_GUILT0.1 ContextOdds','PERSON_GOAL0.1 RouteAndOutcome','HEARSAY0.1 DirectPriority'],scope:'two observation prefixes including unknown; native causal controls are separate'});
});
it('carry455 M390 older-declaration terminal against M454 final split terminal',()=>{
 const carryFile='docs/planning/ASSEMBLED_CHARACTER_M390_CARRY.json',finalFile='docs/planning/ASSEMBLED_CHARACTER_M454_EVIDENCE.json',bytes=[carryFile,finalFile].map(p=>readFileSync(p));
 const carry=JSON.parse(bytes[0]),final=JSON.parse(bytes[1]);expect(carry.to).toBe('0.172');expect(final.candidate).toBe('0.186');
 const row=correspondSave(carry.terminal,final['split-live'].terminal,'/carry/0.172->0.186');
 put('carry',{pass:true,from:'0.172 M390 older declaration',to:'0.186 M454 split',sources:Object.fromEntries([carryFile,finalFile].map((p,i)=>[p,hash(bytes[i])])),noSimulation:true,...row});
});
it('correspondence455 final rich person saves against accepted M390/0.172',()=>{
 const oldFile='docs/planning/ASSEMBLED_CHARACTER_M390_EVIDENCE.json',oldBytes=readFileSync(oldFile),old=JSON.parse(oldBytes),now=JSON.parse(readFileSync(file,'utf8'));
 expect(Object.keys(now).filter(k=>k.startsWith('failure-'))).toEqual([]);
 const classify=(p:string)=>/\/(save2|terminal)$/.test(p)?'save' as const:/^\/[A-Za-z]+\/(registry|inputs|initial|appraisals|taskRows)$/.test(p)?'exact' as const:/^\/[A-Za-z]+\/safe$/.test(p)?'within' as const:undefined;
 const c=correspondEvidence(old,now,classify);
 now.correspondence={prior:390,priorEvidence:{[oldFile]:hash(oldBytes)},candidate:'0.186',...c};
 writeFileSync(file,JSON.stringify(now,null,2)+'\n');console.info('M455 correspondence',c.rows.length,c.rows.reduce((n:number,r:any)=>n+r.traceRows,0),c.exact.length,c.within.length,c.rows.filter((r:any)=>r.positiveFormation).map((r:any)=>r.path));
},300000);
