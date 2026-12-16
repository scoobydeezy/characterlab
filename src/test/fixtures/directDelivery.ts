import { vi } from 'vitest';
import { list,signed,type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { scheduledEventValue } from '../../substrate/persistence';
import { traceRecordValue } from '../../substrate/trace';
import { SchedulerContractError,type EventHandler,type ScheduledEvent as Event } from '../../substrate/scheduler';
import type { AuthoritativeState as State } from '../../substrate/state';
import { dataKey as key,dataField as field,dataRecord as record,dataItems as items,dataText as txt,
    dataUnsigned as uint,dataIdentity as id } from '../../campaign2/canonicalData';
import { BODY_OBSERVER,bodyId } from '../../assembled/bodyIdentifiers';
import { REWARD_SAMPLE,INFORMATION_SAMPLE } from '../../assembled/rewardExperience';
import { HARM_SAMPLE } from '../../assembled/harm';
import { SLEEP_SAMPLE } from '../../assembled/sleepControl';
import { start,type Owners,type Binding } from './directBinding';
import { selectPass } from './observationPass';
import * as route from './observationRoutes';

export const version = 'characterlab/directDelivery/2',decoder = 'directDeliveryDecoder/1';
type Slot = route.Slot;
const rows = (v:V) => items(v,'list');
const fingerprint = (e:Event) => key(scheduledEventValue(e));
const same = (a:V,b:V) => key(a) === key(b);
const empty = list([]);
const meter = (at:bigint) => ({ at:Number(at),issued:0,transferred:0,decoded:0,validated:0,
    reports:0,body:0,person:0,sleep:0,current:0,consequence:0,ordinary:0 });
type Meter = ReturnType<typeof meter>;

// Only the producer can have registered the first scheduled child.
// Read the immutable observation once. Real freeze, classification,
// access, context joins and learning still run at their original turns.
function describe(owner:Binding,s:Slot,first:Event,m:Meter) {
    const { info } = owner, { lane } = s.route;
    const payload = info.sealed ? info.sealed() : first.payload;
    if (payload === undefined || info.sealed && !same(first.payload,empty)) throw Error('Invalid sleep seal');
    const subjects = [id(info.holder),lane === 'person' ? id(info.target!) : BODY_OBSERVER];
    const sources:ReturnType<typeof id>[] = [];
    let name:string;
    if (lane === 'body') {
        const sample = field(record(payload,482n),2n);
        const present = typeof sample !== 'boolean' && sample.kind === 'record' && sample.schema.typeId === 461n;
        sources.push(id(field(record(sample,present ? 461n : 463n),1n)));
        name = 'body';
        m.validated++;
    } else if (lane === 'person') {
        name = 'person-inference';
    } else {
        const pair = rows(payload), sample = rows(pair[0]), tag = txt(sample[0]);
        if (pair.length !== 2 || !same(sample[2],info.holder) || !same(sample[3],signed(first.dueAt)))
            throw Error('Wrong holder or instant');
        uint(pair[1]);
        if (lane === 'sleep') {
            if (tag !== SLEEP_SAMPLE || sample.length !== 5) throw Error('Wrong sleep observation');
            name = 'sleep';
            sources.push(id(sample[1]));
        } else {
            const current = lane === 'current', report = tag === INFORMATION_SAMPLE;
            if (txt(sample[5]) !== (current ? 'Current' : 'Consequence') ||
                !(tag === REWARD_SAMPLE && sample.length === 6 ||
                !current && tag === HARM_SAMPLE && sample.length === 7 ||
                current && report && sample.length === 7)) throw Error('Wrong reward lane');
            if (report) { id(sample[6]); m.reports++; }
            name = 'reward-experience';
        }
        if (!info.sealed) m.validated++;
    }
    const seamId = bodyId(1036,'seam/assembled-'+name);
    return (event:Event,child:Event) => {
        m.decoded++;
        return traceRecordValue({ traceSchemaVersion:'trace/0.2-candidate',modelIdentity:info.model,
            runIdentity:info.run,seamId,seamVersion:info.version,event:{ ...event,payload },
            recordKind:event.eventTypeId,subjectIds:subjects,sourceRecordIds:sources,
            registeredReadDomain:[],actualReadRecords:[],inputProjection:payload,outputProjection:empty,
            randomDrawRecords:[],quantizationOperations:[],statePatch:{ operations:[] },
            structuralMutationDiffs:[],emittedEvents:[{ ...child,payload }],invariantResults:[] });
    };
}

// No preallocation. W4 orders the positions, authenticates each actual
// child and enforces the original budget. Replace only the owner calls.
// Each slot has a separate right, even for matching observation values.
function issue(owner:Binding,s:Slot,e:Event,m:Meter) {
    const { pending } = owner, root = fingerprint(e);
    if (s.index !== 0 || !pending.has(root)) throw new SchedulerContractError('INPUT_NOT_ADMITTED','Unbound first child');
    const decode = describe(owner,s,e,m);
    m.issued++;
    return { owner,root,decode,route:s.route,index:0,allocated:undefined as Event|undefined };
}
export function direct(agenda:ReturnType<typeof route.passages>,owners:Owners,m:Meter) {
    const tickets = new WeakMap<Slot,ReturnType<typeof issue>>();
    return { ...agenda,take() {
        const entry = agenda.take(), { s,e } = entry, { lane,steps } = s.route;
        const owner = owners.get(lane === 'current' || lane === 'consequence' ? 'reward' : lane);
        if (!owner) { m.ordinary++; return entry; }
        const next = steps[s.index+1];
        let used = false;
        const call:EventHandler<State> = ({ state }) => {
            if (used) throw Error('Duplicate position');
            // The scheduler must select this event and check its work
            // limit before a missing authorization can fail the turn.
            const ticket = tickets.get(s) ?? issue(owner,s,e,m);
            if (ticket.owner !== owner || ticket.route !== s.route || ticket.index !== s.index) throw Error('Out of order delivery');
            tickets.set(s,ticket);
            used = true;
            m[lane]++;
            return { nextState:state,outputs:[],traceContributions:[],
                emittedEvents:[{ phase:next.phase,dueAt:e.dueAt,eventTypeId:next.type,payload:e.payload,dependencies:empty }],
                traceFactory:children => {
                    if (!used || children.length !== 1 || ticket.index !== s.index) throw Error('Invalid allocation');
                    ticket.index++;
                    ticket.allocated = children[0];
                    return [ticket.decode(e,children[0])];
                } };
        };
        return { s,e,call };
    },advance(s:Slot,parent:Event,child:Event) {
        const ticket = tickets.get(s);
        if (ticket && (ticket.route !== s.route || ticket.allocated?.eventId !== child.eventId ||
            ticket.allocated.eventSequence !== child.eventSequence || ticket.index !== s.index+1 || parent.eventId !== s.id || parent.eventSequence !== s.seq ||
            parent.phase !== s.route.steps[s.index].phase || !same(parent.eventTypeId,s.route.steps[s.index].type) ||
            parent.dueAt !== child.dueAt || child.eventId <= parent.eventId))
            throw Error('Out of order delivery');
        const more = agenda.advance(s,parent,child);
        if (!ticket || more) return more;
        const { pending } = ticket.owner, end = fingerprint(child);
        if (pending.has(end) || !pending.delete(ticket.root)) throw Error('Invalid endpoint transfer');
        if (pending instanceof Map) pending.set(end,structuredClone(child));
        else pending.add(end);
        tickets.delete(s);
        m.transferred++;
        return false;
    } };
}

export function selectDirect(mode:typeof version,through:number) {
    if (mode !== version) throw Error('Unknown direct delivery profile');
    const owners:Owners = new Map(), frames:Meter[] = [];
    const base = selectPass(route.version,through), original = route.passages;
    vi.spyOn(route,'passages').mockImplementation((at,handlers,work)=>{
        const m = meter(at);
        frames.push(m);
        return direct(original(at,handlers,work),owners,m);
    });
    const close = start(owners);
    return { ...base,close,drain() {
        const previous = base.drain(), delivery = frames.splice(0);
        if (delivery.length !== previous.passes.length || delivery.some((x,i) =>
            x.at !== previous.passes[i].at || x.issued !== x.transferred ||
            x.decoded + x.ordinary !== previous.passes[i].positions)) throw Error('Unfinished delivery');
        return { ...previous,delivery };
    } };
}
export { meter };
