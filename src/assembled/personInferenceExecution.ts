import {cognitiveRecord as r} from './codecs';
import {readQ,qValue} from '../campaign2/cognitiveMath';
import {KNOWLEDGE_OWNER,knowledgePath,history as ownHistory,communicationClaim} from './communication';
/** Perceived person evidence inside the sole assembled scheduler. */
import {list,text,signed,unsigned as u,typedIdentifier,type CanonicalValue} from '../substrate/canonicalEncoding';
import {dataItems as items,dataKey as key,dataIdentity as id,dataText as txt,dataUnsigned as uint,dataField as f,dataRecord as rec} from '../campaign2/canonicalData';
import {ExactRational as Q} from '../substrate/exactMath';
import {SchedulerContractError,type ScheduledEvent,type EventEmission,type EventHandlerContext} from '../substrate/scheduler';
import {scheduledEventValue} from '../substrate/persistence';
import {traceRecordValue} from '../substrate/trace';
import type {AuthoritativeState,ActualReadRecord,StatePatch} from '../substrate/state';
import {admitObservationLane,freezeAndStageSemanticExperience,validateSuccessfulExperienceSettlement,type ExperienceReservation,type StagedSemanticExperience} from '../semanticBinding/phaseOrdering';
import {preRecognitionSemanticExperienceValue} from '../semanticBinding/semanticEvidenceCodecs';
import type {compileCampaign2StateModel} from '../campaign2/stateModel';
import {BODY_OBSERVER} from './body';
import {sid,pattern} from './skill';
import {PERSON_OWNER} from './social';
import {PERSON_INFERENCE_KNOWLEDGE,controlledTargetKnowledge,attributedStatus,knowledgeRelevance,PERSON_INFERENCE_RICH,richPersonProjection,PERSON_INFERENCE as P,PERSON_INFERENCE_VERSION,PERSON_SOURCE,personSource,personInferencePath,personInferenceHistory,personEstimates,optionalEstimate,type PersonInference} from './personInference';
import type {TimeLimit} from './timeDomain';
const phases=[11n,12n,13n,14n,20n,130n,140n],events=['tracking','binding','classification','freeze','access','evidence','learn'].map(n=>sid(1001,'event/assembled-person-'+n));
const eq=(a:CanonicalValue,b:CanonicalValue)=>key(a)===key(b),fp=(e:ScheduledEvent)=>key(scheduledEventValue(e));
const fail=(s:string):never=>{throw new SchedulerContractError('INPUT_NOT_ADMITTED','person inference: '+s);};
export function createPersonInference(C:CanonicalValue,d:PersonInference,stateModel:ReturnType<typeof compileCampaign2StateModel>,originals:readonly ScheduledEvent[],model:CanonicalValue,run:CanonicalValue,timeLimit:TimeLimit){
 const label=d.knowledge?PERSON_INFERENCE_KNOWLEDGE:d.rich?PERSON_INFERENCE_RICH:P,version=label+'-candidate',path=personInferencePath(C,d.target);let active=false,at=0n,unbound=0,current:CanonicalValue|undefined,appraised:CanonicalValue|undefined;
 const used=new Set<bigint>(),pending=new Set<string>();let reservations:ExperienceReservation[]=[],staged:StagedSemanticExperience[]=[];
 const read=(state:AuthoritativeState,p=path)=>{const v=stateModel.read(state,p);return {...v,record:{accessorId:sid(1028,'accessor/person-inference'),path:p,presence:v.presence,value:v.value,derivedSources:[]} as ActualReadRecord};};
 const trace=(event:ScheduledEvent,outputs:readonly CanonicalValue[],input:CanonicalValue,reads:readonly ActualReadRecord[]=[],patch:StatePatch={operations:[]},diffs:ReturnType<typeof stateModel.applyPatch>['diffs']=[],children:readonly ScheduledEvent[]=[])=>traceRecordValue({traceSchemaVersion:'trace/0.2-candidate',modelIdentity:model,runIdentity:run,event,seamId:sid(1036,'seam/assembled-person-inference'),seamVersion:version,recordKind:event.eventTypeId,subjectIds:[id(C),id(d.target)],sourceRecordIds:[],registeredReadDomain:reads.map(v=>pattern(v.path)),actualReadRecords:reads,inputProjection:input,outputProjection:list(outputs),randomDrawRecords:[],quantizationOperations:[],statePatch:patch,structuralMutationDiffs:diffs,emittedEvents:children,invariantResults:[]});
 function bindFor(parent:ScheduledEvent,emissions:EventEmission[]){unbound++;let bound=false;return (children:readonly ScheduledEvent[])=>{if(!active||bound||children.length!==emissions.length)fail('child lifecycle');for(const [i,e] of children.entries()){const expected={...emissions[i],eventId:e.eventId,eventSequence:e.eventSequence,causalParentEventIds:[parent.eventId]};if(e.eventSequence<=parent.eventSequence||fp(e)!==fp(expected)||pending.has(fp(e)))fail('child association');pending.add(fp(e));}bound=true;unbound--;};}
 const emit=(e:ScheduledEvent,i:number,payload:CanonicalValue):EventEmission=>({dueAt:e.dueAt,phase:phases[i],eventTypeId:events[i],payload,dependencies:list([])});
 const admit=(e:ScheduledEvent)=>{if(!active||e.dueAt!==at||!pending.delete(fp(e)))fail('unbound child');};
 return {
  version,eventTypes:()=>[PERSON_SOURCE,...events],isLearning:(e:ScheduledEvent)=>eq(e.eventTypeId,events[6]),
  begin(t:bigint){if(active)fail('already active');active=true;at=t;unbound=0;used.clear();pending.clear();reservations=[];staged=[];current=undefined;appraised=undefined;},
  close(){active=false;at=0n;unbound=0;used.clear();pending.clear();reservations=[];staged=[];current=undefined;appraised=undefined;},
  prepareCommit(){if(!active||unbound||pending.size||originals.some(e=>e.dueAt===at&&!used.has(e.eventId)))fail('unfinished instant');validateSuccessfulExperienceSettlement(reservations,staged);},
  appraise(event:ScheduledEvent,state:AuthoritativeState){
   if(!active||event.dueAt!==at||event.phase!==50n)fail('appraisal phase');
   const prior=read(state),rows=personInferenceHistory(prior.value,C,d,timeLimit),estimates={...personEstimates(rows,current),explain:undefined as Q|undefined,defer:undefined as Q|undefined},likelihoods=new Map<string,Q|undefined>();
   const own=d.knowledge?read(state,knowledgePath(C)):undefined,known=own?items(communicationClaim(own.value),'list'):[],status=attributedStatus(rows);if(d.knowledge)[estimates.explain,estimates.defer]=knowledgeRelevance(known.length?known[0]===true:undefined,status);
   for(const t of d.tasks){const p=estimates[t.factor];likelihoods.set(key(t.task),p===undefined?undefined:t.desired?Q.of(1n).subtract(p):p);}
   const report=list([text(label+'/appraisal'),u(at),C,d.target,optionalEstimate(estimates.disposition),optionalEstimate(estimates.intention),list(d.tasks.map(t=>list([t.task,text(t.factor),t.desired,optionalEstimate(likelihoods.get(key(t.task)))]))),prior.value??list([]),current??list([]),...(d.rich?[...['wrongdoing','goal','reputation','direct','hearsay','wrongdoingOdds','goalOdds'].map(k=>optionalEstimate(estimates[k as keyof typeof estimates]))]:[]),...(d.knowledge?[list(known),u(status)]:[])]);
   if(d.knowledge)appraised=report;
   const supports=(factor:string)=>{
    if(factor==='intention')return current&&items(items(current,'list')[6],'list').length?[current]:[];
    const observations=rows.map(v=>items(v,'list')[0]);if(factor==='disposition')return observations.filter(v=>items(items(v,'list')[5],'list').length);
    const fields=factor==='explain'||factor==='defer'?[14,15]:factor==='wrongdoing'?[7,8,9]:factor==='goal'?[10,11]:[12,13],chosen=new Map<number,CanonicalValue>(),seen=new Set<string>();
    for(const v of observations){const a=items(v,'list');for(const field of fields){const xs=items(a[field],'list');if(!xs.length)continue;if(field===13){const k=key(list(xs.slice(0,2)));if(seen.has(k))continue;seen.add(k);}chosen.set(field,v);}}
    if(factor==='reputation')return chosen.has(12)?[chosen.get(12)!]:chosen.has(13)?[chosen.get(13)!]:[];
    return [...new Map([...chosen.values()].map(v=>[key(v),v])).values()];
   };
   const factors=d.knowledge?['disposition','intention','wrongdoing','goal','reputation','explain','defer']:d.rich?['disposition','intention','wrongdoing','goal','reputation']:['disposition','intention'];
   const rendered=factors.map(factor=>{const tasks=d.tasks.filter(t=>t.factor===factor);return list([text(label+'/factor'),signed(at),d.target,list(supports(factor).map(v=>list([items(v,'list')[1],v]))),optionalEstimate(estimates[factor as keyof typeof estimates]),list(tasks.map(t=>list([t.task,t.desired,optionalEstimate(likelihoods.get(key(t.task)))]))),report]);});
   const sources=[...new Map(factors.flatMap(supports).map(v=>[key(items(v,'list')[1]),items(v,'list')[1]])).values()];
   return {report,rendered,sources,likelihoods,reads:[prior.record,...(own?[own.record]:[])],trace:()=>trace(event,[report],list([prior.value??list([]),current??list([]),...(own?[own.value??list([])]:[])]),[prior.record,...(own?[own.record]:[])])};
  },
  motive(event:ScheduledEvent,input:CanonicalValue){
   if(!d.knowledge)return undefined;if(!active||event.dueAt!==at||event.phase!==60n||!appraised)fail('knowledge motive without appraisal');
   const a=items(appraised!,'list'),own=items(a[16],'list'),values=knowledgeRelevance(own.length?own[0]===true:undefined,Number(uint(a[17]))),m=rec(input,394n);
   const rows=items(f(m,3n),'list').flatMap(v=>{const row=rec(v,393n),task=d.tasks.find(t=>eq(t.task,f(row,1n))&&['explain','defer'].includes(t.factor));if(!task)return [v];const strength=readQ(f(row,2n)).multiply(values[task.factor==='explain'?0:1]);return strength.numerator?[r(393,[f(row,1n),qValue(strength)])]:[];});
   const output=r(394,[f(m,1n),f(m,2n),list(rows)]),report=list([text(label+'/relevance'),u(at),appraised!,input,output]);return {output,report,trace:()=>trace(event,[report],list([input,appraised!]))};
  },
  execute(context:EventHandlerContext<AuthoritativeState>){
   const {event:e,state}=context,source=eq(e.eventTypeId,PERSON_SOURCE),index=events.findIndex(t=>eq(t,e.eventTypeId));let outputs:CanonicalValue[]=[],emissions:EventEmission[]=[],reads:ActualReadRecord[]=[],sourceControl:CanonicalValue|undefined;
   if(source){
    if(!active||e.dueAt!==at||e.phase!==10n||used.has(e.eventId)||!originals.some(o=>fp(o)===fp(e)))fail('source authentication');used.add(e.eventId);
    const s=personSource(e.payload,d),observerPath={rootStateTypeId:268n,fieldId:1n,selectors:[{kind:'mapKey' as const,key:BODY_OBSERVER}]},roster=stateModel.read(state,observerPath);if(!roster.presence||!eq(f(rec(roster.value!,267n),1n),C))fail('observer binding');
    reads.push({accessorId:sid(1028,'accessor/person-inference'),path:observerPath,presence:true,value:roster.value,derivedSources:[]});
    if(d.knowledge){const recipient=read(state,knowledgePath(d.knowledge.recipient));reads.push(recipient.record);sourceControl=controlledTargetKnowledge(originals,d,at,ownHistory(recipient.value));}
    const obs=typedIdentifier(1115,u(context.allocateRuntimeId())),sample=list([text(label+'/observation'),obs,C,d.target,u(at),list(s.executed&&s.conductAccess?[s.actualIntent]:[]),list(s.cue),...(d.rich?richPersonProjection(e,originals,d).channels:[]),...(d.knowledge?[s.knowledge[2]===true?s.knowledge[1]:list([]),list(uint(s.knowledge[5])?[s.knowledge[5]]:[]),typedIdentifier(1168,u(context.allocateRuntimeId()))]:[])]),reservation=admitObservationLane({observerId:txt(BODY_OBSERVER.payload),lane:'Current',dueAt:at,emitsCharacterAccessibleEvidence:true},()=>context.allocateRuntimeId()).reservation!;reservations.push(reservation);outputs=[sample];emissions=[emit(e,0,list([sample,u(reservation.experienceId)]))];
   }else{
    admit(e);if(index<0||index===6||e.phase!==phases[index])fail('event phase');
    if(index<3)emissions=[emit(e,index+1,e.payload)];
    else if(index===3){const a=items(e.payload,'list'),sample=items(a[0],'list'),reservation=reservations.find(v=>v.experienceId===uint(a[1]));if(!reservation)fail('reservation');
     const frozen=freezeAndStageSemanticExperience(reservation!,{experienceId:reservation!.experienceId,observerId:txt(BODY_OBSERVER.payload),occurredAt:at,perceptualEventReferentIds:[],perceivedBindings:[],perceptualClassifications:[],perceptualEventClassifications:[],supportingObservationIds:[{observerId:txt(BODY_OBSERVER.payload),observationId:uint(id(sample[1]).payload)}],transformationVersion:'semantic-binding/0.1-candidate#SEM-001H'},14n);staged.push(frozen);
     const experience=preRecognitionSemanticExperienceValue(frozen.experience);outputs=[experience];emissions=[emit(e,4,list([a[0],experience])),emit(e,5,list([a[0],experience]))];
    }else if(index===4){if(current)fail('duplicate current evidence');current=items(e.payload,'list')[0];outputs=[list([text(label+'/access'),current])];}
    else{outputs=[list([text(label+'/evidence'),e.payload])];emissions=[emit(e,6,e.payload)];}
   }
   const bind=bindFor(e,emissions);return {nextState:state,outputs,emittedEvents:emissions,traceContributions:[],traceFactory(children:readonly ScheduledEvent[]){bind(children);return [trace(e,outputs,sourceControl?list([e.payload,sourceControl]):e.payload,reads,undefined,undefined,children)];}};
  },
  prepare(es:readonly ScheduledEvent[],B0:AuthoritativeState){
   if(es.length!==1||!pending.has(fp(es[0]))||es[0].dueAt!==at||es[0].phase!==140n)fail('learning target');
   const event=es[0],prior=read(B0),rows=personInferenceHistory(prior.value,C,d,timeLimit),next=list([text(label),list([...rows,event.payload])]);personInferenceHistory(next,C,d,timeLimit);
   const patch:StatePatch={operations:[{kind:'set',path,expected:prior.presence?{presence:true,value:prior.value!}:{presence:false},newValue:next}]};
   const own=d.knowledge?read(B0,knowledgePath(C)):undefined,sample=items(items(event.payload,'list')[0],'list'),ownObservation=d.knowledge?list([sample[16],C,signed(at),sample[14],d.knowledge.topic]):undefined,ownPatch:StatePatch={operations:own&&items(sample[14],'list').length?[{kind:'set',path:knowledgePath(C),expected:own.presence?{presence:true,value:own.value!}:{presence:false},newValue:list([...ownHistory(own.value),ownObservation!])}]:[]};
   let executed=false,finished=false,traceRows:CanonicalValue[]=[];const report=list([text(label+'/learn'),u(at),next]);
   return {execute(context:EventHandlerContext<AuthoritativeState>){if(executed||fp(context.event)!==fp(event))fail('learning association');admit(context.event);executed=true;return {nextState:B0,outputs:[report],emittedEvents:[],traceContributions:[]};},
    finish(state:AuthoritativeState){if(!executed||finished)fail('learning completion');finished=true;const applied=stateModel.applyPatch(state,patch,PERSON_OWNER,{writableRoots:[810n],targetPaths:[path]});const learned=ownPatch.operations.length?stateModel.applyPatch(applied.state,ownPatch,KNOWLEDGE_OWNER,{writableRoots:[1072n],targetPaths:[knowledgePath(C)]}):undefined;traceRows=[trace(event,[report,...(ownObservation?[ownObservation]:[])],event.payload,[prior.record,...(own?[own.record]:[])],{operations:[...patch.operations,...ownPatch.operations]},[...applied.diffs,...(learned?.diffs??[])])];return learned?.state??applied.state;},
    traces(){if(!finished)fail('trace before completion');return traceRows;}
   };
  }
 };
}
