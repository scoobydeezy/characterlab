import { vi } from 'vitest';
import type { CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { dataKey as key } from '../../campaign2/canonicalData';
import { compareEvents,SchedulerContractError,SCHEDULABLE_ORDERING_PHASES,type ScheduledEvent as Event } from '../../substrate/scheduler';
import { scheduledEventValue } from '../../substrate/persistence';
import * as route from './observationRoutes';
import { selectPass } from './observationPass';
import { start,type Binding,type Owners } from './directBinding';
import * as delivery from './directDelivery';
import { position,span,visits } from './rangeMath';

export const version = 'characterlab/orderedRange/1', decoder = 'orderedRangeDecoder/1';
type Slot = route.Slot;
type Delivery = ReturnType<typeof delivery.meter>;
type Grant = { root:string; owner:Binding; route:Slot['route']; decode(e:Event,child:Event):V };
type Issue = (owner:Binding,s:Slot,e:Event,log:Delivery)=>Grant;
type Step = { queue:Event[]; ids:{nextEventId:bigint;nextEventSequence:bigint}; budget:bigint;
    locate(e:Event,limit?:boolean):void; validate():void; record(e:Event,child:Event,row:V):void };
type Agenda = ReturnType<typeof route.passages>;
export const counts = (at:bigint)=>({ at:Number(at),lengths:[] as number[],inspected:0,moves:0,
    headChecks:0,allocations:0,validations:0,scalar:0,rows:0,sorts:0 });
type Counts = ReturnType<typeof counts>;
const ownerFor = (owners:Owners,lane:Slot['route']['lane']) =>
    owners.get(lane === 'current' || lane === 'consequence' ? 'reward' : lane);
function transfer(g:Grant,e:Event) {
    const target = key(scheduledEventValue(e)), pending = g.owner.pending;
    if (pending.has(target) || !pending.delete(g.root)) throw Error('Invalid endpoint transfer');
    if (pending instanceof Map) pending.set(target,structuredClone(e));
    else pending.add(target);
}

// Bind to the existing instant, including its original first-child
// checks. No branch consults a trace, scenario or saved comparison.
export function ranges(agenda:Agenda,at:Event['dueAt'],m:route.Meter,owners:Owners,d:Delivery,c:Counts) {
    const { waiting } = agenda as Agenda & {waiting:Slot[]};
    const { issue } = delivery as unknown as { issue:Issue };
    if (!waiting || !issue) throw Error('Use the isolated range collection config');
    const grants = new WeakMap<Slot,Grant>();
    const excluded = new Set(route.routes.filter(r=>!ownerFor(owners,r.lane)).map(r=>r.source));
    return { ...agenda,
        offer(parent:Event,e:Event) {
            if (excluded.size && (parent.phase === 10n || parent.phase === 120n) &&
                excluded.has(key(parent.eventTypeId))) return false;
            return agenda.offer(parent,e);
        },
        take() { c.scalar++; return agenda.take(); },
        jump(io:Step) {
            const { n,length,exhausted,inspected } = span(waiting,at,io.queue[0],io.budget);
            const base = { nextEventId:io.ids.nextEventId,nextEventSequence:io.ids.nextEventSequence };
            const rows:{ s:Slot; grant:Grant; count:number; next:Event }[] = [];
            c.inspected += inspected;
            c.lengths.push(length);
            // Every admission that can fail is a first visit, in FIFO
            // order. A zero remaining budget takes priority over it.
            for (let i=0;i<Math.min(length,n);i++) {
                const s = waiting[i], owner = ownerFor(owners,s.route.lane)!;
                const e = position(s,i,n,0,at,base);
                io.locate(e);
                const grant = grants.get(s) ?? issue(owner,s,e,d);
                if (grant.owner !== owner || grant.route !== s.route) throw Error('Foreign grant');
                if (i === 0) { io.validate(); c.validations++; }
                const count = visits(n,length,i);
                rows.push({ s,grant,count,next:position(s,i,n,count,at,base) });
            }
            if (length) {
                io.ids.nextEventId += BigInt(length);
                io.ids.nextEventSequence += BigInt(length);
                c.allocations++;
            }

            // Research decoder only. The range size, final slots and both
            // allocator advances above require no per-position execution.
            // No queue operation, owner callback or state read in this loop.
            for (let rank=0;rank<length;rank++) {
                const i = rank%n, j = Math.floor(rank/n), { s,grant } = rows[i];
                const e = position(s,i,n,j,at,base), child = position(s,i,n,j+1,at,base);
                io.locate(e);
                io.record(e,child,grant.decode(e,child));
                c.rows++;
            }
            if (exhausted) {
                const i = length%n;
                io.locate(position(waiting[i],i,n,Math.floor(length/n),at,base),true);
                throw new SchedulerContractError('CASCADE_LIMIT_EXCEEDED','same-instant settlement exceeded its configured work ceiling');
            }

            // Retire completed slots, then rotate the remaining prefix
            // by its final execution rank. Existing peers win all ties.
            const remaining:Slot[] = [], cut = length<n ? 0 : length%n;
            let sort = false;
            for (let k=0;k<rows.length;k++) {
                const r = rows[(k+cut)%rows.length];
                const { s,next,grant,count } = r;
                m[s.route.lane] += count;
                d[s.route.lane] += count;
                c.moves++;
                if (s.index+count === s.route.steps.length-1) {
                    transfer(grant,next);
                    d.transferred++;
                    io.queue.push(next);
                    sort = true;
                } else {
                    const future = { ...s,index:s.index+count,id:next.eventId,seq:next.eventSequence,
                        parent:next.causalParentEventIds[0] };
                    grants.set(future,grant);
                    remaining.push(future);
                }
            }
            if (sort) { io.queue.sort(compareEvents); c.sorts++; }
            waiting.splice(0,rows.length);
            waiting.push(...remaining);
            m.positions += length;
        }
    };
}

export function selectRange(mode:typeof version,through:number) {
    if (mode !== version) throw Error('Unknown range profile');
    for (const r of route.routes) for (const [i,s] of r.steps.entries()) {
        if (s.phase !== r.start+BigInt(i) || !SCHEDULABLE_ORDERING_PHASES.some(p=>p===s.phase) ||
            s.phase >= 140n) throw Error('Route requires scalar scheduling');
    }
    const owners:Owners = new Map(), frames:Counts[] = [], delivered:Delivery[] = [];
    const base = selectPass(route.version,through), original = route.passages;
    vi.spyOn(route,'passages').mockImplementation((at,handlers,work)=>{
        const c = counts(at), d = delivery.meter(at);
        frames.push(c);
        delivered.push(d);
        return ranges(original(at,handlers,work),at,work,owners,d,c);
    });
    const close = start(owners);
    return { ...base,close,drain() {
        const prior = base.drain(), blocks = frames.splice(0), logs = delivered.splice(0);
        if (prior.passes.length !== blocks.length) throw Error('Unmeasured range');
        blocks.forEach((b,i)=>{ b.headChecks = prior.passes[i].checks; });
        return { ...prior,blocks,delivery:logs };
    } };
}
