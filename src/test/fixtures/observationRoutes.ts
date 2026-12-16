import { dataKey as key } from '../../campaign2/canonicalData';
import { list,type CanonicalValue as V,type TypedIdentifierValue as Id } from '../../substrate/canonicalEncoding';
import type { ScheduledEvent as Event,EventHandler } from '../../substrate/scheduler';
import type { AuthoritativeState as State } from '../../substrate/state';
import { bodyId,BODY_SAMPLE } from '../../assembled/bodyIdentifiers';
import { PERSON_SOURCE } from '../../assembled/personInference';
import { REWARD_SOURCE } from '../../assembled/rewardExperience';
import { SLEEP_SOURCE } from '../../assembled/sleepControl';
import { SOCIAL_STAGES } from '../../assembled/social';

export const version = 'characterlab/observationPass/1',decoder = 'observationPassDecoder/1';
const id = (name:string) => bodyId(1001,'event/assembled-'+name);
const empty = key(list([])), social = key(SOCIAL_STAGES[0]);
function line(lane:'body'|'person'|'sleep'|'current'|'consequence',source:Id,start:number,names:string[]) {
    return { lane,source:key(source),start:BigInt(start),steps:names.map((n,i) =>
        ({ type:id(n),code:key(id(n)),phase:BigInt(start+i) })) };
}
// The last entry is the real consumer. In particular, classification
// can acquire context in body and recognition can change in social.
export const routes = [
    line('body',BODY_SAMPLE,11,['body-tracking','body-binding','body-classification']),
    line('person',PERSON_SOURCE,11,['person-tracking','person-binding','person-classification','person-freeze']),
    line('sleep',SLEEP_SOURCE,11,[11,12,13,14].map(p => 'sleep-'+p)),
    line('current',REWARD_SOURCE,11,[11,12,13,14].map(p => 'reward-'+p)),
    line('consequence',id('reward-120'),121,[121,122,123,124].map(p => 'reward-'+p))
];
export function work(at:bigint) {
    return { at:Number(at), ordinary:0,passes:0,slots:0,peak:0,positions:0,checks:0,sourceChecks:0,
        breaks:0,longest:0,social:0,body:0,person:0,current:0,consequence:0,sleep:0,bindings:0 };
}
export type Meter = ReturnType<typeof work>;
type Route = typeof routes[number] & { calls:EventHandler<State>[] };
export type Slot = { route:Route; index:number; payload:V; parent:bigint; seq:bigint; id:bigint };

// Only one instant is active. At phase p all new slots target p+1
// and are assigned increasing sequences, so the waiting order is FIFO.
// A slot carries one observation until its endpoint rejoins the agenda.
export function passages(at:Event['dueAt'],handlers:ReadonlyMap<string,EventHandler<State>>,m:Meter) {
    const admitted = new Map<string,Route>(), waiting:Slot[] = [];
    for (const r of routes) {
        if (!handlers.has(r.source) || !r.steps.every(s => handlers.has(s.code))) continue;
        admitted.set(r.source,{ ...r,calls:r.steps.slice(0,-1).map(s => handlers.get(s.code)!) });
        m.bindings += r.steps.length-1;
    }
    function enqueue(s:Slot) {
        waiting.push(s);
        m.peak = Math.max(m.peak,waiting.length);
    }
    function check(e:Event,r:Route,i:number,parent:Event) {
        const step = r.steps[i];
        if (!step || e.phase !== step.phase || key(e.eventTypeId) !== step.code || e.dueAt !== at ||
            e.causalParentEventIds.length !== 1 || e.causalParentEventIds[0] !== parent.eventId ||
            e.eventSequence <= parent.eventSequence || key(e.dependencies) !== empty)
            throw Error('Observation transfer mismatch');
    }
    return {
        // Only generated first stages, never scheduled user inputs.
        offer(parent:Event,e:Event) {
            if (parent.phase !== 10n && parent.phase !== 120n) return false;
            m.sourceChecks++;
            const r = admitted.get(key(parent.eventTypeId));
            if (!r || key(e.eventTypeId) !== r.steps[0].code || parent.phase+1n !== r.start) return false;
            check(e,r,0,parent);
            enqueue({ route:r,index:0,payload:e.payload,parent:parent.eventId,seq:e.eventSequence,id:e.eventId });
            m.slots++;
            return true;
        },
        ready(other?:Event) {
            if (!waiting.length) return false;
            m.checks++;
            const s = waiting[0], p = s.route.steps[s.index].phase;
            return !other || other.dueAt > at || p < other.phase || p === other.phase && s.seq < other.eventSequence;
        },
        take() {
            const s = waiting.shift()!, step = s.route.steps[s.index];
            const e:Event = { dueAt:at,eventId:s.id,eventSequence:s.seq,phase:step.phase,
                eventTypeId:step.type,payload:s.payload,dependencies:list([]),causalParentEventIds:[s.parent] };
            m[s.route.lane]++;
            m.positions++;
            return { s,e,call:s.route.calls[s.index] };
        },
        advance(s:Slot,parent:Event,e:Event) {
            check(e,s.route,s.index+1,parent);
            if (key(s.payload) !== key(e.payload)) throw Error('Changed observation');
            if (++s.index === s.route.steps.length-1) return false;
            s.id = e.eventId;
            s.seq = e.eventSequence;
            s.parent = parent.eventId;
            enqueue(s);
            return true;
        },
        ordinary(e:Event) {
            m.ordinary++;
            if (key(e.eventTypeId) === social) m.social++;
        },
        pending:() => waiting.length
    };
}
