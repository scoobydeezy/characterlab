import { vi } from 'vitest';
import * as habit from '../../assembled/habit';
import * as execution from '../../assembled/habitExecution';
import { dataItems as items, dataUnsigned as uint, dataKey as key } from '../../campaign2/canonicalData';
import type { CanonicalValue as V } from '../../substrate/canonicalEncoding';
import type { TimeLimit } from '../../assembled/timeDomain';

export const version = 'characterlab/rewardRead/1';
export const decoder = 'rewardReadDecoder/1';

// Only for a value just admitted by the informed 823 reader. Never use
// this projection to process a raw save, incoming report or proposed write.
function projection(value: V) {
    const row = items(value, 'list');
    return { positive: row[1] === true, support: row[2], at: uint(row[3]),
        mean: uint(items(row[4], 'list')[0]), supports: items(row[5], 'list'), samples: items(row[6], 'list') };
}
type Ticket = { value: V; limit: TimeLimit };
export function consume(ticket: Ticket | undefined, input: Parameters<typeof habit.rewardValue>) {
    if (ticket && ticket.value === input[0] && ticket.limit === input[1] && input[2] === 'informed')
        return projection(ticket.value);
}

export function installRewardRead() {
    const { createHabitExecution } = execution, { rewardValue } = habit;
    const reports: { at: number; phase: number; path: string; present: boolean; hit: boolean;
        samples: number; supports: string[]; mean?: number }[] = [];
    type Frame = { at: number; phase: number; ticket?: Ticket; path?: string };
    let frame: Frame | undefined;
    vi.spyOn(habit, 'rewardValue').mockImplementation((...input) => {
        if (!frame) return rewardValue(...input);
        const decoded = consume(frame.ticket, input);
        frame.ticket = undefined;
        const result = decoded ?? rewardValue(...input);
        reports.push({ at: frame.at, phase: frame.phase, path: frame.path!, hit: !!decoded,
            present: input[0] !== undefined, samples: result?.samples.length ?? 0,
            supports: result?.supports.map(key) ?? [], mean: result?.mean === undefined ? undefined : Number(result.mean) });
        return result;
    });
    vi.spyOn(execution, 'createHabitExecution').mockImplementation((...args) => {
        const owner = args[3], limit = args[9];
        if (!args[10]?.declaration.information || !limit) return createHabitExecution(...args);
        args[3] = { ...owner, read(state, path) {
            const result = owner.read(state, path);
            if (frame) {
                frame.ticket = undefined;
                if (path.rootStateTypeId === 823n && path.fieldId === 1n) {
                    frame.path = key((path.selectors[0] as { key: V }).key);
                    if (result.presence) frame.ticket = { value: result.value!, limit };
                }
            }
            return result;
        } };
        const full = createHabitExecution(...args);
        function scope<T>(event: { phase: bigint; dueAt: bigint }, fn: () => T) {
            if (frame) throw Error('Overlapping E4 readers');
            frame = { phase: Number(event.phase), at: Number(event.dueAt) };
            try { return fn(); } finally { frame = undefined; }
        }
        return { ...full,
            candidates(...input) { return scope(input[0], () => full.candidates(...input)); },
            raw(...input) { return scope(input[0], () => full.raw(...input)); }
        };
    });
    return () => reports.splice(0);
}
