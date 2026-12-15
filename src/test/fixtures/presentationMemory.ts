import { canonicalEncode, unsigned } from '../../substrate/canonicalEncoding';
import { ExactRational as Q } from '../../substrate/exactMath';
import { rankPositionPresentations, type PositionAccessCandidate as Row } from '../../assembled/positionPresentation';

export const version = 'characterlab/presentationMemory/1';
export const decoder = 'presentationMemoryDecoder/1';
type Packed = { kind: 'shared'; common: readonly bigint[];
    rows: readonly { acquisition: bigint; acquiredAt: bigint; tail: readonly bigint[] }[] };
type Memory = Packed | { kind: 'original'; rows: readonly Row[] };

// One pre-authorized matching set for one holder. Never group by similarity
// of episode content, significance, credit, current score or acquisition ID.
export function pack(rows: readonly Row[], now: bigint) {
    const ids = new Set<bigint>();
    if (rows.length > 1024 || typeof now !== 'bigint' || now < 0n) throw Error('H2 bounds');
    let full = 0;
    for (const { acquisition, acquiredAt, history } of rows) {
        if (typeof acquisition !== 'bigint' || acquisition < 0n || ids.has(acquisition) ||
            typeof acquiredAt !== 'bigint' || acquiredAt < 0n || !history.length ||
            history.length > 1024 || history[0] !== acquiredAt) throw Error('H2 acquisition');
        ids.add(acquisition);
        for (let i = 0; i < history.length; i++) {
            const t = history[i];
            if (typeof t !== 'bigint' || t >= now || (i && (t <= acquiredAt || t < history[i - 1])))
                throw Error('H2 order');
        }
        full += history.length;
    }
    let length = 0, comparisons = 0;
    if (rows.length > 1) {
        prefix: for (let i = 1; i < rows[0].history.length; i++) {
            for (let j = 1; j < rows.length; j++) {
                comparisons++;
                if (rows[j].history[i] !== rows[0].history[i]) break prefix;
            }
            length++;
        }
    }
    // Allow one link per member and one common descriptor. Acquisition
    // time already exists outside the history and supplies its first date.
    const stored = full - (rows.length - 1) * length + 1;
    const memory: Memory = length && stored < full
        ? { kind: 'shared', common: rows[0].history.slice(1, length + 1),
            rows: rows.map(({ acquisition, acquiredAt, history }) =>
                ({ acquisition, acquiredAt, tail: history.slice(length + 1) })) }
        : { kind: 'original', rows };
    return { memory, comparisons, full, stored: memory.kind === 'shared' ? stored : full };
}

export function unpack(memory: Memory): readonly Row[] {
    if (memory.kind === 'original') return memory.rows;
    return memory.rows.map(({ acquisition, acquiredAt, tail }) =>
        ({ acquisition, acquiredAt, history: [acquiredAt, ...memory.common, ...tail] }));
}

function byId(a: bigint, b: bigint) {
    const x = canonicalEncode(unsigned(a)), y = canonicalEncode(unsigned(b));
    for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
    return x.length - y.length;
}

// Only the authenticated, already admitted group can enter. The common
// contribution changes with the query time, even without a new credit.
export function rank(memory: Memory, now: bigint, slots: number) {
    if (memory.kind === 'original') return {
        result: rankPositionPresentations(memory.rows, now, slots, 'PresentationFrequency'),
        terms: memory.rows.reduce((n, r) => n + r.history.length, 0)
    };
    if (typeof now !== 'bigint' || now < 0n || !Number.isSafeInteger(slots) || slots < 0 || slots > 32)
        throw Error('H2 query');
    let terms = 0;
    const term = (t: bigint) => {
        if (t >= now) throw Error('H2 future history');
        terms++;
        return Q.of(1n, 1n + now - t);
    };
    const common = memory.common.reduce((s, t) => s.add(term(t)), Q.of(0n));
    const scores = memory.rows.map(({ acquisition, acquiredAt, tail }) => {
        const base = tail.reduce((s, t) => s.add(term(t)), common.add(term(acquiredAt)));
        return { acquisition, acquiredAt, base, pull: Q.of(1n), score: base.add(Q.of(1n)) };
    });
    const eligible = [...scores].sort((a, b) => b.score.compare(a.score) ||
        byId(a.acquisition, b.acquisition)).map(s => s.acquisition);
    return { terms, result: { scores, eligible, selected: eligible.slice(0, slots) } };
}

// Called after authenticated selection. A single publication can have
// multiplicity. No other episode inherits this tail, even on a score tie.
export function publish(memory: Memory, id: bigint, at: bigint, count: number): Memory {
    if (typeof at !== 'bigint' || !Number.isSafeInteger(count) || count < 1 ||
        !memory.rows.some(r => r.acquisition === id)) throw Error('H2 credit');
    function extend(ts: readonly bigint[], common: readonly bigint[] = []) {
        const prior = ts.at(-1) ?? common.at(-1)!;
        if (at <= prior || count + ts.length + (common.length ? common.length + 1 : 0) > 1024)
            throw Error('H2 capacity or time');
        return [...ts, ...Array<bigint>(count).fill(at)];
    }
    if (memory.kind === 'original') return { ...memory, rows: memory.rows.map(r => r.acquisition !== id
        ? r : { ...r, history: extend(r.history) }) };
    return { ...memory, rows: memory.rows.map(r => r.acquisition !== id
        ? r : { ...r, tail: extend(r.tail, memory.common) }) };
}
