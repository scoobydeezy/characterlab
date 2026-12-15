import { vi } from 'vitest';
import * as execution from '../../assembled/skillExecution';
import * as skill from '../../assembled/skill';
import { isPositionEpisodePath } from '../../assembled/memory';
import { dataItems as items, dataKey as key } from '../../campaign2/canonicalData';
import { list, text, unsigned, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { ExactRational as Q } from '../../substrate/exactMath';

export const version = 'characterlab/skillMemory/1';
export const decoder = 'skillMemoryDecoder/1';
export type Packet = Readonly<{ units: bigint; count: bigint; anchor: bigint }>;
const one = 1n << 30n;
const fraction = (units: bigint) => Q.of(units, one);
const word = (n: bigint, max: bigint) => typeof n === 'bigint' && n >= 0n && n <= max;

// A gain costs at most five fractional bits. Since the empty start,
// every halving consumes four non-overlapping units of elapsed time.
export function readPacket(row: Packet | undefined, at: bigint) {
    if (!word(at, 100n)) throw Error('H6 time');
    if (row && (!word(row.units, one) || !word(row.count, 100n) || !row.count ||
        !word(row.anchor, at) || row.units % (1n << (25n - row.anchor / 4n)) !== 0n))
        throw Error('H6 invalid packet');
    const anchorAt = row?.anchor ?? 0n, count = row?.count ?? 0n;
    const intervals = row ? (at - anchorAt) / 4n : 0n;
    const units = (row?.units ?? 0n) >> intervals;
    const before = { K: fraction(units), count, anchorK: fraction(row?.units ?? 0n),
        anchorAt, intervals, present: row !== undefined };
    return { at, units, before };
}

export function decode(row: Packet | undefined, procedure: V, at: bigint) {
    if (!row) return undefined;
    const { before } = readPacket(row, at);
    return encode(procedure, before.anchorK, row.count, row.anchor);
}
const encode = (procedure: V, k: Q, count: bigint, anchor: bigint) =>
    list([text(skill.DISUSE_PROCEDURES), skill.q(k), unsigned(count), procedure, unsigned(anchor)]);

export function practice(read: ReturnType<typeof readPacket>, procedure: V, phase: number,
    eligible: boolean, loss: boolean) {
    const { at, units, before } = read;
    if (!Number.isInteger(phase) || phase < 0 || phase > 4 || (eligible && before.count >= 100n))
        throw Error('H6 phase or practice bound');
    const reduced = loss ? units - one / 4n : units;
    const kept = reduced < 0n ? 0n : reduced;
    const ramp = BigInt(16 - 3 * phase);
    const proposed = eligible ? kept + ramp * (one / 32n) : kept;
    const next = { units: proposed > one ? one : proposed, count: before.count + BigInt(eligible),
        anchor: eligible ? at : before.anchorAt + before.intervals * 4n };
    const after = fraction(next.units);
    const result = { before, afterLoss: fraction(kept), after, gain: Q.of(ramp, 4n),
        changed: eligible || kept !== units, value: encode(procedure, after, next.count, next.anchor) };
    // An idle read must leave the stored anchor alone, even if it is rusty.
    return { result, write: result.changed ? next : undefined };
}

function compare(actual?: V, decoded?: V) {
    if (actual === undefined || decoded === undefined ? actual !== decoded : key(actual) !== key(decoded))
        throw Error('H6 skill divergence');
}
const numbers = (p: Packet) => [Number(p.units), Number(p.count), Number(p.anchor)];
type Frame = { at: bigint; path?: string; value?: V; read?: ReturnType<typeof readPacket>;
    update?: ReturnType<typeof practice>; eligible?: boolean; loss?: boolean };
type Attempt = { path: string; eligible: boolean; loss: boolean; intervals: number; current: number;
    after: number; write: boolean };

// Supply both live readers. The original owner still validates writes and
// produces the historical representation. It never seeds a missing packet.
export function installSkillMemory() {
    const { createSkillExecution } = execution;
    const { disusedSkill, disusedPractice } = skill;
    const reports: { at: number; positionDates: number[]; rows: Record<string, number[]>;
        reads: number; attempt?: Attempt }[] = [];
    let frame: Frame | undefined;
    vi.spyOn(skill, 'disusedSkill').mockImplementation((...args) => {
        if (!frame) return disusedSkill(...args);
        const [raw, procedure, at, limit, profile] = args;
        if (!frame.read || frame.value !== raw || frame.path !== key(procedure) ||
            frame.at !== at || at > limit || profile) throw Error('H6 assessment binding');
        return frame.read.before;
    });
    vi.spyOn(skill, 'disusedPractice').mockImplementation((...args) => {
        if (!frame) return disusedPractice(...args);
        const [raw, procedure, at, limit, phase, eligible, loss, profile] = args;
        if (!frame.read || frame.value !== raw || frame.path !== key(procedure) ||
            frame.at !== at || at > limit || profile || frame.update) throw Error('H6 practice binding');
        frame.eligible = eligible;
        frame.loss = loss;
        frame.update = practice(frame.read, procedure, phase, eligible, loss);
        return frame.update.result;
    });
    vi.spyOn(execution, 'createSkillExecution').mockImplementation((...args) => {
        const [holder, owner] = args;
        if (!args[5] || !args[7] || !args[8] || args[10]) throw Error('H6 law');
        const store = new Map<string, Packet>();
        let at = 0n, reads = 0, attempt: Attempt | undefined;
        args[1] = { ...owner, read(state, path) {
            const actual = owner.read(state, path);
            if (path.rootStateTypeId !== 785n) return actual;
            const selector = path.selectors[0];
            if (!frame || frame.read || selector.kind !== 'mapKey') throw Error('H6 path');
            const [subject, procedure] = items(selector.key, 'list');
            if (key(subject) !== key(holder)) throw Error('H6 holder');
            frame.path = key(procedure);
            const row = store.get(frame.path);
            frame.read = readPacket(row, at);
            frame.value = row ? encode(procedure, frame.read.before.anchorK, row.count, row.anchor) : undefined;
            compare(actual.value, frame.value);
            reads++;
            return { path, presence: !!row, value: frame.value };
        } };
        const full = createSkillExecution(...args);
        function within<T>(fn: () => T) {
            if (frame) throw Error('H6 nested use');
            const current: Frame = { at };
            frame = current;
            try { return { result: fn(), current }; }
            finally { frame = undefined; }
        }
        return { ...full,
            begin(now) { full.begin(now); at = now; reads = 0; attempt = undefined; },
            assess(...input) { return within(() => full.assess(...input)).result; },
            prepare(...input) {
                const { result, current } = within(() => full.prepare(...input));
                const { update, read, path, eligible, loss } = current;
                if (!update || !read || !path || eligible === undefined || loss === undefined)
                    throw Error('H6 missing update');
                return { ...result, finish(state) {
                    const committed = result.finish(state);
                    if (update.write) store.set(path, update.write);
                    attempt = { path, eligible, loss, intervals: Number(read.before.intervals),
                        current: Number(read.units), after: Number(store.get(path)?.units ?? 0n), write: !!update.write };
                    return committed;
                } };
            },
            prepareCommit(state) {
                full.prepareCommit(state);
                if (!state) throw Error('H6 missing state');
                // Evidence only. Neither the reads nor practice see these episodes.
                const entries = state.entries(), positionDates = entries.filter(e => isPositionEpisodePath(e.path))
                    .map(e => {
                        const time = items(e.value, 'list')[5];
                        if (typeof time === 'boolean' || time.kind !== 'signed') throw Error('H6 acquisition');
                        return Number(time.value);
                    }).sort((a, b) => a - b);
                const skills = entries.filter(e => e.path.rootStateTypeId === 785n);
                if (skills.length !== store.size) throw Error('H6 occupancy');
                for (const e of skills) {
                    const selector = e.path.selectors[0];
                    if (selector.kind !== 'mapKey') throw Error('H6 selector');
                    const [subject, procedure] = items(selector.key, 'list');
                    if (key(subject) !== key(holder)) throw Error('H6 foreign row');
                    compare(e.value, decode(store.get(key(procedure)), procedure, at));
                }
                reports.push({ at: Number(at), positionDates, reads, attempt,
                    rows: Object.fromEntries([...store].map(([p, row]) => [p, numbers(row)])) });
            }
        };
    });
    return () => reports.splice(0);
}
