import { dataItems, dataKey as key, dataUnsigned as uint } from '../../campaign2/canonicalData';
import { list, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { ExactRational as Q } from '../../substrate/exactMath';
import { qValue, readQ } from '../../campaign2/cognitiveMath';
import { validateChannelReceipt } from '../../assembled/communicationChannels';

export const version = 'characterlab/socialRecall/1', decoder = 'socialRecallDecoder/1';
const xs = (v: V) => dataItems(v, 'list');
const first = (v: V) => xs(v)[0] as V | undefined;
const unit = (b: V | undefined) => b === undefined ? undefined : Q.of(b === true ? 1n : 0n);
const target = (holder: V, person: V) => key(list([holder, person]));

// Per validated observer/target and fixed speaker. Only the private
// estimate is projected. Full observations remain with the audit owner.
export const person = (holder: V, subject: V, speaker: V) => ({
    target: target(holder, subject), speaker: key(speaker), n: 0n, yes: 0n,
    last: Array<V | undefined>(6).fill(undefined), tickets: 0, signs: 0,
    hearsay: undefined as boolean | undefined, status: 0
});
type Person = ReturnType<typeof person>;
export function observe(prior: Person, observation: V): Person {
    const a = xs(observation), h = xs(a[13]);
    if (target(a[2], a[3]) !== prior.target || h.length && key(h[0]) !== prior.speaker)
        throw Error('H9 person binding');
    const m = { ...prior, last: prior.last.slice() };
    if (first(a[5]) !== undefined) { m.n++; m.yes += BigInt(first(a[5]) === true); }
    for (let i = 0; i < 6; i++) m.last[i] = first(a[i+7]) ?? m.last[i];
    if (h.length) {
        const ticket = Number(uint(h[1]));
        if (ticket < 1 || ticket > 8) throw Error('H9 ticket range');
        const bit = 1 << (ticket - 1);
        if (m.tickets & bit) {
            if (!!(m.signs & bit) !== h[2]) throw Error('H9 conflicting ticket');
        } else {
            m.tickets |= bit;
            m.hearsay = h[2] === true;
            if (m.hearsay) m.signs |= bit;
        }
    }
    if (a.length === 17 && xs(a[15]).length) m.status = Number(uint(xs(a[15])[0]));
    return m;
}
export function infer(m: Person, current?: V) {
    if (current && target(xs(current)[2], xs(current)[3]) !== m.target) throw Error('H9 current binding');
    const [nervous, animal, possession, route, outcome, firsthand] = m.last;
    const odds = (n: number) => n > 0 ? Q.of(BigInt(n)) : Q.of(1n, BigInt(-n));
    const product = (...factors: (number | undefined)[]) => factors.every(x => x === undefined)
        ? undefined : factors.reduce<Q>((p, x) => x === undefined ? p : p.multiply(odds(x)), Q.of(1n));
    const wrongdoingOdds = product(nervous === undefined ? undefined : nervous ? 3 : -3,
        animal === undefined ? undefined : animal ? -5 : 1,
        possession === undefined ? undefined : possession ? 5 : -5);
    const goalOdds = product(route === undefined ? undefined : uint(route) === 1n ? 1 : uint(route) % 2n ? -3 : 3,
        outcome === undefined ? undefined : uint(outcome) === 1n ? 3 : -3);
    const probability = (x?: Q) => x && Q.of(x.numerator, x.numerator + x.denominator);
    const direct = unit(firsthand), hearsay = unit(m.hearsay);
    return { disposition: m.n ? Q.of(m.yes, m.n) : undefined, intention: unit(current && first(xs(current)[6])),
        wrongdoing: probability(wrongdoingOdds), wrongdoingOdds, goal: probability(goalOdds), goalOdds,
        direct, hearsay, reputation: direct ?? hearsay };
}

// After admission and social deduplication. Keep the source of each
// live incident fact. An outcome closes the prior commitment window.
type Fact = { id: V; yes: boolean };
type Incident = Partial<Record<'harm'|'cause'|'commitment'|'failure'|'intent'|'control', Fact>>;
export const bond = () => ({ count: 0n, rupture: false, support: [] as V[],
    future: undefined as { value: bigint; id: V } | undefined, willingness: undefined as Fact | undefined,
    cases: new Map<bigint, Incident>() });
type Bond = ReturnType<typeof bond>;
export function remember(m: Bond, row: V, side: 'own' | 'other') {
    const a = xs(row), own = side === 'own', detail = xs(a[own ? 8 : 10]);
    if (own) {
        if (!a[4] || !a[5]) return;
        if (uint(a[6]) === 1n) { m.count++; m.rupture = false; }
        if (uint(a[6]) === 2n) m.rupture = true;
        const s = xs(a[7]);
        if (s.length === 4 && uint(s[0]) && s.slice(1).every(v => v === true)) m.support.push(a[0]);
    } else if (xs(a[8]).length) m.future = { value: uint(xs(a[8])[0]), id: a[0] };
    if (detail.length < 7) return;
    const fact = (i: number): Fact | undefined => xs(detail[i]).length
        ? { id: a[0], yes: first(detail[i]) === true } : undefined;
    if (!own) m.willingness = fact(6) ?? m.willingness;
    const token = first(detail[own ? 3 : 2]);
    if (token === undefined) return;
    const id = uint(token), record = m.cases.get(id) ?? {};
    if (own) {
        record.harm = fact(4) ?? record.harm;
        if (!record.failure) {
            record.failure = fact(6);
            if (!record.failure) record.commitment = fact(5) ?? record.commitment;
        }
    } else {
        record.cause = fact(3) ?? record.cause;
        record.intent = fact(4) ?? record.intent;
        record.control = fact(5) ?? record.control;
    }
    m.cases.set(id, record);
}
export function recall(m: Bond, cue: V) {
    const c = xs(cue), token = first(c[7]);
    const r = token === undefined ? undefined : m.cases.get(uint(token));
    const { harm, cause, failure, commitment, intent, control } = r ?? {};
    const operands = [failure, failure && commitment, intent, control];
    const betrayal = operands.some(f => f?.yes === false) ? false : operands.every(Boolean) ? true : undefined;
    const ids = (...facts: (Fact | undefined)[]) =>
        [...new Map(facts.flatMap(f => f ? [[key(f.id), f.id] as const] : [])).values()];
    const count = BigInt(m.support.length), bond = Q.of(count > 2n ? 2n : count, 2n);
    const present = first(c[5]), missing = present === undefined ? undefined : present ? Q.of(0n) : bond;
    const future = m.future && Q.of(m.future.value, 2n);
    return { fold: { count: m.count, rupture: m.rupture, comfort: m.count >= 2n && !m.rupture },
        count, bond, qualifying: m.support, missing, future, futureIds: m.future ? [m.future.id] : [],
        loss: missing && future ? missing.multiply(Q.of(1n).subtract(future)) : undefined,
        reunion: missing && future ? missing.multiply(future) : undefined,
        values: { harm: unit(harm?.yes), cause: unit(cause?.yes), willingness: unit(m.willingness?.yes),
            caution: unit(harm && cause && harm.yes && cause.yes), commitment: unit(failure && commitment?.yes),
            failure: unit(failure?.yes), intent: unit(intent?.yes), control: unit(control?.yes), betrayal: unit(betrayal) },
        sources: { caution: ids(harm, cause), betrayal: ids(...operands), willingness: ids(m.willingness) } };
}

export const listener = (holder: V, topic: V) => ({ holder: key(holder), topic: key(topic), yes: 0n, n: 0n, last: false,
    cue: Q.of(0n), samples: 0n });
type Listener = ReturnType<typeof listener>;
export function hear(m: Listener, holder: V, receipt: V) {
    if (m.holder !== key(holder)) throw Error('H9 listener');
    const a = xs(receipt);
    validateChannelReceipt(a);
    if (key(a[1]) !== m.holder || key(a[4]) !== m.topic) throw Error('H9 receipt binding');
    const claim = first(a[3]), cue = first(a[7]);
    if (claim !== undefined) { m.n++; m.last = claim === true; m.yes += BigInt(m.last); }
    if (cue !== undefined) { m.cue = m.cue.add(readQ(cue)); m.samples++; }
}
export function answer(m: Listener) {
    return { mean: list(m.n ? [qValue(Q.of(m.yes, m.n))] : []),
        latest: list(m.n ? [qValue(unit(m.last)!)] : []),
        cue: list(m.samples ? [qValue(m.cue.divide(Q.of(m.samples)))] : []) };
}
