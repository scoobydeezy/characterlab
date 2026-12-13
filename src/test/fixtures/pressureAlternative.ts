import { vi } from 'vitest';
// @ts-expect-error Native test-only evidence hashing.
import { createHash } from 'node:crypto';
import * as appraisal from '../../assembled/appraisal';
import type { BodyEvidence } from '../../assembled/body';
import * as need from '../../assembled/need';
import * as math from '../../campaign3/embodiedMath';
import { canonicalEncode } from '../../substrate/canonicalEncoding';
import type { ExactRational as Q } from '../../substrate/exactMath';

export const alternative = 'characterlab/pressure/1';
export const decoder = 'pressureDecoder/1';
export const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
const ratio = (q: Q) => q.numerator + '/' + q.denominator;
type Reader = 'context' | 'offer' | 'reason';
type Frame = { reader: Reader; evidence: BodyEvidence | undefined; at: bigint };
type Access = {
    reader: Reader; at: number; selection?: string; sample?: string;
    event?: string; upper?: string; threshold?: string; pressure?: string;
    path: 'missing' | 'reference' | 'publish' | 'reuse' | 'fallback';
};
type Slot = { event: bigint; upper: Q; threshold: Q; pressure: Q };

// Test adapter for a single serial run. Only the already validated arithmetic
// call may use the slot. No world, recalled data, history or report is cached.
// Event IDs identify unique immutable selections within a run. Hashes below
// are diagnostic only. No result or permission is inferred from a hash.
export function installPressure(mode: 'full' | typeof alternative) {
    let slot: Slot | undefined;
    let active: { frame: Frame; access: Access } | undefined;
    const accesses: Access[] = [];
    const { contextAppraisal } = appraisal;
    const { needCandidates, needRaw } = need;
    const { deficitPressure } = math;

    function read<T>(frame: Frame, fn: () => T) {
        if (active) throw Error('Overlapping E1 readers');
        const { reader, at, evidence: e } = frame;
        if (reader === 'context') slot = undefined;
        const access: Access = { reader, at: Number(at), path: 'missing',
            event: e?.settledEvent.eventId.toString(),
            sample: e?.sample ? sha(canonicalEncode(e.sample)) : undefined,
            selection: e?.selection ? sha(canonicalEncode(e.selection)) : undefined };
        accesses.push(access);
        active = { frame, access };
        try { return fn(); }
        finally {
            active = undefined;
            if (reader === 'reason') slot = undefined;
        }
    }
    vi.spyOn(appraisal, 'contextAppraisal').mockImplementation((...args) =>
        read({ reader: 'context', evidence: args[3], at: args[2] }, () => contextAppraisal(...args)));
    vi.spyOn(need, 'needCandidates').mockImplementation((...args) =>
        read({ reader: 'offer', evidence: args[3], at: args[4] }, () => needCandidates(...args)));
    vi.spyOn(need, 'needRaw').mockImplementation((...args) =>
        read({ reader: 'reason', evidence: args[2], at: args[3] }, () => needRaw(...args)));
    vi.spyOn(math, 'deficitPressure').mockImplementation((upper, threshold) => {
        if (!active) return deficitPressure(upper, threshold);
        const { frame: { reader, evidence: e, at }, access } = active;
        if (access.path !== 'missing') throw Error('Extra E1 calculation in one reader');
        let pressure: Q;
        if (mode === 'full') {
            access.path = 'reference';
            pressure = deficitPressure(upper, threshold);
        } else if (!e?.sample || !e.selection || !e.experience ||
            e.settledEvent.phase !== 20n || e.settledEvent.dueAt !== at) {
            slot = undefined;
            access.path = 'fallback';
            pressure = deficitPressure(upper, threshold);
        } else if (reader === 'context') {
            pressure = deficitPressure(upper, threshold);
            slot = { event: e.settledEvent.eventId, upper, threshold, pressure };
            access.path = 'publish';
        } else if (slot && slot.event === e.settledEvent.eventId &&
            slot.threshold === threshold && slot.upper.equals(upper)) {
            access.path = 'reuse';
            pressure = slot.pressure;
        } else {
            slot = undefined;
            access.path = 'fallback';
            pressure = deficitPressure(upper, threshold);
        }
        Object.assign(access, { upper: ratio(upper), threshold: ratio(threshold), pressure: ratio(pressure) });
        return pressure;
    });

    return {
        // Discard even on a failed settlement or a restoration boundary.
        clear() { slot = undefined; },
        decode() {
            const reads = accesses.splice(0);
            const count = (path: Access['path']) => reads.filter(a => a.path === path).length;
            const evaluated = reads.filter(a => ['reference', 'publish', 'fallback'].includes(a.path));
            return { reads, evaluations: evaluated.length, subtractions: evaluated.length,
                divisions: evaluated.filter(a => a.pressure !== '0/1').length,
                eligibilityChecks: mode === 'full' ? 0 : reads.length - count('missing'),
                writes: count('publish'), hits: count('reuse'), fallbacks: count('fallback'),
                peakTemporaryValues: count('publish') ? 4 : 0 };
        }
    };
}
