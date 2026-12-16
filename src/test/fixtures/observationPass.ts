import { vi } from 'vitest';
import { canonicalEncode as encode,type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { dataKey as key } from '../../campaign2/canonicalData';
import { compareEvents,validateSchedulerContinuation,SCHEDULABLE_ORDERING_PHASES,SchedulerContractError as Failure,
    type ScheduledEvent as Event,type SchedulerConfiguration,type SchedulerSnapshot,type FailureDiagnostic,
    type EventHandler,type TransitionResult,type SettlementResult,type SchedulerFailureCode } from '../../substrate/scheduler';
import type { AuthoritativeState as State } from '../../substrate/state';
import { simInstant } from '../../substrate/time';
import * as schedule from './minimumSchedule';
import { selectAnswers,version as previous } from './selectiveAnswers';
import { passages,work,version,type Meter,type Slot } from './observationRoutes';

type Config = SchedulerConfiguration<State>;
const message = (error:unknown) => error instanceof Error ? error.message : String(error);
function checked(code:SchedulerFailureCode,fn:()=>void) {
    try { fn(); } catch (err) {
        if (err instanceof Failure && err.code === 'TRANSITION_INGRESS_VIOLATION') throw err;
        throw new Failure(code,message(err));
    }
}
function chain(e:Event,history:Event[]) {
    const parents = new Map(history.map(x => [x.eventId,x.causalParentEventIds])), seen = new Set<bigint>();
    function visit(id:bigint) {
        if (seen.has(id)) return;
        for (const parent of parents.get(id) ?? []) visit(parent);
        seen.add(id);
    }
    visit(e.eventId);
    return [...seen];
}

// One-shot transaction for MVC2's expanded instant. Only the agenda
// changes. The ordinary owners still authenticate the generated child,
// execute at its original position, and bind its history before moving on.
export function instant(c:Config,measure:(m:Meter)=>void) {
    const { stateAdapter:adapter,adaptationSettlement:barrier,handlers } = c;
    if (!c.initialQueue?.length || !c.initialAllocators || c.initialOutputs?.length ||
        c.initialCommittedTrace?.length || c.maxSettlementWorkPerSimulationInstant < 1n ||
        barrier && barrier.version !== 'adaptation-settlement/0.2-candidate') throw Error('Invalid pass boundary');
    const base:SchedulerSnapshot<State> = { state:adapter.clone(c.initialState),queue:[...c.initialQueue].sort(compareEvents),
        clock:c.initialClock ?? simInstant(0n),allocators:{ ...c.initialAllocators },committedTrace:[],outputs:[],status:'Active' };
    adapter.validate(base.state);
    validateSchedulerContinuation(base.clock,base.allocators,base.queue);
    let committed = base, busy = false, failure:FailureDiagnostic|undefined;
    return {
        get isSettling() { return busy; },
        get status() { return failure ? 'Failed' : 'Active'; },
        get failureDiagnostic() { return structuredClone(failure); },
        exportQuiescentSnapshot():SchedulerSnapshot<State> {
            if (busy) throw Error('Mid-pass read');
            const { state,...header } = committed;
            return { ...structuredClone(header),state:adapter.clone(state),status:failure ? 'Failed' : 'Active' };
        },
        async settleNextInstant():Promise<SettlementResult<State>> {
            if (busy || failure || committed !== base) throw new Failure('RUN_NOT_ACTIVE','Spent transaction');
            const queue = structuredClone([...base.queue]), at = queue[0].dueAt, ids = { ...base.allocators };
            const m = work(at), lanes = passages(at,handlers,m), done:Event[] = [], trace:V[] = [], outputs:V[] = [];
            let state = adapter.clone(base.state), current:Event|undefined, candidate:V|undefined;
            let batch:ReturnType<NonNullable<typeof barrier>['prepare']>|undefined, remaining = 0;
            function append(rows:readonly V[],to:V[]) {
                for (const row of rows) { encode(row); to.push(structuredClone(row)); }
            }
            async function execute(e:Event,call:EventHandler<State>|undefined,slot?:Slot) {
                current = e;
                if (BigInt(done.length) >= c.maxSettlementWorkPerSimulationInstant)
                    throw new Failure('CASCADE_LIMIT_EXCEEDED','same-instant settlement exceeded its configured work ceiling');
                candidate = undefined;
                if (!call) throw new Failure('UNKNOWN_EVENT_TYPE','scheduled event type has no registered handler');
                const input = adapter.clone(state), runtime = ids.nextRuntimeId;
                let result:TransitionResult<State>;
                try {
                    result = await call({ state:input,event:structuredClone(e),instant:at,allocateRuntimeId:()=>ids.nextRuntimeId++ });
                } catch (err) {
                    if (err instanceof Failure) candidate = err.candidateTransitionData;
                    throw err;
                }
                candidate = result.failureContext;
                checked('STATE_VALIDATION_FAILURE',()=>adapter.validate(result.nextState));
                if (slot && (result.nextState !== input || result.outputs.length || result.emittedEvents.length !== 1 ||
                    runtime !== ids.nextRuntimeId)) throw Error('Non-forwarding stage');
                if (batch && result.emittedEvents.length)
                    throw new Failure('ADAPTATION_STAGE_VIOLATION','automatic outputs are terminal');
                for (const x of result.emittedEvents) {
                    barrier?.validateRuntimeEmission(x);
                    simInstant(x.dueAt);
                    if (x.dueAt < at || x.dueAt === at && x.phase < e.phase)
                        throw new Failure('CAUSAL_ORDER_VIOLATION','Emission into the past');
                    if (!SCHEDULABLE_ORDERING_PHASES.some(p => p === x.phase)) throw new Failure('INVALID_EVENT','Bad phase');
                    encode(x.eventTypeId); encode(x.payload); encode(x.dependencies);
                    if (x.additionalCausalParentEventIds?.some(id => id < 0n || id >= ids.nextEventId))
                        throw new Failure('EVENT_VALIDATION_FAILURE','Unallocated parent');
                }
                const children:Event[] = result.emittedEvents.map(x => {
                    const { additionalCausalParentEventIds:parents = [],...body } = x;
                    return { ...structuredClone(body),eventId:ids.nextEventId++,eventSequence:ids.nextEventSequence++,
                        causalParentEventIds:[...new Set([e.eventId,...parents])].sort((a,b)=>a<b?-1:1) };
                });
                checked('TRACE_VALIDATION_FAILURE',()=>{
                    append(result.traceFactory ? result.traceFactory(structuredClone(children)) : result.traceContributions,trace);
                    append(result.outputs,outputs);
                });
                state = adapter.clone(result.nextState);
                done.push(e);
                for (const child of children) {
                    if (slot ? lanes.advance(slot,e,child) : lanes.offer(e,child)) continue;
                    queue.push(child);
                }
                if (children.length && (!slot || slot.index === slot.route.steps.length-1)) queue.sort(compareEvents);
            }
            busy = true;
            try {
                barrier?.beforeInstant(adapter.clone(state),at);
                while (lanes.pending() || queue[0]?.dueAt === at) {
                    if (lanes.ready(queue[0])) {
                        m.passes++;
                        const start = m.positions;
                        do {
                            const { e,s,call } = lanes.take();
                            await execute(e,call,s);
                        } while (lanes.ready(queue[0]));
                        m.longest = Math.max(m.longest,m.positions-start);
                        if (lanes.pending()) m.breaks++;
                        continue;
                    }
                    current = queue[0];
                    if (barrier && current.phase === 140n && !batch && BigInt(done.length) < c.maxSettlementWorkPerSimulationInstant) {
                        const events = queue.filter(e => e.dueAt === at && e.phase === 140n);
                        remaining = events.length;
                        batch = barrier.prepare(structuredClone(events),adapter.clone(state),at);
                    }
                    const event = queue.shift()!;
                    lanes.ordinary(event);
                    await execute(event,batch ? batch.execute : handlers.get(key(event.eventTypeId)));
                    if (batch && --remaining === 0) {
                        state = adapter.clone(batch.finish());
                        checked('TRACE_VALIDATION_FAILURE',()=>append(batch!.finalizeTrace?.() ?? [],trace));
                        if (queue[0]?.dueAt === at || lanes.pending()) throw new Failure('ADAPTATION_STAGE_VIOLATION','Residual work');
                    }
                }
                checked('INVARIANT_FAILURE',()=>{ for (const invariant of c.invariants ?? []) invariant(state); });
                barrier?.beforeCommit(adapter.clone(state),at);
                measure(m);
                committed = { state,allocators:ids,clock:at,queue,committedTrace:trace,outputs,status:'Active' };
                return { dueAt:at,state:adapter.clone(state),executedEvents:structuredClone(done),
                    traceContributions:structuredClone(trace),outputs:structuredClone(outputs) };
            } catch (err) {
                const problem = err instanceof Failure ? err : new Failure('TRANSITION_FAILURE',message(err));
                failure = { code:problem.code,attemptedInstant:at,currentEventId:current?.eventId,
                    causalChain:current ? chain(current,[...base.queue,...done,current]) : [],
                    preInstantStateBytes:encode(adapter.canonicalValue(base.state)),candidateTransitionData:candidate,
                    message:problem.message };
                throw problem;
            } finally { barrier?.close(); busy = false; }
        }
    };
}

export function selectPass(mode:typeof version,through:number) {
    if (mode !== version) throw Error('Unknown observation profile');
    const frames:Meter[] = [], original = schedule.compact;
    function run(c:Config) { return instant(c,m=>frames.push(m)); }
    vi.spyOn(schedule,'compact').mockImplementation((_,c,steps,book)=>
        original(run as unknown as Parameters<typeof original>[0],c,steps,book));
    const base = selectAnswers(previous,through);
    return { ...base,drain() {
        const prior = base.drain(), passes = frames.splice(0);
        if (passes.length !== prior.steps.length || passes.some((m,i) => m.at !== prior.steps[i].at ||
            m.ordinary + m.positions !== prior.steps[i].dispatches)) throw Error('Incomplete logical event history');
        return { ...prior,passes };
    } };
}
