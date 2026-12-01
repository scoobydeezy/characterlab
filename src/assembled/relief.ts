/** Learned relief is a BELIEF leaf; craving is a current derived appraisal. */
import {list,set,map,text,signed,unsigned as u,typedIdentifier,type CanonicalValue} from '../substrate/canonicalEncoding';
import {ExactRational as Q} from '../substrate/exactMath';
import {dataItems as items,dataField as f,dataKey as key,dataText as txt,dataUnsigned as uint,dataIdentity as id,dataRecord as dataRec,invalidModel} from '../campaign2/canonicalData';
import {qValue,ONE,ZERO} from '../campaign2/cognitiveMath';
import {cognitiveRecord as r,receivingRecord as rec} from './codecs';
import {assessment as bodyAssessment,NEED_MOTIVE,NEED_CRITERION} from './need';
import {BODY_OBSERVER,type BodyEvidence} from './body';
import {sid,pattern} from './skill';
import type {Strategy} from './strategy';
import type {compileCampaign2StateModel} from '../campaign2/stateModel';
import type {AuthoritativeState,StatePath,ActualReadRecord,StatePatch} from '../substrate/state';
import {SchedulerContractError,type ScheduledEvent,type EventHandlerContext,type EventEmission} from '../substrate/scheduler';
import {scheduledEventValue} from '../substrate/persistence';
import {traceRecordValue} from '../substrate/trace';
import {admitObservationLane,freezeAndStageSemanticExperience,validateSuccessfulExperienceSettlement,type ExperienceReservation,type StagedSemanticExperience} from '../semanticBinding/phaseOrdering';
import {preRecognitionSemanticExperienceValue} from '../semanticBinding/semanticEvidenceCodecs';
import type {TimeLimit} from './timeDomain';
export const RELIEF='assembled-relief-craving/0.1',RELIEF_VERSION=RELIEF+'-candidate';
export const RELIEF_SOURCE=sid(1001,'event/assembled-relief-source'),RELIEF_OWNER=sid(1025,'authority/belief-expectation');
const names=['tracking','binding','classification','freeze','access','evidence','learn'],events=names.map(n=>sid(1001,'event/assembled-relief-'+n)),phases=[11n,12n,13n,14n,20n,130n,140n];
const eq=(a:CanonicalValue,b:CanonicalValue)=>key(a)===key(b),fail=(s:string):never=>{throw new SchedulerContractError('INPUT_NOT_ADMITTED','relief: '+s);};
export function compileRelief(v:CanonicalValue,routes:Strategy,need:readonly {actionId:CanonicalValue}[]){
 const a=items(v,'list');if(a.length!==2||txt(a[0])!==RELIEF)invalidModel('relief declaration');const bindings=items(a[1],'list');if(bindings.length>1)invalidModel('one relief satisfier');if(!bindings.length)return undefined;
 const b=items(bindings[0],'list');if(b.length!==2||(id(b[1]).namespaceId!==1027n||!txt(id(b[1]).payload).length))invalidModel('relief instruction/proposition');
 const plan=routes.flatMap(r=>r.plans).find(p=>eq(p.instructionId,b[0]));if(!plan||need.some(n=>eq(n.actionId,plan.actionId)))invalidModel('relief governed response or duplicate unconditional Need');
 return Object.freeze({instruction:plan!.instructionId,action:plan!.actionId,proposition:b[1]});
}
export type Relief=NonNullable<ReturnType<typeof compileRelief>>;
export function reliefSource(v:CanonicalValue){const a=items(v,'list');if(a.length!==8||txt(a[0])!==RELIEF||[1,3,4,5,6,7].some(i=>typeof a[i]!=='boolean'))invalidModel('relief source');
 const reports=items(a[2],'list');if(reports.length>1||reports.some(v=>uint(v)>1n))invalidModel('binary relief report');
 return {visible:a[1]===true,report:reports[0],cue:a[3]===true,recall:a[4]===true,available:a[5]===true,restrained:a[6]===true}; // private truth a[7] is deliberately not returned.
}
export const reliefPath=(C:CanonicalValue,d:Relief):StatePath=>({rootStateTypeId:362n,fieldId:3n,selectors:[{kind:'mapKey',key:list([C,d.action,d.proposition])}]});
export function reliefHistory(v:CanonicalValue|undefined,C:CanonicalValue,timeLimit:TimeLimit){
 if(!v)return [] as CanonicalValue[];const a=items(v,'list');if(a.length!==2||txt(a[0])!==RELIEF)fail('history shape');const rows=items(a[1],'list');if(rows.length>16)fail('history capacity');let previous=0n;const seen=new Set<string>();
 for(const row of rows){const x=items(row,'list');if(x.length!==2)fail('history row');const s=items(x[0],'list'),e=dataRec(x[1],227n);
  if(s.length!==9||txt(s[0])!==RELIEF+'/observation'||!eq(s[2],C)||typeof s[3]==='boolean'||s[3].kind!=='signed'||[5,6,7,8].some(i=>typeof s[i]!=='boolean'))fail('sample grammar');
  const at=(s[3] as {value:bigint}).value,obs=id(s[1]),report=items(s[4],'list');if(at<=previous||at>timeLimit||obs.namespaceId!==1115n||uint(obs.payload)===0n||seen.has(key(obs))||report.length!==1||uint(report[0])>1n)fail('history order/support/report');
  if(!eq(f(e,2n),BODY_OBSERVER)||uint(f(e,3n))!==at||[4n,5n,6n,7n].some(n=>items(f(e,n),'set').length!==0))fail('experience association');
  const support=items(f(e,8n),'set');if(support.length!==1||!eq(f(dataRec(support[0],216n),1n),BODY_OBSERVER)||!eq(f(dataRec(support[0],216n),2n),obs))fail('experience support');
  previous=at;seen.add(key(obs));
 }return [...rows];
}
export type CravingLaw='MeanProduct'|'MeanBottleneck'|'LatestProduct'|'NoLearning';
export function cravingValue(pressure:Q|undefined,reports:readonly bigint[],accessible:boolean,law:CravingLaw='MeanProduct'){
 if(pressure&&(pressure.compare(ZERO)<0||pressure.compare(ONE)>0)||reports.some(v=>v<0n||v>1n))invalidModel('craving operand domain');
 if(!['MeanProduct','MeanBottleneck','LatestProduct','NoLearning'].includes(law))invalidModel('craving law');
 const expectation=law==='NoLearning'||!reports.length?undefined:law==='LatestProduct'?Q.of(reports[reports.length-1]):Q.of(reports.reduce((a,b)=>a+b,0n),BigInt(reports.length));
 const urge=pressure===undefined||expectation===undefined||!accessible?undefined:law==='MeanBottleneck'?(pressure.compare(expectation)<0?pressure:expectation):pressure.multiply(expectation);
 return {expectation,urge};
}
export function createRelief(C:CanonicalValue,d:Relief,stateModel:ReturnType<typeof compileCampaign2StateModel>,originals:readonly ScheduledEvent[],model:CanonicalValue,run:CanonicalValue,timeLimit:TimeLimit,threshold:Q){
 const path=reliefPath(C,d),fp=(e:ScheduledEvent)=>key(scheduledEventValue(e));
 let active=false,at=0n,unbound=0,current:CanonicalValue|undefined,appraisal:ReturnType<typeof assess>|undefined;
 const used=new Set<bigint>(),pending=new Set<string>();let reservations:ExperienceReservation[]=[],staged:StagedSemanticExperience[]=[];
 const read=(state:AuthoritativeState,p:StatePath)=>{const v=stateModel.read(state,p);return {...v,record:{accessorId:sid(1028,'accessor/relief-belief'),path:p,presence:v.presence,value:v.value,derivedSources:[]} as ActualReadRecord};};
 const trace=(event:ScheduledEvent,outputs:readonly CanonicalValue[],input:CanonicalValue,reads:readonly ActualReadRecord[]=[],patch:StatePatch={operations:[]},diffs:ReturnType<typeof stateModel.applyPatch>['diffs']=[],children:readonly ScheduledEvent[]=[])=>traceRecordValue({traceSchemaVersion:'trace/0.2-candidate',modelIdentity:model,runIdentity:run,event,seamId:sid(1036,'seam/assembled-relief'),seamVersion:RELIEF_VERSION,recordKind:event.eventTypeId,subjectIds:[id(C)],sourceRecordIds:[],registeredReadDomain:reads.map(v=>pattern(v.path)),actualReadRecords:reads,inputProjection:input,outputProjection:list(outputs),randomDrawRecords:[],quantizationOperations:[],statePatch:patch,structuralMutationDiffs:diffs,emittedEvents:children,invariantResults:[]});
 function plan(parent:ScheduledEvent,emissions:EventEmission[]){unbound++;let bound=false;return (children:readonly ScheduledEvent[])=>{if(!active||bound||children.length!==emissions.length)fail('child lifecycle');for(const [i,e] of children.entries()){const expected={...emissions[i],eventId:e.eventId,eventSequence:e.eventSequence,causalParentEventIds:[parent.eventId]};if(e.eventSequence<=parent.eventSequence||fp(e)!==fp(expected)||pending.has(fp(e)))fail('child association');pending.add(fp(e));}bound=true;unbound--;};}
 const emit=(e:ScheduledEvent,i:number,payload:CanonicalValue):EventEmission=>({dueAt:e.dueAt,phase:phases[i],eventTypeId:events[i],payload,dependencies:list([])});
 const admit=(e:ScheduledEvent)=>{if(!active||e.dueAt!==at||!pending.delete(fp(e)))fail('unbound child');};
 function assess(event:ScheduledEvent,state:AuthoritativeState,evidence:BodyEvidence|undefined){
  if(!active||event.dueAt!==at||event.phase!==50n)fail('appraisal phase');const prior=read(state,path),rows=reliefHistory(prior.value,C,timeLimit),b=bodyAssessment(evidence,at,threshold),s=current?items(current,'list'):undefined,accessible=!!s&&(s[5]===true||s[6]===true);
  const reports=rows.map(v=>uint(items(items(items(v,'list')[0],'list')[4],'list')[0])),v=cravingValue(b.pressure,reports,accessible),eligible=v.urge!==undefined&&v.urge.numerator>0n&&!!s&&s[7]===true&&s[8]===false;
  const report=list([text(RELIEF+'/appraisal'),u(at),text(v.urge===undefined?'Unavailable':v.urge.numerator?'Positive':'KnownZero'),v.urge===undefined?list([]):qValue(v.urge),v.expectation===undefined?list([]):qValue(v.expectation),b.pressure===undefined?list([]):qValue(b.pressure),accessible,eligible,current??list([]),prior.value??list([]),b.sample,b.experience,b.selection]);
  return {report,eligible,urge:v.urge,rows,body:b,event,trace:()=>trace(event,[report],list([current??list([]),prior.value??list([]),b.sample,b.experience,b.selection]),[prior.record])};
 }
 function requireAppraisal(e:ScheduledEvent){if(!active||e.dueAt!==at||!appraisal)fail('missing current appraisal');return appraisal!;}
 return {
  eventTypes:()=>[RELIEF_SOURCE,...events],isLearning:(e:ScheduledEvent)=>eq(e.eventTypeId,events[6]),
  begin(t:bigint){if(active)fail('already active');active=true;at=t;unbound=0;used.clear();pending.clear();reservations=[];staged=[];current=undefined;appraisal=undefined;},
  prepareCommit(){if(!active||unbound||pending.size||originals.some(e=>e.dueAt===at&&!used.has(e.eventId)))fail('unfinished instant');validateSuccessfulExperienceSettlement(reservations,staged);},
  close(){active=false;used.clear();pending.clear();current=undefined;appraisal=undefined;reservations=[];staged=[];unbound=0;},
  appraise(event:ScheduledEvent,state:AuthoritativeState,evidence:BodyEvidence|undefined){if(appraisal)fail('duplicate appraisal');appraisal=assess(event,state,evidence);return appraisal;},
  candidates(event:ScheduledEvent,input:CanonicalValue){if(event.phase!==70n)fail('candidate phase');const a=requireAppraisal(event),v=rec(input,398n),candidate=r(395,[C,d.action]),options=[...items(f(v,3n),'list')];
   if(a.eligible&&!options.some(v=>eq(f(rec(v,397n),1n),candidate)))options.push(r(397,[candidate,set([])]));
   const output=r(398,[f(v,1n),f(v,2n),list(options.sort((a,b)=>key(f(rec(a,397n),1n))<key(f(rec(b,397n),1n))?-1:1))]);
   return {output,report:list([text(RELIEF+'/candidate'),u(at),a.eligible,d.action]),trace:()=>trace(event,[output],list([input,a.report]))};
  },
  raw(event:ScheduledEvent,input:CanonicalValue){if(event.phase!==80n)fail('reason phase');const a=requireAppraisal(event),v=rec(input,403n);if(v.schema.schemaVersion!==4n)fail('described Need receiving required');
   const descriptions=[...items(f(v,7n),'list')],candidate=r(395,[C,d.action]),present=items(f(rec(f(v,2n),398n),3n),'list').some(v=>eq(f(rec(v,397n),1n),candidate));
   if(a.eligible&&present){const body=rec(a.body.sample,461n),supports=[f(body,1n),...a.rows.map(v=>items(items(v,'list')[0],'list')[1])],basis=r(400,[map(supports.map(s=>[r(399,[u(1),r(237,[u(1),s])]),qValue(ONE)]))]);
    descriptions.push(list([text('bodyPressure'),NEED_MOTIVE,r(402,[r(401,[candidate,NEED_CRITERION,u(1)],3),qValue(a.urge!),basis])]));
   }
   const output=r(403,[...Array.from({length:6},(_,i)=>f(v,BigInt(i+1))),list(descriptions)],4);
   return {output,report:list([text(RELIEF+'/reason'),u(at),a.eligible&&present,d.action,a.report]),trace:()=>trace(event,[output],list([input,a.report]))};
  },
  execute(context:EventHandlerContext<AuthoritativeState>){
   const {event:e,state}=context,source=eq(e.eventTypeId,RELIEF_SOURCE),index=events.findIndex(t=>eq(t,e.eventTypeId));let outputs:CanonicalValue[]=[],emissions:EventEmission[]=[],reads:ActualReadRecord[]=[];
   if(source){if(!active||e.dueAt!==at||e.phase!==10n||used.has(e.eventId)||!originals.some(x=>fp(x)===fp(e)))fail('source authentication');used.add(e.eventId);const s=reliefSource(e.payload),roster=read(state,{rootStateTypeId:268n,fieldId:1n,selectors:[{kind:'mapKey',key:BODY_OBSERVER}]});if(!roster.presence||!eq(f(dataRec(roster.value!,267n),1n),C))fail('observer binding');reads.push(roster.record);
    const obs=typedIdentifier(1115,u(context.allocateRuntimeId())),sample=list([text(RELIEF+'/observation'),obs,C,signed(at),list(s.visible&&s.report!==undefined?[s.report]:[]),s.cue,s.recall,s.available,s.restrained]),reservation=admitObservationLane({observerId:txt(BODY_OBSERVER.payload),lane:'Current',dueAt:at,emitsCharacterAccessibleEvidence:true},()=>context.allocateRuntimeId()).reservation!;reservations.push(reservation);outputs=[sample];emissions=[emit(e,0,list([sample,u(reservation.experienceId)]))];
   }else{admit(e);if(index<0||index===6||e.phase!==phases[index])fail('event phase');
    if(index<3)emissions=[emit(e,index+1,e.payload)];
    else if(index===3){const a=items(e.payload,'list'),sample=items(a[0],'list'),reservation=reservations.find(v=>v.experienceId===uint(a[1]));if(!reservation)fail('reservation');
     const frozen=freezeAndStageSemanticExperience(reservation!,{experienceId:reservation!.experienceId,observerId:txt(BODY_OBSERVER.payload),occurredAt:at,perceptualEventReferentIds:[],perceivedBindings:[],perceptualClassifications:[],perceptualEventClassifications:[],supportingObservationIds:[{observerId:txt(BODY_OBSERVER.payload),observationId:uint(id(sample[1]).payload)}],transformationVersion:'semantic-binding/0.1-candidate#SEM-001H'},14n);staged.push(frozen);const experience=preRecognitionSemanticExperienceValue(frozen.experience);outputs=[experience];emissions=[emit(e,4,list([a[0],experience])),emit(e,5,list([a[0],experience]))];
    }else if(index===4){if(current)fail('duplicate access');current=items(e.payload,'list')[0];outputs=[list([text(RELIEF+'/access'),current])];}
    else{outputs=[list([text(RELIEF+'/evidence'),e.payload])];emissions=[emit(e,6,e.payload)];}
   }
   const bind=plan(e,emissions);return {nextState:state,outputs,emittedEvents:emissions,traceContributions:[],traceFactory(children:readonly ScheduledEvent[]){bind(children);return [trace(e,outputs,e.payload,reads,undefined,undefined,children)];}};
  },
  prepare(es:readonly ScheduledEvent[],B0:AuthoritativeState){
   if(es.length!==1||!pending.has(fp(es[0]))||es[0].dueAt!==at||es[0].phase!==140n)fail('learning target');
   const event=es[0],row=items(event.payload,'list'),sample=items(row[0],'list'),prior=read(B0,path),history=reliefHistory(prior.value,C,timeLimit),present=items(sample[4],'list').length===1,next=list([text(RELIEF),list(present?[...history,event.payload]:history)]);
   reliefHistory(next,C,timeLimit);const patch:StatePatch={operations:present?[{kind:'set',path,expected:prior.presence?{presence:true,value:prior.value!}:{presence:false},newValue:next}]:[]};let executed=false,finished=false,traceRows:CanonicalValue[]=[];
   const report=list([text(RELIEF+'/learn'),u(at),present,next]);
   return {execute(context:EventHandlerContext<AuthoritativeState>){if(executed||fp(context.event)!==fp(event))fail('learning association');admit(context.event);executed=true;return {nextState:B0,outputs:[report],emittedEvents:[],traceContributions:[]};},
    finish(state:AuthoritativeState){if(!executed||finished)fail('learning completion');finished=true;const applied=stateModel.applyPatch(state,patch,RELIEF_OWNER,{writableRoots:[362n],targetPaths:[path]});traceRows=[trace(event,[report],event.payload,[prior.record],patch,applied.diffs)];return applied.state;},
    traces(){if(!finished)fail('trace before completion');return traceRows;}
   };
  }
 };
}
