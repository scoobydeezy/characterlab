import { vi } from 'vitest';
import * as strategy from '../../assembled/strategy';
import * as attention from '../../assembled/interoceptiveSelection';
import { dataItems, dataKey, dataUnsigned, dataField, dataText } from '../../campaign2/canonicalData';
import { list, type CanonicalValue as V } from '../../substrate/canonicalEncoding';

const fresh = () => ({ requests:0, fullVisits:0, visits:0, builds:0, latest:0, lookups:0,
    expired:0, stays:0, changes:0, withoutPlan:0, selected:0, unavailable:0, capacity:0, fullSelection:0 });
type Work = ReturnType<typeof fresh>;
type Signal = { id: V; issued: bigint; through: bigint; usable: boolean };
type Index = Map<string, (Signal | undefined)[]>;

// Caller supplies one validated journal, already restricted to this holder.
// The order of receipt can differ from issue order. An expired newest
// report cannot reveal an earlier offer again.
function index(rows: readonly V[], work: Work) {
    const groups: Index = new Map();
    work.builds++;
    for (const v of rows) {
        const x = dataItems(v,'list'), task = dataKey(x[3]), route = Number(dataUnsigned(x[4]));
        const group = groups.get(task) ?? [];
        const issued = dataUnsigned(x[7]);
        work.visits++;
        if (!group[route] || issued > group[route]!.issued) {
            group[route] = { id:x[1], issued, through:dataUnsigned(x[8]), usable:x[6] === true };
            work.latest++;
        }
        groups.set(task,group);
    }
    return groups;
}
export function planner() {
    let work = fresh(), journal: readonly V[] | undefined, records: Index | undefined;
    const choose: typeof strategy.chooseStrategy = (task, prior, at, rows) => {
        work.requests++;
        work.fullVisits += rows.length * 2;
        if (rows !== journal) {
            records = index(rows,work);
            journal = rows;
        }
        const latest = records!.get(dataKey(task));
        work.lookups++;
        const availability = [0,1].map(i => {
            const r = latest?.[i];
            if (!r) return { kind:'Missing', usable:false, source:list([]) };
            if (r.through < at) {
                work.expired++;
                return { kind:'Expired', usable:false, source:r.id };
            }
            return { kind:r.usable ? 'KnownAvailable' : 'KnownUnavailable', usable:r.usable, source:r.id };
        });
        const selected = prior < 2 && availability[prior].usable ? prior
            : availability[0].usable ? 0 : availability[1].usable ? 1 : 2;
        if (selected === 2) work.withoutPlan++;
        else if (selected === prior) work.stays++;
        else work.changes++;
        return { selected, availability };
    };
    return { choose, work:() => work, drain() {
        const w = work;
        journal = records = undefined;
        work = fresh();
        return w;
    } };
}

export function installReaders() {
    const selected = planner();
    vi.spyOn(strategy,'chooseStrategy').mockImplementation(selected.choose);

    // One admitted channel needs one disposition, no ordering or
    // candidate set. Preserve the single-use capability and audit.
    const choose = attention.selectInteroceptiveSamples, consume = attention.consumeInteroceptiveSelection;
    const close = attention.closeInteroceptiveSelection;
    const views = new WeakMap<attention.InteroceptiveSelectedView,readonly V[]>();
    vi.spyOn(attention,'selectInteroceptiveSamples').mockImplementation((samples,capacity,version) => {
        const sample = samples[0];
        if (samples.length !== 1 || !sample || typeof sample === 'boolean' || sample.kind !== 'record' ||
            sample.schema.schemaVersion !== 1n || ![461n,463n].includes(sample.schema.typeId) ||
            ![0,1,2].includes(capacity) || !['embodied-level-observation/0.1-candidate',
                'embodied-level-observation/0.2-candidate'].includes(version) ||
            dataText(dataField(sample,sample.schema.typeId === 461n ? 6n : 5n)) !== version) {
            selected.work().fullSelection++;
            return choose(samples,capacity,version);
        }
        const disposition = sample.schema.typeId === 463n ? 'Unavailable' : capacity ? 'Selected' : 'Capacity';
        const view = Object.freeze({ kind:'InteroceptiveSelectedView' as const });
        views.set(view, disposition === 'Selected' ? [sample] : []);
        if (disposition === 'Selected') selected.work().selected++;
        else if (disposition === 'Unavailable') selected.work().unavailable++;
        else selected.work().capacity++;
        return { view, audit:[{ observationKey:dataKey(dataField(sample,1n)), disposition }] };
    });
    vi.spyOn(attention,'consumeInteroceptiveSelection').mockImplementation(view => {
        const data = views.get(view);
        if (!data) return consume(view);
        views.delete(view);
        return structuredClone(data);
    });
    vi.spyOn(attention,'closeInteroceptiveSelection').mockImplementation(view => {
        views.delete(view);
        close(view);
    });
    return selected.drain;
}
