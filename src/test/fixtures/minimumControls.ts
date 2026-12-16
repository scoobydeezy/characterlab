import { expect } from 'vitest';
import { chooseStrategy, planPath, STRATEGY, STRATEGY_OBS } from '../../assembled/strategy';
import { visitPath, PERFORMANCE } from '../../assembled/performance';
import { BODY_SAMPLE, bodyId } from '../../assembled/bodyIdentifiers';
import { OBSERVER } from '../../assembled/recognition';
import { activeEventFilePath } from '../../semanticBinding/semanticStateAuthority';
import { dataKey } from '../../campaign2/canonicalData';
import { list, text, unsigned as u, typedIdentifier as id } from '../../substrate/canonicalEncoding';
import { AuthoritativeState as State } from '../../substrate/state';
import { simInstant } from '../../substrate/time';
import { DeterministicScheduler, type ScheduledEvent, type EventHandler } from '../../substrate/scheduler';
import { planner } from './minimumReaders';
import { expand, pack } from './minimumState';
import { calendar } from './minimumCalendar';
import { combine, prefix } from './minimumSchedule';

export async function controls() {
    const task = text('A'), other = text('B'), calc = planner();
    const observation = (n:number, route:number, start:number, end:number, usable:boolean) =>
        list([text(STRATEGY_OBS),id(1164,u(n)),u(n),task,u(route),u(n),usable,u(start),u(end)]);
    const newer = observation(4,0,3,5,true), stale = observation(5,0,1,12,true);
    const rows = [newer,stale,observation(6,1,4,10,true)];
    const decisions = [];
    for (const [who,when,journal] of [[task,5n,rows],[task,6n,rows],[other,6n,rows],
        [task,7n,[...rows,observation(7,1,7,10,false)]]] as const) {
        const result = calc.choose(who,0,when,journal);
        expect(result).toEqual(chooseStrategy(who,0,when,journal));
        decisions.push(result.selected);
    }
    expect(decisions).toEqual([0,1,2,2]);

    const file = (n:bigint) => ({ path:activeEventFilePath({ observerId:OBSERVER, observerEventSequence:n }), value:true });
    const sample = (route:number) => new State([file(0n),file(63n),file(2n),
        { path:planPath(task), value:list([text(STRATEGY),u(0),u(9)]) },
        { path:visitPath(task), value:list([text(PERFORMANCE),u(route),u(2)]) }]);
    const packed = pack(sample(0));
    expect([packed.cost.masks,packed.cost.routes,pack(sample(1)).cost.routes]).toEqual([1,1,0]);
    expect(expand(structuredClone(packed.packet)).entries()).toEqual(sample(0).entries());
    expect(() => expand([{ kind:'files', events:true, mask:1n<<64n }])).toThrow('mask');

    const reverse = new State([...sample(0).entries()].reverse());
    expect(pack(reverse).cost.routes).toBe(1);
    expect(expand(pack(reverse).packet).entries()).toEqual(reverse.entries());
    const diff = new State(sample(0).entries().map(e => e.path.rootStateTypeId === 996n &&
        e.path.fieldId === 2n ? { ...e,path:visitPath(other) } : e));
    expect(pack(diff).cost.routes).toBe(0);
    const dueAt = simInstant(3n), event: ScheduledEvent = { dueAt, phase:10n, eventId:1n, eventSequence:1n,
        eventTypeId:BODY_SAMPLE, payload:list([]), dependencies:list([]), causalParentEventIds:[] };
    const later = { ...event, dueAt:simInstant(6n), eventId:2n,eventSequence:2n };
    const book = calendar([later,event]);
    const add = { ...event,dueAt:simInstant(4n),eventId:3n,eventSequence:3n };
    const tie = { ...later,eventId:4n,eventSequence:4n };
    const agenda = book.pack([add,later,tie],3n);
    expect([agenda.cursor,book.wake(agenda),book.decode(agenda)]).toEqual([1,4n,[add,later,tie]]);
    expect(book.wake(book.pack([],6n))).toBeUndefined();
    expect(() => book.pack([tie],3n)).toThrow('appointment');
    expect(() => book.pack([event,later],3n)).toThrow('Stale');
    const tracking = bodyId(1001,'event/assembled-body-tracking');
    const handlers = new Map<string,EventHandler<State>>([
        [dataKey(BODY_SAMPLE),() => ({ nextState:sample(1), outputs:[text('staged')], traceContributions:[],
            emittedEvents:[{ dueAt, phase:11n, eventTypeId:tracking, payload:list([]), dependencies:list([]) }] })],
        [dataKey(tracking),() => { throw Error('Interrupted tracking'); }]
    ]);
    const plan = prefix([event],handlers,2n)!;
    expect(plan.steps.length).toBe(2);
    expect(prefix([event],handlers,1n)).toBeUndefined();
    expect(prefix([event,{ ...event, phase:11n, eventId:2n, eventSequence:2n }],handlers,5n)).toBeUndefined();
    const config = combine({ initialState:sample(0), handlers, initialQueue:[event],
        initialAllocators:{nextRuntimeId:1n,nextEventId:2n,nextEventSequence:2n}, maxSettlementWorkPerSimulationInstant:2n,
        stateAdapter:{ clone:s => new State(s.entries()), validate() {}, canonicalValue:s => s.canonicalValue() }
    },plan,[]);
    const scheduler = new DeterministicScheduler(config);
    await expect(scheduler.settleNextInstant()).rejects.toThrow();
    const failure = scheduler.exportQuiescentSnapshot();
    expect([failure.status,failure.clock,failure.outputs.length,failure.committedTrace.length])
        .toEqual(['Failed',0n,0,0]);
    expect(failure.state.entries()).toEqual(sample(0).entries());
    return { decisions, planner:calc.drain(), packed:packed.cost, rollback:failure.status, blocked:['collision','limit'] };
}
