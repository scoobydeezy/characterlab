import { list } from '../../substrate/canonicalEncoding';
import type { ScheduledEvent as Event } from '../../substrate/scheduler';
import type { Slot } from './observationRoutes';

type Clock = Event['dueAt'];
type Base = { nextEventId:bigint; nextEventSequence:bigint };
export const empty = list([]);

// FIFO sends a surviving slot to the tail at phase + 1. Until a
// consumer or a peer interrupts, slot i next runs at i, i+n, i+2n.
// A generated child always loses a phase tie to an existing peer.
export function span(slots:readonly Slot[],at:Clock,peer:Event|undefined,budget:bigint) {
    const n = slots.length;
    if (!n || budget < 0n) throw Error('Invalid range');
    let stop = Infinity, inspected = 0;
    for (let i=0; i<n && i<stop; i++) {
        const s = slots[i], steps = s.route.steps, p = steps[s.index].phase;
        inspected++;
        stop = Math.min(stop,i+n*(steps.length-1-s.index));
        if (peer?.dueAt === at) {
            const laps = peer.phase > p ? Number(peer.phase-p) :
                peer.phase === p && s.seq < peer.eventSequence ? 1 : 0;
            stop = Math.min(stop,i+n*laps);
        }
    }
    if (!Number.isSafeInteger(stop) || stop < 1) throw Error('Range called on a blocked slot');
    const exhausted = budget < BigInt(stop);
    return { n,inspected,exhausted,length:exhausted ? Number(budget) : stop };
}

export function visits(n:number,length:number,i:number) {
    return Math.floor((length+n-1-i)/n);
}

// One descriptor per participating observation. Visit zero already
// exists. Each later visit is the child allocated at its prior rank.
export function position(s:Slot,i:number,n:number,visit:number,at:Clock,base:Base):Event {
    const step = s.route.steps[s.index+visit];
    const offset = BigInt(i+(visit-1)*n);
    return { dueAt:at,phase:step.phase,eventTypeId:step.type,payload:s.payload,dependencies:empty,
        eventId:visit ? base.nextEventId+offset : s.id,
        eventSequence:visit ? base.nextEventSequence+offset : s.seq,
        causalParentEventIds:[visit === 0 ? s.parent : visit === 1 ? s.id : base.nextEventId+offset-BigInt(n)] };
}
