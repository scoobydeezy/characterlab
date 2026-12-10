/** M457: final-candidate port of the accepted M392 original fixture programs; compare admitted channels and every inference
 * prefix to shared successor operators. These are control runtimes in tests only. */
import {it,expect} from 'vitest';
import {canonicalEncode as enc,list,text,unsigned as u,signed,type CanonicalValue} from '../substrate/canonicalEncoding';
import {dataRecord as rec,dataField as f,dataItems as items,dataKey as key,dataUnsigned as uint} from '../campaign2/canonicalData';
import {simInstant} from '../substrate/time';
import {personEstimates,personSource,richPersonProjection,PERSON_INFERENCE,PERSON_INFERENCE_RICH as P,attributedStatus,knowledgeRelevance,controlledTargetKnowledge,type PersonInference} from '../assembled/personInference';
import {sid} from '../assembled/skill';
import {semanticReferentFromAuthoredContent as ref} from '../substrate/referentOrigin';
import * as F from '../campaign3/fearGuiltModel';
import * as G from '../campaign3/personGoalModel';
import * as H from '../campaign3/hearsayModel';
import * as S from '../campaign3/personstateModel';
import * as A from '../campaign3/attributedModel';
import * as FF from './fearGuiltFixtures';
import * as GF from './personGoalFixtures';
import * as HF from './hearsayFixtures';
import * as SF from './personstateFixtures';
import * as AF from './attributedFixtures';
import {createFearGuiltRuntime} from '../campaign3/fearGuiltRuntime';
import {createPersonGoalRuntime} from '../campaign3/personGoalRuntime';
import {createHearsayRuntime} from '../campaign3/hearsayRuntime';
import {createPersonStateRuntime} from '../campaign3/personstateRuntime';
import {createAttributedRuntime} from '../campaign3/attributedRuntime';
import {infer as fearInfer} from '../campaign3/fearGuiltMath';
import {infer as goalInfer} from '../campaign3/personGoalMath';
import {infer as hearInfer} from '../campaign3/hearsayMath';
import {estimates as oldEstimates} from '../campaign3/personstateMath';
import {claim,attribution,relevance,targetStatus} from '../campaign3/attributedMath';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error evidence compression.
import {deflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M457_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(v:CanonicalValue)=>{const b=enc(v);return {sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')};};
const put=(k:string,v:unknown)=>{const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',plan:'ac075288'};k='original/'+k;expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
const eq=(a:CanonicalValue,b:CanonicalValue)=>key(a)===key(b),opt=(v:CanonicalValue|undefined)=>list(v===undefined?[]:[v]),empty=()=>list([]),frac=(q:{numerator:bigint;denominator:bigint}|undefined)=>q?q.numerator+'/'+q.denominator:'unknown',optional=(v:CanonicalValue)=>{const x=items(v,'list');return x.length?frac(x[0] as any):'unknown';};
const target=ref(sid(1038,'content/person392-target')),speaker=ref(sid(1038,'content/person392-speaker')),recipient=sid(1000,'observer/assembled-communication/a'),proposition=ref(sid(1038,'content/person392-proposition'));
const sample=(at:number,channels:CanonicalValue[],conduct:CanonicalValue=empty(),cue:CanonicalValue=empty())=>list([text('comparison-only'),u(at),u(0),target,u(at),conduct,cue,...channels]);
const row=(s:CanonicalValue)=>list([s,empty()]);
const records=(out:readonly CanonicalValue[],type:bigint)=>out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===type).map(v=>rec(v,type));
const at=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='signed'?Number(v.value):-1;
it('person457 original rich case prefixes',async()=>{
 const entries=[
  {kind:'fear',fixtures:FF,model:await F.compileFearGuiltModel(F.fearGuiltRecipe()),make:async(m:any,b:Uint8Array)=>createFearGuiltRuntime(m,await F.compileFearGuiltInputs(m,FF.initialState,b,FF.seed)),holders:F.HOLDERS,j:1173n,o:1170n,path:F.path,infer:fearInfer},
  {kind:'goal',fixtures:GF,model:await G.compilePersonGoalModel(G.personGoalRecipe()),make:async(m:any,b:Uint8Array)=>createPersonGoalRuntime(m,await G.compilePersonGoalInputs(m,GF.initialState,b,GF.seed)),holders:G.HOLDERS,j:1186n,o:1183n,path:G.path,infer:goalInfer},
  {kind:'hearsay',fixtures:HF,model:await H.compileHearsayModel(H.hearsayRecipe()),make:async(m:any,b:Uint8Array)=>createHearsayRuntime(m,await H.compileHearsayInputs(m,HF.initialState,b,HF.seed)),holders:H.HOLDERS.slice(1),j:1202n,o:1199n,path:(i:number)=>H.path(i+1),infer:hearInfer}
 ];
 for(const e of entries)for(const [name,raw]of Object.entries(e.fixtures.cases())){
  const frames=raw as any[],ordered=(e.fixtures.ordered as any)(frames),r=await e.make(e.model,ordered),prefixes:unknown[]=[],projected:CanonicalValue[][]=[[],[]];
  const defs=e.holders.map(()=>({target,tasks:[],rich:{destination:BigInt(frames[0].desired??1),speaker}} as PersonInference));
  const sources=e.holders.map((_,i)=>frames.map((x,n)=>{const suffix=i===0?'A':'B',fear=e.kind==='fear'?[x.truth,x.animal,x.accusation,x.display,x['access'+suffix],opt(x['animal'+suffix]),opt(x['possession'+suffix])]:[],route=e.kind==='goal'?[u(x.routing),x.success,x['action'+suffix],x['outcome'+suffix],x['mirror'+suffix]]:[],testimony=e.kind==='hearsay'?[x.truth,list([x.direct]),x['direct'+suffix],list([x.private]),x.privateAccess,x.delivery,u(x.ticket),x['report'+suffix]]:[];
   return {dueAt:simInstant(BigInt(n+1)),payload:list([text(P),true,false,false,empty(),false,list(fear),list(route),list(testimony)])};}));
  if(e.kind==='goal')expect(new Set(frames.map(v=>v.desired)).size).toBe(1);
  for(let n=1;n<=frames.length;n++){
   expect(await r.settle()).toBeDefined();const snap=r.snapshot(),checks:unknown[]=[];
   for(let i=0;i<2;i++){
    const judgment=records(snap.outputs,e.j).find(v=>at(f(v,2n))===n&&eq(f(v,3n),e.holders[i]))!;expect(judgment).toBeDefined();
    const actual=personEstimates(projected[i],undefined),value=e.kind==='fear'?actual.wrongdoing:e.kind==='goal'?actual.goal:actual.reputation;
    expect(frac(value),e.kind+'/'+name+'/'+n+'/'+i).toBe(optional(f(judgment,e.kind==='hearsay'?7n:6n)));
    if(e.kind!=='hearsay')expect(frac(e.kind==='fear'?actual.wrongdoingOdds:actual.goalOdds)).toBe(optional(f(judgment,5n)));
    else{expect(frac(actual.direct)).toBe(optional(f(judgment,5n)));expect(frac(actual.hearsay)).toBe(optional(f(judgment,6n)));}
    const observed=records(snap.outputs,e.o).filter(v=>at(f(v,3n))===n&&eq(f(v,2n),e.holders[i])),channels=richPersonProjection(sources[i][n-1],sources[i],defs[i]).channels;
    let expected:CanonicalValue[];
    if(e.kind==='fear'){expect(observed).toHaveLength(1);expected=[f(observed[0],6n),f(observed[0],7n),f(observed[0],8n),empty(),empty(),empty(),empty()];}
    else if(e.kind==='goal'){expect(observed).toHaveLength(1);expected=[empty(),empty(),empty(),f(observed[0],6n),f(observed[0],7n),empty(),empty()];}
    else{expect(observed).toHaveLength(2);const direct=observed.find(o=>uint(f(o,6n))===1n)!,hear=observed.find(o=>uint(f(o,6n))===2n)!,v=items(f(hear,9n),'list');expected=[empty(),empty(),empty(),empty(),empty(),f(direct,9n),v.length?list([speaker,f(hear,8n),v[0]]):empty()];}
    expect(list(channels),e.kind+'/'+name+' source'+n+'/'+i).toEqual(list(expected));
    checks.push({holder:i,estimate:frac(value),judgment:pack(judgment),admitted:pack(list(channels))});projected[i].push(row(sample(n,[...channels])));
   }
   prefixes.push({at:n,save:hash(r.save()),checks});
  }
  expect(await r.settle()).toBeUndefined();
  for(let i=0;i<2;i++){const original=e.infer(r.snapshot().state.read(e.path(i)).value??f(records(r.snapshot().outputs,e.j).filter(v=>eq(f(v,3n),e.holders[i])).at(-1)!,4n),1),p=personEstimates(projected[i],undefined);expect(frac(e.kind==='fear'?p.wrongdoing:e.kind==='goal'?p.goal:p.reputation)).toBe(frac('estimate'in original?original.estimate:original.weight));}
  put(e.kind+'/'+name,{pass:true,input:hash(ordered),terminal:hash(r.save()),prefixes,referenceLaw:1,sourceAndEveryPriorInference:true});
 }
},560000);
it('person457 original disposition cases',async()=>{
 const m=await S.compilePersonStateModel(S.personstateRecipe());
 for(const [name,frames]of Object.entries(SF.cases())){
  const ordered=SF.ordered(frames),r=createPersonStateRuntime(m,await S.compilePersonStateInputs(m,SF.initialState,ordered,SF.seed)),rows:CanonicalValue[][]=[[],[]],prefixes:unknown[]=[];
  for(const [n,x]of frames.entries()){
   expect(await r.settle()).toBeDefined();const out=r.snapshot().outputs,actual=items(f(records(out,1155n)[n],5n),'list')[0]===true,checks:unknown[]=[];
   for(let i=0;i<2;i++){const source=list([text(PERSON_INFERENCE),actual,x.execute??true,i===0?x.a??true:x.b??true,list([i===0?x.cueA??true:x.cueB??true]),i===0?x.accessA??true:x.accessB??true]),s=personSource(source),current=sample(n+1,[],list(s.executed&&s.conductAccess?[s.actualIntent]:[]),list(s.cue));
    const observed=records(out,1164n).find(v=>at(f(v,3n))===n+1&&eq(f(v,2n),S.HOLDERS[i+1]))!,cue=records(out,1163n).find(v=>at(f(v,3n))===n+1&&eq(f(v,2n),S.HOLDERS[i+1]))!,j=records(out,1153n).find(v=>at(f(v,2n))===n+1&&eq(f(v,3n),S.HOLDERS[i+1]))!;
    expect(items(current,'list')[5]).toEqual(f(observed,4n));expect(items(current,'list')[6]).toEqual(f(cue,4n));const p=personEstimates(rows[i],current);expect(frac(p.disposition)).toBe(optional(f(j,5n)));expect(frac(p.intention)).toBe(optional(f(j,6n)));
    checks.push({holder:i,disposition:frac(p.disposition),intention:frac(p.intention),appraisal:pack(j),sample:pack(current)});rows[i].push(row(current));
   }prefixes.push({at:n+1,save:hash(r.save()),checks});
  }
  expect(await r.settle()).toBeUndefined();for(let i=0;i<2;i++){const a=oldEstimates(r.snapshot().state.read(S.path(i+1)).value!,1),b=personEstimates(rows[i],undefined);expect(frac(a.disposition)).toBe(frac(b.disposition));}
  put('disposition/'+name,{pass:true,reference:'Split',input:hash(ordered),terminal:hash(r.save()),prefixes,sourceAndEveryPriorInference:true});
 }
},560000);
it('person457 original attribution cases',async()=>{
 const m=await A.compileAttributedModel(A.attributedRecipe());
 for(const [name,frames]of Object.entries(AF.cases())){
  const ordered=AF.ordered(frames),r=createAttributedRuntime(m,await A.compileAttributedInputs(m,AF.initialState,ordered,AF.seed)),rows:CanonicalValue[][]=[[],[]],own:(boolean|undefined)[]=[undefined,undefined],prefixes:unknown[]=[];
  const d:PersonInference={target,tasks:[],rich:{destination:1n,speaker},knowledge:{recipient,proposition,topic:list([text('topic'),target,proposition])}},sources=frames.map(x=>({dueAt:simInstant(BigInt(x.at)),payload:list([text('assembled-person-inference/0.3'),true,false,false,empty(),false,empty(),empty(),empty(),list([x.truth??true,list([x.own??true]),x.ownAccess??true,list([x.target??false]),x.targetAccess??true,u(x.report??3)])])}));
  for(const x of frames){expect(await r.settle()).toBeDefined();const out=r.snapshot().outputs,checks:unknown[]=[];
   for(const [i,h]of [0,2].entries()){const observation=records(out,1133n).find(v=>at(f(v,3n))===x.at&&eq(f(v,2n),A.HOLDERS[h])&&uint(f(v,6n))===1n)!,value=items(f(observation,4n),'list');if(value.length)own[i]=value[0]===true;
    const s=sample(x.at,Array.from({length:7},empty));rows[i].push(row(list([...items(s,'list'),f(observation,4n),f(observation,5n),u(x.at)])));
    const probe=records(out,1136n).find(v=>at(f(v,2n))===x.at&&eq(f(v,3n),A.HOLDERS[h]))!,knowledge=f(probe,4n),status=attributedStatus(rows[i]);expect(status).toBe(attribution(knowledge,1));
    expect(knowledgeRelevance(own[i],status).map(v=>Number(v.numerator))).toEqual(relevance(knowledge,status,1));expect(list(own[i]===undefined?[]:[own[i]])).toEqual(claim(knowledge));
    checks.push({holder:h,status,relevance:knowledgeRelevance(own[i],status).map(frac),probe:pack(probe)});
   }
   const receipts=records(out,1133n).filter(v=>eq(f(v,2n),A.HOLDERS[1])&&uint(f(v,6n))===2n).map(v=>list([f(v,1n),recipient,f(v,3n),f(v,4n),d.knowledge!.topic])),control=controlledTargetKnowledge(sources,d,BigInt(x.at),receipts),probe=records(out,1136n).find(v=>at(f(v,2n))===x.at&&eq(f(v,3n),A.HOLDERS[1]))!,claimValue=items(f(probe,5n),'list');
   expect(uint(items(control,'list')[3])).toBe(BigInt(claimValue.length?(claimValue[0]===true?3:2):1));
   prefixes.push({at:x.at,save:hash(r.save()),checks,targetControl:pack(control)});
  }
  expect(await r.settle()).toBeUndefined();put('attribution/'+name,{pass:true,reference:'LatestReport',input:hash(ordered),terminal:hash(r.save()),prefixes,ownTargetAttributionDistinct:true,sourceTiming:'aligned received-evidence prefixes; native learning140 -> subsequent choice'});
 }
},560000);
