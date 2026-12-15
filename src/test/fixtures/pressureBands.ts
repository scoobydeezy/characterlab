import { vi } from 'vitest';
import * as appraisal from '../../assembled/appraisal';
import type { BodyEvidence } from '../../assembled/body';
import * as need from '../../assembled/need';
import * as math from '../../campaign3/embodiedMath';
import { ExactRational as Q } from '../../substrate/exactMath';
import { SchedulerContractError } from '../../substrate/scheduler';
import { canonicalEncode as enc, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { sha } from './pressureAlternative';

export const version = 'characterlab/pressureBands/1';
export const decoder = 'pressureBandsDecoder/1';
export const ratio = (q: Q) => q.numerator + '/' + q.denominator;
const zero = Q.of(0n);
const levels = [zero, Q.of(1n, 8n), Q.of(3n, 8n), Q.of(5n, 8n), Q.of(7n, 8n), Q.of(1n)];
export function decodeLevel(code: number | undefined) {
    if (code === undefined) return undefined;
    if (!Number.isInteger(code) || !levels[code]) throw Error('Invalid pressure code');
    return levels[code];
}

// One immutable set per model threshold. The character stores no new anchor.
export function scale(t: Q) {
    if (t.compare(zero) <= 0) throw new SchedulerContractError('TRANSITION_OUTPUT_VIOLATION', 'invalid pressure operands');
    const quarter = t.divide(Q.of(4n)), half = quarter.add(quarter), high = half.add(quarter);
    return (upper: Q) => {
        const sign = upper.compare(zero);
        if (sign < 0) throw new SchedulerContractError('TRANSITION_OUTPUT_VIOLATION', 'invalid pressure operands');
        if (sign === 0) return { code: 5, comparisons: 1 };
        if (upper.compare(t) >= 0) return { code: 0, comparisons: 2 };
        const code = upper.compare(half) >= 0
            ? (upper.compare(high) >= 0 ? 1 : 2)
            : (upper.compare(quarter) >= 0 ? 3 : 4);
        return { code, comparisons: 4 };
    };
}

type Reader = 'context' | 'offer' | 'reason';
type Access = {
    reader: Reader; at: number; event?: string; sample?: string; selection?: string;
    experience?: string; path: 'missing' | 'full' | 'fallback' | 'bands';
    upper?: string; threshold?: string; pressure?: string; comparisons?: number; code?: number;
};
const hash = (v?: V) => v === undefined ? undefined : sha(enc(v));

// Scope the arithmetic hook to a live admitted call. In particular a recalled
// context can enter deficitPressure but has no current selection.
export function installBands(path: 'full' | typeof version, threshold: Q) {
    const classify = path === version ? scale(threshold) : undefined;
    const reads: Access[] = [];
    let active: { row: Access; current: BodyEvidence | undefined } | undefined;
    const { contextAppraisal } = appraisal, { needCandidates, needRaw } = need;
    const { deficitPressure } = math;
    function scoped<T>(reader: Reader, current: BodyEvidence | undefined, at: bigint, fn: () => T) {
        if (active) throw Error('Overlapping pressure readers');
        const row: Access = { reader, at: Number(at), event: current?.settledEvent.eventId.toString(),
            sample: hash(current?.sample), experience: hash(current?.experience),
            selection: hash(current?.selection), path: 'missing' };
        reads.push(row);
        active = { row, current };
        try { return fn(); } finally { active = undefined; }
    }
    vi.spyOn(appraisal, 'contextAppraisal').mockImplementation((...args) =>
        scoped('context', args[3], args[2], () => contextAppraisal(...args)));
    vi.spyOn(need, 'needCandidates').mockImplementation((...args) =>
        scoped('offer', args[3], args[4], () => needCandidates(...args)));
    vi.spyOn(need, 'needRaw').mockImplementation((...args) =>
        scoped('reason', args[2], args[3], () => needRaw(...args)));
    vi.spyOn(math, 'deficitPressure').mockImplementation((upper, t) => {
        if (!active) return deficitPressure(upper, t);
        const { row, current: e } = active;
        if (row.path !== 'missing') throw Error('Multiple pressure calculations within a reader');
        row.upper = ratio(upper);
        row.threshold = ratio(t);
        let result: Q;
        if (classify && e?.sample && e.experience && e.selection &&
            e.settledEvent.phase === 20n && e.settledEvent.dueAt === BigInt(row.at) && t.equals(threshold)) {
            row.path = 'bands';
            const band = classify(upper);
            Object.assign(row, band);
            result = decodeLevel(band.code)!;
        } else {
            row.path = classify ? 'fallback' : 'full';
            result = deficitPressure(upper, t);
        }
        row.pressure = ratio(result);
        return result;
    });
    return () => {
        const rows = reads.splice(0);
        const bands = rows.filter(r => r.path === 'bands');
        const exact = rows.filter(r => r.path === 'full' || r.path === 'fallback');
        return { rows, evaluations: bands.length + exact.length,
            guards: classify ? bands.length + exact.length : 0,
            fallbacks: exact.filter(r => r.path === 'fallback').length,
            classifications: bands.length, lookups: bands.length,
            comparisons: bands.reduce((n, b) => n + b.comparisons!, 0) + 3 * exact.length,
            subtractions: exact.length, divisions: exact.filter(r => r.pressure !== '0/1').length };
    };
}

// Isolated reader checks after the primary fast run, with detached arguments.
// Swap only the sample interval. Nothing is admitted back into a character.
export function readerChecks(drain: ReturnType<typeof installBands>) {
    const c = vi.mocked(appraisal.contextAppraisal).mock.calls.find(a => a[2] === 31n && a[3]?.sample)!;
    const o = vi.mocked(need.needCandidates).mock.calls.find(a => a[4] === 31n && a[3]?.sample)!;
    const r = vi.mocked(need.needRaw).mock.calls.find(a => a[3] === 31n && a[2]?.sample)!;
    const current = c[3]!, sample = current.sample!;
    if (typeof sample === 'boolean' || sample.kind !== 'record') throw Error('Missing live pressure input');
    const interval = sample.fields.get(5n)!;
    if (typeof interval === 'boolean' || interval.kind !== 'record') throw Error('Invalid interval');
    return [11n,19n,100n,undefined].map(n => {
        const b = n === undefined ? undefined : math.reserveBin(Q.of(n),Q.of(100n),Q.of(10n));
        const observation = b && { ...sample, fields: new Map(sample.fields).set(5n,
            { ...interval, fields: new Map(interval.fields).set(1n,math.atom(b.lower)).set(2n,math.atom(b.upper)) }) };
        const e = { ...current, sample: observation };
        appraisal.contextAppraisal(c[0],c[1],c[2],e,c[4],c[5]);
        need.needCandidates(o[0],o[1],o[2],e,o[4],o[5]);
        need.needRaw(r[0],r[1],e,r[3],r[4]);
        return drain().rows.map(x => x.pressure ?? x.path);
    });
}
