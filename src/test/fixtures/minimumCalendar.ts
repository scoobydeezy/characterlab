import { dataKey } from '../../campaign2/canonicalData';
import { scheduledEventValue } from '../../substrate/persistence';
import { compareEvents, type ScheduledEvent } from '../../substrate/scheduler';

// An immutable schedule belongs to one admitted run only. No assumption
// about sharing it between characters. Only the scheduler can read it.
export type Agenda = { cursor:number; pending:ScheduledEvent[] };
export function calendar(initial:readonly ScheduledEvent[]) {
    const base = structuredClone([...initial]).sort(compareEvents);
    const same = (x:ScheduledEvent,y:ScheduledEvent) =>
        x.eventId === y.eventId && dataKey(scheduledEventValue(x)) === dataKey(scheduledEventValue(y));
    function pack(queue:readonly ScheduledEvent[], clock:bigint, prior = 0) {
        let cursor = prior;
        while (cursor < base.length && base[cursor].dueAt <= clock) cursor++;
        let i = cursor;
        const pending: ScheduledEvent[] = [];
        for (const row of queue) {
            if (row.dueAt <= clock) throw Error('Stale appointment');
            if (i < base.length && same(row,base[i])) i++;
            else pending.push(row);
        }
        if (i !== base.length) throw Error('Changed or missing appointment');
        return { cursor,pending };
    }
    function wake({ cursor,pending }:Agenda) {
        const scheduled = base[cursor]?.dueAt, added = pending[0]?.dueAt;
        if (added === undefined) return scheduled;
        return scheduled === undefined || added < scheduled ? added : scheduled;
    }
    function decode({ cursor,pending }:Agenda) {
        const queue: ScheduledEvent[] = [];
        let j = 0;
        for (let i = cursor; i < base.length; i++) {
            while (j < pending.length && compareEvents(pending[j],base[i]) < 0) queue.push(pending[j++]);
            queue.push(base[i]);
        }
        return queue.concat(pending.slice(j));
    }
    return { pack, wake, decode, bound:base.length };
}
export type Calendar = ReturnType<typeof calendar>;
