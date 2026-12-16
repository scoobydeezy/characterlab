import { expect } from 'vitest';
import { list,text,unsigned } from '../../substrate/canonicalEncoding';
import { simInstant } from '../../substrate/time';
import { AuthoritativeState as State } from '../../substrate/state';
import { DeterministicScheduler,SchedulerContractError,type SchedulerConfiguration,type EventHandler,
    type ScheduledEvent } from '../../substrate/scheduler';
import { BODY_SAMPLE } from '../../assembled/bodyIdentifiers';
import { SOCIAL_STAGES } from '../../assembled/social';
import { dataKey as key } from '../../campaign2/canonicalData';
import { instant } from './observationPass';
import { routes,type Meter } from './observationRoutes';

type Mode = 'ordered'|'limit'|'late'|'changed'|'wrongParent'|'effect';
async function control(reduced:boolean,mode:Mode) {
    const handlers = new Map<string,EventHandler<State>>(), [track,bind,join] = routes[0].steps;
    const at = simInstant(1n), payload = text('permitted'), dependencies = list([]);
    const root:ScheduledEvent = { dueAt:at,phase:10n,eventTypeId:BODY_SAMPLE,eventId:1n,eventSequence:5n,
        causalParentEventIds:[],payload,dependencies };
    const peer = SOCIAL_STAGES[0];
    const child = (eventTypeId:typeof peer,phase:bigint) => ({ dueAt:at,eventTypeId,phase,dependencies,payload });
    handlers.set(key(BODY_SAMPLE),({ state })=>({ nextState:state,outputs:[],traceContributions:[],
        emittedEvents:[child(track.type,11n),child(peer,11n),child(track.type,11n)] }));
    handlers.set(key(peer),({ state,allocateRuntimeId })=>({ nextState:state,outputs:[unsigned(allocateRuntimeId())],
        traceContributions:[],emittedEvents:[] }));
    handlers.set(track.code,({ state,event })=>({ nextState:state,outputs:[],traceContributions:[],
        emittedEvents:[{ ...child(bind.type,12n),payload:mode === 'changed' ? text('private') : event.payload,
            additionalCausalParentEventIds:mode === 'wrongParent' ? [1n] : [] }] }));
    handlers.set(bind.code,({ state,event })=>({ nextState:state,outputs:mode === 'effect' ? [payload] : [],
        traceContributions:[unsigned(event.eventId)],emittedEvents:[child(join.type,13n)] }));
    handlers.set(join.code,({ state,event })=>({ nextState:state,outputs:[unsigned(event.causalParentEventIds[0])],
        traceContributions:[],emittedEvents:[] }));
    let closed = 0, meter:Meter|undefined;
    const c:SchedulerConfiguration<State> = { initialState:new State([]),initialQueue:[root],handlers,
        initialAllocators:{ nextEventId:10n,nextEventSequence:20n,nextRuntimeId:40n },
        stateAdapter:{ clone:s=>new State(s.entries()),validate:s=>{ if (s.entries().length) throw Error('State change'); },
            canonicalValue:s=>s.canonicalValue() },
        maxSettlementWorkPerSimulationInstant:mode === 'limit' ? 5n : 10n,
        adaptationSettlement:{ version:'adaptation-settlement/0.2-candidate',beforeInstant(){},validateRuntimeEmission(){},
            prepare(){ throw Error('Unexpected learning'); },close(){ closed++; },
            beforeCommit(){ if (mode === 'late') throw new SchedulerContractError('INPUT_NOT_ADMITTED','abort'); } } };
    const sim = reduced ? instant(c,x=>{ meter = x; }) : new DeterministicScheduler(c);
    const snapshot = () => {
        const { state,...other } = sim.exportQuiescentSnapshot();
        return { ...other,state:key(state.canonicalValue()) };
    };
    const before = snapshot();
    if (mode === 'ordered') {
        const result = (await sim.settleNextInstant())!;
        expect(result.executedEvents.map(e=>Number(e.eventId))).toEqual([1,10,11,12,13,14,15,16]);
        expect(result.outputs).toEqual([unsigned(40),unsigned(13),unsigned(14)]);
        if (reduced) expect(meter).toMatchObject({ slots:2,passes:2,positions:4,breaks:1,social:1 });
        expect(closed).toBe(1);
        return { events:result.executedEvents,after:snapshot() };
    }
    await expect(sim.settleNextInstant()).rejects.toBeInstanceOf(SchedulerContractError);
    expect(snapshot()).toEqual({ ...before,status:'Failed' });
    expect(closed).toBe(1);
    expect(meter).toBeUndefined();
    const f = sim.failureDiagnostic!;
    return { code:f.code,at:Number(f.currentEventId),chain:f.causalChain.map(Number),message:f.message };
}
export async function controls() {
    expect(await control(true,'ordered')).toEqual(await control(false,'ordered'));
    const failures = [];
    for (const mode of ['limit','late','changed','wrongParent','effect'] as const) {
        const r = await control(true,mode);
        if (mode === 'limit' || mode === 'late') {
            expect(r).toEqual(await control(false,mode));
            expect(r.at).toBe(mode === 'limit' ? 14 : 16);
        } else expect(r.message).toBe(mode === 'effect' ? 'Non-forwarding stage' :
            mode === 'wrongParent' ? 'Observation transfer mismatch' : 'Changed observation');
        failures.push({ mode,...r });
    }
    return { order:[1,10,11,12,13,14,15,16],failures };
}
