import { list, text, unsigned as u, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { dataIdentity, dataItems, dataKey, dataUnsigned as uint } from '../../campaign2/canonicalData';
import { appearanceEpisode, deriveFamiliarity, sensoryRecall, time } from '../../assembled/familiarity';
import { RECOLLECTION, SUMMARY } from '../../assembled/recollection';

export const version = 'characterlab/forgetting/1';
export const decoder = 'forgettingDecoder/1';
const rows = (v: V) => dataItems(v, 'list');
const serial = (v: V) => uint(dataIdentity(v).payload);
type Votes = { balance: bigint; sources: V[] };
export type Memory = {
    limit: number;
    recent: V[];
    mature: (readonly V[])[];
    categories: Map<bigint, Votes>;
};
export function empty(limit: number): Memory {
    if (!Number.isInteger(limit) || limit < 1 || limit > 1024) throw Error('H5 event capacity');
    return { limit, recent: [], mature: [], categories: new Map() };
}

// Entries 0..7 include the two recognition features. In the sensory
// variant keep just the first quality. Neither a pointer to the original
// row nor the former third feature survives in this representation.
function core(episode: V) {
    const a = rows(episode);
    return a.length === 10 ? [...a.slice(0, 8), rows(a[9])[0]] : a.slice(0, 8);
}
function expand(a: readonly V[]) {
    return list([...a.slice(0, 8), list([]), ...(a.length === 9 ? [list([a[8], list([]), list([])])] : [])]);
}
export const episodes = (m: Memory) => [...m.mature.map(expand), ...m.recent];
export function summaries(m: Memory) {
    return Array.from(m.categories, ([category, { balance, sources }]) => {
        const n = BigInt(sources.length);
        return list([text(SUMMARY), u(category), u((n - balance) / 2n),
            u((n + balance) / 2n), list([...sources])]);
    });
}

// One already authenticated appearance per formation instant. The
// original authority retains source allocation, permission and ownership.
// There is deliberately no timer operation and no read-time aging.
export function form(m: Memory, episode: V, at: bigint) {
    const a = appearanceEpisode(episode), category = uint(a[4]), detail = rows(a[8]);
    const newest = m.recent.at(-1);
    if (time(a[5]) !== at || (newest && time(rows(newest)[5]) >= at)) throw Error('H5 order');
    const prior = m.categories.get(category), last = prior?.sources.at(-1);
    if (detail.length && last && serial(a[2]) <= serial(last)) throw Error('H5 source order');
    const fullAges = m.recent.length + m.mature.length;
    let ages = 0, retired = 0, evicted = 0;
    while (m.recent.length) {
        ages++;
        if (at - time(rows(m.recent[0])[5]) < 3n) break;
        m.mature.push(core(m.recent.shift()!));
        retired++;
    }
    if (detail.length) {
        const vote = prior ?? { balance: 0n, sources: [] };
        vote.balance += detail[0] === true ? 1n : -1n;
        vote.sources.push(a[2]);
        if (!prior) m.categories.set(category, vote);
    }
    m.recent.push(episode);
    if (m.recent.length + m.mature.length > m.limit) {
        if (m.mature.length) m.mature.shift();
        else m.recent.shift();
        evicted++;
    }
    return { fullAges, ages, retired, evicted, credit: detail.length,
        tailChecks: Number(!!detail.length && !!last), recent: m.recent.length, mature: m.mature.length };
}

// Reports use the previous commit. The query cannot train the category.
// A dominant category alone never makes a previously unseen cue familiar.
export function recall(m: Memory, percept: V) {
    const prior = episodes(m), familiarity = deriveFamiliarity(percept, prior);
    const f = rows(familiarity), best = rows(f[5]);
    const chosen = best.length && [4n, 5n].includes(uint(f[3]))
        ? prior.map(rows).find(e => dataKey(e[2]) === dataKey(best[0])) : undefined;
    let status = 0, detail: readonly V[] = [], sources: readonly V[] = [];
    if (chosen) {
        detail = rows(chosen[8]);
        status = detail.length ? 1 : 2;
        if (!detail.length) {
            const votes = m.categories.get(uint(chosen[4]));
            if (votes?.balance) {
                status = 3;
                detail = [votes.balance > 0n];
                sources = [...votes.sources];
            }
        }
    }
    const report = list([text(RECOLLECTION), f[1], u(status), list(chosen ? [chosen[2]] : []),
        list(chosen ? [chosen[4]] : []), list(detail), list(sources)]);
    return { familiarity, report, sensory: sensoryRecall(report, prior) };
}
