import { canonicalEncode as encode, list, record, text, unsigned, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { dataField as field, dataItems, dataKey as key } from '../../campaign2/canonicalData';
import { receivingRecord as dataRecord } from '../../assembled/codecs';
import type { DeterministicScheduler, SchedulerConfiguration } from '../../substrate/scheduler';
import { sha } from './pressureAlternative';

export const version = 'characterlab/outputHistory/1';
export const decoder = 'outputHistoryDecoder/1';
type Row = ReturnType<typeof dataRecord>;
const isRecord = (v: V): v is Row => typeof v !== 'boolean' && v.kind === 'record';
// Child type -> [slot, historical parent type]. No lookups by action or
// current belief. The same intent can support both expression and plan.
const prior = new Map<bigint, [bigint, bigint]>([
    [408n, [2n, 403n]], [409n, [3n, 408n]], [425n, [2n, 409n]], [426n, [2n, 425n]],
    [431n, [2n, 425n]], [432n, [2n, 431n]], [433n, [2n, 432n]]
]);
const chain = (v: V): v is Row => isRecord(v) && (v.schema.typeId === 403n || prior.has(v.schema.typeId));
const withSlot = (v: Row, slot: bigint, x: V) => record(v.schema, new Map(v.fields).set(slot, x));
// Count direct slots of each named stage, recursively only through the
// parent edges above. Exclude all other internals, including reason lists.
function slots(v: V): number {
    if (!chain(v)) return 0;
    const edge = prior.get(v.schema.typeId);
    return v.fields.size + (edge ? slots(field(v, edge[0])) : 0);
}

export function pack(outputs: readonly V[]) {
    const seen = new Map<string, number>();
    const links: number[] = [];
    let probes = 0, indexed = 0;
    const packed = outputs.map((v, i) => {
        if (!chain(v)) return v;
        const edge = prior.get(v.schema.typeId);
        let stored: V = v;
        if (edge) {
            const [slot, type] = edge;
            const parent = dataRecord(field(v, slot), type);
            probes++;
            const ordinal = seen.get(key(parent));
            if (ordinal !== undefined) {
                // Only the private format admits an integer in a parent slot.
                stored = withSlot(v, slot, unsigned(ordinal));
                links.push(Number(v.schema.typeId));
            }
        }
        seen.set(key(v), i);
        indexed++;
        return stored;
    });
    const count = (vs: readonly V[]) => vs.reduce<number>((n, v) => n + slots(v), 0);
    return { packed, cost: { links, indexed, probes, full: count(outputs), stored: count(packed) } };
}

export function unpack(packed: readonly V[]) {
    const outputs: V[] = [];
    for (const v of packed) {
        const edge = chain(v) ? prior.get(v.schema.typeId) : undefined;
        if (!edge || !isRecord(v)) { outputs.push(v); continue; }
        const [slot, type] = edge, ref = field(v, slot);
        if (typeof ref !== 'boolean' && ref.kind === 'unsigned') {
            if (ref.value < 0n || ref.value >= BigInt(outputs.length)) throw Error('H3 link order');
            const parent = dataRecord(outputs[Number(ref.value)], type);
            outputs.push(withSlot(v, slot, parent));
        } else {
            dataRecord(ref, type);
            outputs.push(v);
        }
    }
    return outputs;
}

type Block = { packed: readonly V[]; trace: readonly V[] };
const flatten = (blocks: readonly Block[]) => ({
    outputs: blocks.flatMap(b => unpack(b.packed)),
    committedTrace: blocks.flatMap(b => b.trace)
});
const blockValue = (block: Block) => list([list(block.packed), list(block.trace)]);
type Cost = ReturnType<typeof pack>['cost'] & { at: number; outputs: number; traces: number;
    events: number; priorOutputs: number; priorTraces: number; block: string };
export function session() {
    return { blocks: [] as Block[], costs: [] as Cost[], bindings: 0, exports: 0 };
}
type Session = ReturnType<typeof session>;

// The original save header and unchanged state, queue, allocators and
// commitments survive. Slots 11/12 come exclusively from the archive.
function fill(header: Row, blocks: readonly Block[]) {
    const { outputs, committedTrace } = flatten(blocks);
    return withSlot(dataRecord(withSlot(header, 11n, list(committedTrace)), 132n), 12n, list(outputs));
}
export function checkpoint(save: Row, journal: Session) {
    const header = dataRecord(withSlot(dataRecord(withSlot(save, 11n, list([])), 132n), 12n, list([])), 132n);
    return structuredClone({ header, blocks: journal.blocks });
}
export type Checkpoint = ReturnType<typeof checkpoint>;
export function fingerprint(c: Checkpoint) {
    return sha(encode(list([text(version), text(decoder), c.header, list(c.blocks.map(blockValue))])));
}
export function restore(c: Checkpoint, expected: string, run: string) {
    if (sha(encode(field(c.header, 3n))) !== run || fingerprint(c) !== expected ||
        [11n, 12n].some(n => dataItems(field(c.header, n), 'list').length)) throw Error('H3 checkpoint binding');
    return encode(fill(c.header, c.blocks));
}

// Test adapter at the assembled scheduler boundary. Rebind the original
// scheduler to the committed continuation after every successful instant.
// Runtime owners, RNG sessions, handlers and adaptation closures survive.
// Neither historical array is supplied to the next settlement.
export function detached<S>(Original: typeof DeterministicScheduler, config: SchedulerConfiguration<S>, log: Session) {
    if (++log.bindings !== 1 || config.initialOutputs?.length || config.initialCommittedTrace?.length)
        throw Error('H3 expected one fresh scheduler');
    let live = new Original(config);
    const { handlers, stateAdapter, invariants, adaptationSettlement, maxSettlementWorkPerSimulationInstant } = config;
    let busy = false;
    return {
        get isSettling() { return busy || live.isSettling; },
        get status() { return live.status; },
        get failureDiagnostic() { return live.failureDiagnostic; },
        async settleNextInstant() {
            if (busy) throw Error('H3 overlapping settlement');
            busy = true;
            try {
                const result = await live.settleNextInstant();
                if (!result) return undefined;
                const s = live.exportQuiescentSnapshot();
                const priorOutputs = s.outputs.length - result.outputs.length;
                const priorTraces = s.committedTrace.length - result.traceContributions.length;
                if (priorOutputs || priorTraces) throw Error('H3 historical rows in active settlement');
                const { packed, cost } = pack(result.outputs);
                const block = { packed, trace: result.traceContributions };
                if (key(list(unpack(packed))) !== key(list(s.outputs)) ||
                    key(list(block.trace)) !== key(list(s.committedTrace))) throw Error('H3 commit discrepancy');
                const blockHash = sha(encode(blockValue(block)));
                live = new Original({ handlers, stateAdapter, invariants, adaptationSettlement,
                    maxSettlementWorkPerSimulationInstant, initialClock: s.clock, initialState: s.state,
                    initialAllocators: s.allocators, initialQueue: s.queue });
                log.blocks.push(block);
                log.costs.push({ ...cost, at: Number(s.clock), outputs: s.outputs.length, traces: s.committedTrace.length,
                    priorOutputs, priorTraces, events: result.executedEvents.length, block: blockHash });
                return result;
            } finally { busy = false; }
        },
        exportQuiescentSnapshot() {
            if (busy) throw Error('H3 mid-transition read');
            const s = live.exportQuiescentSnapshot();
            if (s.outputs.length || s.committedTrace.length) throw Error('H3 history carried into live state');
            log.exports++;
            return { ...s, ...flatten(log.blocks) };
        }
    };
}
