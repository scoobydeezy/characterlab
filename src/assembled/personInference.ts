/** Observer-local person estimates. One PERSON owner; no private target operand. */
import {list,text,unsigned as u,type CanonicalValue} from '../substrate/canonicalEncoding';
import {dataItems as items,dataKey as key,dataText as txt,dataUnsigned as uint,dataIdentity as id,dataField as f,dataRecord as rec,invalidModel} from '../campaign2/canonicalData';
import {ExactRational as Q} from '../substrate/exactMath';
import {qValue} from '../campaign2/cognitiveMath';
import type {StatePath} from '../substrate/state';
import type {Strategy} from './strategy';
import type {TimeLimit} from './timeDomain';
import {validateSemanticReferent} from '../substrate/referentOrigin';
import {compareAffectFactors} from '../campaign3/affectFactorComparison';
import type {ScheduledEvent} from '../substrate/scheduler';
import {BODY_OBSERVER} from './body';
import {sid} from './skill';
export const PERSON_INFERENCE_KNOWLEDGE='assembled-person-inference/0.3',PERSON_KNOWLEDGE_TOPIC='assembled-person-knowledge/0.1';
export const PERSON_INFERENCE_RICH='assembled-person-inference/0.2';
export const PERSON_INFERENCE='assembled-person-inference/0.1',PERSON_INFERENCE_VERSION=PERSON_INFERENCE+'-candidate';
export const PERSON_SOURCE=sid(1001,'event/assembled-person-evidence-source');
const require=(b:boolean,m:string)=>{if(!b)invalidModel('person inference '+m);};
const eq=(a:CanonicalValue,b:CanonicalValue)=>key(a)===key(b);
export type PersonFactor='disposition'|'intention'|'wrongdoing'|'goal'|'reputation'|'explain'|'defer';
export type PersonInference={target:CanonicalValue;tasks:{task:CanonicalValue;factor:PersonFactor;desired:boolean}[];rich?:{destination:bigint;speaker:CanonicalValue};knowledge?:{proposition:CanonicalValue;topic:CanonicalValue;recipient:CanonicalValue}};
export function compilePersonInference(v:CanonicalValue,targets:readonly CanonicalValue[],strategy:Strategy,richAllowed=false,knowledgeAllowed=false):PersonInference|undefined{
 const a=items(v,'list');require(a.length===2&&(txt(a[0])===PERSON_INFERENCE||richAllowed&&txt(a[0])===PERSON_INFERENCE_RICH||knowledgeAllowed&&txt(a[0])===PERSON_INFERENCE_KNOWLEDGE),'declaration');const rows=items(a[1],'list');require(rows.length<=1,'one controlled participant');if(!rows.length)return undefined;
 const knowledge=txt(a[0])===PERSON_INFERENCE_KNOWLEDGE,rich=knowledge||txt(a[0])===PERSON_INFERENCE_RICH,r=items(rows[0],'list');require(r.length===(knowledge?6:rich?4:2)&&targets.some(t=>eq(t,r[0])),'existing local target');
 const tasks=items(r[1],'list').map(v=>{const x=items(v,'list');require(x.length===3&&strategy.some(t=>eq(t.task,x[0]))&&(knowledge?['disposition','intention','wrongdoing','goal','reputation','explain','defer']:rich?['disposition','intention','wrongdoing','goal','reputation']:['disposition','intention']).includes(txt(x[1]))&&typeof x[2]==='boolean','task factor');
 return {task:x[0],factor:txt(x[1]) as PersonFactor,desired:x[2]===true};});
 require(tasks.length>0&&new Set(tasks.map(t=>key(t.task))).size===tasks.length,'unique task factors');
 if(rich){require([1n,2n].includes(uint(r[2])),'controlled destination');validateSemanticReferent(r[3]);require(!eq(r[0],r[3])&&!eq(f(rec(strategy[0].task,371n),1n),r[3]),'distinct speaker');}
 if(knowledge){validateSemanticReferent(r[4]);require(id(r[5]).namespaceId===1000n,"recipient identity");require(tasks.every(t=>!['explain','defer'].includes(t.factor)||!t.desired),'relevance task polarity');for(const factor of ['explain','defer'])require(tasks.filter(t=>t.factor===factor&&!t.desired).length===1,'one explain/defer task');}
 return {target:r[0],tasks,...(rich?{rich:{destination:uint(r[2]),speaker:r[3]}}:{}),...(knowledge?{knowledge:{recipient:r[5],proposition:r[4],topic:list([text(PERSON_KNOWLEDGE_TOPIC),r[0],r[4]])}}:{})};
}
const optionalBoolean=(v:CanonicalValue)=>{const xs=items(v,'list');require(xs.length<=1&&xs.every(x=>typeof x==='boolean'),'optional Boolean');return xs;};
export function personSource(v:CanonicalValue,d?:PersonInference){
 const a=items(v,'list'),rich=!!d?.rich;require(a.length===(d?.knowledge?10:rich?9:6)&&txt(a[0])===(d?.knowledge?PERSON_INFERENCE_KNOWLEDGE:rich?PERSON_INFERENCE_RICH:PERSON_INFERENCE)&&[1,2,3,5].every(i=>typeof a[i]==='boolean'),'source');
 const cue=optionalBoolean(a[4]),fear=rich?items(a[6],'list'):[],route=rich?items(a[7],'list'):[],testimony=rich?items(a[8],'list'):[];
 require(fear.length===0||fear.length===7&&fear.slice(0,5).every(x=>typeof x==='boolean'),'fear source');
 if(fear.length){optionalBoolean(fear[5]);optionalBoolean(fear[6]);}
 require(route.length===0||route.length===5&&uint(route[0])<=3n&&route.slice(1).every(x=>typeof x==='boolean'),'route source');
 require(testimony.length===0||testimony.length===8&&[0,2,4,5,7].every(i=>typeof testimony[i]==='boolean')&&uint(testimony[6])>=1n&&uint(testimony[6])<=8n,'testimony source');
 if(testimony.length){optionalBoolean(testimony[1]);optionalBoolean(testimony[3]);}
 const knowledge=d?.knowledge?items(a[9],'list'):[];if(d?.knowledge){require(knowledge.length===6&&[0,2,4].every(i=>typeof knowledge[i]==='boolean')&&uint(knowledge[5])<=3n,'knowledge source');optionalBoolean(knowledge[1]);optionalBoolean(knowledge[3]);}
 return {knowledge,actualIntent:a[1]===true,executed:a[2]===true,conductAccess:a[3]===true,cue:a[5]===true?cue:[],fear,route,testimony};
}
/** Closed external-participant adapter. Only its safe projection reaches cognition. */
export function richPersonProjection(e:Pick<ScheduledEvent,'dueAt'|'payload'>,originals:readonly Pick<ScheduledEvent,'dueAt'|'payload'>[],d:PersonInference){
 const s=personSource(e.payload,d),fear=s.fear,route=s.route,testimony=s.testimony;
 let nervous:CanonicalValue[]=[],animal:CanonicalValue[]=[],possession:CanonicalValue[]=[],attempt:CanonicalValue[]=[],outcome:CanonicalValue[]=[],direct:CanonicalValue[]=[],hearsay:CanonicalValue[]=[],relay:CanonicalValue[]=[];
 if(fear.length){const p=Q.of(fear[1]===true||fear[2]===true?1n:0n),v=compareAffectFactors({likelihood:p,severity:Q.of(1n),vulnerability:Q.of(1n),control:Q.of(0n)},'SplitExposure');require(v.status==='Known','target fear');
  nervous=fear[3]===true&&fear[4]===true?[v.status==='Known'&&v.coordinates[1].numerator>0n]:[];animal=[...items(fear[5],'list')];possession=[...items(fear[6],'list')];
 }
 if(route.length){const mode=uint(route[0]),adopted=originals.some(o=>o.dueAt<e.dueAt),actual=!adopted||mode===0n?0n:mode===1n?1n:d.rich!.destination+(mode===2n?1n:3n),observed=route[4]===true&&actual>=2n?(actual%2n===0n?actual+1n:actual-1n):actual;
  attempt=route[2]===true&&actual?[u(observed)]:[];outcome=route[3]===true&&route[1]===true&&actual>=2n?[u(actual%2n===0n?1n:2n)]:[];
 }
 let speaker:boolean|undefined;
 for(const o of [...originals].filter(o=>o.dueAt<=e.dueAt).sort((a,b)=>a.dueAt<b.dueAt?-1:1)){const t=personSource(o.payload,d).testimony;if(t.length&&t[4]===true&&items(t[3],'list').length)speaker=items(t[3],'list')[0]===true;}
 if(testimony.length){direct=testimony[2]===true?[...items(testimony[1],'list')]:[];relay=testimony[5]===true&&speaker!==undefined?[d.rich!.speaker,testimony[6],speaker]:[];hearsay=testimony[7]===true?relay:[];}
 return {channels:[list(nervous),list(animal),list(possession),list(attempt),list(outcome),list(direct),list(hearsay)],relay};
}
export function validatePersonSources(originals:readonly Pick<ScheduledEvent,'dueAt'|'payload'>[],d:PersonInference){
 if(!d.rich)return;if(d.knowledge)require(originals.filter(e=>{const k=personSource(e.payload,d).knowledge;return k[2]===true&&items(k[1],'list').length;}).length<=16,'own knowledge capacity16');const seen=new Map<string,CanonicalValue>();
 for(const e of originals){const r=richPersonProjection(e,originals,d).relay;if(!r.length)continue;const k=key(list(r.slice(0,2)));require(!seen.has(k)||eq(seen.get(k)!,r[2]),'conflicting delivered ticket');seen.set(k,r[2]);}
}
export const personInferencePath=(C:CanonicalValue,target:CanonicalValue):StatePath=>({rootStateTypeId:810n,fieldId:2n,selectors:[{kind:'mapKey',key:list([C,target])}]});
export function personInferenceHistory(v:CanonicalValue|undefined,C:CanonicalValue,d:PersonInference,timeLimit:TimeLimit){
 if(v===undefined)return [] as CanonicalValue[];const a=items(v,'list');require(a.length===2&&txt(a[0])===(d.knowledge?PERSON_INFERENCE_KNOWLEDGE:d.rich?PERSON_INFERENCE_RICH:PERSON_INFERENCE),'state');
 const rows=items(a[1],'list');require(rows.length>0&&rows.length<=32,'history capacity');let last=0n;const seen=new Set<string>(),tickets=new Map<string,CanonicalValue>();
 for(const row of rows){const r=items(row,'list');require(r.length===2,'row');const s=items(r[0],'list');require(s.length===(d.knowledge?17:d.rich?14:7)&&eq(s[0],text((d.knowledge?PERSON_INFERENCE_KNOWLEDGE:d.rich?PERSON_INFERENCE_RICH:PERSON_INFERENCE)+'/observation'))&&eq(s[2],C)&&eq(s[3],d.target),'holder/target');
 const obs=id(s[1]),at=uint(s[4]);require(obs.namespaceId===1115n&&!seen.has(key(obs))&&at>last&&at<=timeLimit,'observation identity/time');seen.add(key(obs));last=at;
 for(const n of [5,6]){const x=items(s[n],'list');require(x.length<=1&&x.every(x=>typeof x==='boolean'),'evidence grammar');}
 if(d.rich){for(const n of [7,8,9,12])optionalBoolean(s[n]);for(const n of [10,11]){const v=items(s[n],'list');require(v.length<=1&&v.every(x=>uint(x)>=1n&&uint(x)<=(n===10?5n:2n)),'route evidence');}
 const h=items(s[13],'list');require(h.length===0||h.length===3&&eq(h[0],d.rich.speaker)&&uint(h[1])>=1n&&uint(h[1])<=8n&&typeof h[2]==='boolean','named report');if(h.length){const k=key(list(h.slice(0,2)));require(!tickets.has(k)||eq(tickets.get(k)!,h[2]),'conflicting observed ticket');tickets.set(k,h[2]);}}

 if(d.knowledge){optionalBoolean(s[14]);const status=items(s[15],'list');require(status.length<=1&&status.every(v=>uint(v)>=1n&&uint(v)<=3n),'attributed status');const own=id(s[16]);require(own.namespaceId===1168n,'own observation');uint(own.payload);}
 const e=rec(r[1],227n),support=items(f(e,8n),'set');require(eq(f(e,2n),BODY_OBSERVER)&&uint(f(e,3n))===at&&[4n,5n,6n,7n].every(n=>items(f(e,n),'set').length===0)&&support.length===1&&eq(f(rec(support[0],216n),1n),BODY_OBSERVER)&&eq(f(rec(support[0],216n),2n),obs),'experience association');
 }return [...rows];
}
export function personEstimates(rows:readonly CanonicalValue[],current:CanonicalValue|undefined){
 const observations=rows.map(v=>items(items(v,'list')[0],'list')),samples=observations.flatMap(s=>items(s[5],'list'));
 const cue=current?items(items(current,'list')[6],'list'):[],latest:(CanonicalValue|undefined)[]=Array(6).fill(undefined),seen=new Set<string>();let hearsay:Q|undefined;
 for(const s of observations)if(s.length>=14){for(let i=0;i<6;i++){const v=items(s[i+7],'list');if(v.length)latest[i]=v[0];}const h=items(s[13],'list');if(h.length){const k=key(list(h.slice(0,2)));if(!seen.has(k)){seen.add(k);hearsay=Q.of(h[2]===true?1n:0n);}}}
 let wrongdoingOdds:Q|undefined;
 if(latest.slice(0,3).some(x=>x!==undefined)){wrongdoingOdds=Q.of(1n);for(let i=0;i<3;i++){const v=latest[i];if(v===undefined)continue;wrongdoingOdds=wrongdoingOdds.multiply(i===0?Q.of(v===true?3n:1n,v===true?1n:3n):i===1?Q.of(1n,v===true?5n:1n):Q.of(v===true?5n:1n,v===true?1n:5n));}}
 let goalOdds:Q|undefined;
 if(latest[3]!==undefined||latest[4]!==undefined){goalOdds=Q.of(1n);if(latest[3]!==undefined){const route=uint(latest[3]);goalOdds=route===1n?goalOdds:Q.of(route%2n===0n?3n:1n,route%2n===0n?1n:3n);}if(latest[4]!==undefined)goalOdds=goalOdds.multiply(Q.of(uint(latest[4])===1n?3n:1n,uint(latest[4])===1n?1n:3n));}
 const direct=latest[5]===undefined?undefined:Q.of(latest[5]===true?1n:0n),weight=(o:Q|undefined)=>o?.divide(Q.of(1n).add(o));
 return {disposition:samples.length?Q.of(BigInt(samples.filter(x=>x===true).length),BigInt(samples.length)):undefined,intention:cue.length?Q.of(cue[0]===true?1n:0n):undefined,wrongdoing:weight(wrongdoingOdds),wrongdoingOdds,goal:weight(goalOdds),goalOdds,direct,hearsay,reputation:direct??hearsay};
}
export const optionalEstimate=(v:Q|undefined)=>list(v===undefined?[]:[qValue(v)]);

export function attributedStatus(rows:readonly CanonicalValue[]){let status=0;for(const row of rows){const a=items(items(row,'list')[0],'list');if(a.length===17&&items(a[15],'list').length)status=Number(uint(items(a[15],'list')[0]));}return status;}
export function knowledgeRelevance(own:boolean|undefined,status:number):readonly [Q,Q]{const values=own===undefined?[0,1]:status===0?[1,1]:status===(own?3:2)?[0,1]:[1,0];return [Q.of(BigInt(values[0])),Q.of(BigInt(values[1]))];}

/** Privileged stand-in state; caller must never forward this into focal evidence. */
export function controlledTargetKnowledge(originals:readonly Pick<ScheduledEvent,'dueAt'|'payload'>[],d:PersonInference,at:bigint,received:readonly CanonicalValue[]){
 const observations:{at:bigint;order:number;value:CanonicalValue;support:CanonicalValue}[]=[];
 for(const e of originals)if(e.dueAt<=at){const k=personSource(e.payload,d).knowledge;if(k[4]===true&&items(k[3],'list').length)observations.push({at:e.dueAt,order:0,value:items(k[3],'list')[0],support:list([u(e.dueAt),k[3]])});}
 for(const r of received){const a=items(r,'list'),t=a[2];if(typeof t!=='boolean'&&t.kind==='signed'&&t.value<at&&items(a[3],'list').length)observations.push({at:t.value,order:1,value:items(a[3],'list')[0],support:a[0]});}
 observations.sort((a,b)=>a.at<b.at?-1:a.at>b.at?1:a.order-b.order);const latest=observations.at(-1);
 return list([text(PERSON_INFERENCE_KNOWLEDGE+'/target-control'),d.target,d.knowledge!.recipient,u(latest?(latest.value===true?3:2):1),list(latest?[latest.support]:[])]);
}
