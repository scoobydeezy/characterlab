import { canonicalEncode, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { dataKey } from '../../campaign2/canonicalData';
import { compareEvents, type DeterministicScheduler, type EventHandler, type ScheduledEvent,
    type SchedulerConfiguration, type SettlementResult } from '../../substrate/scheduler';
import { simInstant } from '../../substrate/time';
import type { AuthoritativeState as State } from '../../substrate/state';
import { BODY_SAMPLE, BODY_SELECTION, bodyId } from '../../assembled/bodyIdentifiers';
import { POSITION_SOURCE, POSITION_STAGES } from '../../assembled/positionPerception';
import { POSITION_SELECT } from '../../assembled/memory';
import { SOCIAL_SOURCE, SOCIAL_OBSERVE, SOCIAL_STAGES } from '../../assembled/social';
import { PRIORITY_DISPLAY, PRIORITY_OBSERVE, PRIORITY_EVIDENCE } from '../../assembled/priority';
import { DISPLAY, OBSERVE, EVIDENCE } from '../../assembled/strategy';
import type { Agenda, Calendar } from './minimumCalendar';
import { expand, pack } from './minimumState';

type Config = SchedulerConfiguration<State>;
type Factory = typeof DeterministicScheduler;
type Step = { phase: bigint; type: string };
const chains = new Map<string,{ name:string; steps:Step[] }>();
function line(name:string, phases:number[], types:V[]) {
    chains.set(dataKey(types[0]),{ name, steps:types.map((v,i) => ({ type:dataKey(v), phase:BigInt(phases[i]) })) });
}
line('body',[10,11,12,13,14,20],[BODY_SAMPLE,...['tracking','binding','classification','freeze']
    .map(n => bodyId(1001,'event/assembled-body-'+n)),BODY_SELECTION]);
line('position',[10,11,12,14,20],[POSITION_SOURCE,...POSITION_STAGES,POSITION_SELECT]);
line('social',[110,120,121,122,123,124],[SOCIAL_SOURCE,SOCIAL_OBSERVE,...SOCIAL_STAGES]);
line('priority',[10,20,130],[PRIORITY_DISPLAY,PRIORITY_OBSERVE,PRIORITY_EVIDENCE]);
line('strategy',[30,120,130],[DISPLAY,OBSERVE,EVIDENCE]);

// Only the first source can reserve the next child identities. An already
// queued event at an equal phase precedes a freshly generated child.
export function prefix(queue: readonly ScheduledEvent[], handlers: Config['handlers'], limit: bigint) {
    const [event,other] = queue;
    if (!event) return;
    const line = chains.get(dataKey(event.eventTypeId));
    if (!line || event.phase !== line.steps[0].phase) return;
    const steps: Step[] = [];
    for (const step of line.steps) {
        if (!handlers.has(step.type) || other?.dueAt === event.dueAt && other.phase <= step.phase) break;
        steps.push(step);
    }
    if (steps.length > 1 && BigInt(steps.length) <= limit) return { name:line.name, steps };
}

// Replace a proven contiguous prefix by one dispatch. Only the last step
// can emit work back to the queue. Its real identity is reserved so the
// scheduler attaches the correct causal parent to all subsequent work.
// This is a fixed sequence of calls inside the original transaction.
export function combine(c: Config, planned: NonNullable<ReturnType<typeof prefix>>, logical: ScheduledEvent[]) {
    const [source,...rest] = c.initialQueue!, a = c.initialAllocators!;
    const { steps } = planned, reserved = BigInt(steps.length - 1);
    const batch = { ...source, eventId:a.nextEventId+reserved-1n, eventSequence:a.nextEventSequence+reserved-1n };
    const handlers = new Map(c.handlers);
    const execute: EventHandler<State> = async ctx => {
        if (ctx.event.eventId !== batch.eventId) return c.handlers.get(steps[0].type)!(ctx);
        const trace: V[] = [], outputs: V[] = [];
        let event = source, state = ctx.state;
        for (const [i,step] of steps.entries()) {
            logical.push(event);
            const r = await c.handlers.get(step.type)!({ ...ctx, state, event });
            outputs.push(...r.outputs);
            if (i === steps.length - 1) {
                return { ...r, outputs, traceFactory:children =>
                    [...trace,...(r.traceFactory ? r.traceFactory(children) : r.traceContributions)] };
            }
            c.stateAdapter.validate(r.nextState);
            const [e] = r.emittedEvents, next = steps[i+1];
            if (r.emittedEvents.length !== 1 || e.dueAt !== source.dueAt || e.phase !== next.phase ||
                dataKey(e.eventTypeId) !== next.type || e.additionalCausalParentEventIds?.length)
                throw Error('Nonlinear observation prefix');
            c.adaptationSettlement?.validateRuntimeEmission(e);
            canonicalEncode(e.payload);
            canonicalEncode(e.dependencies);
            const child: ScheduledEvent = { ...e, eventId:a.nextEventId+BigInt(i),
                eventSequence:a.nextEventSequence+BigInt(i), causalParentEventIds:[event.eventId] };
            trace.push(...(r.traceFactory ? r.traceFactory([structuredClone(child)]) : r.traceContributions));
            event = structuredClone(child);
            state = c.stateAdapter.clone(r.nextState);
        }
        throw Error('Empty observation prefix');
    };
    handlers.set(steps[0].type, execute);
    return { ...c, handlers, initialQueue:[batch,...rest],
        initialAllocators:{ ...a, nextEventId:a.nextEventId+reserved, nextEventSequence:a.nextEventSequence+reserved },
        maxSettlementWorkPerSimulationInstant:c.maxSettlementWorkPerSimulationInstant-reserved };
}

export type Sample = { at:number; lane:string; joined:number; dispatches:number; logical:number;
    from:number; queue:number; state:ReturnType<typeof pack>['cost']; decoded:number;
    calendar:{ bound:number; cursor:number; pending:number; scheduled:number; wake:number|null } };

// H3 constructs a new holder after each commit. Only the compact packet
// stays between settlements. No history or prior expanded state is passed
// to the next activation. Snapshot decoding cannot advance time.
export function compact(Original: Factory, c: Config, samples: Sample[], book: Calendar) {
    const { initialState, initialQueue, ...config } = c;
    const { packet, cost } = pack(initialState);
    const queue = [...(initialQueue ?? [])].sort(compareEvents);
    const clock = config.initialClock ?? simInstant(0n);
    const allocators = config.initialAllocators!;
    const last = samples.at(-1);
    const agenda = book.pack(queue,clock);
    const wake = book.wake(agenda);
    if (last) {
        last.state = cost;
        last.calendar = { bound:book.bound, cursor:agenda.cursor, pending:agenda.pending.length,
            scheduled:book.bound-agenda.cursor, wake:wake === undefined ? null : Number(wake) };
    }
    return dormant(Original,config,packet,clock,allocators,samples,book,agenda);
}

function dormant(Original: Factory, config: Omit<Config,'initialState'>, packet: ReturnType<typeof pack>['packet'],
    clock: ReturnType<typeof simInstant>, allocators: NonNullable<Config['initialAllocators']>, samples:Sample[],
    book:Calendar, agenda:Agenda) {
    let live: DeterministicScheduler<State> | undefined;
    return {
        get isSettling() { return live?.isSettling ?? false; },
        get status() { return live?.status ?? 'Active'; },
        get failureDiagnostic() { return live?.failureDiagnostic; },
        exportQuiescentSnapshot() {
            return live?.status === 'Active' ? live.exportQuiescentSnapshot() : { state:expand(packet), clock,
                allocators:{ ...allocators }, queue:structuredClone(book.decode(agenda)), committedTrace:[], outputs:[], status:live?.status ?? 'Active' };
        },
        async settleNextInstant(): Promise<SettlementResult<State> | undefined> {
            if (book.wake(agenda) === undefined) return;
            const queue = book.decode(agenda);
            if (live) throw Error('Activation reused');
            const state = expand(packet);
            const c = { ...config, initialQueue:queue, initialState:state };
            const planned = prefix(queue,c.handlers,c.maxSettlementWorkPerSimulationInstant);
            const logical: ScheduledEvent[] = [];
            live = new Original(planned ? combine(c,planned,logical) : c);
            const settled = await live.settleNextInstant();
            if (!settled) throw Error('Missing scheduled activation');
            const events = planned ? [...logical,...settled.executedEvents.slice(1)] : settled.executedEvents;
            samples.push({ at:Number(settled.dueAt), from:Number(clock), queue:queue.length,
                lane:planned?.name ?? 'full', joined:logical.length, dispatches:settled.executedEvents.length,
                logical:events.length, decoded:packet.length, state:undefined!, calendar:undefined! });
            return { ...settled, executedEvents:events };
        }
    };
}
