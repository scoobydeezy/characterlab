import { expect } from 'vitest';
import { list,text,unsigned } from '../../substrate/canonicalEncoding';
import { simInstant } from '../../substrate/time';
import type { ScheduledEvent } from '../../substrate/scheduler';
import { AuthoritativeState as State,type StatePatch } from '../../substrate/state';
import { ExactRational as Q } from '../../substrate/exactMath';
import { sid } from '../../assembled/skill';
import { createHorizonExecution } from '../../assembled/horizonExecution';
import { HORIZON,HORIZON_DISPLAY,withHorizonState } from '../../assembled/horizon';
import { answers,forecasts,onDemand } from './selectiveAnswers';
import { gate,meter } from './selectiveGate';

// Drive the real horizon reader, child binding, observation, evidence
// and authoritative learning on one task. No other owner participates.
function challenge(reduced:boolean,visible:boolean) {
    const task = text('A'), holder = sid(1027,'holder');
    const model = withHorizonState({ validateState(s:State) {
        if (s.entries().length) throw Error('Unexpected base entry');
    }, applyPatch(s:State,p:StatePatch) {
        if (p.operations.length || s.entries().length) throw Error('Unexpected base mutation');
        return { state:s,diffs:[] };
    } } satisfies Pick<Parameters<typeof withHorizonState>[0], 'validateState'|'applyPatch'> as unknown as Parameters<typeof withHorizonState>[0],[task]);
    let state = new State([]), nextId = 10n;
    const display:ScheduledEvent = { eventId:2n,eventSequence:2n,dueAt:simInstant(2n),phase:10n,
        eventTypeId:HORIZON_DISPLAY,causalParentEventIds:[],dependencies:list([]),
        payload:list([text(HORIZON),list([list([task,list([unsigned(4),true]),visible])])]) };
    const full = createHorizonExecution(holder,[task],model,[display],list([]),list([]));
    const log = answers(), f = forecasts(state,[task]);
    const reader = reduced ? onDemand('horizon',gate('horizon',full,[display],meter()),log,f) : full;
    const motive = (at:bigint) => ({ ...display,dueAt:simInstant(at),phase:60n,
        eventTypeId:sid(1001,'event/task-motive'),payload:list([]) });
    const evaluate = (at:bigint) => reader.evaluate(motive(at),state,task,Q.of(8n));
    const observations = [];
    for (const at of [1n,2n,3n,4n]) {
        reader.begin(at);
        let event = display;
        function context() { return { event,state,instant:event.dueAt,allocateRuntimeId:() => nextId++ }; }
        function advance() {
            const step = reader.execute(context());
            expect(step.emittedEvents).toHaveLength(1);
            const child = { ...step.emittedEvents[0],eventId:nextId,eventSequence:nextId++,causalParentEventIds:[event.eventId] };
            step.traceFactory([child]);
            event = child;
        }
        if (at === 2n) { advance(); advance(); }
        observations.push(evaluate(at));
        if (at === 1n) expect(() => evaluate(at)).toThrow();
        if (at === 2n) {
            advance();
            const stage = reader.prepare([event],state);
            stage.execute(context());
            state = stage.finish(state);
            stage.traces();
        }
        reader.prepareCommit();
        reader.close();
    }
    if (reduced) {
        expect(f.eligible()).toBe(false);
        expect(log.drain().map(x => [x.neutral,x.invalidated,x.fullForecast])).toEqual(
            [[1,0,0],[0,1,1],[0,0,1],[0,0,1]]);
    }
    expect(forecasts(state,[task]).eligible()).toBe(!visible);
    return observations;
}
export function controls() {
    expect(forecasts(new State([]),[text('A')],3).eligible()).toBe(false);
    for (const visible of [false,true]) {
        const result = challenge(true,visible);
        expect(result).toEqual(challenge(false,visible));
        expect(result.map(x => x.value)).toEqual([8n,8n,visible?2n:8n,8n].map(n => Q.of(n)));
        expect(result.map(x => x.read.presence)).toEqual([false,false,visible,visible]);
    }
    return { visible:[8,8,2,8], denied:[8,8,8,8], issued:2, opening:4 };
}
