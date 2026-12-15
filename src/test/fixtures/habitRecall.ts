import { vi } from 'vitest';
import * as habit from '../../assembled/habit';
import * as execution from '../../assembled/habitExecution';
import { dataItems as items, dataKey as key, dataUnsigned as uint } from '../../campaign2/canonicalData';
import type { CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { ExactRational as Q, roundEven } from '../../substrate/exactMath';
import type { TimeLimit } from '../../assembled/timeDomain';

export const version = 'characterlab/habitRecall/1', decoder = 'habitRecallDecoder/1';
type Memory = { ids: V[]; last: bigint; positive: boolean; total: bigint; low: number; high: number };
export const empty: Memory = { ids: [], last: 0n, positive: false, total: 0n, low: 0, high: 0 };
export function learn(prior: Memory, sample: V, limit: TimeLimit = 100n): Memory {
    const x = habit.habitObservation(sample, limit, 'informed');
    if (x.length !== 7 || prior.ids.length >= 16 || uint(x[2]) <= prior.last ||
        prior.ids.some(id => key(id) === key(x[1]))) throw Error('H7 order, support or capacity');
    const next = { ...prior, ids: [...prior.ids, x[1]], last: uint(x[2]),
        positive: x[5] === true, total: prior.total + uint(x[6]) };
    const cue = items(x[3], 'list')[0];
    if (x[4] === true && cue !== undefined) {
        const field = cue ? 'high' : 'low';
        next[field] = (prior[field] >> 1) | (next.positive ? 32768 : 0);
    }
    return next;
}
export const access = (m: Memory, cue?: boolean) => cue !== undefined && (cue ? m.high : m.low) >= 32768;
export const strength = (m: Memory, cue: boolean) => Q.of(BigInt(cue ? m.high : m.low), 65536n);
export const estimate = (m: Memory) => !m.ids.length ? undefined : {
    positive: m.positive, at: m.last, support: m.ids.at(-1)!, supports: m.ids,
    mean: roundEven(m.total, BigInt(m.ids.length))
};

// Numeric and support readers only. Canonical history in the read record
// remains available to the unmodified reporter and learning owner.
export function install() {
    const { createHabitExecution } = execution;
    const { rewardValue, habitJournal, cueStrength } = habit;
    const reports: { at: number; phase: number; n: number; high: number; low: number;
        mean?: number; gate?: boolean; reads: number; journal: number }[] = [];
    let active: { m: Memory; limit: TimeLimit; row: typeof reports[number] } | undefined;
    vi.spyOn(habit, 'rewardValue').mockImplementation((...args) => {
        if (!active) return rewardValue(...args);
        if (args[1] !== active.limit || args[2] !== 'informed') throw Error('H7 reward binding');
        active.row.reads++;
        const x = estimate(active.m);
        if (!!x !== (args[0] !== undefined)) throw Error('H7 presence');
        return x && { ...x, samples: [] };
    });
    vi.spyOn(habit, 'habitJournal').mockImplementation((...args) => {
        if (!active) return habitJournal(...args);
        if (args[1] !== active.limit || args[2] !== 'informed') throw Error('H7 journal binding');
        active.row.journal++;
        return [];
    });
    vi.spyOn(habit, 'cueStrength').mockImplementation((...args) => {
        if (!active) return cueStrength(...args);
        if (args[0].length || args[2] !== 1 || args[3] !== active.limit || args[4] !== 'informed')
            throw Error('H7 history or law');
        active.row.gate = access(active.m, args[1]);
        return strength(active.m, args[1]);
    });
    vi.spyOn(execution, 'createHabitExecution').mockImplementation((...args) => {
        const d = args[10]?.declaration, limit = args[9];
        if (!d?.information || d.actions.length !== 1 || !limit) throw Error('H7 scope');
        const full = createHabitExecution(...args);
        let m = empty;
        function log(at: bigint, phase: number) {
            const mean = estimate(m)?.mean;
            const row = { at: Number(at), phase, n: m.ids.length, high: m.high, low: m.low,
                mean: mean === undefined ? undefined : Number(mean), reads: 0, journal: 0 };
            reports.push(row);
            return row;
        }
        function within<T>(at: bigint, phase: number, fn: () => T) {
            if (active) throw Error('H7 nested read');
            active = { m, limit: limit!, row: log(at, phase) };
            try { return fn(); } finally { active = undefined; }
        }
        return { ...full,
            candidates(...a) { return within(a[0].dueAt, 70, () => full.candidates(...a)); },
            raw(...a) { return within(a[0].dueAt, 80, () => full.raw(...a)); },
            prepare(...a) {
                const stage = full.prepare(...a), e = a[0][0], observations = items(e.payload, 'list');
                if (observations.length > 1) throw Error('H7 multiplicity');
                const next = observations.length ? learn(m, observations[0], limit) : m;
                return { ...stage, finish(state) {
                    const out = stage.finish(state);
                    if (next !== m) { m = next; log(e.dueAt, 140); }
                    return out;
                } };
            }
        };
    });
    return () => reports.splice(0);
}
