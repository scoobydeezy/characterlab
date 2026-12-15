import {GOAL_ADOPT,GOAL_EXPIRE,GOAL_MEANING,SPATIAL_MEANING,GOAL_MEANING_VERSION,
    SPATIAL_MEANING_VERSION,goalMeaningPath,goalValue,type GoalMeaningSettings} from '../../assembled/goalMeaning';
import {EXTENDED_TIME_LIMIT,timeDomainVersion} from '../../assembled/timeDomain';
import {decodeCognitive} from '../../assembled/codecs';
import {pattern,sid} from '../../assembled/skill';
import {decisionPresentationView} from '../../assembled/decisionView';
import {dataRecord as rec,dataField as f,dataItems,dataKey as key,dataIdentity as id,
    dataText,dataUnsigned as uint,type RecordValue} from '../../campaign2/canonicalData';
import {canonicalEncode,list,text,signed,unsigned,record,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {restoreAuthoritativeState,AuthoritativeState,statePathValue} from '../../substrate/state';
import {traceRecordValue} from '../../substrate/trace';
import type {ScheduledEvent} from '../../substrate/scheduler';
import {simInstant} from '../../substrate/time';
import {sha} from './pressureAlternative';

export const version='characterlab/boundTier/1',decoder='boundTierDecoder/1';
const rows=(v:V)=>dataItems(v,'list');
const owner=sid(1025,'authority/prospective-commitments'),seam=sid(1036,'seam/assembled-goal-meaning');
const time=(v:V)=>{
    if (typeof v==='boolean'||v.kind!=='signed') throw Error('Expected clock');
    return v.value;
};
function requireTier(ok:boolean) {if (!ok) throw Error('Full schedule required');}
const due=(v:V)=>time(f(rec(v,130n),2n));

type Config={model:string;holder:V;reserve:GoalMeaningSettings;spatial:GoalMeaningSettings};
type Binding={model:Config;run:string;firstId:bigint;firstSequence:bigint};
const hash=(v:V)=>sha(canonicalEncode(v));
const payload=(v:V)=>list([v]);

// One-time input from the authenticated bootstrap, before the first step.
// The two immutable definitions each reserve adoption, then expiry.
export function bindGoals(initial:Uint8Array,model:Config) {
    const s=rec(decodeCognitive(initial),132n);
    requireTier(time(f(s,4n))===0n&&hash(f(s,2n))===model.model);
    const pair:RecordValue[]=[];
    let visits=0;
    for (const v of rows(f(s,7n))) {
        visits++;
        const e=rec(v,130n);
        if (key(f(e,5n))!==key(GOAL_ADOPT)) continue;
        requireTier(due(e)===1n&&uint(f(e,3n))===140n&&
            key(f(e,6n))===key(payload(text(pair.length?SPATIAL_MEANING:GOAL_MEANING))));
        pair.push(e);
        if (pair.length===2) break;
    }
    requireTier(pair.length===2);
    const firstId=uint(f(pair[0],1n)),firstSequence=uint(f(pair[0],4n));
    requireTier(uint(f(pair[1],1n))===firstId+2n&&uint(f(pair[1],4n))===firstSequence+2n);
    return {binding:{model,run:hash(f(s,3n)),firstId,firstSequence},visits};
}

// This gate receives only the current state, pending queue and bound
// configuration. Neither the output log nor trace is available here.
function admission(binding:Binding,state:V,queue:readonly V[],clock:bigint) {
    const current=restoreAuthoritativeState(state),seen=new Set<string>();
    const pending:Expiry[]=[];
    const {model,firstId,firstSequence}=binding,holder=id(model.holder);
    for (const [i,v] of queue.entries()) {
        const e=rec(v,130n),deadline=due(e);
        requireTier(deadline>clock);
        if (key(f(e,5n))!==key(GOAL_EXPIRE)||(i+1<queue.length&&due(queue[i+1])===deadline))
            return {pending,wake:deadline};
        const args=rows(f(e,6n)),tag=dataText(args[0]),spatial=tag===SPATIAL_MEANING;
        const d=spatial?model.spatial:model.reserve,offset=spatial?3n:1n;
        requireTier(args.length===1&&!seen.has(tag)&&tag===d.tag&&!!d.desired&&
            deadline===d.expiresAt&&uint(f(e,3n))===140n&&uint(f(e,1n))===firstId+offset&&
            uint(f(e,4n))===firstSequence+offset&&!rows(f(e,7n)).length&&!rows(f(e,8n)).length);
        seen.add(tag);
        const path=goalMeaningPath(holder,spatial),read=current.read(path);
        const original=goalValue(holder,{character:'holder',goal:d.goal,signal:d.signal,
            desired:d.desired!,adoptedAt:1n,activeFrom:d.activeFrom,expiresAt:d.expiresAt,status:'Open',changedAt:1n});
        requireTier(read.presence&&key(read.value!)===key(original));
        const law=timeDomainVersion(spatial?SPATIAL_MEANING_VERSION:GOAL_MEANING_VERSION,EXTENDED_TIME_LIMIT);
        pending.push({e,value:read.value!,holder,path,law});
    }
    throw Error('No next interaction');
}

type Expiry={e:RecordValue;value:V;path:ReturnType<typeof goalMeaningPath>;holder:ReturnType<typeof id>;law:string};
function project({e,value,path,holder,law}:Expiry,model:V,run:V) {
    const event:ScheduledEvent={eventId:uint(f(e,1n)),dueAt:simInstant(due(e)),phase:140n,
        eventSequence:uint(f(e,4n)),eventTypeId:GOAL_EXPIRE,payload:f(e,6n),
        dependencies:f(e,7n),causalParentEventIds:[]};
    const parts=rows(value),next=list([...parts.slice(0,7),text('Expired'),parts[6]]);
    const trace=traceRecordValue({traceSchemaVersion:'trace/0.2-candidate',modelIdentity:model,
        runIdentity:run,event,seamId:seam,seamVersion:law,recordKind:GOAL_EXPIRE,subjectIds:[holder],
        sourceRecordIds:[],registeredReadDomain:[pattern(path)],actualReadRecords:[
            {accessorId:sid(1028,'accessor/maintenance-goal'),path,presence:true,value,derivedSources:[]}],
        inputProjection:event.payload,outputProjection:list([next]),randomDrawRecords:[],quantizationOperations:[],
        emittedEvents:[],invariantResults:[],statePatch:{operations:[
            {kind:'set',path,expected:{presence:true,value},newValue:next}]},
        structuralMutationDiffs:[{path,oldPresence:true,oldValue:value,newPresence:true,newValue:next,
            mutationAuthorityId:owner}]});
    return {path,next,trace,at:event.dueAt};
}

// The archive is opaque to eligibility and expiry calculation. Copying the
// immutable prefix into an audit save remains a separate decoder cost.
function decodeBatch(s:RecordValue,batch:ReturnType<typeof project>[]) {
    if (!batch.length) return s;
    const patches=new Map(batch.map(b=>[key(statePathValue(b.path)),b.next]));
    const entries=restoreAuthoritativeState(f(s,5n)).entries().map(x=>{
        const value=patches.get(key(statePathValue(x.path)));
        return value===undefined?x:{path:x.path,value};
    });
    const fields=new Map(s.fields).set(4n,signed(batch[batch.length-1].at))
        .set(5n,new AuthoritativeState(entries).canonicalValue())
        .set(7n,list(rows(f(s,7n)).slice(batch.length)))
        .set(11n,list([...rows(f(s,11n)),...batch.map(v=>v.trace)]));
    return rec(record(s.schema,fields),132n);
}
function open(binding:Binding,s:RecordValue,world:bigint) {
    requireTier(hash(f(s,2n))===binding.model.model&&hash(f(s,3n))===binding.run);
    const clock=time(f(s,4n)),{pending,wake}=admission(binding,f(s,5n),rows(f(s,7n)),clock);
    requireTier(world>=clock&&world<wake);
    const valid=(t:bigint)=>requireTier(t>=world&&t<wake);
    return {
        get gate(){return {wake,count:pending.length};},
        present(t:bigint) {
            valid(t);
            const result=canonicalEncode(decisionPresentationView(rows(f(s,12n))));
            world=t;
            return result;
        },
        save(t:bigint) {
            valid(t);
            const bytes=canonicalEncode(list([text(version),signed(t),unsigned(binding.firstId),
                unsigned(binding.firstSequence),s]));
            world=t;
            return {bytes,digest:sha(bytes)};
        },
        promote(t:bigint,interruptAfter?:number) {
            valid(t);
            const batch:ReturnType<typeof project>[]=[];
            for (const p of pending) {
                if (due(p.e)>t) break;
                batch.push(project(p,f(s,2n),f(s,3n)));
                if (batch.length===interruptAfter) throw Error('Interrupted before publication');
            }
            const next=decodeBatch(s,batch),bytes=canonicalEncode(next);
            s=next;
            pending.splice(0,batch.length);
            world=t;
            return {bytes,count:batch.length};
        }
    };
}
export function demote(binding:Binding,bytes:Uint8Array,world?:bigint) {
    const s=rec(decodeCognitive(bytes),132n);
    return open(binding,s,world??time(f(s,4n)));
}
// The digest must be independently trusted, just as the full entry must
// have been admitted. Restore needs the run identity, not the ordinal cache.
export function resume(model:Config,run:string,saved:{bytes:Uint8Array;digest:string}) {
    requireTier(sha(saved.bytes)===saved.digest);
    const a=rows(decodeCognitive(saved.bytes));
    requireTier(a.length===5&&dataText(a[0])===version);
    return open({model,run,firstId:uint(a[2]),firstSequence:uint(a[3])},rec(a[4],132n),time(a[1]));
}
