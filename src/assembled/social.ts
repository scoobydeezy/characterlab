import {relationshipPersonDetail,hasRelationshipPersonDetail} from './relationship';
import {personInferencePath,personInferenceHistory,type PersonInference} from './personInference';
import {LEGACY_TIME_LIMIT,assertTimeLimit,type TimeLimit} from './timeDomain';
/** assembled-character-social/0.1: source-grouped attributed commitment. */
import {evaluationTuple} from './embarrassment';
import {returnTuple} from './attachment';
import {list,text,unsigned as u,type CanonicalValue} from '../substrate/canonicalEncoding';
import {qValue} from '../campaign2/cognitiveMath';
import {ExactRational as Q} from '../substrate/exactMath';
import {validateSemanticReferent} from '../substrate/referentOrigin';
import {AuthoritativeState,StateAuthorityRegistry,applyStatePatch,restoreAuthoritativeState,statePathValue,type StatePath,type StatePatch} from '../substrate/state';
import {decodeEmbodied as decode} from '../campaign3/embodiedCodecs';
import {dataItems as items,dataText as txt,dataUnsigned as uint,dataIdentity as id,dataKey as key,invalidModel} from '../campaign2/canonicalData';
import {sid,pattern} from './skill';
import type {compileCampaign2StateModel} from '../campaign2/stateModel';
import type {Strategy} from './strategy';
export const BELIEF_TRIAL_VERSION='assembled-character-belief-trial/0.1-candidate',SOCIAL_TRIAL='assembled-social-trial/0.1',SOCIAL_TRIAL_EVIDENCE=SOCIAL_TRIAL+'/evidence';
export const SOCIAL_PEOPLE='assembled-social-people/0.1';
export const SOCIAL='assembled-social/0.1',SOCIAL_OBSERVATION=SOCIAL+'/observation',SOCIAL_APPRAISAL=SOCIAL+'/appraisal',SOCIAL_LEARNING=SOCIAL+'/learning';
export const SOCIAL_SOURCE=sid(1001,'event/assembled-social-source'),SOCIAL_OBSERVE=sid(1001,'event/assembled-social-observe'),SOCIAL_EVIDENCE=sid(1001,'event/assembled-social-evidence'),SOCIAL_UPDATE=sid(1001,'event/assembled-social-update');
export const SOCIAL_STAGES=['track','bind','classify','freeze'].map(n=>sid(1001,'event/assembled-social-'+n));
export const PERSON_OWNER=sid(1025,'authority/person-model');
const require=(b:boolean,s:string)=>{if(!b)invalidModel('social '+s);};
export function compileSocial(v:CanonicalValue,strategy:Strategy,multiple=false,allowEmptyTasks=false,beliefTrials=false){
 const a=items(v,'list');
 const groups=multiple?(()=>{require(a.length===2&&txt(a[0])===SOCIAL_PEOPLE,'people declaration');return items(a[1],'list').map(v=>{const x=items(v,'list');require(x.length===2,'person mapping');return x;});})():(()=>{require(a.length===3&&txt(a[0])===SOCIAL,'declaration');return [[a[1],a[2]]];})();
 require(groups.length>=1&&groups.length<=8,'people capacity');
 const targets=groups.map(x=>{validateSemanticReferent(x[0]);return x[0];});require(new Set(targets.map(key)).size===targets.length,'duplicate person');
 const tasks=groups.flatMap(([target,mapping])=>{const rows=items(mapping,'list');require(allowEmptyTasks||rows.length>=1,'person requires task');return rows.map(v=>{const x=items(v,'list');require(x.length===2&&typeof x[1]==='boolean'&&strategy.some(r=>key(r.task)===key(x[0])),'task goal');return {target,task:x[0],desired:x[1]===true};});});
 require(tasks.length<=strategy.length&&new Set(tasks.map(t=>key(t.task))).size===tasks.length,'task mapping');
 if(multiple){targets.sort((a,b)=>key(a)<key(b)?-1:1);tasks.sort((a,b)=>key(a.task)<key(b.task)?-1:1);}
 return {target:targets[0],targets,tasks,multiple,beliefTrials};
}
export function socialSetting(v:CanonicalValue){
 const a=items(v,'list');require(a.length===7||a.length===10,'source shape');const trial=txt(a[0])===SOCIAL_TRIAL;
 require(a.length===(trial?10:7)&&(trial||txt(a[0])===SOCIAL)&&typeof a[1]==='boolean'&&[1n,2n].includes(uint(a[2]))&&uint(a[3])<=4n&&uint(a[4])<=(trial?32n:8n)&&typeof a[5]==='boolean'&&typeof a[6]==='boolean','source');
 const mode=uint(a[3]);if(trial)require([3n,4n].includes(mode)&&uint(a[4])>=1n&&[7,8,9].every(i=>typeof a[i]==='boolean'),'trial source');
 // Actual outcome a[1] and opportunity a[7] never enter the safe trial.
 return {kind:uint(a[2]),receipt:uint(a[4]),claim:trial||mode===0n?undefined:mode===1n?a[1]===true:mode===2n?a[1]!==true:mode===3n,access:a[5]===true,physical:a[6]===true,trial:trial?list([a[8],a[9],mode===3n]):undefined};
}
/** Exact four-class port of belief-public/0.1, using permitted display only. */
export function qualifySocialTrial(v:CanonicalValue){const a=items(v,'list');require(a.length===0||a.length===3&&a.every(x=>typeof x==='boolean'),'safe trial');const classification=a.length===0?undefined:!a[0]?4n:!a[1]?3n:a[2]?1n:2n;return {classification,claim:classification===1n?true:classification===2n?false:undefined};}
export function validateSocialSources(events:readonly {payload:CanonicalValue}[]){const seen=new Map<string,boolean|undefined>();for(const e of events){const s=socialSetting(e.payload),k=s.kind+'/'+s.receipt;if(s.receipt){require(!seen.has(k)||seen.get(k)===s.claim,'receipt changed');seen.set(k,s.claim);}}}
export const personPath=(C:CanonicalValue,target:CanonicalValue):StatePath=>({rootStateTypeId:810n,fieldId:1n,selectors:[{kind:'mapKey',key:list([C,target])}]});
export const personHistory=(v:CanonicalValue|undefined):readonly CanonicalValue[]=>v===undefined?[]:items(items(v,'list')[1],'list');
export const personMean=(v:CanonicalValue|undefined)=>{const xs=personHistory(v).filter(o=>items(items(o,'list')[6],'list').length===1);return xs.length?Q.of(BigInt(xs.filter(o=>items(items(o,'list')[6],'list')[0]===true).length),BigInt(xs.length)):undefined;};
export const BELIEF_CONFIDENCE='assembled-belief-confidence/0.1';
/** Proposition-local evidence weight of the exact effective history, never correctness. */
export function personConfidence(v:CanonicalValue|undefined){
 const rows=personHistory(v).filter(o=>items(items(o,'list')[6],'list').length===1),mean=personMean(v),n=BigInt(rows.length),support=rows.map(o=>items(o,'list')[0]);
 require(new Set(support.map(key)).size===support.length,'duplicate confidence support');
 return list([text(BELIEF_CONFIDENCE),list(mean===undefined?[]:[qValue(mean)]),u(n),list(n?[qValue(Q.of(n,n+1n))]:[]),list(support)]);
}
export function personUpdate(prior:CanonicalValue|undefined,obs:CanonicalValue){const a=items(obs,'list'),xs=personHistory(prior);if((items(a[6],'list').length!==1&&!(a.length>=9&&returnTuple(a[8]).length||a.length>=10&&evaluationTuple(a[9]).some(x=>x!==undefined)||a.length===11&&hasRelationshipPersonDetail(a[10])))||!uint(a[5])||xs.some(v=>{const b=items(v,'list');return key(b[4])===key(a[4])&&key(b[5])===key(a[5]);}))return prior;return list([text(SOCIAL),list([...xs,obs])]);}
export function withSocialState(base:ReturnType<typeof compileCampaign2StateModel>,C:CanonicalValue,target:CanonicalValue,targets:readonly CanonicalValue[]=[target],loss=false,embarrassment=false,beliefTrials=false,observers:readonly {holder:CanonicalValue;target:CanonicalValue}[]=[],timeLimit:TimeLimit=LEGACY_TIME_LIMIT,inference?:PersonInference,dimensions=false,incidents=false){assertTimeLimit(timeLimit);
 require(targets.every(t=>key(C)!==key(t)),'target cannot be self');const paths=[...targets.map(t=>personPath(C,t)),...observers.map(o=>personPath(o.holder,o.target)),...(inference?[personInferencePath(C,inference.target)]:[])],fresh=(p:StatePath)=>p.rootStateTypeId===810n;
 const checkPath=(p:StatePath)=>require(paths.some(path=>key(statePathValue(path))===key(statePathValue(p))),'foreign path');
 const check=(p:StatePath,v:CanonicalValue)=>{checkPath(p);if(p.fieldId===2n){personInferenceHistory(v,C,inference!,timeLimit);return;}const pair=items((p.selectors[0] as {key:CanonicalValue}).key,'list'),holder=pair[0],target=pair[1],passive=key(holder)!==key(C),localLoss=loss&&!passive,localEmbarrassment=embarrassment&&!passive,localDimensions=dimensions&&!passive,a=items(v,'list');require(a.length===2&&txt(a[0])===SOCIAL,'state');const xs=personHistory(v);require(xs.length>0&&xs.length<=(!passive&&beliefTrials?32:8),'history capacity');let last=0n;const seen=new Set<string>(),ids=new Set<string>();for(const o of xs){const b=items(o,'list');require(b.length===(localDimensions?11:localEmbarrassment?10:localLoss?9:8)&&key(b[1])===key(holder)&&key(b[2])===key(target),'observation holder/target');const occ=id(b[0]);require(occ.namespaceId===1115n&&!ids.has(key(occ)),'observation id');uint(occ.payload);ids.add(key(occ));const time=b[3];require(typeof time!=='boolean'&&time.kind==='signed'&&time.value>last&&time.value<=timeLimit,'history time');if(typeof time!=='boolean'&&time.kind==='signed')last=time.value;const k=uint(b[4])+'/'+uint(b[5]);require([1n,2n].includes(uint(b[4]))&&uint(b[5])>=1n&&uint(b[5])<=(!passive&&beliefTrials?32n:8n)&&!seen.has(k),'source grouping');seen.add(k);for(const n of [6,7]){const x=items(b[n],'list');require(x.length===1&&typeof x[0]==='boolean'||localLoss&&n===6&&x.length===0,'admitted observation');}if(localLoss)require(items(b[6],'list').length===1||returnTuple(b[8]).length===1||localEmbarrassment&&evaluationTuple(b[9]).some(x=>x!==undefined)||localDimensions&&hasRelationshipPersonDetail(b[10]),'empty person evidence');if(localLoss)returnTuple(b[8]);if(localEmbarrassment)evaluationTuple(b[9]);if(localDimensions)relationshipPersonDetail(b[10],incidents);}};
 const authority=new StateAuthorityRegistry(paths.map(path=>({pattern:pattern(path),validateValue:(v:CanonicalValue)=>check(path,v),removalAllowed:false})),[{mutationAuthorityId:PERSON_OWNER,patterns:paths.map(pattern)}]);
 const without=(s:AuthoritativeState)=>new AuthoritativeState(s.entries().filter(e=>!fresh(e.path)));
 function validateLocal(s:AuthoritativeState){for(const e of s.entries().filter(e=>fresh(e.path)))check(e.path,e.value);}
 // The assembled state.ts composition guarantees a validated base result, including no-ops.
 // Keep every local/cross-state check; direct validation, restore and owned writes stay full.
 function validateState(s:AuthoritativeState){base.validateState(without(s));validateLocal(s);}
 return Object.freeze({...base,validateState,validatePath(p:StatePath){if(fresh(p))checkPath(p);else base.validatePath(p);},restoreState(bytes:Uint8Array){const s=restoreAuthoritativeState(decode(bytes));validateState(s);return s;},read(s:AuthoritativeState,p:StatePath){if(!fresh(p))return base.read(s,p);checkPath(p);const v=s.read(p);if(v.presence)check(p,v.value!);return v;},
 applyPatch(s:AuthoritativeState,p:StatePatch,owner:Parameters<typeof base.applyPatch>[2],scope?:Parameters<typeof base.applyPatch>[3]){const added=p.operations.filter(o=>fresh(o.path));require(!added.length||added.length===p.operations.length,'mixed owned patch');if(added.length){for(const o of added){checkPath(o.path);require(o.kind==='set','append only');if(o.kind==='set'){check(o.path,o.newValue);const old=o.path.fieldId===2n?personInferenceHistory(s.read(o.path).value,C,inference!,timeLimit):personHistory(s.read(o.path).value),next=o.path.fieldId===2n?personInferenceHistory(o.newValue,C,inference!,timeLimit):personHistory(o.newValue);require(next.length===old.length+1&&old.every((v,i)=>key(v)===key(next[i])),'history rewrite');}require(!scope||scope.writableRoots.includes(810n)&&scope.targetPaths.some(x=>key(statePathValue(x))===key(statePathValue(o.path))),'write scope');}const result=applyStatePatch(s,p,owner,authority);validateState(result.state);return result;}const result=base.applyPatch(without(s),p,owner,scope),state=new AuthoritativeState([...result.state.entries(),...s.entries().filter(e=>fresh(e.path))]);validateLocal(state);return {...result,state};}});
}
