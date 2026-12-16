import { dataRecord as rec,dataField as f,dataIdentity as id,dataUnsigned as uint,dataText as txt,
    dataItems,dataKey as key } from '../../campaign2/canonicalData';
import { list,signed,unsigned,type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import type { ScheduledEvent as Event } from '../../substrate/scheduler';
import { simInstant } from '../../substrate/time';
import { traceRecordValue } from '../../substrate/trace';
import { bodyId } from '../../assembled/bodyIdentifiers';
import { routes } from './observationRoutes';

export const version = 'characterlab/chainHistory/1',decoder = 'chainHistoryDecoder/1';
const owners = routes.map(r=>key(bodyId(1036,'seam/assembled-'+({
    body:'body',person:'person-inference',current:'reward-experience',
    consequence:'reward-experience',sleep:'sleep'
})[r.lane])));
const items = (v:V)=>dataItems(v,'list');
const row = (v:V)=>rec(v,160n);
const event = (v:V)=>rec(f(row(v),4n),130n);
const emitted = (v:V)=>items(f(row(v),18n));
const code = (e:ReturnType<typeof event>)=>key(f(e,5n));
export const occurrence = (v:V)=>uint(f(event(v),1n));
const seq = (v:V)=>uint(f(vEvent(v),4n));
const vEvent = (v:V)=>rec(v,130n);
type Fix = [bigint,bigint];
export type Block = { at:bigint; trace:readonly V[]; fix:Fix[] };
type Link = { source:number; child:number; terminal:number; middle?:bigint };
type Order = { phase:bigint; sequence:bigint };
const before = (a:Order,b:Order)=>a.phase < b.phase || a.phase === b.phase && a.sequence < b.sequence;
const order = (v:V)=>({ phase:uint(f(event(v),3n)),sequence:seq(event(v)) });
function parent(v:V) {
    const ids = items(f(vEvent(v),8n));
    if (ids.length !== 1) throw Error('Ambiguous parent');
    return uint(ids[0]);
}

// Short-lived during settlement. Never serialized in the archive.
export function mark(e:Event,child:Event) {
    return list([e.eventId,e.eventSequence,child.eventId,child.eventSequence].map(unsigned));
}
export function middleId(first:bigint,high:bigint,actual:bigint|undefined,fix:Fix[]) {
    const predicted = high+1n;
    if (actual === undefined) return fix.find(([id])=>id === first)?.[1] ?? predicted;
    if (actual !== predicted) fix.push([first,actual]);
    return actual;
}

function bounds(block:Block,l:Link) {
    const first = vEvent(emitted(block.trace[l.source])[l.child]);
    const terminal = row(block.trace[l.terminal]), end = event(terminal);
    const route = routes.find(r=>r.steps[0].code === code(first))!;
    const ids = [uint(f(first,1n)),...(l.middle === undefined ? [] : [l.middle]),parent(end),uint(f(end,1n))];
    const offset = seq(first)-ids[0];
    return { first,terminal,end,route,ids,offset };
}

// No persistent route copy. One source child carries the original
// authorized payload. Use only the terminal's immutable trace metadata.
export function decode(block:Block,l:Link) {
    const { first,terminal,route,ids,offset } = bounds(block,l);
    const payload = f(first,6n), sourceRecordIds:ReturnType<typeof id>[] = [];
    if (route.lane === 'body') {
        const sample = f(rec(payload,482n),2n);
        const present = typeof sample !== 'boolean' && sample.kind === 'record' && sample.schema.typeId === 461n;
        sourceRecordIds.push(id(f(rec(sample,present ? 461n : 463n),1n)));
    } else if (route.lane === 'sleep') sourceRecordIds.push(id(items(items(payload)[0])[1]));
    const events = route.steps.map(({ type,phase },i):Event=>({
        eventId:ids[i],dueAt:simInstant(block.at),phase,eventSequence:ids[i]+offset,eventTypeId:type,
        payload,dependencies:list([]),causalParentEventIds:[i ? ids[i-1] : parent(first)]
    }));
    return events.slice(0,-1).map((e,i)=>traceRecordValue({
        traceSchemaVersion:'trace/0.2-candidate',modelIdentity:f(terminal,2n),runIdentity:f(terminal,3n),
        seamId:id(f(terminal,5n)),seamVersion:txt(f(terminal,6n)),event:e,recordKind:e.eventTypeId,
        subjectIds:items(f(terminal,8n)).map(id),sourceRecordIds,registeredReadDomain:[],actualReadRecords:[],
        inputProjection:payload,outputProjection:list([]),randomDrawRecords:[],quantizationOperations:[],
        statePatch:{ operations:[] },structuralMutationDiffs:[],emittedEvents:[events[i+1]],invariantResults:[]
    }));
}

// At equal phase all allocations follow event sequence. Preserve the
// original relative order of all other records, including finalizers.
function merge<T extends Order>(trace:readonly V[],extra:T[]) {
    extra.sort((a,b)=>before(a,b) ? -1 : before(b,a) ? 1 : 0);
    const result:(number|T)[] = [];
    let cursor = 0;
    for (const [i,v] of trace.entries()) {
        const o = order(v);
        while (cursor < extra.length && before(extra[cursor],o)) result.push(extra[cursor++]);
        result.push(i);
    }
    return result.concat(extra.slice(cursor));
}
export function expand(block:Block,links:Map<bigint,Link>) {
    const extra = [...links.values()].flatMap(l=>decode(block,l).map(v=>({ ...order(v),v })));
    return merge(block.trace,extra).map(i=>typeof i === 'number' ? block.trace[i] : i.v);
}

// First and last intermediates are already named. For a three-hop
// chain predict the one missing allocation from earlier emissions.
// Actual scheduler marks are authoritative on publish. Only exceptions
// survive, checked against an external commitment before reindexing.
export function index(block:Block,original?:readonly V[]) {
    const { trace,at,fix } = block, links = new Map<bigint,Link>();
    const marks = new Map<bigint,{ ordinal:number; values:bigint[] }>();
    for (const [ordinal,v] of (original ?? []).entries()) {
        if (typeof v === 'boolean' || v.kind !== 'list') continue;
        const values = items(v).map(uint);
        if (values.length !== 4 || marks.has(values[0])) throw Error('Invalid allocation mark');
        marks.set(values[0],{ ordinal,values });
    }
    const kept = new Set(trace.map(occurrence)), seen = new Set<bigint>();
    const pending = routes.map(()=>[] as Omit<Link,'terminal'>[]);
    const tasks:(Order & { high?:bigint; first?:bigint })[] = [];
    let children = 0, pairs = 0, triples = 0;
    for (const [i,v] of trace.entries()) {
        const o = order(v);
        if (o.phase > 124n) continue;
        const e = event(v), name = code(e);
        const lane = routes.findIndex(r=>r.source === name && r.start === o.phase+1n);
        let high = -1n;
        for (const [child,value] of emitted(v).entries()) {
            children++;
            const entry = vEvent(value), first = uint(f(entry,1n));
            if (first > high) high = first;
            if (lane < 0 || code(entry) !== routes[lane].steps[0].code || kept.has(first)) continue;
            if (parent(entry) !== occurrence(v) || seen.has(first) ||
                uint(f(entry,3n)) !== routes[lane].start) throw Error('Invalid source');
            seen.add(first);
            pending[lane].push({ source:i,child });
            tasks.push({ phase:routes[lane].start,sequence:seq(entry),first });
        }
        if (high >= 0n) tasks.push({ ...o,high });
        const end = routes.findIndex(r=>r.steps.at(-1)!.code === name);
        // A habit receipt can contribute a second record for the
        // same reward event. Only its owning seam terminates the chain.
        if (end < 0 || key(f(row(v),5n)) !== owners[end] || kept.has(parent(e))) continue;
        const start = pending[end].shift();
        if (!start || key(f(row(trace[start.source]),5n)) !== owners[end])
            throw Error('Unmatched terminal '+routes[end].lane+' at '+at+' event '+occurrence(v));
        const l = { ...start,terminal:i }, { first,route,ids,offset } = bounds(block,l);
        if (route !== routes[end] || route.steps.at(-1)!.phase !== o.phase ||
            key(f(first,6n)) !== key(f(e,6n)) || key(f(first,2n)) !== key(signed(at)) ||
            key(f(e,2n)) !== key(signed(at)) || seq(e) !== ids.at(-1)!+offset)
            throw Error('Changed observation or sequence');
        links.set(ids[0],l);
    }
    if (pending.some(a=>a.length)) throw Error('Missing terminal');
    let high = -1n;
    const orderCheck:(Order & { ordinal:number })[] = [];
    tasks.sort((a,b)=>before(a,b) ? -1 : before(b,a) ? 1 : 0);
    for (const t of tasks) {
        if (t.high !== undefined) { if (high < t.high) high = t.high; continue; }
        const a = t.first!, l = links.get(a)!;
        if (bounds(block,l).route.steps.length === 4) {
            triples++;
            l.middle = middleId(a,high,marks.get(a)?.values[2],fix);
        } else pairs++;
        const { route,ids,offset } = bounds(block,l);
        high = ids[1];
        for (let j=0;j<ids.length-1;j++) {
            const x = ids[j], y = ids[j+1];
            if (x >= y || kept.has(x) || j && seen.has(x)) throw Error('Duplicate or reversed allocation');
            seen.add(x);
            if (original) {
                const m = marks.get(x);
                if (!m || m.values[1] !== x+offset || m.values[2] !== y || m.values[3] !== y+offset)
                    throw Error('Broken allocation chain');
                orderCheck.push({ phase:route.steps[j].phase,sequence:x+offset,ordinal:m.ordinal });
                marks.delete(x);
            }
        }
    }
    if (marks.size || original && merge(trace,orderCheck).some((x,i)=>typeof x !== 'number' && x.ordinal !== i))
        throw Error('Unmatched mark or changed order');
    return { links,cost:{ retained:trace.length,children,tasks:tasks.length,pairs,triples,fix:fix.length,
        marks:2*pairs+3*triples,indexFields:4*pairs+5*triples } };
}
