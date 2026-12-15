import { dataIdentity, dataItems, dataKey as key, dataUnsigned } from '../../campaign2/canonicalData';
import { list, signed, text, unsigned, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { ExactRational as Q } from '../../substrate/exactMath';
import { INTENTION_CUE, INTENTION_MEMORY } from '../../assembled/intentionMemory';
import { compareAffectFactors } from '../../campaign3/affectFactorComparison';

export const version = 'characterlab/prospectiveRecall/1', decoder = 'prospectiveRecallDecoder/1';
const xs = (v:V) => dataItems(v,'list');
// Same authenticated mixed cohort as the intention reader. No recency
// weight. The first canonical nonmatch can still occupy the sole slot.
export function instruction(values: readonly V[], cue: V, holder: V, now: bigint) {
    const c = xs(cue), wanted = xs(c[2])[0];
    if (key(c[1]) !== key(holder) || key(c[0]) !== key(text(INTENTION_CUE)) || xs(c[2]).length > 1)
        throw Error('H12 cue');
    let best: { id:bigint; match:boolean; row:V; order:string } | undefined;
    for (const row of values) {
        const a = xs(row), date = a[5];
        if (typeof date === 'boolean' || date.kind !== 'signed' || date.value >= now) throw Error('H12 time');
        if (wanted === undefined) continue;
        const token = key(a[0]) === key(text(INTENTION_MEMORY)) ? a[3] : text(INTENTION_MEMORY + '/neutral');
        const id = dataUnsigned(dataIdentity(a[1]).payload), match = key(token) === key(wanted);
        const order = key(unsigned(id));
        if (!best || match && !best.match || match === best.match && order < best.order)
            best = { id, match, row, order };
    }
    return { selected:best ? [best.row] : [], audit:list([text(INTENTION_CUE),signed(now),cue,
        text(wanted === undefined ? 'UnavailableCue' : 'Evaluated'),list(best ? [unsigned(best.id)] : [])]) };
}

// Per route, default Ramp, up to eight authenticated engaged observations.
// First observation is exact. Every later update divides by at most 32.
const grid = 1n << 35n;
export const forecast = () => ({ score:0n, n:0, phase:0 });
export function report(m: ReturnType<typeof forecast>, success:boolean, phase:number) {
    if (m.n >= 8 || !Number.isInteger(phase) || phase < m.phase || phase > 4) throw Error('H12 horizon');
    const target = success ? grid : 0n;
    const delta = (target - m.score) * BigInt(16-3*phase);
    if (m.n && delta % 32n) throw Error('H12 precision');
    m.score = m.n ? m.score + delta/32n : target;
    m.n++;
    m.phase = phase;
    return Q.of(m.score,grid);
}
export const visit = (route:number, started:bigint) => ({route,started,count:0});
export function result(m: ReturnType<typeof visit>, event: {route:number; at:bigint; success:boolean}) {
    m.count = event.at >= m.started && m.route === event.route && !event.success ? m.count + 1 : 0;
}
export function monitor(m: ReturnType<typeof visit>, selected:number, availability:boolean[]) {
    const alt = m.route === 0 ? 1 : 0;
    const switched = m.route < 2 && selected === m.route && m.count >= 2 && !!availability[alt];
    return { count:m.count, selected:switched ? alt : selected, switched };
}

// Per task and stable, known context. Preserve each ticket's separate
// denominator because later reports can still target that ticket.
type Episode = { seen:Set<string>; yes:bigint };
export const context = () => ({ tickets:new Map<bigint,Episode>(), numerator:0n, denominator:1n });
type Context = ReturnType<typeof context>;
const share = (e:Episode) => e.seen.size ? Q.of(e.yes,BigInt(e.seen.size)) : Q.of(0n);
export function add(m:Context, ticket:bigint, source:string, positive:boolean) {
    const episode = m.tickets.get(ticket) ?? { seen:new Set<string>(), yes:0n };
    if (episode.seen.has(source)) return;
    const prior = Q.of(m.numerator,m.denominator).subtract(share(episode));
    episode.seen.add(source);
    episode.yes += BigInt(positive);
    const next = prior.add(share(episode));
    m.tickets.set(ticket,episode);
    m.numerator = next.numerator;
    m.denominator = next.denominator;
}
export function risk(m:Context | undefined, goal:0|1) {
    const eligible = m?.tickets.size ?? 0;
    const estimate = m && eligible ? Q.of(m.numerator,m.denominator*BigInt(eligible)) : undefined;
    return { eligible, estimate, affect:compareAffectFactors({ likelihood:estimate, severity:Q.of(BigInt(goal)),
        vulnerability:Q.of(1n), control:Q.of(0n) },'SplitExposure') };
}
