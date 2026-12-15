import {GOAL_ADOPT,GOAL_EXPIRE,GOAL_MEANING,SPATIAL_MEANING,GOAL_MEANING_VERSION,
    SPATIAL_MEANING_VERSION,goalMeaningPath} from '../../assembled/goalMeaning';
import {EXTENDED_TIME_LIMIT,timeDomainVersion} from '../../assembled/timeDomain';
import {decodeCognitive} from '../../assembled/codecs';
import {pattern,sid} from '../../assembled/skill';
import {decisionPresentationView} from '../../assembled/decisionView';
import {dataRecord as rec,dataField as f,dataItems,dataKey as key,dataIdentity as id,
    dataText,dataUnsigned as uint,type RecordValue} from '../../campaign2/canonicalData';
import {canonicalEncode,list,text,signed,record,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {restoreAuthoritativeState,AuthoritativeState,statePathValue} from '../../substrate/state';
import {traceRecordValue} from '../../substrate/trace';
import type {ScheduledEvent} from '../../substrate/scheduler';
import {simInstant} from '../../substrate/time';
import {sha} from './pressureAlternative';

export const version='characterlab/detailTier/1',decoder='detailTierDecoder/1';
const rows=(v:V)=>dataItems(v,'list');
const owner=sid(1025,'authority/prospective-commitments'),seam=sid(1036,'seam/assembled-goal-meaning');
const time=(v:V)=>{
    if (typeof v==='boolean'||v.kind!=='signed') throw Error('Expected clock');
    return v.value;
};
function requireTier(ok:boolean) {if (!ok) throw Error('Full schedule required');}
const due=(v:V)=>time(f(rec(v,130n),2n));

// Inputs have already passed the 0.186 scheduler's canonical queue and identity
// checks. Never pass the first other event, even if it shares a deadline.
function eligible(e:RecordValue,base:RecordValue) {
    const items=rows(f(e,6n)),tag=dataText(items[0]),spatial=tag===SPATIAL_MEANING;
    requireTier(items.length===1&&(spatial||tag===GOAL_MEANING)&&uint(f(e,3n))===140n&&
        !rows(f(e,7n)).length&&!rows(f(e,8n)).length);
    const law=timeDomainVersion(spatial?SPATIAL_MEANING_VERSION:GOAL_MEANING_VERSION,EXTENDED_TIME_LIMIT);
    let visited=0;
    for (const t of rows(f(base,11n))) {
        const row=rec(t,160n),a=rec(f(row,4n),130n);
        visited++;
        if (due(a)>1n) break;
        if (key(f(a,5n))!==key(GOAL_ADOPT)||key(f(a,6n))!==key(f(e,6n))) continue;
        const value=rows(f(row,13n))[0],parts=rows(value),holder=id(parts[1]),path=goalMeaningPath(holder,spatial);
        const diff=rec(rows(f(row,17n))[0],148n);
        const read=restoreAuthoritativeState(f(base,5n)).read(path);
        requireTier(read.presence&&key(read.value!)===key(value)&&parts.length===9&&dataText(parts[0])===tag&&
            dataText(parts[7])==='Open'&&uint(parts[6])===due(e)&&key(f(diff,6n))===key(owner)&&
            key(f(row,5n))===key(seam)&&dataText(f(row,6n))===law&&uint(f(a,1n))+1n===uint(f(e,1n))&&
            uint(f(a,4n))+1n===uint(f(e,4n)));
        return {visited,path,holder,value,law};
    }
    throw Error('Missing original adoption');
}

function scan(base:RecordValue) {
    const queue=rows(f(base,7n)),seen=new Set<string>();
    let deferred=0,visited=0;
    for (const [i,v] of queue.entries()) {
        const e=rec(v,130n);
        if (key(f(e,5n))!==key(GOAL_EXPIRE)||(i+1<queue.length&&due(queue[i+1])===due(e)))
            return {wake:due(e),deferred,visited};
        const tag=key(f(e,6n));
        requireTier(!seen.has(tag)&&due(e)>time(f(base,4n)));
        seen.add(tag);
        visited+=eligible(e,base).visited;
        deferred++;
    }
    // Terminal saves are outside D1. A continuing schedule is required.
    throw Error('No next interaction');
}

// Construct the original two goal projections, without changing the live
// character or reading a future trace. Only used for whole-state promotion.
function applyOne(base:RecordValue) {
    const [first,...remaining]=rows(f(base,7n)),e=rec(first,130n);
    const {path,holder,value,law,visited}=eligible(e,base);
    const event:ScheduledEvent={eventId:uint(f(e,1n)),dueAt:simInstant(due(e)),phase:140n,
        eventSequence:uint(f(e,4n)),eventTypeId:GOAL_EXPIRE,payload:f(e,6n),
        dependencies:f(e,7n),causalParentEventIds:[]};
    const parts=rows(value),next=list([...parts.slice(0,7),text('Expired'),parts[6]]);
    const entries=restoreAuthoritativeState(f(base,5n)).entries().map(x=>
        key(statePathValue(x.path))===key(statePathValue(path))?{path,value:next}:x);
    const trace=traceRecordValue({traceSchemaVersion:'trace/0.2-candidate',modelIdentity:f(base,2n),
        runIdentity:f(base,3n),event,seamId:seam,seamVersion:law,recordKind:GOAL_EXPIRE,subjectIds:[holder],
        sourceRecordIds:[],registeredReadDomain:[pattern(path)],actualReadRecords:[
            {accessorId:sid(1028,'accessor/maintenance-goal'),path,presence:true,value,derivedSources:[]}],
        inputProjection:event.payload,outputProjection:list([next]),randomDrawRecords:[],quantizationOperations:[],
        emittedEvents:[],invariantResults:[],statePatch:{operations:[
            {kind:'set',path,expected:{presence:true,value},newValue:next}]},
        structuralMutationDiffs:[{path,oldPresence:true,oldValue:value,newPresence:true,newValue:next,
            mutationAuthorityId:owner}]});
    const fields=new Map(base.fields).set(4n,signed(event.dueAt)).set(5n,new AuthoritativeState(entries).canonicalValue())
        .set(7n,list(remaining)).set(11n,list([...rows(f(base,11n)),trace]));
    return {base:rec(record(base.schema,fields),132n),visited};
}

// World time belongs to the requester. The scheduler clock is still the
// last settled event. Never hand a partially advanced state to a reader.
function open(base:RecordValue,world:bigint) {
    const gate=scan(base);
    requireTier(time(f(base,4n))<=world&&world<gate.wake);
    let inFlight=false;
    const valid=(at:bigint)=>requireTier(!inFlight&&at>=world&&at<gate.wake);
    return {
        get gate() { return {...gate}; },
        save(at:bigint) {
            valid(at);
            world=at;
            const bytes=canonicalEncode(list([text(version),signed(at),base]));
            return {bytes,digest:sha(bytes)};
        },
        // Both observers may request the same presentation. They have no
        // access to the diagnostic decoder or its input through this function.
        present(at:bigint) {
            valid(at);
            world=at;
            return canonicalEncode(decisionPresentationView(rows(f(base,12n))));
        },
        promote(at:bigint,interruptAfter?:number) {
            valid(at);
            inFlight=true;
            let staged=base,count=0,visited=0;
            try {
                while (count<gate.deferred&&due(rows(f(staged,7n))[0])<=at) {
                    const step=applyOne(staged);
                    staged=step.base;
                    visited+=step.visited;
                    if (++count===interruptAfter) throw Error('Interrupted before publication');
                }
                const bytes=canonicalEncode(staged);
                base=staged;
                world=at;
                gate.deferred-=count;
                return {bytes,count,visited};
            } finally { inFlight=false; }
        }
    };
}
export function demote(bytes:Uint8Array,world?:bigint) {
    const base=rec(decodeCognitive(bytes),132n);
    return open(base,world??time(f(base,4n)));
}
export function restoreTier(saved:{bytes:Uint8Array;digest:string}) {
    requireTier(sha(saved.bytes)===saved.digest);
    const a=rows(decodeCognitive(saved.bytes));
    requireTier(a.length===3&&dataText(a[0])===version);
    return open(rec(a[2],132n),time(a[1]));
}
