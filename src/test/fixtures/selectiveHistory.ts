import { canonicalEncode as encode, list, record, signed, text, typedIdentifier, type CanonicalValue as V }
    from '../../substrate/canonicalEncoding';
import { restoreAuthoritativeState, type AuthoritativeState } from '../../substrate/state';
import { dataField as f, dataItems, dataKey as key, dataText } from '../../campaign2/canonicalData';
import { qValue } from '../../campaign2/cognitiveMath';
import { receivingRecord as rec } from '../../assembled/codecs';
import { decisionHistoryView, decisionPresentationView } from '../../assembled/decisionView';
import { IDENTITY_VIEW, SELF_APPRAISAL, selfBelief, selfPath } from '../../assembled/selfBelief';
import { CHANNELS, interpretReceipt } from '../../assembled/communicationChannels';
import { RECEIVED } from '../../assembled/communication';
import { PROTOCOL_OBSERVATION_VERSION } from '../../observation/observation';
import type { createCharacterRuntime } from '../../assembled/runtime';
import { sha } from './pressureAlternative';

export const version = 'characterlab/selectiveHistory/1';
export const decoder = 'selectiveHistoryDecoder/1';
const rows = (v: V) => dataItems(v, 'list');
const is = (v: V, type: bigint) => typeof v !== 'boolean' && v.kind === 'record' && v.schema.typeId === type;
const eventKey = (name: string) => key(typedIdentifier(1001, text('event/protocol-' + name)));
const execution = eventKey('execution'), observation = eventKey('observation');
const rawChannel = CHANNELS + '/observation';

type Params = Parameters<typeof createCharacterRuntime>;
export function permissions(model: Params[0], component: Params[1]) {
    const character = component.tasks[0].character;
    return { character, limit: model.timeLimit,
        holders: model.selfBeliefEnabled ? [character, ...model.identityObservers] : [],
        recipients: model.communication?.recipients ?? [] };
}
type Policy = ReturnType<typeof permissions>;
export type Block = { at: bigint; packed: readonly V[]; trace: readonly V[] };
type Page = { block: Block; decisions: number[]; expressions: number[]; evidence: number[];
    protocols: number[]; received: Map<string, number> };
type Saved = { blocks: Block[]; state: V; run: string };

function tag(v: V) {
    if (typeof v === 'boolean' || v.kind !== 'list') return '';
    const h = v.items[0];
    return h && typeof h !== 'boolean' && h.kind === 'text' ? h.value : '';
}
function authorize(allowed: readonly V[], holder: V) {
    const k = key(holder);
    if (!allowed.some(h => key(h) === k)) throw Error('H4 unknown holder');
    return k;
}

function index(block: Block, policy: Policy) {
    const decisions: number[] = [], expressions: number[] = [], evidence: number[] = [], protocols: number[] = [];
    const received = new Map<string, number>(), appraisals = new Map<string, number>();
    for (const [i, v] of block.packed.entries()) {
        if (is(v, 409n)) decisions.push(i);
        if (is(v, 426n)) expressions.push(i);
        if (is(v, 203n) && dataText(f(rec(v, 203n), 11n)) === PROTOCOL_OBSERVATION_VERSION) evidence.push(i);
        const t = tag(v);
        if (t === SELF_APPRAISAL && rows(v).length === 8)
            appraisals.set(authorize(policy.holders, rows(v)[1]), i);
        if (t === rawChannel || t === RECEIVED) {
            const r = rows(rows(v)[1]), holder = authorize(policy.recipients, r[1]);
            if (key(r[2]) !== key(signed(block.at)) || received.has(holder)) throw Error('H4 receipt binding');
            // The receipt can contain a topic even when no claim reached this listener.
            if (rows(r[3]).length || (t === rawChannel && rows(r[5]).length)) received.set(holder, i);
        }
    }
    for (const [i, v] of block.trace.entries()) {
        const trace = rec(v, 160n), event = rec(f(trace, 4n), 130n), name = key(f(event, 5n));
        if (name === observation || (name === execution && is(f(trace, 13n), 433n))) protocols.push(i);
    }
    const page: Page = { block, decisions, expressions, evidence, protocols, received };
    const ordinals = decisions.length + expressions.length + evidence.length + protocols.length;
    return { page, appraisals, cost: { outputs: block.packed.length, traces: block.trace.length, ordinals,
        receipts: received.size, appraisals: appraisals.size, fields: 2 + ordinals + 2 * received.size } };
}

const meter = () => ({ pages: 0, outputs: 0, traces: 0, links: 0, lookups: 0, state: 0, interpretations: 0 });
type Meter = ReturnType<typeof meter>;
// Only these parents can contribute to the two decision views. No reading
// of plans or attempts out of the output list to answer a player request.
const parents = new Map<bigint, [bigint, bigint]>([
    [426n, [2n, 425n]], [425n, [2n, 409n]], [409n, [3n, 408n]], [408n, [2n, 403n]]
]);
function expand(page: Page, i: number, cost: Meter): V {
    cost.outputs++;
    const v = page.block.packed[i];
    if (typeof v === 'boolean' || v.kind !== 'record') return v;
    const edge = parents.get(v.schema.typeId);
    if (!edge) return v;
    const [slot, expected] = edge, x = f(v, slot);
    if (typeof x !== 'boolean' && x.kind === 'unsigned') {
        if (x.value < 0n || x.value >= BigInt(i)) throw Error('H4 backward link required');
        cost.links++;
        const parent = rec(expand(page, Number(x.value), cost), expected);
        return record(v.schema, new Map(v.fields).set(slot, parent));
    }
    rec(x, expected); // An unmatched parent stays literal.
    return v;
}

export function stamp(saved: Saved) {
    return sha(encode(list([text(version), text(decoder), text(saved.run), saved.state,
        list(saved.blocks.map(b => list([signed(b.at), list(b.packed), list(b.trace)])))])));
}

// Private, trusted archive. Only committed blocks are admitted by the
// adapter. Caller identity and the trusted checkpoint digest are external.
export class SelectiveHistory {
    private pages = new Map<bigint, Page>();
    private last = new Map<string, { page: Page; i: number }>();
    private state?: AuthoritativeState;
    private clock = -1n;
    constructor(private policy: Policy, private run: string) {}

    publish(block: Block, state: AuthoritativeState) {
        if (block.at <= this.clock) throw Error('H4 order');
        const { page, appraisals, cost } = index(block, this.policy);
        this.pages.set(block.at, page);
        for (const [k, i] of appraisals) this.last.set(k, { page, i });
        this.state = state;
        this.clock = block.at;
        return { ...cost, latestFields: this.last.size * 3 };
    }

    checkpoint(): Saved {
        if (!this.state) throw Error('H4 no commit');
        return structuredClone({ run: this.run, blocks: Array.from(this.pages.values(), p => p.block),
            state: this.state.canonicalValue() });
    }
    static restore(policy: Policy, run: string, saved: Saved, trusted: string) {
        if (saved.run !== run || !saved.blocks.length || stamp(saved) !== trusted) throw Error('H4 binding');
        const restored = new SelectiveHistory(policy, run);
        const state = restoreAuthoritativeState(saved.state);
        for (const block of structuredClone(saved.blocks)) restored.publish(block, state);
        return restored;
    }
    // Instant requests return just the original data rows. Whole-view
    // version selection still sees every version-bearing input.
    decision(view: 'player' | 'history', at?: bigint) {
        const cost = meter(), outputs: V[] = [], traces: V[] = [];
        const visit = (p: Page) => {
            cost.pages++;
            for (const i of view === 'player' ? p.decisions : p.expressions) outputs.push(expand(p, i, cost));
            if (view === 'history') {
                for (const i of p.evidence) outputs.push(expand(p, i, cost));
                for (const i of p.protocols) { cost.traces++; traces.push(p.block.trace[i]); }
            }
        };
        if (at === undefined) { for (const p of this.pages.values()) visit(p); }
        else {
            cost.lookups++;
            const p = this.pages.get(at);
            if (!p) throw Error('H4 unpublished');
            visit(p);
        }
        const value = view === 'player' ? decisionPresentationView(outputs) : decisionHistoryView(outputs, traces);
        return { bytes: encode(at === undefined ? value : rows(value)[1]), cost };
    }

    identity(holder: V) {
        const k = authorize(this.policy.holders, holder);
        if (!this.state) throw Error('H4 no commit');
        const { character: c, limit } = this.policy, cost = meter();
        const b = selfBelief(this.state.read(selfPath(c, holder)).value, c, limit, holder);
        const ref = this.last.get(k);
        cost.lookups++; cost.state++; cost.pages = ref ? 1 : 0;
        const latest = ref ? expand(ref.page, ref.i, cost) : list([]);
        const value = list([text(IDENTITY_VIEW), holder, c, signed(this.clock), list(b.history),
            b.mean ? qValue(b.mean) : list([]), latest]);
        return { bytes: encode(value), cost };
    }

    receipt(holder: V, at: bigint) {
        const k = authorize(this.policy.recipients, holder);
        const cost = meter(), page = this.pages.get(at);
        if (!page) throw Error('H4 unpublished');
        cost.lookups = 2; cost.pages = 1;
        const i = page.received.get(k), none = list([]);
        if (i === undefined) return { bytes: encode(list([none, none, none, none])), cost };
        const entry = expand(page, i, cost), raw = rows(entry)[1], r = rows(raw);
        if (key(r[1]) !== k || key(r[2]) !== key(signed(at))) throw Error('H4 foreign receipt');
        const channel = tag(entry) === rawChannel;
        const meaning = channel ? rows(interpretReceipt(raw))[3] : r[3];
        cost.interpretations = Number(channel);
        const topic = rows(r[3]).length ? (r[channel ? 6 : 4] ?? none) : none;
        return { bytes: encode(list([r[3], meaning, channel ? r[5] : none, topic])), cost };
    }
}
