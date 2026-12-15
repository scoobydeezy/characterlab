import { rankPositionPresentations, type PositionAccessCandidate as Row } from '../../assembled/positionPresentation';
import { retainedEpisodeIds, type UncreditedEpisode } from '../../assembled/retention';
import type { MemoryUseLaw } from '../../assembled/memoryUse';
import { canonicalEncode, list, text, unsigned } from '../../substrate/canonicalEncoding';

export const version = 'characterlab/episodeSelection/1', decoder = 'episodeSelectionDecoder/1';
const address = (id: bigint, retention: boolean) =>
    canonicalEncode(retention ? list([unsigned(id), text('episode')]) : unsigned(id));
function tie(a: bigint, b: bigint, retention = false) {
    const x = address(a, retention), y = address(b, retention);
    for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
    return x.length - y.length;
}

// Receives validated, unique, prior-credit rows of one event budget.
// Canonical survivor order is a separate audit requirement.
export function retain(rows: UncreditedEpisode[], at: bigint, limit: number, law: MemoryUseLaw) {
    const capacity = { diagnostic: 0, body: 0, event: limit };
    if (!Number.isSafeInteger(limit) || limit < 0 || limit > 1024) throw Error('H8 capacity');
    if (rows.some(r => r.kind !== 'event') || (limit > 1 && limit < rows.length))
        return { path: 'full', ids: retainedEpisodeIds(rows, at, capacity, law), contests: null };
    if (!limit) return { path: 'none', ids: [], contests: 0 };
    if (rows.length <= limit)
        return { path: 'all', ids: rows.map(r => r.acquisition).sort((a, b) => tie(a, b)), contests: 0 };
    const tier = (r: UncreditedEpisode) => {
        switch (law) {
            case 'AgeOnly': return 0;
            case 'UseOnly': return Number(!!r.useProtection);
            case 'SharedProtection': return Number(!!(r.significant || r.useProtection));
            case 'SignificanceFirst': return r.significant ? 2 : Number(!!r.useProtection);
        }
    };
    let winner = rows[0], best = tier(winner);
    for (let i = 1; i < rows.length; i++) {
        const r = rows[i], value = tier(r);
        if (value > best || value === best && (r.acquiredAt > winner.acquiredAt ||
            r.acquiredAt === winner.acquiredAt && tie(r.acquisition, winner.acquisition, true) < 0)) {
            winner = r;
            best = value;
        }
    }
    return { path: 'one', ids: [winner.acquisition], contests: rows.length - 1 };
}

type Index = { rows: readonly Row[]; order?: bigint[]; through: bigint; comparisons: number };
// Equal pull only. Compare dates newest first, then count, then canonical ID.
// A lexicographic sort proposes an order. Every adjacent pair must also
// satisfy the stronger coordinate-by-coordinate test.
export function certify(rows: readonly Row[], now: bigint): Index {
    const ids = new Set<bigint>();
    if (now < 1n || rows.length > 1024) throw Error('H8 domain');
    let comparisons = 0;
    for (const r of rows) {
        if (r.acquisition < 0n || ids.has(r.acquisition) || r.acquiredAt < 0n ||
            r.history[0] !== r.acquiredAt || r.history.length > 1024 ||
            r.history.some((t, i) => t >= now || i > 0 && (t <= r.acquiredAt || t < r.history[i - 1])))
            throw Error('H8 invalid history');
        ids.add(r.acquisition);
    }
    const sorted = [...rows].sort((a, b) => {
        for (let i = 1; i <= Math.min(a.history.length, b.history.length); i++) {
            comparisons++;
            if (a.history.at(-i) !== b.history.at(-i)) return a.history.at(-i)! > b.history.at(-i)! ? -1 : 1;
        }
        return b.history.length - a.history.length || tie(a.acquisition, b.acquisition);
    });
    for (let i = 1; i < sorted.length; i++) {
        const a = sorted[i - 1].history, b = sorted[i].history;
        if (a.length < b.length || b.some((_, j) => {
            comparisons++;
            return a.at(-1 - j)! < b.at(-1 - j)!;
        })) return { rows, through: now, comparisons };
    }
    return { rows, through: now, order: sorted.map(r => r.acquisition), comparisons };
}

export const decode = (m: Index, at: bigint, slots: number) =>
    rankPositionPresentations(m.rows, at, slots, 'PresentationFrequency');

export function choose(m: Index, at: bigint, slots: number) {
    if (at < m.through || !Number.isInteger(slots) || slots < 0 || slots > 32) throw Error('H8 query');
    const eligible = m.order ?? decode(m, at, slots).eligible;
    return { eligible, selected: eligible.slice(0, slots), path: m.order ? 'ordered' : 'full' };
}

// A common new presentation of exactly the selected prefix preserves
// dominance within each side and strengthens the split. No date rescan.
export function rehearse(m: Index, at: bigint, slots: number): Index {
    const chosen = new Set(choose(m, at, slots).selected);
    const rows = m.rows.map(r => {
        if (!chosen.has(r.acquisition)) return r;
        if (r.history.length >= 1024) throw Error('H8 full');
        return { ...r, history: [...r.history, at] };
    });
    return { ...m, rows, through: at + 1n };
}

export function remove(m: Index, id: bigint): Index {
    return { ...m, rows: m.rows.filter(r => r.acquisition !== id), order: m.order?.filter(x => x !== id) };
}
