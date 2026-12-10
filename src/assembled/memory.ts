import {INTENTION_MEMORY,INTENTION_CUE,isInstructionPath,instructionPath,instructionEpisode,isIntentionCue,intentionCue,recallInstructions,memoryBound,type IntentionMemory} from './intentionMemory';
import {PRIORITY_EVIDENCE,PRIORITY_ADOPTION_OBS,optionalUnit} from './priority';
import {WORK_OBSERVE} from './workMaintenance';
import {ATTRIBUTION_USE,FINAL_RECALL,isFinalQuery,readFinalQuery,REHEARSAL,REHEARSAL_USE,REHEARSAL_VERSION,isCarriedCue,rehearsalContext,rehearsalOperands,type Rehearsal} from './rehearsal';
import {POSITION_PRESENTATION,POSITION_ACCESS,POSITION_PRESENTATION_VERSION,positionHistory,assertPositionHistoryUpdate,appendPositionPresentations,rankPositionPresentations} from './positionPresentation';
import {SUMMARY,isSummaryPath,summaryValue,checkSummary,creditSummary,summaryRead,validateSummaryPatch,recollectAppearance} from './recollection';
import {APPEARANCE_EPISODE,FAMILIARITY,retainedClarity,sensoryRecall,isAppearancePath,appearancePath,appearancePathCheck,appearanceEpisode,assertFragment,perceivedAppearance,newAppearance,deriveFamiliarity,appearanceReads,fragmentPatch} from './familiarity';
import {focalAssociationCue,readAssociation,prepareAssociation,ASSOCIATION_OWNER,LEARNED_MEMORY_VERSION} from './learnedAssociation';
import {EFFECT_EPISODE,EFFECT_EVIDENCE,isEffectEpisodePath,effectEpisodePath,validateEffectEpisode} from './effectEvidence';
import {ACTION_MEMORY_VERSION,validateActionAnnex} from './actionMemory';
import {SIGNIFICANCE,SIGNIFICANCE_VERSION,directions,named,assertSignificanceUpdate,qualifiedSignificance,creditSignificance} from './significance';
import {ATTRIBUTION_VERSION,RETAINED_ATTRIBUTION,bindBodyContext,bodyContextCue,isAttributionCue,validateAttributionCue} from './retainedAttribution';
import {EventRoleId} from '../semanticBinding/eventBindings';
import {assemblePreRecognitionExperience} from '../semanticBinding/perceptualEventFiles';
import {restorePerceptualReferentId,restorePerceptualEventReferentId,perceptualEventReferentIdValue} from '../semanticBinding/semanticCodecs';
import {groupPerceivedPositionTrial} from '../campaign3/perceivedTrialGrouping';
import {POSITION} from './positionPerception';
import {meaningValue,SPATIAL_MEANING} from './goalMeaning';
import {sid} from './skill';
import {preRecognitionSemanticExperienceValue} from '../semanticBinding/semanticEvidenceCodecs';
import type {PreRecognitionSemanticExperience} from '../semanticBinding/perceptualEventFiles';
import {BODY_MEMORY_USE,BODY_MEMORY_USE_VERSION,assertBodyUseUpdate,creditBodyEpisode,MEMORY_USE,MEMORY_USE_VERSION,creditPresentedEpisode,type MemoryUseLaw} from './memoryUse';
import {observedRole,validateEncoding,encodingMatchesModel,ENCODING_VERSION,type EncodingSettings,encodeExperience} from './encoding';
import {SHARED_AFFECT_MEMORY_VERSION,ACQUISITION_MEMORY_VERSION,AFFECT_MEMORY,AFFECT_MEMORY_VERSION,PRESENTATION,affectCue,unpackAffectCue,rankAffectMemories,presentationTimes,assertPresentationUpdate,type AffectMemory,type CompletedAffect} from './affectMemory';
/** assembled-character-memory/0.1-candidate. A second evidence operation,
 * the SAME episodic family/authority, and no scheduler or psychological side store. */
import {validateSemanticReferent} from '../substrate/referentOrigin';
import {canonicalEncode as enc,list,text,signed,unsigned,typedIdentifier,type CanonicalValue} from '../substrate/canonicalEncoding';
import {AuthoritativeState,StateAuthorityRegistry,applyStatePatch,restoreAuthoritativeState,statePathValue,type StatePath,type StatePathPattern,type StatePatch,type ActualReadRecord} from '../substrate/state';
import {SchedulerContractError,type ScheduledEvent,type EventEmission,type EventHandlerContext} from '../substrate/scheduler';
import {scheduledEventValue} from '../substrate/persistence';
import {traceRecordValue} from '../substrate/trace';
import {checkedAddDuration,simDuration,simInstant} from '../substrate/time';
import {decodeEmbodied as decode} from '../campaign3/embodiedCodecs';
import type {BodyRecallDelivery} from './workspace';
import {retrieveBodyEpisodes,rankBodyEpisodes,type RetrievalDeclaration} from './retrieval';
import {exact} from '../campaign3/embodiedMath';
import {dataItems as items,dataField as f,dataRecord as rec,dataKey as key,dataIdentity as id,dataText as txt,dataUnsigned as uint} from '../campaign2/canonicalData';
import {BODY_SELECTION,BODY_SELECTION_REPORT,BODY_OBSERVER,BODY_CHANNEL,bodyId} from './bodyIdentifiers';
import {bodyObservationVersion,type BodyEvidence,type BodyDeclaration} from './body';
import type {compileCampaign2StateModel} from '../campaign2/stateModel';
export const ACCESS='assembled-episode-access/0.1';
export const SOCIAL_EPISODE='assembled-social-episode/0.1',SOCIAL_RECALL='assembled-social-recall/0.1';
export const EPISODE='assembled-body-episode/0.1',RECALL='assembled-body-recall/0.1';
export const EPISODIC_OWNER=bodyId(1025,'authority/measurement-episode-formation');
export const MEMORY_EVIDENCE=bodyId(1001,'event/assembled-memory-evidence'),MEMORY_FORMATION=bodyId(1001,'event/assembled-memory-formation'),MEMORY_RECALL=bodyId(1001,'event/assembled-memory-recall'),MEMORY_PRESENTATION=bodyId(1001,'event/assembled-memory-presentation');
const fail=(s:string):never=>{throw new SchedulerContractError('INPUT_NOT_ADMITTED','assembled memory: '+s);};
const time=(v:CanonicalValue)=>{if(typeof v==='boolean'||v.kind!=='signed'||v.value<0n)return fail('time');return v.value;};
const occurrence=(v:CanonicalValue,ns:bigint)=>{const i=id(v);if(i.namespaceId!==ns)fail('occurrence namespace');return uint(i.payload);};
const eq=(a:CanonicalValue,b:CanonicalValue)=>key(a)===key(b);
const pattern=(path:StatePath):StatePathPattern=>({...path,selectors:path.selectors.map(selector=>({kind:'exact',selector}))});
export const bodyEpisodePath=(C:CanonicalValue,observation:CanonicalValue):StatePath=>({rootStateTypeId:346n,fieldId:1n,selectors:[{kind:'mapKey',key:list([text(EPISODE),C,observation])}]});
export function isBodyEpisodePath(p:StatePath){const k=p.selectors[0];return p.rootStateTypeId===346n&&k?.kind==='mapKey'&&typeof k.key!=='boolean'&&k.key.kind==='list'&&eq(k.key.items[0],text(EPISODE));}
export function isSocialEpisodePath(p:StatePath){const k=p.selectors[0];return p.rootStateTypeId===346n&&k?.kind==='mapKey'&&typeof k.key!=='boolean'&&k.key.kind==='list'&&eq(k.key.items[0],text(SOCIAL_EPISODE));}
export const socialEpisodePath=(C:CanonicalValue,observation:CanonicalValue):StatePath=>{const a=items(observation,'list');return {rootStateTypeId:346n,fieldId:1n,selectors:[{kind:'mapKey',key:list([text(SOCIAL_EPISODE),C,a[2],a[4],a[5]])}]};};
const extended=(p:StatePath)=>isInstructionPath(p)||isSummaryPath(p)||isAppearancePath(p)||isEffectEpisodePath(p)||isBodyEpisodePath(p)||isSocialEpisodePath(p)||isPositionEpisodePath(p);
export function validateSocialEpisode(v:CanonicalValue,C?:CanonicalValue,maxReceipt=32n){const a=items(v,'list');if(![6,7,8].includes(a.length)||txt(a[0])!==SOCIAL_EPISODE)fail('social episode shape');occurrence(a[1],1125n);const o=items(a[2],'list'),x=rec(a[3],227n),at=time(a[5]);presentationTimes(a[4],at);if(o.length!==8||C&&!eq(o[1],C)||time(o[3])!==at||![1n,2n].includes(uint(o[4]))||uint(o[5])<1n||uint(o[5])>maxReceipt)fail('social episode source');validateSemanticReferent(o[2]);occurrence(o[0],1115n);for(const n of [6,7]){const b=items(o[n],'list');if(b.length!==1||typeof b[0]!=='boolean')fail('social episode admitted claim/outcome');}occurrence(f(x,1n),1106n);if(!eq(f(x,2n),BODY_OBSERVER)||uint(f(x,3n))!==at)fail('social experience binding');const supports=items(f(x,8n),'set');if(supports.length!==1||!eq(f(rec(supports[0],216n),1n),BODY_OBSERVER)||!eq(f(rec(supports[0],216n),2n),o[0]))fail('social experience support');if(a.length>=7&&!validateEncoding(a[6],a[3]))fail('positive encoding required');if(a.length===8&&typeof a[7]!=='boolean')fail('binary use protection');return a;}

function validateEvidence(sample:CanonicalValue,experience:CanonicalValue,audit:CanonicalValue,at:bigint,d:BodyDeclaration,contextualBody=false){
 const s=rec(decode(enc(sample)),461n),x=rec(decode(enc(experience)),227n),a=items(audit,'list');occurrence(f(s,1n),1115n);occurrence(f(x,1n),1106n);
 if(!eq(f(s,2n),BODY_OBSERVER)||!eq(f(s,3n),BODY_CHANNEL)||time(f(s,4n))!==at||!eq(f(x,2n),BODY_OBSERVER)||uint(f(x,3n))!==at)fail('sample/experience binding');
 if(txt(f(s,6n))!==bodyObservationVersion(d)||txt(f(x,9n))!=='semantic-binding/0.1-candidate#SEM-001H')fail('evidence version');
 const companion=a.length===6&&contextualBody?bindBodyContext(a[5],x):undefined;
 const support=items(f(x,8n),'set'),expected=[f(s,1n),...(companion?[typedIdentifier(1115,unsigned(companion.panel.observation))]:[])];if(support.length!==expected.length||support.some(v=>!eq(f(rec(v,216n),1n),BODY_OBSERVER)||!expected.some(e=>eq(e,f(rec(v,216n),2n)))))fail('experience observation support');
 if(items(f(x,4n),'set').length!==(companion?1:0))fail('body context membership');
 for(const n of [5n,6n,7n])if(items(f(x,n),'set').length)fail('body experience has foreign content');
 if(a.length!==(companion?6:5)||txt(a[0])!==BODY_SELECTION_REPORT||time(a[1])!==at||uint(a[2])!==1n||!eq(a[3],f(s,1n))||txt(a[4])!=='Selected')fail('actual selected source required');
 const interval=rec(f(s,5n),462n),lo=exact(f(interval,1n)),hi=exact(f(interval,2n));
 if(lo.numerator<0n||hi.compare(d.capacity)>0||lo.compare(hi)>=0||lo.divide(d.width).denominator!==1n||!hi.subtract(lo).equals(d.width))fail('observed interval grid');
 return s;
}
/** Extend the existing map's value union; unrelated owners cannot touch either variant. */
export function withEpisodicState(base:ReturnType<typeof compileCampaign2StateModel>,C:CanonicalValue,d:BodyDeclaration,presentations=false,encoding?:EncodingSettings,memoryUse=false,bodyMemoryUse=false,positionMemory=false,contextualBody=false,significanceEnabled=false,actionMemory?:readonly {task:CanonicalValue;action:CanonicalValue}[],effectProposition?:CanonicalValue,maxSocialReceipt=8n,familiarity=false,recollection=false,vivid=false,positionUse=false,positionPresentation=false,intentionMemory?:IntentionMemory){
 const checkPath=(p:StatePath)=>{if(isInstructionPath(p)){const a=items((p.selectors[0] as {key:CanonicalValue}).key,'list');if(!intentionMemory?.tasks.length||p.selectors.length!==1||a.length!==3||!eq(a[1],C))fail('instruction key/version');occurrence(a[2],1164n);return a;}if(isSummaryPath(p)){if(!recollection)fail("summary version");return checkSummary(p,C);}if(isAppearancePath(p)){if(!familiarity)fail('appearance version');appearancePathCheck(p,C);return items((p.selectors[0] as {key:CanonicalValue}).key,'list');}if(isEffectEpisodePath(p)){const a=items((p.selectors[0] as {key:CanonicalValue}).key,'list');if(!effectProposition||p.selectors.length!==1||a.length!==3||!eq(a[1],C))fail('effect episode key/version');occurrence(a[2],1115n);return a;}if(isPositionEpisodePath(p)){const a=items((p.selectors[0] as {key:CanonicalValue}).key,'list');if(!positionMemory||p.selectors.length!==1||a.length!==3||!eq(a[1],C))fail('position episode key/version');occurrence(a[2],1106n);return a;}if(isSocialEpisodePath(p)){const a=items((p.selectors[0] as {key:CanonicalValue}).key,'list');if(p.fieldId!==1n||p.selectors.length!==1||a.length!==5||!eq(a[1],C)||![1n,2n].includes(uint(a[3]))||uint(a[4])<1n||uint(a[4])>maxSocialReceipt)fail('social episode key');validateSemanticReferent(a[2]);return a;}const k=p.selectors[0];if(p.rootStateTypeId!==346n||p.fieldId!==1n||p.selectors.length!==1||k?.kind!=='mapKey')return fail('episode path');const a=items(k.key,'list');if(a.length!==3||txt(a[0])!==EPISODE||!eq(a[1],C))fail('episode holder/key');occurrence(a[2],1115n);return a;};
 const checkValue=(v:CanonicalValue)=>{if(eq(items(v,'list')[0],text(INTENTION_MEMORY))){if(!intentionMemory?.tasks.length)fail('instruction version');return instructionEpisode(v,intentionMemory);}if(eq(items(v,'list')[0],text(SUMMARY))){if(!recollection)fail('summary version');return summaryValue(v);}if(eq(items(v,'list')[0],text(APPEARANCE_EPISODE))){if(!familiarity)fail('appearance version');const a=appearanceEpisode(v);if(a.length!==(vivid?10:9))fail('appearance fidelity version');return a;}if(eq(items(v,'list')[0],text(EFFECT_EPISODE))){if(!effectProposition)fail('effect memory version');return validateEffectEpisode(v,C,effectProposition);}if(eq(items(v,'list')[0],text(POSITION_EPISODE))){if(!positionMemory||!encoding)fail('position memory version');const a=validatePositionEpisode(v,encoding);if(a.length!==(positionPresentation?11:positionUse?10:actionMemory?9:significanceEnabled?8:7))fail('significance version');if(actionMemory){const annex=validateActionAnnex(a[8],a);if(annex)validatePositionEpisode(list(annex.before),encoding);if(annex&&!actionMemory.some(c=>eq(c.task,annex.task)&&eq(c.action,annex.action)))fail('foreign action-memory binding');}return a;}if(eq(items(v,'list')[0],text(SOCIAL_EPISODE))){const a=validateSocialEpisode(v,C,maxSocialReceipt);if(a.length!==(memoryUse?8:encoding?7:6))fail('versioned encoding annex');if(encoding){if(!encodingMatchesModel(a[6],encoding))fail('encoding model binding');}if(!presentations&&items(a[4],'list').length)fail('historical episode has presentation history');return a;}const a=items(v,'list');if(a.length!==(bodyMemoryUse?7:6)||txt(a[0])!==EPISODE||bodyMemoryUse&&typeof a[6]!=='boolean')fail('episode shape');occurrence(a[1],1125n);validateEvidence(a[2],a[3],a[4],time(a[5]),d,contextualBody);return a;};
 const check=(p:StatePath,v?:CanonicalValue)=>{const k=checkPath(p);if(v){const a=checkValue(v);if(isInstructionPath(p)){if(!eq(statePathValue(p),statePathValue(instructionPath(C,items(a[2],'list')[1]))))fail('instruction key/source');return;}if(isSummaryPath(p)){checkSummary(p,C,v);return;}if(isAppearancePath(p)){appearancePathCheck(p,C,v);return;}if(isPositionEpisodePath(p)){if(!eq(statePathValue(p),statePathValue(positionEpisodePath(C,a[3]))))fail('position key/source mismatch');return;}if(isSocialEpisodePath(p)){if(!eq(statePathValue(p),statePathValue(socialEpisodePath(C,a[2]))))fail('social key/source mismatch');return;}if(!eq(k[2],f(rec(a[2],isEffectEpisodePath(p)?900n:461n),1n)))fail('episode key/source mismatch');}};
 const domain:StatePathPattern={rootStateTypeId:346n,fieldId:1n,selectors:[{kind:'wildcard',selectorKind:'mapKey'}]};
 const summaryDomain:StatePathPattern={rootStateTypeId:346n,fieldId:2n,selectors:[{kind:'wildcard',selectorKind:'mapKey'}]};
 const authority=new StateAuthorityRegistry([{pattern:domain,validateValue:checkValue,removalAllowed:false},...(recollection?[{pattern:summaryDomain,validateValue:summaryValue,removalAllowed:false}]:[])],[{mutationAuthorityId:EPISODIC_OWNER,patterns:[domain,...(recollection?[summaryDomain]:[])]}]);
 const without=(s:AuthoritativeState)=>new AuthoritativeState(s.entries().filter(e=>!extended(e.path)));
 function validateState(s:AuthoritativeState){base.validateState(without(s));const seen=new Set<string>();for(const e of s.entries())if(extended(e.path)){check(e.path,e.value);if(isSummaryPath(e.path))continue;const acquisition=key(items(e.value,'list')[1]);if(seen.has(acquisition))fail('duplicate acquisition');seen.add(acquisition);}}
 return Object.freeze({...base,validateState,
  validatePath(p:StatePath){if(extended(p))check(p);else base.validatePath(p);},
  restoreState(bytes:Uint8Array){const s=restoreAuthoritativeState(decode(bytes));validateState(s);return s;},
  read(s:AuthoritativeState,p:StatePath){if(!extended(p))return base.read(without(s),p);check(p);const v=s.read(p);if(v.presence)check(p,v.value!);return v;},
  applyPatch(s:AuthoritativeState,p:StatePatch,owner:Parameters<typeof base.applyPatch>[2],scope?:Parameters<typeof base.applyPatch>[3]){
   const body=p.operations.filter(o=>extended(o.path));if(body.length&&body.length!==p.operations.length)fail('mixed episode patch requires prepared operations');
   if(body.length){if(recollection)validateSummaryPatch(p);for(const o of body){check(o.path,o.kind==='set'?o.newValue:undefined);if(o.kind!=='set')return fail('episode set required');if(o.expected.presence){if(isSummaryPath(o.path)){}else if(isAppearancePath(o.path))assertFragment(o.expected.value,o.newValue);else if(positionUse&&isPositionEpisodePath(o.path))assertPositionUseUpdate(o.expected.value,o.newValue);else if(significanceEnabled&&isPositionEpisodePath(o.path))assertSignificanceUpdate(o.expected.value,o.newValue);else if(bodyMemoryUse&&isBodyEpisodePath(o.path))assertBodyUseUpdate(o.expected.value,o.newValue);else{if(!presentations||!isSocialEpisodePath(o.path))fail('formation must create a fresh episode');assertPresentationUpdate(o.expected.value,o.newValue,memoryUse);}}else if(isPositionEpisodePath(o.path)?significanceEnabled&&directions(items(o.newValue,'list')[7]).length||positionUse&&items(o.newValue,'list')[9]!==false||positionPresentation&&positionHistory(o.newValue).length!==1:isSocialEpisodePath(o.path)?items(items(o.newValue,'list')[4],'list').length||memoryUse&&items(o.newValue,'list')[7]!==false:isBodyEpisodePath(o.path)&&bodyMemoryUse&&items(o.newValue,'list')[6]!==false)fail('fresh episode has no presentations/use');if(scope&&(!scope.writableRoots.includes(346n)||!scope.targetPaths.some(t=>eq(statePathValue(t),statePathValue(o.path)))))fail('episode write scope');}const result=applyStatePatch(s,p,owner,authority);validateState(result.state);return result;}
   const result=base.applyPatch(without(s),p,owner,scope),state=new AuthoritativeState([...result.state.entries(),...s.entries().filter(e=>extended(e.path))]);validateState(state);return {...result,state};
  },
 });
}
export function createEpisodicExtension(C:CanonicalValue,d:BodyDeclaration,stateModel:ReturnType<typeof compileCampaign2StateModel>,model:CanonicalValue,run:CanonicalValue,recallDelay?:bigint,retrieval?:RetrievalDeclaration,workspace=false,socialMemory=false,affectMemory?:AffectMemory,completedAffect?:()=>CompletedAffect|undefined,encoding?:EncodingSettings,memoryUse?:MemoryUseLaw,bodyMemoryUse=false,positionMemory=false,contextualBody=false,significanceEnabled=false,actionMemory=false,effectProposition?:CanonicalValue,familiarity=false,recollection=false,vivid=false,positionUse=false,positionPresentation=false,rehearsal?:Rehearsal,attributionUse=false,intentionMemory?:IntentionMemory,claimAppearance=false){
 let rehearsalActive:ReturnType<typeof rehearsalContext>|undefined;
 let delivered:BodyRecallDelivery[]=[];const bodyCandidates=new Set<string>();
 const qualified=new Map<string,{event:ScheduledEvent;operand:CanonicalValue;report:CanonicalValue;direction?:'MovingCloser'|'MovingFarther';used?:boolean;useReport?:CanonicalValue;attributionReport?:CanonicalValue;attributionOnly?:boolean}>(),consumed=new Set<string>(),prepared=new Map<string,CanonicalValue>();
 let active=false,at=0n,pending=new Map<string,ScheduledEvent>(),checkpoint=new Map<string,ScheduledEvent>(),seen=new Set<bigint>();
 const appearanceSeen=new Set<bigint>(),positionPublications=new Map<string,{event:ScheduledEvent;operand:CanonicalValue}[]>();
 const eventKey=(e:ScheduledEvent)=>key(scheduledEventValue(e));
 const socialSources=(event:ScheduledEvent,outputs:CanonicalValue[],reads:ActualReadRecord[])=>{if(!socialMemory)return [];const rows=[event.payload,...outputs,...reads.flatMap(r=>r.presence?[r.value!]:[])],sources=new Map<string,ReturnType<typeof id>>();for(const v of rows){if(typeof v==='boolean'||v.kind!=='list'||!eq(v.items[0],text(SOCIAL_EPISODE))||![6,7,8].includes(v.items.length))continue;const a=validateSocialEpisode(v,C);for(const x of [a[1],items(a[2],'list')[0],f(rec(a[3],227n),1n)])sources.set(key(x),id(x));}return [...sources.values()];};
 const trace=(event:ScheduledEvent,outputs:CanonicalValue[],children:readonly ScheduledEvent[],reads:ActualReadRecord[]=[],patch:StatePatch={operations:[]},diffs:ReturnType<typeof stateModel.applyPatch>['diffs']=[],use?:CanonicalValue)=>traceRecordValue({traceSchemaVersion:'trace/0.2-candidate',modelIdentity:model,runIdentity:run,event,seamId:bodyId(1036,'seam/assembled-episodic-memory'),seamVersion:claimAppearance?'assembled-character-claim-appearance/0.1-candidate':attributionUse?'assembled-character-attribution-use/0.1-candidate':rehearsal?.final?'assembled-character-rehearsal/0.2-candidate':rehearsal?REHEARSAL_VERSION:positionPresentation?POSITION_PRESENTATION_VERSION:positionUse?POSITION_USE_VERSION:vivid?'assembled-character-sensory-recollection/0.1-candidate':recollection?'assembled-character-recollection/0.1-candidate':familiarity?'assembled-character-familiarity/0.1-candidate':affectMemory?.learned?LEARNED_MEMORY_VERSION:affectMemory?.sharedSources?SHARED_AFFECT_MEMORY_VERSION:affectMemory?.acquisitionPresentation?ACQUISITION_MEMORY_VERSION:actionMemory?ACTION_MEMORY_VERSION:significanceEnabled?SIGNIFICANCE_VERSION:contextualBody?ATTRIBUTION_VERSION:positionMemory?POSITION_MEMORY_VERSION:bodyMemoryUse?BODY_MEMORY_USE_VERSION:memoryUse?MEMORY_USE_VERSION:encoding?ENCODING_VERSION:affectMemory?AFFECT_MEMORY_VERSION:socialMemory?'assembled-character-social-memory/0.1-candidate':retrieval?'assembled-character-memory/0.3-candidate':recallDelay===undefined?'assembled-character-memory/0.1-candidate':'assembled-character-memory/0.2-candidate',recordKind:event.eventTypeId,subjectIds:[id(C),BODY_OBSERVER],sourceRecordIds:socialSources(event,outputs,reads),registeredReadDomain:retrieval&&eq(event.eventTypeId,MEMORY_RECALL)?[{rootStateTypeId:346n,fieldId:1n,selectors:[{kind:'wildcard',selectorKind:'mapKey'}]},...(affectMemory?.learned?reads.filter(r=>r.path.rootStateTypeId===631n).map(r=>pattern(r.path)):[])]:reads.map(r=>pattern(r.path)),actualReadRecords:reads,inputProjection:use?list([event.payload,use]):event.payload,outputProjection:list(outputs),randomDrawRecords:[],quantizationOperations:[],statePatch:patch,structuralMutationDiffs:diffs,emittedEvents:children,invariantResults:[]});
 const emit=(event:ScheduledEvent,type:typeof MEMORY_EVIDENCE,phase:bigint,payload:CanonicalValue,dueAt=event.dueAt):EventEmission=>({dueAt,phase,eventTypeId:type,payload,dependencies:list([])});
 const plan=(parent:ScheduledEvent,emissions:EventEmission[])=>({emissions,bind(children:readonly ScheduledEvent[]){if(!active||children.length!==emissions.length)fail('child count/lifecycle');for(const [i,child]of children.entries()){const e=emissions[i];if(child.eventSequence<=parent.eventSequence||eventKey(child)!==eventKey({...e,eventId:child.eventId,eventSequence:child.eventSequence,causalParentEventIds:[...new Set([parent.eventId,...(e.additionalCausalParentEventIds??[])])].sort((a,b)=>a<b?-1:1)})||pending.has(eventKey(child)))fail('generated child mismatch');pending.set(eventKey(child),structuredClone(child));}}});
 const authenticated=(e:ScheduledEvent,phase:bigint)=>{if(!active||e.dueAt!==at||e.phase!==phase||!pending.has(eventKey(e)))fail('unassociated child');};
 const pathFor=(v:CanonicalValue)=>{const a=items(v,'list');if(a.length!==3||txt(a[0])!==EPISODE||!eq(a[1],C))fail('recall target');occurrence(a[2],1115n);return bodyEpisodePath(C,a[2]);};
 return Object.freeze({
  observeRehearsal(event:ScheduledEvent,outputs:readonly CanonicalValue[]){
   if(!rehearsal&&!attributionUse)return undefined;
   if(!active||event.dueAt!==at)fail('rehearsal lifecycle');
   if(event.phase===50n&&txt(event.eventTypeId.payload)==='event/task-appraisal'&&rehearsalActive){
    for(const operand of rehearsalOperands(event,rehearsalActive.workspace,rehearsalActive.attribution,delivered,C,attributionUse)){
     const a=items(operand,'list'),k=key(a[1]),prior=qualified.get(k);
     if(prior&&(prior.attributionReport||!eq(prior.operand,operand)||eventKey(prior.event)!==eventKey(event)))fail('rehearsal duplicate/mismatched use');
     qualified.set(k,structuredClone({...prior,event,operand,report:prior?.report??rehearsalActive.attribution,used:true,attributionReport:rehearsalActive.attribution,attributionOnly:!prior}));
    }return undefined;
   }
   const current=rehearsalContext(event,outputs,delivered,C);if(!current)return undefined;
   if(rehearsalActive)fail('repeated rehearsal workspace');
   if(current.delivery&&(attributionUse||isCarriedCue(current.delivery.event.payload)))rehearsalActive=current;
   if(!rehearsal||at!==rehearsal.anchor)return undefined;
   const source=current.delivery,natural=source&&!isCarriedCue(source.event.payload);
   const emissions=natural?rehearsal.destinations.map(t=>({...emit(event,MEMORY_RECALL,20n,list([...items(source.event.payload,'list'),text(REHEARSAL)]),simInstant(t)),additionalCausalParentEventIds:[source.event.eventId]})):[];
   const final=rehearsal.final;
   if(final&&(!final.cue||natural))emissions.push({...emit(event,MEMORY_RECALL,20n,list([text(FINAL_RECALL),C,final.cue?source!.event.payload:list([]),unsigned(final.slots)]),simInstant(final.at)),additionalCausalParentEventIds:final.cue?[source!.event.eventId]:[]});
   const report=list([text(REHEARSAL),signed(at),text(natural?'Scheduled':'Unavailable'),current.workspace,current.attribution,source?scheduledEventValue(source.event):list([]),list(emissions.map(e=>signed(e.dueAt)))]);
   return {...plan(event,emissions),report,trace:(children:readonly ScheduledEvent[])=>trace(event,[report],children)};
  },
  qualifySignificance(event:ScheduledEvent,workspace:CanonicalValue,attribution:CanonicalValue,report:CanonicalValue){
   if(!significanceEnabled||!active||event.dueAt!==at||event.phase!==50n||txt(event.eventTypeId.payload)!=='event/task-appraisal')fail('significance consumer lifecycle');
   for(const {episode:operand,direction} of qualifiedSignificance(workspace,attribution,report)){const k=key(items(operand,'list')[1]);if(qualified.has(k)||!delivered.some(d=>d.episodes.some(v=>eq(v,operand))))fail('significance exact recalled target');qualified.set(k,structuredClone({event,operand,report,direction}));}
  },
  qualifyUse(event:ScheduledEvent,operands:readonly CanonicalValue[],report:CanonicalValue){
   if(!memoryUse||!active||event.dueAt!==at||event.phase!==50n||txt(event.eventTypeId.payload)!=='event/task-appraisal')fail('actual consumer lifecycle');
   if(operands.some(v=>txt(items(v,'list')[0])===POSITION_EPISODE)){
    if(!positionUse)fail('position use version');assertPositionUseConsumer(event,operands,report,C);
    for(const operand of operands){const a=validatePositionEpisode(operand),k=key(a[1]),prior=qualified.get(k);
     if(![10,11].includes(a.length)||time(a[5])>=at||prior&&(prior.used||!eq(prior.operand,operand)||eventKey(prior.event)!==eventKey(event))||!delivered.some(d=>d.episodes.some(v=>eq(v,operand))))fail('position exact recalled use');
     qualified.set(k,structuredClone({...prior,event,operand,report:prior?.report??report,used:true,useReport:report}));
    }return;
   }
   for(const operand of operands){const a=items(operand,'list'),body=bodyMemoryUse&&txt(a[0])===EPISODE,k=key(a[1]);if(body){if(a.length!==7||typeof a[6]!=='boolean'||time(a[5])>=at)fail('body use operand');validateEvidence(a[2],a[3],a[4],time(a[5]),d,contextualBody);}else validateSocialEpisode(operand,C);if((body?a.length!==7:a.length!==8)||qualified.has(k)||!delivered.some(d=>d.episodes.some(v=>eq(v,operand))))fail('consumer requires exact current recalled operand');qualified.set(k,structuredClone({event,operand,report}));}
  },
  preparedPresentation(event:ScheduledEvent){const v=prepared.get(eventKey(event));if(!v)fail('presentation not prepared');return v!;},
  currentRecalls(){if(!active)fail('recall delivery outside instant');return structuredClone(delivered);},
  eventTypes:()=>[MEMORY_EVIDENCE,MEMORY_FORMATION,MEMORY_RECALL,...(affectMemory?[MEMORY_PRESENTATION]:[])],isFormation:(e:ScheduledEvent)=>eq(e.eventTypeId,MEMORY_FORMATION)||!!affectMemory&&eq(e.eventTypeId,MEMORY_PRESENTATION),
  begin(instant:bigint){if(active)fail('already active');active=true;at=instant;appearanceSeen.clear();rehearsalActive=undefined;delivered=[];bodyCandidates.clear();positionPublications.clear();qualified.clear();consumed.clear();prepared.clear();checkpoint=new Map(pending);seen=new Set();},
  prepareCommit(){if([...qualified.keys()].some(k=>!consumed.has(k)))fail('unconsumed use receipt');if([...pending.values()].some(e=>e.dueAt<=at))fail('unconsumed child');},
  commit(){checkpoint=new Map(pending);},
  close(){pending=new Map(checkpoint);rehearsalActive=undefined;delivered=[];bodyCandidates.clear();positionPublications.clear();qualified.clear();consumed.clear();prepared.clear();active=false;seen.clear();},
  observeAppearance(event:ScheduledEvent,evidence:{observation:CanonicalValue;experience:CanonicalValue;focal:CanonicalValue;quality?:CanonicalValue}|undefined,state:AuthoritativeState,allocate:()=>bigint,encode=true){
   if(!familiarity||!evidence)return undefined;
   if(!active||event.dueAt!==at||event.phase!==130n||txt(event.eventTypeId.payload)!=='event/assembled-social-evidence'||appearanceSeen.has(event.eventId))fail('appearance source lifecycle');
   if(!eq(items(evidence.observation,'list')[1],C)||!eq(f(rec(evidence.experience,227n),2n),BODY_OBSERVER))fail('appearance source holder');
   if(!eq(event.payload,list([evidence.observation,evidence.experience])))fail('appearance source association');appearanceSeen.add(event.eventId);
   const percept=perceivedAppearance(evidence.observation,evidence.experience,evidence.focal),reads=appearanceReads(state,C),imprints=reads.map(r=>r.value!);
   if(claimAppearance){const used=new Set(imprints.map(v=>key(appearanceEpisode(v)[2])));for(const entry of state.entries().filter(e=>isSocialEpisodePath(e.path))){
    const read=stateModel.read(state,entry.path),a=validateSocialEpisode(read.value!,C),experience=rec(a[3],227n),bindings=items(f(experience,5n),'set').map(v=>rec(v,224n)).sort((a,b)=>uint(id(f(a,1n)).payload)<uint(id(f(b,1n)).payload)?-1:1);
    reads.push({accessorId:bodyId(1028,'accessor/assembled-claim-appearance'),path:entry.path,presence:read.presence,value:read.value,derivedSources:[]});
    if(!bindings.length)continue;const retained=perceivedAppearance(a[2],a[3],f(bindings[0],4n));if(!uint(items(retained,'list')[3]))continue;
    const source=key(items(retained,'list')[0]);if(used.has(source))fail('duplicate stored appearance source');used.add(source);
    imprints.push(newAppearance(retained,occurrence(a[1],1125n),vivid?list([list([]),list([]),list([])]):undefined));
   }}
   const report=deriveFamiliarity(percept,imprints);
   const p=plan(event,encode&&uint(items(percept,'list')[3])?[emit(event,MEMORY_FORMATION,140n,newAppearance(percept,allocate(),vivid?retainedClarity(percept,evidence.quality??fail("missing observed quality packet")):undefined))]:[]);
   const extra:CanonicalValue[]=[];
   if(recollection){const category=items(percept,'list')[3],sr=uint(category)?summaryRead(state,C,category):undefined;if(sr)reads.push(sr);const recalled=recollectAppearance(report,imprints,sr?.value);extra.push(recalled);if(vivid)extra.push(sensoryRecall(recalled,imprints));}
   return {...p,outputs:[report,...extra],trace:(children:readonly ScheduledEvent[])=>trace(event,[report,...extra],children,reads,undefined,undefined,vivid?evidence.quality:undefined)};
  },
  observeInstruction(event:ScheduledEvent,allocate:()=>bigint){
   if(!intentionMemory?.tasks.length)return undefined;
   if(!active||event.phase!==130n||event.dueAt!==at||!eq(event.eventTypeId,PRIORITY_EVIDENCE)||seen.has(event.eventId))fail('instruction formation source');seen.add(event.eventId);
   const episodes=items(event.payload,'list').filter(v=>{const o=items(v,'list');return txt(o[0])===PRIORITY_ADOPTION_OBS&&memoryBound(intentionMemory,o[3])&&optionalUnit(o[4])!==undefined;}).map(v=>{const o=items(v,'list'),episode=list([text(INTENTION_MEMORY),typedIdentifier(1125,unsigned(allocate())),v,o[3],items(o[6],'list')[0],signed(at)]);instructionEpisode(episode,intentionMemory);return episode;});
   return plan(event,episodes.map(v=>emit(event,MEMORY_FORMATION,140n,v)));
  },
  observeIntentionReminder(event:ScheduledEvent,outputs:readonly CanonicalValue[]){
   if(!intentionMemory?.tasks.length)return undefined;
   if(!active||event.phase!==120n||event.dueAt!==at||!eq(event.eventTypeId,WORK_OBSERVE)||outputs.length!==1||seen.has(event.eventId))fail('instruction reminder source');seen.add(event.eventId);
   return plan(event,[emit(event,MEMORY_RECALL,20n,intentionCue(C,outputs[0],intentionMemory),checkedAddDuration(event.dueAt,simDuration(1n)))]);
  },
  observeEffect(event:ScheduledEvent,episode:CanonicalValue){if(!effectProposition||!active||event.phase!==130n||event.dueAt!==at||!eq(event.eventTypeId,EFFECT_EVIDENCE)||seen.has(event.eventId))fail('effect formation source');validateEffectEpisode(episode,C,effectProposition);seen.add(event.eventId);return plan(event,[emit(event,MEMORY_FORMATION,140n,episode)]);},
  observePosition(event:ScheduledEvent,evidence:{observation:CanonicalValue;experience:PreRecognitionSemanticExperience;contexts:CanonicalValue},allocate:()=>bigint,binding?:{annex:CanonicalValue;reads:ActualReadRecord[]}){
   if(!positionMemory||!encoding||!active||event.dueAt!==at||event.phase!==20n||!eq(event.eventTypeId,POSITION_SELECT)||seen.has(event.eventId)||evidence.experience.occurredAt!==at)fail('actual position selection lifecycle');seen.add(event.eventId);
   const assessment=encodeExperience(evidence.experience,encoding!,allocate()),outputs=[assessment.value],payload=list([text(POSITION_EPISODE),evidence.observation,preRecognitionSemanticExperienceValue(evidence.experience),evidence.contexts,assessment.value,...(actionMemory?[binding?.annex??list([])]:[])]),p=plan(event,assessment.positive?[emit(event,MEMORY_EVIDENCE,130n,payload)]:[]);
   return {...p,outputs,trace:(children:readonly ScheduledEvent[])=>trace(event,outputs,children,binding?.reads??[])};
  },
  observeSocial(event:ScheduledEvent,observation:CanonicalValue|undefined,experience:CanonicalValue|undefined,state:AuthoritativeState,allocate:()=>bigint,assessment?:ReturnType<typeof encodeExperience>){
   if(!socialMemory||!observation||!experience)return undefined;
   if(encoding&&(!assessment||assessment.positive!==validateEncoding(assessment.value,experience)))fail('actual encoding assessment required');
   if(!active||event.dueAt!==at||event.phase!==130n||txt(event.eventTypeId.payload)!=='event/assembled-social-evidence'||seen.has(event.eventId))fail('social source lifecycle');seen.add(event.eventId);
   const o=items(observation,'list');if(o.length!==8||!eq(o[1],C)||time(o[3])!==at)fail('social source holder/time');
   if(!uint(o[5])||items(o[7],'list').length!==1)return undefined;
   validateSemanticReferent(o[2]);const path=socialEpisodePath(C,observation),prior=stateModel.read(state,path),cue=(path.selectors[0] as {key:CanonicalValue}).key;
   const affect=affectMemory?completedAffect?.():undefined,recall=emit(event,MEMORY_RECALL,20n,affectMemory?affectCue(cue,affect,affectMemory.learned?focalAssociationCue(experience,!!encoding?.wideRoles):undefined):cue,checkedAddDuration(event.dueAt,simDuration(recallDelay??1n)));
   if(affect){unpackAffectCue(recall.payload,recall.dueAt);}
   const emissions:EventEmission[]=[{...recall,...(affect?{additionalCausalParentEventIds:[affect.event]}:{})}],outputs:CanonicalValue[]=[];
   if(!prior.presence&&items(o[6],'list').length===1&&(!encoding||assessment!.positive)){const episode=list([text(SOCIAL_EPISODE),typedIdentifier(1125,unsigned(allocate())),observation,experience,list([]),signed(at),...(encoding?[assessment!.value]:[]),...(memoryUse?[false]:[])]);validateSocialEpisode(episode,C);emissions.unshift(emit(event,MEMORY_FORMATION,140n,episode));outputs.push(episode);}
   const p=plan(event,emissions),reads:ActualReadRecord[]=[{accessorId:bodyId(1028,'accessor/social-episode-source'),path,presence:prior.presence,value:prior.value,derivedSources:[]}];
   return {...p,outputs,trace:(children:readonly ScheduledEvent[])=>trace(event,outputs,children,reads)};
  },
  observeSelection(event:ScheduledEvent,evidence:BodyEvidence|undefined){
   if(!active||event.dueAt!==at||event.phase!==20n||!eq(event.eventTypeId,BODY_SELECTION)||seen.has(event.eventId)||!evidence||eventKey(evidence.settledEvent)!==eventKey(event))fail('actual selection lifecycle');seen.add(event.eventId);
   if(!evidence)return fail('missing selection');
   if(!evidence.sample)return undefined;
   validateEvidence(evidence.sample,evidence.experience!,evidence.selection!,at,d,contextualBody);
   const payload=list([evidence.sample,evidence.experience!,evidence.selection!]),p=plan(event,[emit(event,MEMORY_EVIDENCE,130n,payload)]);
   return {...p,trace:(children:readonly ScheduledEvent[])=>trace(event,[],children)};
  },
  execute(context:EventHandlerContext<AuthoritativeState>){
   const {event,state}=context,formation=eq(event.eventTypeId,MEMORY_FORMATION);if(formation)fail('formation requires common prepared stage');
   const evidence=eq(event.eventTypeId,MEMORY_EVIDENCE);if(!evidence&&!eq(event.eventTypeId,MEMORY_RECALL))fail('event kind');authenticated(event,evidence?130n:20n);pending.delete(eventKey(event));
   let outputs:CanonicalValue[]=[],reads:ActualReadRecord[]=[],emissions:EventEmission[]=[];
   if(evidence&&positionMemory&&eq(items(event.payload,'list')[0],text(POSITION_EPISODE))){const a=items(event.payload,'list');if(a.length!==(actionMemory?6:5))fail('position evidence payload');const episode=list([a[0],typedIdentifier(1125,unsigned(context.allocateRuntimeId())),a[1],a[2],a[3],signed(at),a[4],...(significanceEnabled?[list([])]:[]),...(actionMemory?[a[5]]:[]),...(positionUse?[false]:[]),...(positionPresentation?[list([signed(at)])]:[])]);validatePositionEpisode(episode,encoding);outputs=[episode];emissions=[emit(event,MEMORY_FORMATION,140n,episode),emit(event,MEMORY_RECALL,20n,positionCue(C),checkedAddDuration(event.dueAt,simDuration(recallDelay??1n)))];
   }else if(evidence){const a=items(event.payload,'list');if(a.length!==3)fail('evidence payload');const s=validateEvidence(a[0],a[1],a[2],at,d,contextualBody),episode=list([text(EPISODE),typedIdentifier(1125,unsigned(context.allocateRuntimeId())),...a,signed(at),...(bodyMemoryUse?[false]:[])]),path=bodyEpisodePath(C,f(s,1n));
    const later=checkedAddDuration(event.dueAt,simDuration(recallDelay??1n));outputs=[episode];emissions=[emit(event,MEMORY_FORMATION,140n,episode),emit(event,MEMORY_RECALL,20n,retrieval?(contextualBody?bodyContextCue(C,a[1],a[2])??BODY_CHANNEL:BODY_CHANNEL):(path.selectors[0] as {kind:'mapKey';key:CanonicalValue}).key,later)];
   }else if(isIntentionCue(event.payload)){
    if(!intentionMemory?.tasks.length)fail('instruction recall version');
    const present=items(items(event.payload,'list')[2],'list').length>0;
    const entries=present?state.entries().filter(e=>isInstructionPath(e.path)||isPositionEpisodePath(e.path)||isSocialEpisodePath(e.path)||isAppearancePath(e.path)||isEffectEpisodePath(e.path)):[];
    const values=entries.map(e=>{const v=stateModel.read(state,e.path);reads.push({accessorId:bodyId(1028,'accessor/intention-recall'),path:e.path,presence:v.presence,value:v.value,derivedSources:[]});return v.value!;});
    const result=recallInstructions(values,event.payload,C,at);outputs=[...result.selected.map(v=>list([text(RECALL),signed(at),v])),result.audit];
   }else if(contextualBody&&isAttributionCue(event.payload)){validateAttributionCue(event.payload,C,at);const records=new Map<bigint,CanonicalValue>(),rows=state.entries().filter(e=>isBodyEpisodePath(e.path)||isPositionEpisodePath(e.path)).map(e=>{const v=stateModel.read(state,e.path),a=items(v.value!,'list'),acquisition=occurrence(a[1],1125n);reads.push({accessorId:bodyId(1028,'accessor/contextual-episode-retrieval'),path:e.path,presence:true,value:v.value,derivedSources:[]});records.set(acquisition,v.value!);return {acquisition,acquiredAt:time(a[5]),channel:event.payload};});if(isCarriedCue(event.payload)){
    if(!rehearsal)fail('carried cue version');
    const slots=Math.min(8,retrieval!.slots),positions=rows.filter(r=>txt(items(records.get(r.acquisition)!,'list')[0])===POSITION_EPISODE),bodies=rows.filter(r=>txt(items(records.get(r.acquisition)!,'list')[0])===EPISODE);
    const position=rankPositionPresentations(positions.map(r=>({...r,history:positionHistory(records.get(r.acquisition)!)})),at,slots,retrieval!.positionLaw!),body=rankBodyEpisodes(bodies,event.payload,at,slots);
    outputs=[...position.selected,...body.selected].map(n=>list([text(RECALL),signed(at),records.get(n)!]));
    outputs.push(list([text(REHEARSAL+'/recall'),signed(at),event.payload,unsigned(slots),meaningValue(position),meaningValue(body)]));
   }else{const ranked=rankBodyEpisodes(rows,event.payload,at,retrieval!.slots);outputs=ranked.selected.map(n=>list([text(RECALL),signed(at),records.get(n)!]));outputs.push(list([text(RETAINED_ATTRIBUTION+'/recall'),signed(at),event.payload,unsigned(retrieval!.slots),list(ranked.eligible.map(unsigned)),list(ranked.selected.map(unsigned))]));}
   }else if(positionMemory&&(isPositionCue(event.payload)||isFinalQuery(event.payload))){
    const query=isFinalQuery(event.payload)?readFinalQuery(event.payload,C,at):undefined;
    if(query?(!rehearsal?.final||rehearsal.final.at!==at||rehearsal.final.slots!==query.slots||rehearsal.final.cue!==query.present):!eq(event.payload,positionCue(C)))fail('position query binding');
    const slots=query?query.slots:retrieval!.slots;
    if(query&&!query.present)outputs=[list([text(FINAL_RECALL),signed(at),event.payload,text('Absent'),unsigned(slots),list([])])];
    else{const records=new Map<bigint,CanonicalValue>(),rows=state.entries().filter(e=>isPositionEpisodePath(e.path)).map(e=>{const v=stateModel.read(state,e.path),a=validatePositionEpisode(v.value!,encoding),acquisition=occurrence(a[1],1125n);reads.push({accessorId:bodyId(1028,'accessor/position-episode-retrieval'),path:e.path,presence:true,value:v.value,derivedSources:[]});records.set(acquisition,v.value!);return {acquisition,acquiredAt:time(a[5]),channel:positionCue(C),history:positionPresentation?positionHistory(v.value!):[]};});const access=positionPresentation?rankPositionPresentations(rows,at,slots,retrieval!.positionLaw!):undefined,ranked=access??rankBodyEpisodes(rows,event.payload,at,slots);outputs=ranked.selected.map(n=>list([text(RECALL),signed(at),records.get(n)!]));outputs.push(list([text(POSITION_EPISODE+'/recall'),signed(at),event.payload,unsigned(slots),list(ranked.eligible.map(unsigned)),list(ranked.selected.map(unsigned))]));if(access)outputs.push(list([text(POSITION_ACCESS),signed(at),text(retrieval!.positionLaw!),meaningValue(access.scores),list(ranked.selected.map(unsigned))]));
     if(query)outputs.push(list([text(FINAL_RECALL),signed(at),event.payload,text('Present'),unsigned(slots),list(ranked.selected.map(unsigned))]));
    }
   }else if(socialMemory&&!eq(event.payload,BODY_CHANNEL)){
    const cueValue=affectMemory?unpackAffectCue(event.payload,at).cue:event.payload,cue=items(cueValue,'list');if(cue.length!==5||txt(cue[0])!==SOCIAL_EPISODE||!eq(cue[1],C))fail('social cue');
    if(affectMemory){const source=unpackAffectCue(event.payload,at).source;if(source!==undefined&&!event.causalParentEventIds.includes(source))fail('missing affect parent');}
    const records=new Map<bigint,CanonicalValue>();const rows=state.entries().filter(e=>isSocialEpisodePath(e.path)).map(e=>{const v=stateModel.read(state,e.path),a=validateSocialEpisode(v.value!,C),acquisition=occurrence(a[1],1125n);reads.push({accessorId:bodyId(1028,'accessor/social-episode-retrieval'),path:e.path,presence:true,value:v.value,derivedSources:[]});records.set(acquisition,v.value!);return {acquisition,acquiredAt:time(a[5]),channel:(e.path.selectors[0] as {key:CanonicalValue}).key};});
    if(affectMemory){const graph=affectMemory.learned?readAssociation(state,stateModel,C,affectMemory.learned):undefined;if(graph)reads.push(graph.read);const result=rankAffectMemories(affectMemory,C,event.payload,at,retrieval?.slots??0,[...records.values()],()=>context.allocateRuntimeId(),graph?.graph);outputs=[...result.selected.map(v=>list([text(RECALL),signed(at),v])),result.audit];emissions=result.updates.map(v=>emit(event,MEMORY_PRESENTATION,140n,list([text(PRESENTATION),v])));}
    else{const ranked=rankBodyEpisodes(rows,cueValue,at,retrieval?.slots??0);outputs=ranked.selected.map(n=>list([text(RECALL),signed(at),records.get(n)!]));outputs.push(list([text(SOCIAL_RECALL),signed(at),cueValue,unsigned(retrieval?.slots??0),list(ranked.eligible.map(unsigned)),list(ranked.selected.map(unsigned))]));}
   }else if(retrieval){if(!eq(event.payload,BODY_CHANNEL))fail('retrieval channel');const result=retrieveBodyEpisodes(state,stateModel,C,at,retrieval);outputs=result.outputs;reads=result.reads;}else{const path=pathFor(event.payload),value=stateModel.read(state,path);reads=[{accessorId:bodyId(1028,'accessor/assembled-exact-episode'),path,presence:value.presence,value:value.value,derivedSources:[]}];if(value.presence){if(time(items(value.value!,'list')[5])>=at)fail('recall requires earlier episode');outputs=[list([text(RECALL),signed(at),value.value!])];}if(recallDelay!==undefined)outputs.push(list([text(ACCESS),signed(at),event.payload,value.presence]));}
   if(bodyMemoryUse&&!evidence&&(eq(event.payload,BODY_CHANNEL)||contextualBody&&isAttributionCue(event.payload)))for(const out of outputs){const o=items(out,'list');if(!eq(o[0],text(RECALL)))continue;const a=items(o[2],'list');if(txt(a[0])!==EPISODE)continue;const k=key(a[1]);if(!bodyCandidates.has(k)){bodyCandidates.add(k);emissions.push(emit(event,MEMORY_PRESENTATION,140n,list([text(BODY_MEMORY_USE),o[2]])));}}
   if(significanceEnabled&&!evidence)for(const out of outputs){const o=items(out,'list');if(!eq(o[0],text(RECALL)))continue;const a=items(o[2],'list');if(txt(a[0])!==POSITION_EPISODE)continue;const k=key(a[1]);if(positionPresentation){const prior=positionPublications.get(k)??[];if(prior.some(p=>eventKey(p.event)===eventKey(event)))fail('duplicate position publication');positionPublications.set(k,[...prior,structuredClone({event,operand:o[2]})]);}if(!bodyCandidates.has(k)){bodyCandidates.add(k);emissions.push(emit(event,MEMORY_PRESENTATION,140n,list([text(SIGNIFICANCE),o[2]])));}}
   const p=plan(event,emissions);let deliveredOnce=false;return {nextState:state,outputs,emittedEvents:emissions,traceContributions:[],traceFactory(children:readonly ScheduledEvent[]){p.bind(children);const contribution=trace(event,outputs,children,reads);if(workspace&&retrieval&&!evidence){if(deliveredOnce)fail('duplicate recall delivery');deliveredOnce=true;const episodes=outputs.filter(v=>typeof v!=='boolean'&&v.kind==='list'&&eq(v.items[0],text(RECALL))).map(v=>items(v,'list')[2]);delivered.push(structuredClone({character:C,event,episodes}));}return [contribution];}};
  },
  prepare(events:readonly ScheduledEvent[],state:AuthoritativeState){
   const targets=new Set<string>(),candidates=events.map(event=>{authenticated(event,140n);if(affectMemory&&eq(event.eventTypeId,MEMORY_PRESENTATION)){const p=items(event.payload,'list');if(significanceEnabled&&p.length===2&&txt(p[0])===SIGNIFICANCE){
 const a=validatePositionEpisode(p[1]),path=positionEpisodePath(C,a[3]),prior=stateModel.read(state,path),use=qualified.get(key(a[1]));
 if(!prior.presence||!eq(prior.value!,p[1])||targets.has(key(statePathValue(path)))||use&&(!positionUse&&!use.direction||!eq(use.operand,prior.value!)))fail('significance target');
 const significant=use?.direction?creditSignificance(prior.value!,use.direction,C,at):prior.value!,used=positionUse&&use?.used?creditPositionUse(significant):significant;
 const publications=positionPresentation?positionPublications.get(key(a[1])):undefined;
 if(positionPresentation&&(!publications?.length||publications.some(p=>p.event.dueAt!==at||p.event.phase!==20n||!eq(p.operand,prior.value!))))fail('actual position publication batch');
 const next=publications?appendPositionPresentations(used,at,publications.length):used;
 const presentationReceipt=publications?list([text(POSITION_PRESENTATION),signed(at),a[1],list(publications.map(p=>list([scheduledEventValue(p.event),p.operand]))),items(prior.value!,'list')[10],items(next,'list')[10]]):undefined;
 const receipt=use?.direction?list([text(SIGNIFICANCE),signed(at),a[1],scheduledEventValue(use.event),use.report,use.operand]):undefined;
 const useReceipt=positionUse&&use?.used&&use.useReport?list([text(POSITION_USE),signed(at),a[1],scheduledEventValue(use.event),use.useReport!,use.operand]):undefined;
 if(positionUse)assertPositionUseUpdate(prior.value!,next);else assertSignificanceUpdate(prior.value!,next);
 if(use)consumed.add(key(a[1]));prepared.set(eventKey(event),next);targets.add(key(statePathValue(path)));
 const patch:StatePatch={operations:use||publications?[{kind:'set',path,expected:{presence:true,value:prior.value!},newValue:next}]:[]},reads:ActualReadRecord[]=[{accessorId:bodyId(1028,'accessor/episode-significance-target'),path,presence:true,value:prior.value,derivedSources:[]}];
 return {event,patch,reads,receipt,...(positionUse?{receipts:[...(receipt?[receipt]:[]),...(useReceipt?[useReceipt]:[]),...(presentationReceipt?[presentationReceipt]:[]),...(use?.attributionReport?[list([text(attributionUse?ATTRIBUTION_USE:REHEARSAL_USE),signed(at),a[1],scheduledEventValue(use.event),use.attributionReport,use.operand])]:[])]}:{})};
}if(bodyMemoryUse&&p.length===2&&txt(p[0])===BODY_MEMORY_USE){const a=items(p[1],'list'),path=bodyEpisodePath(C,f(rec(a[2],461n),1n)),prior=stateModel.read(state,path),use=qualified.get(key(a[1]));if(!prior.presence||!eq(prior.value!,p[1])||targets.has(key(statePathValue(path)))||use&&!eq(use.operand,prior.value!))fail('body use target');const next=use?creditBodyEpisode(prior.value!):prior.value!,receipt=use&&!use.attributionOnly?list([text(BODY_MEMORY_USE),signed(at),a[1],scheduledEventValue(use.event),use.report,use.operand]):undefined;assertBodyUseUpdate(prior.value!,next);if(use)consumed.add(key(a[1]));prepared.set(eventKey(event),next);targets.add(key(statePathValue(path)));const patch:StatePatch={operations:use?[{kind:'set',path,expected:{presence:true,value:prior.value!},newValue:next}]:[]},reads:ActualReadRecord[]=[{accessorId:bodyId(1028,'accessor/body-episode-use-target'),path,presence:true,value:prior.value,derivedSources:[]}];return {event,patch,reads,receipt,...(use?.attributionReport?{receipts:[...(receipt?[receipt]:[]),list([text(attributionUse?ATTRIBUTION_USE:REHEARSAL_USE),signed(at),a[1],scheduledEventValue(use.event),use.attributionReport,use.operand])]}:{})};}if(p.length!==2||txt(p[0])!==PRESENTATION)fail('presentation payload');const a=validateSocialEpisode(p[1],C),path=socialEpisodePath(C,a[2]),prior=stateModel.read(state,path),history=presentationTimes(a[4],time(a[5]));if(!prior.presence||history.at(-1)!==at||targets.has(key(statePathValue(path))))fail('presentation target');assertPresentationUpdate(prior.value!,p[1]);const use=qualified.get(key(a[1]));if(use&&!eq(use.operand,prior.value!))fail('used operand changed');const next=use?creditPresentedEpisode(prior.value!,p[1]):p[1],receipt=use?list([text(MEMORY_USE),signed(at),a[1],scheduledEventValue(use.event),use.report,use.operand]):undefined;if(use)consumed.add(key(a[1]));prepared.set(eventKey(event),next);targets.add(key(statePathValue(path)));const patch:StatePatch={operations:[{kind:'set',path,expected:{presence:true,value:prior.value!},newValue:next}]},reads:ActualReadRecord[]=[{accessorId:bodyId(1028,'accessor/episode-presentation-target'),path,presence:true,value:prior.value,derivedSources:[]}];return {event,patch,reads,receipt};}if(!eq(event.eventTypeId,MEMORY_FORMATION))fail('formation kind');const a=items(event.payload,'list');if(a.length!==(txt(a[0])===INTENTION_MEMORY?6:txt(a[0])===APPEARANCE_EPISODE?(vivid?10:9):txt(a[0])===EFFECT_EPISODE?6:txt(a[0])===POSITION_EPISODE?(positionPresentation?11:positionUse?10:actionMemory?9:significanceEnabled?8:7):txt(a[0])===SOCIAL_EPISODE?(memoryUse?8:encoding?7:6):bodyMemoryUse?7:6)||![EPISODE,...(intentionMemory?.tasks.length?[INTENTION_MEMORY]:[]),...(familiarity?[APPEARANCE_EPISODE]:[]),...(effectProposition?[EFFECT_EPISODE]:[]),...(socialMemory?[SOCIAL_EPISODE]:[]),...(positionMemory?[POSITION_EPISODE]:[])].includes(txt(a[0]))||time(a[5])!==at)fail('formation payload');occurrence(a[1],1125n);const path=txt(a[0])===INTENTION_MEMORY?(instructionEpisode(event.payload,intentionMemory),instructionPath(C,items(a[2],'list')[1])):txt(a[0])===APPEARANCE_EPISODE?(appearanceEpisode(event.payload),appearancePath(C,a[2])):txt(a[0])===EFFECT_EPISODE?(validateEffectEpisode(event.payload,C,effectProposition),effectEpisodePath(C,f(rec(a[2],900n),1n))):txt(a[0])===POSITION_EPISODE?(validatePositionEpisode(event.payload,encoding),positionEpisodePath(C,a[3])):txt(a[0])===SOCIAL_EPISODE?(validateSocialEpisode(event.payload,C),socialEpisodePath(C,a[2])):bodyEpisodePath(C,f(validateEvidence(a[2],a[3],a[4],at,d,contextualBody),1n));stateModel.validatePath(path);const prior=stateModel.read(state,path);if(prior.presence||targets.has(key(statePathValue(path))))fail('duplicate formation');targets.add(key(statePathValue(path)));
    const patch:StatePatch={operations:[{kind:'set',path,expected:{presence:false},newValue:event.payload}]},reads:ActualReadRecord[]=[{accessorId:bodyId(1028,'accessor/assembled-episode-formation-target'),path,presence:false,derivedSources:[]}];return {event,patch,reads,receipt:undefined};});
   const appearanceFormation=candidates.find(c=>eq(c.event.eventTypeId,MEMORY_FORMATION)&&txt(items(c.event.payload,'list')[0])===APPEARANCE_EPISODE);
   if(appearanceFormation){const reads=appearanceReads(state,C),fragment=fragmentPatch(reads,at);appearanceFormation.patch={operations:[...fragment.operations,...appearanceFormation.patch.operations]};appearanceFormation.reads.push(...reads);}
   if(recollection){const updated=new Map<string,CanonicalValue>();
    for(const c of candidates){if(!eq(c.event.eventTypeId,MEMORY_FORMATION)||txt(items(c.event.payload,'list')[0])!==APPEARANCE_EPISODE)continue;const a=appearanceEpisode(c.event.payload);if(!items(a[8],'list').length)continue;
     const read=summaryRead(state,C,a[4]),k=key(a[4]),prior=updated.get(k)??read.value,next=creditSummary(prior,c.event.payload);updated.set(k,next);
     c.reads.push({...read,presence:!!prior,...(prior?{value:prior}:{})});c.patch={operations:[...c.patch.operations,{kind:'set',path:read.path,expected:prior?{presence:true,value:prior}:{presence:false},newValue:next}]};
    }}
   const formations=candidates.filter(c=>eq(c.event.eventTypeId,MEMORY_FORMATION)&&txt(items(c.event.payload,'list')[0])===SOCIAL_EPISODE);
   if(affectMemory?.learned&&formations.length>1)fail('one association formation per instant');
   const association=affectMemory?.learned&&formations.length?prepareAssociation(state,stateModel,C,affectMemory.learned,formations[0].event.payload,at):undefined;
   const receiptsOf=(c:{receipt?:CanonicalValue;receipts?:CanonicalValue[]})=>c.receipts??(c.receipt?[c.receipt]:[]);
   let index=0,finished=false;const traces:CanonicalValue[]=[];
   return {execute(context:EventHandlerContext<AuthoritativeState>){if(finished||index>=candidates.length||eventKey(context.event)!==eventKey(candidates[index].event))fail('formation order');pending.delete(eventKey(context.event));const current=candidates[index++],receipt=current.receipt;return {nextState:state,outputs:[...receiptsOf(current),...(association&&current===formations[0]?[association.report]:[])],emittedEvents:[],traceContributions:[]};},
    finish(candidate:AuthoritativeState){if(finished||index!==candidates.length)fail('incomplete formation');finished=true;for(const c of candidates){const result=stateModel.applyPatch(candidate,c.patch,EPISODIC_OWNER,{writableRoots:[346n],targetPaths:c.patch.operations.map(o=>o.path)});candidate=result.state;
     const graph=association&&c===formations[0]?stateModel.applyPatch(candidate,association.patch,ASSOCIATION_OWNER,{writableRoots:[631n],targetPaths:association.patch.operations.map(o=>o.path)}):undefined;
     if(graph)candidate=graph.state;
     traces.push(trace(c.event,[...receiptsOf(c),...(graph?[association!.report]:[])],[],[...c.reads,...(graph?association!.reads:[])],{operations:[...c.patch.operations,...(graph?association!.patch.operations:[])]},[...result.diffs,...(graph?graph.diffs:[])],c.receipts?list(c.receipts):c.receipt));}return candidate;},
    traces(){if(!finished)fail('trace before commit');return traces;}};
  },
 });
}

export const POSITION_MEMORY='assembled-position-memory/0.1',POSITION_EPISODE='assembled-position-episode/0.1',POSITION_MEMORY_VERSION='assembled-character-position-memory/0.1-candidate';
export const POSITION_SELECT=sid(1001,'event/assembled-position-20');
const positionRequire=(v:unknown,s:string)=>{if(!v)throw new SchedulerContractError('INPUT_NOT_ADMITTED','position memory '+s);};
export function compilePositionMemory(v:CanonicalValue){positionRequire(eq(v,list([text(POSITION_MEMORY)])),'declaration');}
export const positionCue=(C:CanonicalValue)=>list([text(POSITION_EPISODE),C]);
export const isPositionCue=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length===2&&eq(v.items[0],text(POSITION_EPISODE));
export const positionEpisodePath=(C:CanonicalValue,experience:CanonicalValue):StatePath=>({rootStateTypeId:346n,fieldId:1n,selectors:[{kind:'mapKey',key:list([text(POSITION_EPISODE),C,f(rec(experience,227n),1n)])}]});
export const isPositionEpisodePath=(p:StatePath)=>p.rootStateTypeId===346n&&p.fieldId===1n&&p.selectors[0]?.kind==='mapKey'&&typeof p.selectors[0].key!=='boolean'&&p.selectors[0].key.kind==='list'&&eq(p.selectors[0].key.items[0],text(POSITION_EPISODE));
/** Decode only the classification-free visual product, then verify its full round trip. */
export function positionExperience(v:CanonicalValue):PreRecognitionSemanticExperience{
 const x=rec(v,227n),observerId=txt(id(f(x,2n)).payload),support=(v:CanonicalValue)=>items(v,'set').map(s=>({observerId:txt(id(f(rec(s,216n),1n)).payload),observationId:occurrence(f(rec(s,216n),2n),1115n)}));
 const full=assemblePreRecognitionExperience({observerId,experienceId:occurrence(f(x,1n),1106n),occurredAt:uint(f(x,3n)),perceptualEventReferentIds:items(f(x,4n),'set').map(restorePerceptualEventReferentId),perceivedBindings:items(f(x,5n),'set').map(v=>{const b=rec(v,224n),r=rec(f(b,5n),223n),role=uint(f(r,1n))===2n?observedRole(0n):{kind:'exact' as const,eventRoleId:txt(id(f(r,2n)).payload) as typeof EventRoleId.Actor};return {perceivedBindingId:occurrence(f(b,1n),1103n),observerId:txt(id(f(b,2n)).payload),perceptualEventReferentId:restorePerceptualEventReferentId(f(b,3n)),perceptualReferentId:restorePerceptualReferentId(f(b,4n)),eventRoleEvidence:role,supportingObservationIds:support(f(b,6n)),occurredAt:uint(f(b,7n)),transformationVersion:txt(f(b,8n))};}),perceptualClassifications:[],perceptualEventClassifications:[],supportingObservationIds:support(f(x,8n)),transformationVersion:txt(f(x,9n))});
 positionRequire(eq(preRecognitionSemanticExperienceValue(full),v),'full experience round trip');return full;
}
export function validatePositionEpisode(v:CanonicalValue,settings?:EncodingSettings){
 const a=items(v,'list');positionRequire([7,8,9,10,11].includes(a.length)&&txt(a[0])===POSITION_EPISODE,'episode shape');if(a.length>=8)directions(a[7]);if(a.length>=9)validateActionAnnex(a[8],a);if(a.length>=10)positionRequire(typeof a[9]==='boolean','use bit');if(a.length===11)positionHistory(v);occurrence(a[1],1125n);
 const o=items(a[2],'list'),at=time(a[5]),x=positionExperience(a[3]),visual=items(o[4],'list'),panel=items(o[5],'list'),contexts=items(a[4],'list');
 positionRequire(o.length===7&&txt(o[0])===POSITION&&time(o[1])===at&&o[2]===true&&typeof o[3]==='boolean'&&visual.length===4&&[0,3].includes(panel.length),'observation shape');
 positionRequire(eq(f(rec(a[3],227n),2n),BODY_OBSERVER)&&x.occurredAt===at&&x.perceivedBindings.length===1&&x.perceptualEventReferentIds.length===1,'observer/time/unit');
 const visualId=occurrence(visual[0],1115n);for(const n of visual.slice(1))positionRequire(uint(n)<=7n,'position domain');
 const code=uint(o[6]);positionRequire(code>=1n&&code<=4n,'observed role');const b=x.perceivedBindings[0];
 positionRequire(key(meaningValue(b.eventRoleEvidence))===key(meaningValue(observedRole(code)))&&b.occurredAt===at&&b.supportingObservationIds.length===1&&b.supportingObservationIds[0].observationId===visualId&&b.observerId===x.observerId&&key(perceptualEventReferentIdValue(b.perceptualEventReferentId))===key(perceptualEventReferentIdValue(x.perceptualEventReferentIds[0])),'binding/role/support');
 const supports=[visualId];
 if(panel.length){positionRequire(o[3]===true&&uint(panel[1])<=7n&&['Before','Motion','After'].includes(txt(panel[2]))&&contexts.length===1&&eq(contexts[0],perceptualEventReferentIdValue(b.perceptualEventReferentId)),'panel context');supports.push(occurrence(panel[0],1115n));}else positionRequire(contexts.length===0,'context requires observed panel');
 positionRequire(x.supportingObservationIds.length===supports.length&&x.supportingObservationIds.every(s=>s.observerId===x.observerId&&supports.includes(s.observationId)),'full observation support');
 positionRequire(validateEncoding(a[6],a[3]),'positive encoding');if(settings){positionRequire(encodingMatchesModel(a[6],settings),'encoding model');}return a;
}
/** Only already-selected workspace operands enter; no state or archive access. */
export function groupPositionMemories(episodes:readonly CanonicalValue[]){
 const rows=episodes.map(v=>{const a=validatePositionEpisode(v),panel=items(items(a[2],'list')[5],'list');return {a,panel,experience:positionExperience(a[3])};});
 const contexts=new Map<string,ReturnType<typeof restorePerceptualEventReferentId>>();
 for(const r of rows)for(const c of items(r.a[4],'list'))contexts.set(key(c),restorePerceptualEventReferentId(c));
 const observer=txt(BODY_OBSERVER.payload);
 const results=contexts.size?[...contexts.values()].map(context=>groupPerceivedPositionTrial(observer,context,rows.filter(r=>r.panel.length).map(r=>({role:txt(r.panel[2]) as 'Before'|'Motion'|'After',experience:r.experience})))):[groupPerceivedPositionTrial(observer,null,[])];
 return list([text(POSITION_MEMORY+'/grouping'),list(results.map(meaningValue))]);
}


/** Position use is a monotone bit, independent of immutable content and significance. */
export const POSITION_USE='assembled-position-use/0.1',POSITION_USE_VERSION='assembled-character-position-use/0.1-candidate';
export function assertPositionUseUpdate(before:CanonicalValue,after:CanonicalValue){
 const a=validatePositionEpisode(before),b=validatePositionEpisode(after);
 if(![10,11].includes(a.length)||b.length!==a.length||a.slice(0,7).some((v,i)=>!eq(v,b[i]))||!eq(a[8],b[8])||directions(a[7]).some(d=>!directions(b[7]).includes(d))||a[9]===true&&b[9]!==true)fail('immutable position content/monotone use');if(a.length===11)assertPositionHistoryUpdate(before,after);
}
export function creditPositionUse(before:CanonicalValue){const a=validatePositionEpisode(before);if(![10,11].includes(a.length))fail('position use version');const next=list([...a.slice(0,9),true,...a.slice(10)]);assertPositionUseUpdate(before,next);return next;}
/** Pure receipt correspondence; the live owner separately authenticates event and recall. */
export function assertPositionUseConsumer(event:ScheduledEvent,operands:readonly CanonicalValue[],report:CanonicalValue,C:CanonicalValue){
 const m=items(report,'list');if(m.length!==7||txt(m[0])!==SPATIAL_MEANING||!eq(m[1],signed(event.dueAt))||event.phase!==50n||txt(event.eventTypeId.payload)!=='event/task-appraisal'||txt(named(named(m[5],'assessment'),'kind'))!=='Assessed')fail('position use assessment');
 const w=items(m[3],'list');if(!eq(w[1],m[1])||!eq(f(rec(w[3],381n),2n),C))fail('position use holder/time');
 const actual=items(m[4],'list').map(v=>items(v,'list')[1]);if(actual.length!==2||operands.length!==2||new Set(operands.map(key)).size!==2||operands.some(v=>!actual.some(x=>eq(x,v))))fail('position actual operand pair');
 for(const v of operands){const a=validatePositionEpisode(v);if(![10,11].includes(a.length)||time(a[5])>=event.dueAt||!items(w[4],'list').some(slot=>eq(items(slot,'list')[1],v)))fail('position current workspace operand');}
}
