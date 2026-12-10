import type {DerivedMotiveBasis} from './reasons';
/** Enacted refusal cost: shared physical stock and source-indexed knowledge. */
import {list,text,unsigned as u,signed,record,typedIdentifier,type CanonicalValue} from '../substrate/canonicalEncoding';
import {dataItems as items,dataField as f,dataKey as key,dataText as txt,dataUnsigned as uint,dataIdentity as id,dataRecord as dataRec,invalidModel} from '../campaign2/canonicalData';
import {ExactRational as Q} from '../substrate/exactMath';
import {readQ,qValue,ZERO} from '../campaign2/cognitiveMath';
import {cognitiveRecord as r,receivingRecord as rec,decodeCognitive as decode} from './codecs';
import {AuthoritativeState,restoreAuthoritativeState,StateAuthorityRegistry,applyStatePatch,statePathValue,type StatePath,type StatePatch,type ActualReadRecord} from '../substrate/state';
import {SchedulerContractError,type ScheduledEvent,type EventHandlerContext,type EventEmission} from '../substrate/scheduler';
import {scheduledEventValue} from '../substrate/persistence';
import {traceRecordValue} from '../substrate/trace';
import {admitObservationLane,freezeAndStageSemanticExperience,validateSuccessfulExperienceSettlement,type ExperienceReservation,type StagedSemanticExperience} from '../semanticBinding/phaseOrdering';
import {preRecognitionSemanticExperienceValue} from '../semanticBinding/semanticEvidenceCodecs';
import {sid,pattern} from './skill';
import {BODY_OBSERVER} from './body';
import {ACTION_BODY,ACTION_BODY_EVENT} from './actionBody';
import {protocolAttemptAction} from './protocolPermission';
import {ITEM_OWNER,type ItemWorld} from './itemWorld';
import {KNOWLEDGE_OWNER,type Strategy} from './strategy';
import {identityContext} from './identityEligibility';
import {chosenData} from './choice';
import type {compileCampaign2StateModel} from '../campaign2/stateModel';
import type {TimeLimit} from './timeDomain';
export const COERCION='assembled-enacted-refusal-cost/0.1',COERCION_VERSION=COERCION+'-candidate';
export const COST_BASIS=COERCION+'/basis',COST_BASIS_VERSION='assembled-enacted-refusal-cost/0.2-candidate';
export const COERCION_SOURCE=sid(1001,'event/assembled-refusal-policy');
export const COERCION_REQUEST=COERCION+'/request',COERCION_COST=COERCION+'/cost',COERCION_APPRAISAL=COERCION+'/appraisal',COERCION_MOTIVE=COERCION+'/motive',COERCION_ELIGIBILITY=COERCION+'/eligibility',COERCION_LOSS=COERCION+'/loss';
const stages=['observe','track','bind','classify','freeze'],requestEvents=stages.map(n=>sid(1001,'event/assembled-refusal-request-'+n)),costEvents=stages.map(n=>sid(1001,'event/assembled-refusal-cost-'+n)),EVIDENCE=sid(1001,'event/assembled-refusal-cost-evidence'),LEARN=sid(1001,'event/assembled-refusal-cost-learn');
const eq=(a:CanonicalValue,b:CanonicalValue)=>key(a)===key(b),require=(b:boolean,s:string)=>{if(!b)invalidModel('enacted refusal '+s);},fail=(s:string):never=>{throw new SchedulerContractError('INPUT_NOT_ADMITTED','enacted refusal '+s);};
export function compileCoercion(v:CanonicalValue,routes:Strategy,world:ItemWorld,people:readonly CanonicalValue[],mentalTask?:CanonicalValue){
 const a=items(v,'list');if(a.length<3)return undefined;require(a.length===3,'eligibility extension');const d=items(a[2],'list');
 require(d.length===6&&txt(d[0])===COERCION,'declaration');const demanders=items(d[5],'list'),risk=routes.find(t=>eq(t.task,d[4]));
 require(world.objects.some(x=>eq(x,d[1]))&&!eq(d[2],d[3])&&[d[2],d[3]].every(action=>routes.some(t=>t.plans.some(p=>eq(p.actionId,action)))),'resource/response references');
 require(!!risk&&risk.plans.some(p=>eq(p.actionId,d[3]))&&(!mentalTask||!eq(mentalTask,d[4])),'ordinary risk task/comply plan');
 require(demanders.length>=1&&demanders.length<=2&&new Set(demanders.map(key)).size===demanders.length&&demanders.every(p=>people.some(x=>eq(x,p))&&!eq(p,f(rec(routes[0].task,371n),1n))),'recognized demander domain');
 return Object.freeze({resource:d[1],refuse:d[2],comply:d[3],riskTask:d[4],demanders:Object.freeze([...demanders])});
}
export type Coercion=NonNullable<ReturnType<typeof compileCoercion>>;
export function coercionSource(v:CanonicalValue,d:Coercion){
 const a=items(v,'list');require(a.length===7&&txt(a[0])===COERCION&&d.demanders.some(x=>eq(x,a[1]))&&[2,3,5].every(i=>typeof a[i]==='boolean'),'source');
 const penalty=uint(a[4]),display=items(a[6],'list');require([0n,250n,1000n].includes(penalty)&&display.length<=1&&display.every(v=>uint(v)<=1000n),'penalty/display');
 return {actor:a[1],demand:a[2]===true,power:a[3]===true,penalty,access:a[5]===true,display:display.length?uint(display[0]):undefined};
}
export const coercionKnowledgePath=(C:CanonicalValue):StatePath=>({rootStateTypeId:1000n,fieldId:11n,selectors:[{kind:'mapKey',key:C}]}),coercionStockPath=(d:Coercion):StatePath=>({rootStateTypeId:1600n,fieldId:2n,selectors:[{kind:'mapKey',key:d.resource}]});
export function coercionHistory(v:CanonicalValue|undefined,C:CanonicalValue,d:Coercion,timeLimit:TimeLimit){
 if(v===undefined)return [] as CanonicalValue[];const a=items(v,'list');require(a.length===2&&txt(a[0])===COERCION,'history');const rows=items(a[1],'list');require(rows.length>0&&rows.length<=4,'history capacity');let last=0n;const seen=new Set<string>();
 for(const row of rows){const pair=items(row,'list');require(pair.length===2,'history row');const s=items(pair[0],'list'),e=dataRec(pair[1],227n);
 require(s.length===9&&txt(s[0])===COERCION_COST&&eq(s[2],C)&&typeof s[3]!=='boolean'&&s[3].kind==='signed','cost sample');
 const at=(s[3]as {value:bigint}).value,cost=items(s[4],'list'),actor=items(s[5],'list'),request=items(s[6],'list'),recognized=items(s[7],'list');
 require(at>last&&at<=timeLimit&&cost.length===1&&uint(cost[0])<=1000n&&actor.length===1&&d.demanders.some(x=>eq(x,actor[0]))&&request.length===1&&recognized.length===1&&uint(s[8])>0n,'cost domain');
 for(const obs of [s[1],request[0],recognized[0]])require(id(obs).namespaceId===1115n&&uint(id(obs).payload)>0n,'observation identity');
 require(!seen.has(key(s[1]))&&eq(f(e,2n),BODY_OBSERVER)&&uint(f(e,3n))===at&&[4n,5n,6n,7n].every(n=>items(f(e,n),'set').length===0),'experience association');
 const support=items(f(e,8n),'set');require(support.length===1&&eq(f(dataRec(support[0],216n),1n),BODY_OBSERVER)&&eq(f(dataRec(support[0],216n),2n),s[1]),'experience support');seen.add(key(s[1]));last=at;
 }return [...rows];
}
export function refusalCost(rows:readonly CanonicalValue[],actor:CanonicalValue|undefined){
 const selected=actor?rows.filter(v=>eq(items(items(items(v,'list')[0],'list')[5],'list')[0],actor)):[],sum=selected.reduce((n,v)=>n+uint(items(items(items(v,'list')[0],'list')[4],'list')[0]),0n),count=BigInt(selected.length);
 return {selected,cost:count?sum/count:undefined,operation:count?list([text('floor'),u(sum),u(count),u(sum/count)]):undefined};
}
export function withCoercionState(base:ReturnType<typeof compileCampaign2StateModel>,C:CanonicalValue,d:Coercion,timeLimit:TimeLimit){
 const kp=coercionKnowledgePath(C),sp=coercionStockPath(d),fresh=(p:StatePath)=>p.rootStateTypeId===1000n&&p.fieldId===11n||p.rootStateTypeId===1600n&&p.fieldId===2n,match=(a:StatePath,b:StatePath)=>eq(statePathValue(a),statePathValue(b));
 const check=(p:StatePath,v:CanonicalValue)=>{require(match(p,kp)||match(p,sp),'foreign path');if(match(p,kp))coercionHistory(v,C,d,timeLimit);else require(uint(v)<=4000n,'stock');};
 const authority=new StateAuthorityRegistry([kp,sp].map(p=>({pattern:pattern(p),validateValue:(v:CanonicalValue)=>check(p,v),removalAllowed:false})),[{mutationAuthorityId:KNOWLEDGE_OWNER,patterns:[pattern(kp)]},{mutationAuthorityId:ITEM_OWNER,patterns:[pattern(sp)]}]);
 const without=(s:AuthoritativeState)=>new AuthoritativeState(s.entries().filter(e=>!fresh(e.path))),local=(s:AuthoritativeState)=>{require(s.read(sp).presence,'stock required');for(const e of s.entries().filter(e=>fresh(e.path)))check(e.path,e.value);};
 const validateState=(s:AuthoritativeState)=>{base.validateState(without(s));local(s);};
 return Object.freeze({...base,validateState,restoreState(bytes:Uint8Array){const s=restoreAuthoritativeState(decode(bytes));validateState(s);return s;},validatePath(p:StatePath){if(fresh(p))require(match(p,kp)||match(p,sp),'foreign path');else base.validatePath(p);},
 read(s:AuthoritativeState,p:StatePath){if(!fresh(p))return base.read(s,p);require(match(p,kp)||match(p,sp),'foreign path');const v=s.read(p);if(v.presence)check(p,v.value!);return v;},
 applyPatch(s:AuthoritativeState,p:StatePatch,writer:Parameters<typeof base.applyPatch>[2],scope?:Parameters<typeof base.applyPatch>[3]){
 const added=p.operations.filter(o=>fresh(o.path));if(added.length){require(added.length===1&&p.operations.length===1,'one owner patch');for(const o of added){require(o.kind==='set','append/subtract only');if(o.kind!=='set')return fail('set required');check(o.path,o.newValue);require(!scope||scope.writableRoots.includes(o.path.rootStateTypeId)&&scope.targetPaths.some(x=>match(x,o.path)),'write scope');const old=s.read(o.path);
 if(match(o.path,kp)){const before=coercionHistory(old.value,C,d,timeLimit),after=coercionHistory(o.newValue,C,d,timeLimit);require(after.length===before.length+1&&before.every((v,i)=>eq(v,after[i])),'append only');}
 else require(old.presence&&[0n,250n,1000n].includes(uint(old.value!)-uint(o.newValue)),'stock loss');}
 const result=applyStatePatch(s,p,writer,authority);validateState(result.state);return result;}
 const result=base.applyPatch(without(s),p,writer,scope),state=new AuthoritativeState([...result.state.entries(),...s.entries().filter(e=>fresh(e.path))]);local(state);return {...result,state};
 }});
}
export function createCoercion(C:CanonicalValue,d:Coercion,stateModel:ReturnType<typeof compileCampaign2StateModel>,originals:readonly ScheduledEvent[],model:CanonicalValue,run:CanonicalValue,timeLimit:TimeLimit){
 const fp=(e:ScheduledEvent)=>key(scheduledEventValue(e)),kp=coercionKnowledgePath(C),sp=coercionStockPath(d);
 let active=false,at=0n,unbound=0,policy:ReturnType<typeof coercionSource>|undefined,policyEvent:ScheduledEvent|undefined,request:CanonicalValue|undefined,recognized:CanonicalValue|undefined,app:ReturnType<typeof assess>|undefined;
 let derived:DerivedMotiveBasis|undefined;
 let reservations:ExperienceReservation[]=[],staged:StagedSemanticExperience[]=[];const pending=new Set<string>(),used=new Set<bigint>(),effects=new Set<bigint>();
 const read=(s:AuthoritativeState,p:StatePath)=>{const v=stateModel.read(s,p);return {...v,record:{accessorId:sid(1028,'accessor/enacted-refusal-cost'),path:p,presence:v.presence,value:v.value,derivedSources:[]}as ActualReadRecord};};
 const trace=(e:ScheduledEvent,input:CanonicalValue,output:CanonicalValue,reads:readonly ActualReadRecord[]=[],patch:StatePatch={operations:[]},diffs:ReturnType<typeof stateModel.applyPatch>['diffs']=[],children:readonly ScheduledEvent[]=[],quantization:CanonicalValue[]=[])=>traceRecordValue({traceSchemaVersion:'trace/0.2-candidate',modelIdentity:model,runIdentity:run,event:e,seamId:sid(1036,'seam/assembled-enacted-refusal-cost'),seamVersion:COERCION_VERSION,recordKind:e.eventTypeId,subjectIds:[id(C)],sourceRecordIds:[],registeredReadDomain:reads.map(x=>pattern(x.path)),actualReadRecords:reads,inputProjection:input,outputProjection:output,randomDrawRecords:[],quantizationOperations:quantization,statePatch:patch,structuralMutationDiffs:diffs,emittedEvents:children,invariantResults:[]});
 const emit=(e:ScheduledEvent,type:CanonicalValue,phase:bigint,payload:CanonicalValue):EventEmission=>({dueAt:e.dueAt,phase,eventTypeId:id(type),payload,dependencies:list([])});
 function plan(emissions:readonly EventEmission[]){unbound++;let bound=false;return (children:readonly ScheduledEvent[])=>{if(bound||children.length!==emissions.length)fail('child binding');bound=true;unbound--;for(let i=0;i<children.length;i++){const c=children[i],m=emissions[i];if(c.dueAt!==m.dueAt||c.phase!==m.phase||!eq(c.eventTypeId,m.eventTypeId)||!eq(c.payload,m.payload))fail('child association');pending.add(fp(c));}};}
 function assess(e:ScheduledEvent,s:AuthoritativeState){
 if(!active||e.dueAt!==at||e.phase!==50n)fail('appraisal lifecycle');const prior=read(s,kp),rows=coercionHistory(prior.value,C,d,timeLimit),demand=!!request&&items(request,'list')[4]===true,person=recognized?items(recognized,'list')[2]:undefined,actor=demand&&person&&d.demanders.some(x=>eq(x,person))?person:undefined,value=refusalCost(rows,actor);
 const report=list([text(COERCION_APPRAISAL),u(at),request??list([]),recognized??list([]),list(value.cost===undefined?[]:[u(value.cost)]),list(value.selected)]);
 return {...value,actor,demand,report,trace:()=>trace(e,list([request??list([]),recognized??list([]),prior.value??list([])]),report,[prior.record],undefined,undefined,undefined,value.operation?[value.operation]:[])};
 }
 return {
 eventTypes:()=>[COERCION_SOURCE,...requestEvents,...costEvents,EVIDENCE,LEARN],isLearning:(e:ScheduledEvent)=>eq(e.eventTypeId,LEARN),
 begin(t:bigint){if(active)fail('already active');active=true;at=t;unbound=0;policy=undefined;policyEvent=undefined;request=undefined;recognized=undefined;app=undefined;derived=undefined;pending.clear();used.clear();effects.clear();reservations=[];staged=[];},
 close(){active=false;policy=undefined;policyEvent=undefined;request=undefined;recognized=undefined;app=undefined;derived=undefined;pending.clear();used.clear();effects.clear();reservations=[];staged=[];unbound=0;},
 prepareCommit(){if(!active||unbound||pending.size||originals.some(e=>e.dueAt===at&&!used.has(e.eventId)))fail('unfinished instant');validateSuccessfulExperienceSettlement(reservations,staged);},
 recognize(e:ScheduledEvent,outputs:readonly CanonicalValue[]){if(!active||e.dueAt!==at)fail('recognition lifecycle');if(e.phase!==21n)return;const matches=outputs.filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length===2&&eq(v.items[0],text('assembled-recognition/0.1/recognized-observation')));if(matches.length>1)fail('one focal recognized demander');if(matches.length)recognized=items(matches[0],'list')[1];},
 appraise(e:ScheduledEvent,s:AuthoritativeState){if(app)fail('duplicate appraisal');app=assess(e,s);return app;},
 motive(e:ScheduledEvent,value:CanonicalValue){if(!active||e.dueAt!==at||e.phase!==60n||!app)fail('motive lifecycle');const v=rec(value,394n),rows=items(f(v,3n),'list'),old=rows.find(v=>eq(f(rec(v,393n),1n),d.riskTask)),before=old?readQ(f(rec(old,393n),2n)):ZERO,after=app!.cost===undefined?ZERO:before.multiply(Q.of(app!.cost,1000n));
 const output=r(394,[f(v,1n),f(v,2n),list([...rows.filter(v=>!eq(f(rec(v,393n),1n),d.riskTask)),...(after.compare(ZERO)>0?[r(393,[d.riskTask,qValue(after)])]:[])])]),report=list([text(COERCION_MOTIVE),u(at),d.riskTask,qValue(before),qValue(after),app!.report]);
 derived={task:d.riskTask,before:qValue(before),after:qValue(after),supports:app!.cost===undefined?[]:[...app!.selected.map(v=>items(items(v,'list')[0],'list')[1]),items(request!,'list')[1],items(recognized!,'list')[0]]};
 return {output,report,trace:()=>trace(e,list([value,app!.report]),list([output,report]))};},
 basis(e:ScheduledEvent){if(!active||e.dueAt!==at||e.phase!==80n||!derived||!app)fail('basis lifecycle');return derived!;},
 provenance(e:ScheduledEvent,before:CanonicalValue,after:CanonicalValue,priority:CanonicalValue){if(!active||e.dueAt!==at||e.phase!==80n||!derived||!app)fail('basis projection lifecycle');const report=list([text(COST_BASIS),u(at),d.riskTask,derived!.before,derived!.after,list(derived!.supports),app!.report]);return {report,trace:()=>{const t=dataRec(trace(e,list([before,priority,report]),list([after,report])),160n);return record(t.schema,new Map([...t.fields].map(([n,v])=>[n,n===6n?text(COST_BASIS_VERSION):v])));}};},
 expression(e:ScheduledEvent,expression:CanonicalValue,base:CanonicalValue){if(!active||e.dueAt!==at||e.phase!==90n||!app)fail('expression lifecycle');require(identityContext(base,true).pressure.equals(ZERO),'public pressure must be zero');const intent=rec(f(rec(expression,426n),2n),425n),decision=f(intent,2n),action=f(rec(f(rec(chosenData(decision),420n),1n),395n),2n),participates=[d.refuse,d.comply].some(a=>eq(a,action)),constrained=participates&&app!.demand&&app!.cost!==undefined&&app!.cost>=500n;
 const derived=(v:CanonicalValue):CanonicalValue=>{const a=[...items(v,'list')];if(txt(a[0])==='assembled-identity-eligibility/0.1')a[2]=qValue(constrained?Q.of(1n,2n):ZERO);else a[1]=derived(a[1]);return list(a);},context=derived(base),report=list([text(COERCION_ELIGIBILITY),u(at),app!.report,participates,constrained,context]);
 return {context,report,trace:()=>trace(e,list([expression,base,app!.report]),report)};},
 effect(e:ScheduledEvent,state:AuthoritativeState,outputs:readonly CanonicalValue[]){
 if(!active||e.dueAt!==at||e.phase!==110n||!eq(e.eventTypeId,ACTION_BODY_EVENT)||effects.has(e.eventId))fail('effect origin');effects.add(e.eventId);
 const o=rec(e.payload,433n),attempt=rec(f(o,2n),432n),action=protocolAttemptAction(attempt),matches=outputs.filter(v=>typeof v!=='boolean'&&v.kind==='list'&&eq(v.items[0],text(ACTION_BODY)));if(matches.length!==1)fail('physical assessment required');const a=items(matches[0],'list');
 if(a.length!==7||!eq(a[1],f(o,1n))||!eq(a[2],f(attempt,1n))||!eq(a[3],action))fail('physical assessment binding');
 if(!policy?.demand||!eq(action,d.refuse)||uint(f(o,3n))===0n||!['Applied','Queued'].includes(txt(a[5])))return undefined;
 const prior=read(state,sp),loss=policy.power?policy.penalty:0n,stock=uint(prior.value!);if(stock<loss)fail('stock underflow');const patch:StatePatch={operations:loss?[{kind:'set',path:sp,expected:{presence:true,value:prior.value!},newValue:u(stock-loss)}]:[]},result=loss?stateModel.applyPatch(state,patch,ITEM_OWNER,{writableRoots:[1600n],targetPaths:[sp]}):{state,diffs:[]};
 const safe=list([list(policy.access?[u(policy.display??loss)]:[]),list(app?.actor?[app.actor]:[]),list(request?[items(request,'list')[1]]:[]),list(recognized?[items(recognized,'list')[0]]:[]),u(e.eventId)]),emissions=[{...emit(e,costEvents[0],120n,safe),additionalCausalParentEventIds:[policyEvent!.eventId]}],bind=plan(emissions),report=list([text(COERCION_LOSS),u(at),f(o,1n),policy.actor,u(loss),u(stock-loss)]);
 return {nextState:result.state,emissions,bind,report,trace:(children:readonly ScheduledEvent[])=>trace(e,list([o,matches[0],u(stock),policyEvent!.payload,u(policyEvent!.eventId)]),report,[prior.record],patch,result.diffs,children)};},
 execute(context:EventHandlerContext<AuthoritativeState>){
 const e=context.event;if(!active||e.dueAt!==at)fail('event lifecycle');let emissions:EventEmission[]=[],outputs:CanonicalValue[]=[],reads:ActualReadRecord[]=[];
 if(eq(e.eventTypeId,COERCION_SOURCE)){if(e.phase!==0n||used.has(e.eventId)||!originals.some(x=>fp(x)===fp(e)))fail('source authentication');used.add(e.eventId);policy=coercionSource(e.payload,d);policyEvent=e;emissions=[emit(e,requestEvents[0],10n,policy.demand)];}
 else {if(!pending.delete(fp(e)))fail('unbound event');const requestIndex=requestEvents.findIndex(t=>eq(t,e.eventTypeId)),costIndex=costEvents.findIndex(t=>eq(t,e.eventTypeId)),isRequest=requestIndex>=0,index=isRequest?requestIndex:costIndex;
 if(index>=0){if(e.phase!==BigInt((isRequest?10:120)+index))fail('perception phase');
 if(index===0){const binding=read(context.state,{rootStateTypeId:268n,fieldId:1n,selectors:[{kind:'mapKey',key:BODY_OBSERVER}]});if(!binding.presence||!eq(f(dataRec(binding.value!,267n),1n),C))fail('observer holder');reads.push(binding.record);const obs=typedIdentifier(1115,u(context.allocateRuntimeId())),safe=isRequest?undefined:items(e.payload,'list'),sample=isRequest?list([text(COERCION_REQUEST),obs,C,signed(at),e.payload]):list([text(COERCION_COST),obs,C,signed(at),...safe!]),accessible=isRequest||items(safe![0],'list').length>0,reservation=admitObservationLane({observerId:txt(BODY_OBSERVER.payload),lane:isRequest?'Current':'Consequence',dueAt:at,emitsCharacterAccessibleEvidence:accessible},()=>context.allocateRuntimeId()).reservation;
 if(reservation)reservations.push(reservation);outputs=[sample];emissions=[emit(e,isRequest?requestEvents[1]:costEvents[1],e.phase+1n,list([sample,list(reservation?[u(reservation.experienceId)]:[])]))];}
 else if(index<4)emissions=[emit(e,isRequest?requestEvents[index+1]:costEvents[index+1],e.phase+1n,e.payload)];
 else {const a=items(e.payload,'list'),sample=items(a[0],'list'),ids=items(a[1],'list');let experience:CanonicalValue|undefined;
 if(ids.length){const reservation=reservations.find(x=>x.experienceId===uint(ids[0]));if(!reservation)fail('experience reservation');const frozen=freezeAndStageSemanticExperience(reservation!,{experienceId:reservation!.experienceId,observerId:txt(BODY_OBSERVER.payload),occurredAt:at,perceptualEventReferentIds:[],perceivedBindings:[],perceptualClassifications:[],perceptualEventClassifications:[],supportingObservationIds:[{observerId:txt(BODY_OBSERVER.payload),observationId:uint(id(sample[1]).payload)}],transformationVersion:'semantic-binding/0.1-candidate#SEM-001H'},e.phase);staged.push(frozen);experience=preRecognitionSemanticExperienceValue(frozen.experience);outputs=[experience];}
 if(isRequest){request=a[0];outputs.push(list([text(COERCION+'/request-access'),a[0],experience??list([])]));}
 else emissions=[emit(e,EVIDENCE,130n,list([a[0],experience??list([])]))];}
 }else if(eq(e.eventTypeId,EVIDENCE)){if(e.phase!==130n)fail('evidence phase');const a=items(e.payload,'list'),s=items(a[0],'list');outputs=[list([text(COERCION+'/evidence'),e.payload])];if(items(s[4],'list').length&&items(s[5],'list').length&&items(s[6],'list').length&&items(s[7],'list').length){coercionHistory(list([text(COERCION),list([e.payload])]),C,d,timeLimit);emissions=[emit(e,LEARN,140n,e.payload)];}}
 else fail('learning requires common stage');}
 const bind=plan(emissions);return {nextState:context.state,outputs,emittedEvents:emissions,traceContributions:[],traceFactory(children:readonly ScheduledEvent[]){bind(children);return [trace(e,e.payload,list(outputs),reads,undefined,undefined,children)];}};
 },
 prepare(events:readonly ScheduledEvent[],B0:AuthoritativeState){
 if(events.length!==1||!active)fail('learning multiplicity');const e=events[0];if(e.dueAt!==at||e.phase!==140n||!eq(e.eventTypeId,LEARN)||!pending.has(fp(e)))fail('learning association');const prior=read(B0,kp),old=coercionHistory(prior.value,C,d,timeLimit),value=list([text(COERCION),list([...old,e.payload])]);coercionHistory(value,C,d,timeLimit);
 const patch:StatePatch={operations:[{kind:'set',path:kp,expected:prior.presence?{presence:true,value:prior.value!}:{presence:false},newValue:value}]};let executed=false,finished=false,traces:CanonicalValue[]=[];
 return {execute(c:EventHandlerContext<AuthoritativeState>){if(executed||finished||fp(c.event)!==fp(e)||!pending.delete(fp(e)))fail('learning order');executed=true;return {nextState:B0,outputs:[list([text(COERCION+'/learned'),e.payload])],emittedEvents:[],traceContributions:[]};},
 finish(s:AuthoritativeState){if(!executed||finished)fail('learning unfinished');finished=true;const result=stateModel.applyPatch(s,patch,KNOWLEDGE_OWNER,{writableRoots:[1000n],targetPaths:[kp]});traces=[trace(e,list([prior.value??list([]),e.payload]),value,[prior.record],patch,result.diffs)];return result.state;},
 traces(){if(!finished)fail('trace before finish');return traces;}};
 }
 };
}
