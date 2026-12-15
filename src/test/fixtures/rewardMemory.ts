import { vi } from 'vitest';
import * as habit from '../../assembled/habit';
import * as execution from '../../assembled/habitExecution';
import type { TimeLimit } from '../../assembled/timeDomain';
import { dataItems as items, dataKey as key, dataUnsigned as uint } from '../../campaign2/canonicalData';
import { list, text, unsigned, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { ExactRational as Q, roundEven } from '../../substrate/exactMath';

export const version = 'characterlab/rewardMemory/1';
export const decoder = 'rewardMemoryDecoder/1';
type Entry = { id: V; at: bigint; cue: boolean | null; action: boolean; amount: bigint };
type Memory = { rows: readonly Entry[]; total: bigint; low: bigint; high: bigint };
export const empty: Memory = { rows: [], total: 0n, low: 0n, high: 0n };
const unit = 1n << 16n;
const practiced = (row: Entry) => row.action && row.cue !== null;
export const strength = (m: Memory, cue: boolean) => Q.of(cue ? m.high : m.low, unit);

export function append(m: Memory, value: V, limit: TimeLimit): Memory {
    const a = habit.habitObservation(value, limit, 'informed');
    if (a.length !== 7 || m.rows.length >= 16) throw Error('H1 format or capacity');
    const row: Entry = { id: a[1], at: uint(a[2]), cue: (items(a[3], 'list')[0] as boolean | undefined) ?? null,
        action: a[4] === true, amount: uint(a[6]) };
    if (row.at <= (m.rows.at(-1)?.at ?? 0n) || m.rows.some(x => key(x.id) === key(row.id)))
        throw Error('H1 order or duplicate');
    const next = { ...m, rows: [...m.rows, row], total: m.total + row.amount };
    if (practiced(row)) {
        const slot = row.cue ? 'high' : 'low';
        // At most sixteen halvings of either cue, starting from zero.
        next[slot] = (m[slot] + (row.amount ? unit : 0n)) / 2n;
    }
    return next;
}

const observation = (x: Entry) => list([text(habit.OBSERVED_OBS), x.id, unsigned(x.at),
    list(x.cue === null ? [] : [x.cue]), x.action, x.amount > 0n, unsigned(x.amount)]);
// A trusted compact checkpoint can omit the three accumulators.
export const rebuild = (rows: readonly Entry[], limit: TimeLimit) =>
    rows.reduce((m, row) => append(m, observation(row), limit), empty);

export function decode(m: Memory) {
    const last = m.rows.at(-1);
    const samples = m.rows.map(observation);
    const history = samples.filter((_, i) => practiced(m.rows[i]));
    const journal = history.length ? list([text(habit.HABIT), list(history)]) : undefined;
    if (!last) return { journal, history, belief: undefined, value: undefined };
    const mean = roundEven(m.total, BigInt(samples.length));
    const belief = { positive: last.amount > 0n, support: last.id, at: last.at, mean,
        supports: m.rows.map(x => x.id), samples };
    const value = list([text(habit.INFORMED_REWARD), belief.positive, last.id, unsigned(last.at),
        list([unsigned(mean)]), list(belief.supports), list(samples)]);
    return { journal, history, belief, value };
}

function same(left?: V, right?: V) {
    if (left === undefined || right === undefined ? left !== right : key(left) !== key(right))
        throw Error('H1 owner mismatch');
}
function measure(m: Memory, path: string, at: number, phase: number) {
    const n = m.rows.length, h = m.rows.filter(practiced).length;
    return { at, phase, path, n, h, full: n ? 7 * n + 6 * h + 4 : 0, compact: n ? 5 * n + 3 : 0,
        total: Number(m.total), mean: n ? Number(roundEven(m.total, BigInt(n))) : null,
        low: Number(m.low), high: Number(m.high), roots: [] as number[], reads: 0, cues: 0 };
}
type Frame = { at: number; phase: number; limit: TimeLimit; path: string; memory: Memory;
    view: ReturnType<typeof decode>; counts: ReturnType<typeof measure> };

// The original scheduler, write audits and outputs still run. Only the
// comparator sees stored owner values. Each consumer receives the decoder's
// reconstruction, including the projections embedded in trace reports.
export function installMemory() {
    const { createHabitExecution } = execution;
    const { rewardValue, cueStrength, informedExpectation } = habit;
    const store = new Map<string, Memory>();
    const reports: ReturnType<typeof measure>[] = [];
    let frame: Frame | undefined, scope: { at: number; phase: number; incoming: readonly V[];
        writes: Map<string, Memory> } | undefined;
    vi.spyOn(habit, 'rewardValue').mockImplementation((...input) => {
        if (!frame) return rewardValue(...input);
        if (input[2] !== 'informed' || input[1] !== frame.limit || input[0] !== frame.view.value)
            throw Error('H1 expectation binding');
        frame.counts.reads++;
        return frame.view.belief;
    });
    vi.spyOn(habit, 'cueStrength').mockImplementation((...input) => {
        if (!frame) return cueStrength(...input);
        if (input[2] !== 1 || input[3] !== frame.limit || input[4] !== 'informed')
            throw Error('H1 cue binding');
        same(list(input[0]), list(frame.view.history));
        frame.counts.cues++;
        return strength(frame.memory, input[1]);
    });
    vi.spyOn(habit, 'informedExpectation').mockImplementation((...input) => {
        if (!frame || !scope) return informedExpectation(...input);
        const { path, memory, limit, at, phase } = frame;
        const incoming = scope.incoming[scope.writes.size];
        if (phase !== 140 || !incoming || scope.writes.has(path) || input[1] !== limit)
            throw Error('H1 learning binding');
        const next = append(memory, incoming, limit);
        const view = decode(next);
        same(list(input[0]), list(view.belief!.samples));
        scope.writes.set(path, next);
        reports.push(measure(next, path, at, phase));
        return view.value!;
    });
    vi.spyOn(execution, 'createHabitExecution').mockImplementation((...args) => {
        const owner = args[3], limit = args[9];
        if (!args[10]?.declaration.information || !limit) return createHabitExecution(...args);
        args[3] = { ...owner, read(state, path) {
            const actual = owner.read(state, path);
            if (!scope || ![821n, 823n].includes(path.rootStateTypeId)) return actual;
            const subject = key((path.selectors[0] as { key: V }).key);
            if (frame?.path !== subject) {
                const memory = store.get(subject) ?? empty;
                const counts = measure(memory, subject, scope.at, scope.phase);
                reports.push(counts);
                frame = { path: subject, memory, counts, view: decode(memory), limit,
                    at: scope.at, phase: scope.phase };
            }
            frame.counts.roots.push(Number(path.rootStateTypeId));
            const value = path.rootStateTypeId === 821n ? frame.view.journal : frame.view.value;
            same(actual.value, value);
            if (actual.presence !== (value !== undefined)) throw Error('H1 owner presence');
            return { path, presence: value !== undefined, value };
        } };
        const full = createHabitExecution(...args);
        function within<T>(event: { dueAt: bigint; phase: bigint; payload: V }, fn: () => T) {
            if (scope) throw Error('Overlapping H1 readers');
            const phase = Number(event.phase);
            const writes = new Map<string, Memory>();
            const incoming = phase === 140 ? items(event.payload, 'list') : [];
            scope = { phase, at: Number(event.dueAt), incoming, writes };
            try {
                const result = fn();
                if (writes.size !== incoming.length) throw Error('Missing H1 learning');
                return { result, writes };
            } finally { scope = frame = undefined; }
        }
        return { ...full,
            candidates(...input) { return within(input[0], () => full.candidates(...input)).result; },
            raw(...input) { return within(input[0], () => full.raw(...input)).result; },
            prepare(...input) {
                const { result, writes } = within(input[0][0], () => full.prepare(...input));
                return { ...result, finish(state) {
                    const committed = result.finish(state);
                    for (const [path, memory] of writes) store.set(path, memory);
                    return committed;
                } };
            }
        };
    });
    return () => reports.splice(0);
}
