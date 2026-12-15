import {GOAL_ADOPT,GOAL_EXPIRE,GOAL_MEANING,SPATIAL_MEANING,GOAL_MEANING_VERSION,
    SPATIAL_MEANING_VERSION,goalMeaningPath} from '../../assembled/goalMeaning';
import {EXTENDED_TIME_LIMIT,timeDomainVersion} from '../../assembled/timeDomain';
import {decodeCognitive} from '../../assembled/codecs';
import {pattern,sid} from '../../assembled/skill';
import {dataRecord as rec,dataField as f,dataItems,dataKey as key,dataIdentity as id,
    dataText,dataUnsigned as uint,type RecordValue} from '../../campaign2/canonicalData';
import {canonicalEncode,list,text,signed,unsigned,record,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {restoreAuthoritativeState,AuthoritativeState,statePathValue} from '../../substrate/state';
import {traceRecordValue} from '../../substrate/trace';
import {scheduledEventValue} from '../../substrate/persistence';
import type {ScheduledEvent} from '../../substrate/scheduler';
import {sha} from './pressureAlternative';
import {simInstant} from '../../substrate/time';

export const version='characterlab/quietExpiry/1',decoder='quietExpiryDecoder/1';
const rows=(v:V)=>dataItems(v,'list');
const owner=sid(1025,'authority/prospective-commitments');
const seam=sid(1036,'seam/assembled-goal-meaning');
function check(ok:boolean) {if (!ok) throw Error('Full scheduling required');}
const time=(v:V)=>{
    if (typeof v==='boolean'||v.kind!=='signed') throw Error('Expected clock');
    return v.value;
};
function goal(row:RecordValue,spatial:boolean) {
    const e=rec(f(row,4n),130n),value=rows(f(row,13n))[0],a=rows(value);
    const tag=spatial?SPATIAL_MEANING:GOAL_MEANING;
    const law=timeDomainVersion(spatial?SPATIAL_MEANING_VERSION:GOAL_MEANING_VERSION,EXTENDED_TIME_LIMIT);
    const path=goalMeaningPath(a[1],spatial),deadline=uint(a[6]);
    const diff=rows(f(row,17n));
    check(diff.length===1&&key(f(rec(diff[0],148n),6n))===key(owner));
    check(a.length===9&&dataText(a[0])===tag&&dataText(a[7])==='Open'&&uint(a[4])===1n&&
        uint(a[5])<deadline&&uint(a[8])===1n&&key(f(row,5n))===key(seam)&&dataText(f(row,6n))===law);
    check(time(f(e,2n))===1n&&uint(f(e,3n))===140n&&key(f(e,6n))===key(list([text(tag)])));
    // Bootstrap reserves the expiry's two ordinal values immediately after adoption.
    const event:ScheduledEvent={eventId:uint(f(e,1n))+1n,dueAt:simInstant(deadline),phase:140n,
        eventSequence:uint(f(e,4n))+1n,eventTypeId:GOAL_EXPIRE,payload:f(e,6n),
        dependencies:list([]),causalParentEventIds:[]};
    return {path,event,law,value,holder:id(a[1])};
}
type Goal=ReturnType<typeof goal>;

// Input is a trusted, originally admitted, whole settled checkpoint.
// Outside this terminal domain the caller must keep the original queue.
function inspect(base:RecordValue) {
    const at=time(f(base,4n)),adoptions:RecordValue[]=[];
    let visited=0;
    for (const v of rows(f(base,11n))) {
        const row=rec(v,160n),event=rec(f(row,4n),130n);
        visited++;
        if (time(f(event,2n))>1n) break;
        if (key(f(event,5n))===key(GOAL_ADOPT)) adoptions.push(row);
    }
    check(adoptions.length===2);
    const goals=adoptions.map((row,i)=>goal(row,i===1)),[a,b]=goals;
    check(at>=1n&&at<a.event.dueAt&&a.event.dueAt===b.event.dueAt&&key(a.holder)===key(b.holder));
    const entries=restoreAuthoritativeState(f(base,5n)).entries();
    for (const g of goals) {
        const entry=entries.find(x=>key(statePathValue(x.path))===key(statePathValue(g.path)));
        check(!!entry&&key(entry.value)===key(g.value));
    }
    return {at,base,goals,visited,deadline:a.event.dueAt};
}
type Checked=ReturnType<typeof inspect>;
function sleep(q:Checked) {
    return {at:q.at,base:q.base,visited:q.visited,deadline:q.deadline,values:q.goals.map(g=>g.value)};
}
type Quiet=ReturnType<typeof sleep>;
const queue=(q:Checked)=>list(q.goals.map(g=>scheduledEventValue(g.event)));
export function enter(saved:V) {
    const s=rec(saved,132n);
    check(rows(f(s,7n)).length===2);
    const q=inspect(rec(record(s.schema,new Map(s.fields).set(7n,list([]))),132n));
    check(key(queue(q))===key(f(s,7n)));
    return sleep(q);
}
export function pack(q:Quiet) {
    return canonicalEncode(list([text(version),q.base]));
}
export function resume(bytes:Uint8Array,expectedDigest:string) {
    check(sha(bytes)===expectedDigest);
    const a=rows(decodeCognitive(bytes));
    check(a.length===2&&dataText(a[0])===version);
    const base=rec(a[1],132n);
    check(rows(f(base,7n)).length===0);
    return sleep(inspect(base));
}
// No timer and no writes. A reader asks as of a settled world time.
// Any new work requires returning to the original schedule first.
export function goalsAt(q:Quiet,now:bigint) {
    check(now>=q.at);
    return q.values.map(v=>{
        if (now<q.deadline) return v;
        return list([...rows(v).slice(0,7),text('Expired'),unsigned(q.deadline)]);
    });
}
function history(base:RecordValue,g:Goal,next:V) {
    const {event,value,path}=g;
    return traceRecordValue({traceSchemaVersion:'trace/0.2-candidate',modelIdentity:f(base,2n),runIdentity:f(base,3n),
        event,seamId:seam,seamVersion:g.law,recordKind:GOAL_EXPIRE,subjectIds:[g.holder],sourceRecordIds:[],
        registeredReadDomain:[pattern(path)],actualReadRecords:[{accessorId:sid(1028,'accessor/maintenance-goal'),
            path,presence:true,value,derivedSources:[]}],inputProjection:event.payload,outputProjection:list([next]),
        randomDrawRecords:[],quantizationOperations:[],emittedEvents:[],invariantResults:[],
        statePatch:{operations:[{kind:'set',path,expected:{presence:true,value},newValue:next}]},
        structuralMutationDiffs:[{path,oldPresence:true,oldValue:value,newPresence:true,newValue:next,
            mutationAuthorityId:owner}]});
}
// Only a full save/history reader pays for this expansion.
export function expand(q:Quiet,now:bigint) {
    const checked=inspect(q.base),next=goalsAt(q,now),fields=new Map(q.base.fields);
    if (now<q.deadline) fields.set(7n,queue(checked));
    else {
        const entries=restoreAuthoritativeState(f(q.base,5n)).entries().map(e=>{
            const i=checked.goals.findIndex(g=>key(statePathValue(g.path))===key(statePathValue(e.path)));
            return i<0?e:{path:e.path,value:next[i]};
        });
        fields.set(4n,signed(q.deadline));
        fields.set(5n,new AuthoritativeState(entries).canonicalValue());
        fields.set(11n,list([...rows(f(q.base,11n)),...checked.goals.map((g,i)=>history(q.base,g,next[i]))]));
    }
    return rec(record(q.base.schema,fields),132n);
}
