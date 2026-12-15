import { ExactRational as Q, roundEven } from '../../substrate/exactMath';
import { dataKey as key } from '../../campaign2/canonicalData';
import type { CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { formDisposition } from '../../assembled/formation';

export const version = 'characterlab/personalRecall/1', decoder = 'personalRecallDecoder/1';
const scale = 1000000n;
export const identity = () => ({ support: 0n, opposition: 0n, last: 0n,
    qualifications: new Set<string>(), decisions: new Set<string>() });
type Identity = ReturnType<typeof identity>;

// One already-qualified contribution to one channel. Keep the checks
// in the same order as the owner. Rounding uses the running total.
export function contribute(m: Identity, qualification: V, decision: V, at: bigint, value: Q) {
    const a = key(qualification), b = key(decision);
    if (m.qualifications.has(a) || m.decisions.has(b)) throw Error('repeated identity source');
    if (at <= m.last) throw Error('identity append time order');
    if (m.qualifications.size >= 64) throw Error('identity append exceeds64');
    const units = value.numerator < 0n ? -value.numerator : value.numerator;
    if (!units || units > value.denominator) throw Error('identity domain');
    const field = value.numerator > 0n ? 'support' : 'opposition';
    m[field] = roundEven(m[field] * value.denominator + units * scale, value.denominator);
    m.qualifications.add(a);
    m.decisions.add(b);
    m.last = at;
}
export function standing(m: Identity, k: Q) {
    if (k.numerator <= 0n) throw Error('identity K');
    const support = Q.of(m.support, scale), opposition = Q.of(m.opposition, scale);
    return { support, opposition, strength: support.subtract(opposition).divide(k.add(support).add(opposition)) };
}

export const formation = () => ({ numerator: 0n, denominator: 1n, phase: 0, last: 0n, sources:new Set<string>() });
export function form(m: ReturnType<typeof formation>, qualification: V, at: bigint, value: Q, phase: number) {
    const id = key(qualification);
    if (m.sources.has(id) || at <= m.last || at > 100n || m.sources.size >= 16 ||
        phase < m.phase || !value.numerator) throw Error('formation guard');
    const result = formDisposition(Q.of(m.numerator,m.denominator),value,phase);
    m.sources.add(id);
    Object.assign(m,{phase,last:at,numerator:result.after.numerator,denominator:result.after.denominator});
    return result;
}

export const values = () => ({ n: 0n, sum: 0n });
export function project(m: ReturnType<typeof values>, outcome: number | null) {
    if (outcome !== null) {
        if (![-1,0,1].includes(outcome)) throw Error('outcome');
        m.n++;
        m.sum += BigInt(outcome);
    }
    return { count:Number(m.n), mean:m.n ? Q.of(m.sum,m.n) : undefined,
        weight:Q.of(m.n,m.n+1n), preference:Q.of(m.sum,m.n+1n) };
}

type Lamp = boolean | null;
export const ticket = () => ({ seen:0, motion:null as Lamp, drag:null as Lamp });
type Ticket = ReturnType<typeof ticket>;
export function readDiagnostic(m: Ticket, row: {receipt:bigint; motion:Lamp; drag:Lamp}) {
    if (row.receipt < 1n || row.receipt > 16n || (row.motion === null && row.drag === null))
        throw Error('diagnostic domain');
    const bit = 1 << Number(row.receipt - 1n);
    if (m.seen & bit) return;
    m.seen |= bit;
    m.motion = row.motion ?? m.motion;
    m.drag = row.drag ?? m.drag;
}
export function judge(m: Ticket, outcome: Lamp) {
    if (outcome !== false) return { status:outcome ? 'NotFailure' : 'Unknown', blockage:null, limitation:null };
    const vote = (x: Lamp) => x === null ? 0 : x ? 1 : -1;
    const total = vote(m.motion) + vote(m.drag);
    const blockage = [Q.of(1n,10n),Q.of(1n,4n),Q.of(1n,2n),Q.of(3n,4n),Q.of(9n,10n)][2 + total];
    return { status: total === 0 ? 'Ambiguous' : total > 0 ? 'Obstruction' : 'Limitation',
        blockage, limitation: Q.of(1n).subtract(blockage) };
}
