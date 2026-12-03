import {cognitiveRecord as record,receivingRecord as rec} from './codecs';
import {LEGACY_TIME_LIMIT,assertTimeLimit,timeDomainVersion,type TimeLimit} from './timeDomain';
/** Permitted self report -> existing knowledge owner -> strictly later appraisal. */
import {record as canonicalRecord,map,set,list,text,signed,unsigned,type CanonicalValue} from '../substrate/canonicalEncoding';
import {type AuthoritativeState,type StatePath,type StatePatch,type ActualReadRecord} from '../substrate/state';
import {type ScheduledEvent,SchedulerContractError} from '../substrate/scheduler';
import {scheduledEventValue} from '../substrate/persistence';
import {traceRecordValue} from '../substrate/trace';
import {ExactRational as Q} from '../substrate/exactMath';
import {dataField as f, dataItems as items,dataText as txt,dataUnsigned as uint,dataKey as key,dataIdentity as id,invalidModel} from '../campaign2/canonicalData';
import {readQ,qValue} from '../campaign2/cognitiveMath';
import {compareAffectFactors} from '../campaign3/affectFactorComparison';
import {importancePath,importanceValue} from './priority';
import {qualificationParts} from './identityEligibility';
import {sid,pattern} from './skill';
import type {compileCampaign2StateModel} from '../campaign2/stateModel';
export const SELF='assembled-self-belief/0.1',SELF_OBS=SELF+'/observation',SELF_APPRAISAL=SELF+'/appraisal',SELF_VERSION='assembled-character-self-belief/0.1-candidate';
export const SELF_MOTIVE='assembled-self-motivation/0.1',IDENTITY_VIEW='assembled-observer-identity/0.1/view';
export const SELF_CONTEXT=sid(1001,'event/assembled-self-context');
const require=(b:boolean,s:string)=>{if(!b)invalidModel('self belief '+s);};
const integer=(v:CanonicalValue)=>{require(typeof v!=='boolean'&&v.kind==='signed','signed value');return (v as Extract<CanonicalValue,{kind:'signed'}>).value;};
export const selfPath=(C:CanonicalValue,holder:CanonicalValue=C):StatePath=>({rootStateTypeId:1000n,fieldId:5n,selectors:[{kind:'mapKey',key:key(holder)===key(C)?C:list([holder,C])}]});
export function compileSelf(v:CanonicalValue,enabled=false,observers=false):CanonicalValue|undefined{const a=items(v,'list');if(a.length===1&&txt(a[0])===SELF)return undefined;require(enabled&&(a.length===2||observers&&a.length===3)&&txt(a[0])===SELF_MOTIVE,'declaration');rec(a[1],371n);return a[1];}
export function compileIdentityObservers(v:CanonicalValue,recipients:readonly CanonicalValue[],enabled=false){
 const a=items(v,'list');if(a.length<3)return [] as CanonicalValue[];
 require(enabled&&a.length===3&&txt(a[0])===SELF_MOTIVE,'observer declaration');
 const rows=[...items(a[2],'list')];require(rows.length<=2&&new Set(rows.map(key)).size===rows.length&&rows.every(h=>recipients.some(r=>key(h)===key(r))),'observer identities');return rows;
}
export function selfContext(v:CanonicalValue,enabled=false,holders:readonly CanonicalValue[]=[]){
 const a=items(v,'list'),fresh=txt(a[0])===SELF_MOTIVE;
 require(typeof a[1]==='boolean'&&(fresh?enabled&&a.length===(holders.length?5:4)&&typeof a[3]==='boolean':!holders.length&&a.length===3&&txt(a[0])===SELF),'context grammar');
 const goal=integer(a[2]);require(goal===1n||goal===-1n,'goal domain');
 const observers=holders.length?items(a[4],'list').map((v,i)=>{const r=items(v,'list');require(r.length===3&&i<holders.length&&key(r[0])===key(holders[i])&&['Actual','Opposite','Neutral','Absent'].includes(txt(r[1])),'observer channel');const goal=integer(r[2]);require(goal===1n||goal===-1n,'observer goal');return {holder:r[0],mode:txt(r[1]),goal};}):[];
 require(observers.length===holders.length,'observer count');return {visible:a[1]===true,goal,active:fresh&&a[3]===true,observers};
}
export function selfEvidence(v:CanonicalValue,C:CanonicalValue,timeLimit:TimeLimit=LEGACY_TIME_LIMIT,holder:CanonicalValue=C){assertTimeLimit(timeLimit);const a=items(v,'list');require(a.length===6&&txt(a[0])===SELF_OBS&&key(a[1])===key(holder)&&key(a[2])===key(C)&&txt(a[3])==='positive-task-fidelity','evidence subject/proposition');const ticket=uint(a[4]),polarity=integer(a[5]);require(ticket>=1n&&ticket<=timeLimit&&polarity>=-1n&&polarity<=1n,'evidence domain');return {ticket,polarity};}
export function selfBelief(v:CanonicalValue|undefined,C:CanonicalValue,timeLimit:TimeLimit=LEGACY_TIME_LIMIT,holder:CanonicalValue=C){assertTimeLimit(timeLimit);
 if(v===undefined)return {history:[] as CanonicalValue[],mean:undefined as Q|undefined};
 const a=items(v,'list');require(a.length===3&&txt(a[0])===SELF,'state grammar');const history=[...items(a[1],'list')];require(history.length>0&&history.length<=16,'capacity');let last=0n,sum=0n;for(const o of history){const e=selfEvidence(o,C,timeLimit,holder);require(e.ticket>last,'ticket order');last=e.ticket;sum+=e.polarity;}const mean=Q.of(sum,BigInt(history.length));require(mean.equals(readQ(a[2])),'mean fold');return {history,mean:mean as Q|undefined};
}
export function appendSelf(prior:CanonicalValue|undefined,observation:CanonicalValue,C:CanonicalValue,timeLimit:TimeLimit=LEGACY_TIME_LIMIT,holder:CanonicalValue=C){assertTimeLimit(timeLimit);const before=selfBelief(prior,C,timeLimit,holder),next=[...before.history,observation],mean=Q.of(next.reduce((n,o)=>n+selfEvidence(o,C,timeLimit,holder).polarity,0n),BigInt(next.length)),v=list([text(SELF),list(next),qValue(mean)]);selfBelief(v,C,timeLimit,holder);return v;}
export function appraiseSelf(mean:Q|undefined,goal:bigint){require(goal===1n||goal===-1n,'appraisal goal');if(mean===undefined)return {adverse:undefined as Q|undefined,affect:[] as Q[]};require(mean.compare(Q.of(-1n))>=0&&mean.compare(Q.of(1n))<=0,'estimate domain');const p=Q.of(1n).add(mean).divide(Q.of(2n)),adverse=goal===1n?Q.of(1n).subtract(p):p,affect=compareAffectFactors({likelihood:adverse,severity:Q.of(1n),vulnerability:Q.of(1n),control:Q.of(0n)},'SplitExposure');return {adverse:adverse as Q|undefined,affect:affect.status==='Known'?[...affect.coordinates]:[]};}
/** Source capability only; the learner below accepts the resulting safe value. */
export function projectSelf(qualification:CanonicalValue,visible:boolean,C:CanonicalValue,timeLimit:TimeLimit=LEGACY_TIME_LIMIT){assertTimeLimit(timeLimit);const q=qualificationParts(qualification,timeLimit);require(key(q.subject)===key(C),'source subject');if(!visible||!q.accepted)return undefined;const c=readQ(q.contribution);return list([text(SELF_OBS),C,C,text('positive-task-fidelity'),unsigned(q.at.value),signed(c.numerator>0n?1:-1)]);}
export function createSelfBeliefExecution(C:CanonicalValue,stateModel:ReturnType<typeof compileCampaign2StateModel>,originals:readonly ScheduledEvent[],model:CanonicalValue,run:CanonicalValue,timeLimit:TimeLimit=LEGACY_TIME_LIMIT,motiveTask?:CanonicalValue,provenance=false,observers:readonly CanonicalValue[]=[]){assertTimeLimit(timeLimit);
 const corrected=provenance&&!!motiveTask;
 let unadapted:CanonicalValue|undefined,motiveReport:CanonicalValue|undefined,priorHistory:readonly CanonicalValue[]=[],importanceSupport:CanonicalValue|undefined,replaced=false,sourceStrength:Q|undefined,rawDone=false;
 let observerSafe:CanonicalValue[]=[];
 let app:ReturnType<typeof appraiseSelf>|undefined,appReport:CanonicalValue|undefined,motivated=false;
 const path=selfPath(C),fp=(e:ScheduledEvent)=>key(scheduledEventValue(e));let decisionChosen:boolean|undefined;let active=false,at=0n,setting:ScheduledEvent|undefined,qualified:ScheduledEvent|undefined,qualification:CanonicalValue|undefined,safe:CanonicalValue|undefined,appraised=false,prepared=false,admitted:string|undefined;
 const fail=(s:string):never=>{throw new SchedulerContractError('INPUT_NOT_ADMITTED','self belief '+s);};
 const read=(s:AuthoritativeState,holder:CanonicalValue=C)=>{const path=selfPath(C,holder),v=stateModel.read(s,path);return {...v,record:{accessorId:sid(1028,'accessor/self-belief'),path,presence:v.presence,value:v.value,derivedSources:[]} as ActualReadRecord};};
 const trace=(event:ScheduledEvent,input:CanonicalValue,output:CanonicalValue,reads:readonly ActualReadRecord[]=[],patch:StatePatch={operations:[]},diffs:ReturnType<typeof stateModel.applyPatch>['diffs']=[])=>traceRecordValue({traceSchemaVersion:'trace/0.2-candidate',modelIdentity:model,runIdentity:run,event,seamId:sid(1036,'seam/assembled-self-belief'),seamVersion:timeDomainVersion(observers.length?'assembled-observer-identity/0.1-candidate':corrected?'assembled-self-motivation/0.2-candidate':SELF_VERSION,timeLimit),recordKind:event.eventTypeId,subjectIds:[id(C)],sourceRecordIds:[],registeredReadDomain:reads.map(r=>pattern(r.path)),actualReadRecords:reads,inputProjection:input,outputProjection:output,randomDrawRecords:[],quantizationOperations:[],statePatch:patch,structuralMutationDiffs:diffs,emittedEvents:[],invariantResults:[]});
 return Object.freeze({
 begin(instant:bigint){observerSafe=[];unadapted=undefined;motiveReport=undefined;priorHistory=[];importanceSupport=undefined;replaced=false;sourceStrength=undefined;rawDone=false;app=undefined;appReport=undefined;motivated=false;decisionChosen=undefined;if(active)fail('already active');active=true;at=instant;setting=undefined;qualified=undefined;qualification=undefined;safe=undefined;appraised=false;prepared=false;admitted=undefined;},
 close(){observerSafe=[];decisionChosen=undefined;active=false;setting=undefined;qualified=undefined;qualification=undefined;safe=undefined;},
 context(e:ScheduledEvent){if(!active||setting||e.dueAt!==at||e.phase!==30n||!originals.some(x=>fp(x)===fp(e)))fail('unbound context');selfContext(e.payload,!!motiveTask,observers);setting=structuredClone(e);return trace(e,e.payload,list([]));},
 appraise(e:ScheduledEvent,s:AuthoritativeState){if(!active||!setting||appraised||e.dueAt!==at||e.phase!==50n)fail('appraisal lifecycle');appraised=true;const prior=read(s),b=selfBelief(prior.value,C,timeLimit);if(b.history.some(o=>selfEvidence(o,C,timeLimit).ticket>=at))fail('same-instant belief');const goal=selfContext(setting!.payload,!!motiveTask,observers).goal,a=appraiseSelf(b.mean,goal),report=list([text(SELF_APPRAISAL),C,unsigned(at),signed(goal),b.mean?qValue(b.mean):list([]),unsigned(b.history.length),a.adverse?qValue(a.adverse):list([]),list(a.affect.map(qValue))]);app=a;appReport=report;priorHistory=b.history;
 const extra=selfContext(setting!.payload,!!motiveTask,observers).observers.map(o=>{const prior=read(s,o.holder),b=selfBelief(prior.value,C,timeLimit,o.holder);if(b.history.some(v=>selfEvidence(v,C,timeLimit,o.holder).ticket>=at))fail('same-instant observer belief');const a=appraiseSelf(b.mean,o.goal),report=list([text(SELF_APPRAISAL),o.holder,unsigned(at),signed(o.goal),b.mean?qValue(b.mean):list([]),unsigned(b.history.length),a.adverse?qValue(a.adverse):list([]),list(a.affect.map(qValue))]);return {report,prior,goal:o.goal};});
 return {report,additionalReports:extra.map(x=>x.report),trace:()=>trace(e,extra.length?list([list([signed(goal),prior.value??list([])]),...extra.map(x=>list([signed(x.goal),x.prior.value??list([])]))]):list([signed(goal),prior.value??list([])]),extra.length?list([report,...extra.map(x=>x.report)]):report,[prior.record,...extra.map(x=>x.prior.record)])};},

 motive(e:ScheduledEvent,s:AuthoritativeState,value:CanonicalValue){
 if(!motiveTask)return undefined;
 if(!active||!appraised||motivated||e.phase!==60n||e.dueAt!==at)fail('motive lifecycle');motivated=true;
 const context=selfContext(setting!.payload,true,observers),p=importancePath(motiveTask),prior=stateModel.read(s,p),I=prior.value?importanceValue(prior.value,true,timeLimit).I:undefined;
 const old=rec(value,394n),selected=items(f(rec(f(rec(f(rec(f(old,2n),388n),2n),384n),2n),381n),4n),'list').some(v=>key(f(rec(v,379n),1n))===key(motiveTask)),strength=I&&app!.adverse?I.multiply(app!.adverse):undefined;
 const output=corrected||!context.active?value:record(394,[f(old,1n),f(old,2n),list([...items(f(old,3n),'list').filter(v=>key(f(rec(v,393n),1n))!==key(motiveTask)),...(selected&&strength&&strength.compare(Q.of(0n))>0?[record(393,[motiveTask,qValue(strength)])]:[])])]);
 const report=list([text(SELF_MOTIVE),unsigned(at),motiveTask,context.active,selected,list(I?[qValue(I)]:[]),list(app!.adverse?[qValue(app!.adverse)]:[]),list(strength?[qValue(strength)]:[])]);
 unadapted=value;motiveReport=report;replaced=context.active;sourceStrength=strength;importanceSupport=prior.value?importanceValue(prior.value,true,timeLimit).support:undefined;
 const readRecord:ActualReadRecord={accessorId:sid(1028,'accessor/self-motive-importance'),path:p,presence:prior.presence,value:prior.value,derivedSources:[]};
 return {output,report,trace:()=>trace(e,list([value,appReport!,prior.value??list([])]),list([output,report]),[readRecord])};
 },
 replacedTask:()=>corrected&&replaced?motiveTask:undefined,
 raw(e:ScheduledEvent,value:CanonicalValue){
 if(!corrected||!replaced)return undefined;
 if(!active||!motivated||rawDone||!unadapted||e.dueAt!==at||e.phase!==80n)fail('raw lifecycle');rawDone=true;
 const old=rec(value,403n),options=rec(f(old,2n),398n);
 if(key(f(options,2n))!==key(unadapted!))fail('ordinary motive carrier association');
 const row=items(f(rec(unadapted!,394n),3n),'list').find(v=>key(f(rec(v,393n),1n))===key(motiveTask!)),ordinary=row?readQ(f(rec(row,393n),2n)):Q.of(0n),factor=sourceStrength&&ordinary.numerator?sourceStrength.divide(ordinary):Q.of(0n);
 if(factor.numerator<0n||factor.numerator&&(!importanceSupport||!priorHistory.length))fail('self source strength/support association');
 const atoms=[...(importanceSupport?[record(399,[unsigned(3),importanceSupport],2)]:[]),...priorHistory.map(o=>record(399,[unsigned(4),o],3))],changes=new Map<string,CanonicalValue|undefined>(),pairs:CanonicalValue[]=[];
 const signals=items(f(old,3n),'set').flatMap(v=>{const r=rec(v,402n),k=rec(f(r,1n),401n);if(uint(f(k,3n))!==1n||key(f(k,2n))!==key(motiveTask!))return [v];
 const strength=readQ(f(r,2n)).multiply(factor),basis=f(rec(f(r,3n),400n),1n);if(typeof basis==='boolean'||basis.kind!=='map')return fail('ordinary motive basis');
 const merged=new Map(basis.entries.map(([a,w])=>[key(a),[a,w] as readonly [CanonicalValue,CanonicalValue]]));for(const a of atoms)merged.set(key(a),[a,qValue(Q.of(1n))]);
 const result=strength.numerator?record(402,[f(r,1n),qValue(strength),record(400,[map([...merged.values()])])]):undefined;changes.set(key(v),result);pairs.push(list([v,result??list([])]));return result?[result]:[];
 });
 const descriptions=items(f(old,6n),'list').flatMap(v=>{const a=items(v,'list'),k=key(a[2]);if(!changes.has(k))return [v];const next=changes.get(k);return next?[list([a[0],a[1],next])]:[];});
 const output=canonicalRecord(old.schema,new Map([...old.fields].map(([n,v])=>[n,n===3n?set(signals):n===6n?list(descriptions):v])));
 const report=list([text(SELF_MOTIVE+'/source'),unsigned(at),motiveTask!,list(priorHistory),list(atoms),f(old,4n),f(old,4n),qValue(ordinary),list(sourceStrength?[qValue(sourceStrength)]:[]),qValue(factor),list(pairs)]);
 return {output,report,trace:()=>trace(e,list([value,unadapted!,appReport!,motiveReport!]),list([output,report]))};
 },
 decision(e:ScheduledEvent,resolution:CanonicalValue){if(!active||!appraised||decisionChosen!==undefined||e.dueAt!==at||e.phase!==80n||key(e.eventTypeId)!==key(sid(1001,'event/task-arbitration')))fail('decision lifecycle');const result=rec(resolution,409n),time=f(result,2n),status=uint(f(rec(f(result,4n),419n),1n));if(typeof time==='boolean'||time.kind!=='signed'||time.value!==at||![1n,2n,3n].includes(status))fail('decision association');decisionChosen=status===3n;},
 project(e:ScheduledEvent,q:CanonicalValue){if(!active||!setting||decisionChosen!==true||qualified||e.dueAt!==at||e.phase!==130n)fail('projection lifecycle');qualified=structuredClone(e);qualification=q;
 const context=selfContext(setting!.payload,!!motiveTask,observers);safe=projectSelf(q,context.visible,C,timeLimit);
 const source=projectSelf(q,true,C,timeLimit);observerSafe=context.observers.flatMap(o=>{if(!source||o.mode==='Absent')return [];const a=[...items(source,'list')],polarity=integer(a[5]);a[1]=o.holder;a[5]=signed(o.mode==='Neutral'?0n:o.mode==='Opposite'?-polarity:polarity);const value=list(a);selfEvidence(value,C,timeLimit,o.holder);return [value];});
 return {report:safe,additionalReports:observerSafe,trace:()=>trace(e,list([q,setting!.payload]),list([...(safe?[safe]:[]),...observerSafe]))};},

 parents:()=>setting?[setting.eventId]:[],
 preflight(e:ScheduledEvent){if(!active||!qualified||admitted||e.dueAt!==at||e.phase!==140n||!e.causalParentEventIds.includes(qualified!.eventId)||key(e.payload)!==key(qualification!))fail('learning preflight');stateModel.validatePath(path);admitted=fp(e);},
 prepare(e:ScheduledEvent,B0:AuthoritativeState){if(admitted!==fp(e)||!active||!qualified||prepared||e.dueAt!==at||e.phase!==140n||!e.causalParentEventIds.includes(qualified!.eventId)||key(e.payload)!==key(qualification!))fail('learning association');prepared=true;
 const values=[...(safe?[safe]:[]),...observerSafe],priors=[C,...observers].map(holder=>({holder,prior:read(B0,holder)}));
 const patch:StatePatch={operations:values.map(v=>{const holder=items(v,'list')[1],prior=priors.find(x=>key(x.holder)===key(holder))!.prior,path=selfPath(C,holder);stateModel.validatePath(path);return {kind:'set',path,expected:prior.presence?{presence:true,value:prior.value!}:{presence:false},newValue:appendSelf(prior.value,v,C,timeLimit,holder)};})};
 return {patch,trace:(diffs:ReturnType<typeof stateModel.applyPatch>['diffs'])=>trace(e,list(values),list([]),priors.map(x=>x.prior.record),patch,diffs)};},

 prepareCommit(){const expected=originals.some(e=>e.dueAt===at);if(!active||expected&&(!setting||!appraised||decisionChosen===undefined||(decisionChosen?(!qualified||!prepared):(!!qualified||prepared))))fail('unfinished instant');},
 });
}
