import { decodeCognitive as decode } from '../../assembled/codecs';
import { chosenData } from '../../assembled/choice';
import { ACTION_BODY, ACTION_BODY_RECEIPT } from '../../assembled/actionBody';
import { COMM_SOURCE, LEARNED_DISCLOSURE, SIGNAL, RECEIVED, communicationSetting } from '../../assembled/communication';
import { CHANNELS, interpretReceipt } from '../../assembled/communicationChannels';
import { OPPORTUNITY_RESULT } from '../../assembled/externalObstruction';
import { dataItems, dataField, dataKey, dataText, dataUnsigned } from '../../campaign2/canonicalData';
import type { CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { restoreAuthoritativeState } from '../../substrate/state';
import { digest } from '../../ui/breadthRunner';
import { canonicalEncode } from '../../substrate/canonicalEncoding';

const list = (v: V) => dataItems(v, 'list');
const type = (v: V, n: bigint) => typeof v !== 'boolean' && v.kind === 'record' && v.schema.typeId === n;
function field(v: V, n: number) {
    if (typeof v === 'boolean' || v.kind !== 'record') throw Error('Expected record');
    return dataField(v, BigInt(n));
}
function tag(v: V) {
    if (typeof v === 'boolean' || v.kind !== 'list') return '';
    const h = v.items[0];
    return typeof h !== 'boolean' && h?.kind === 'text' ? h.value : '';
}
function time(v: V) {
    if (typeof v === 'boolean' || v.kind !== 'signed') throw Error('Expected instant');
    return Number(v.value);
}
function requireMatch(ok: boolean, label: string): asserts ok {
    if (!ok) throw Error('Unmatched ' + label);
}
// Only explicitly selected public atoms. Never serialize a nested private record.
function atom(v: V): unknown {
    if (typeof v === 'boolean') return v;
    switch (v.kind) {
        case 'text': return v.value;
        case 'unsigned': case 'signed': return String(v.value);
        case 'typedIdentifier': return [Number(v.namespaceId), atom(v.payload)];
        case 'list': return v.items.map(atom);
        case 'rational': return v.numerator + '/' + v.denominator;
        default: throw Error('Unsupported channel atom ' + v.kind);
    }
}
function one<T>(xs: T[], label: string): T {
    requireMatch(xs.length === 1, label);
    return xs[0];
}
const same = (a: V, b: V) => dataKey(a) === dataKey(b);
const tagged = (vs: readonly V[], name: string) => vs.filter(v => tag(v) === name).map(list);

// 0.186 communication has two configured recipients in source order. Check the
// admitted envelope before producing their individually scoped observations.
function message(outputs: readonly V[], setting: V, at: number) {
    const channels = tag(setting) === CHANNELS;
    const source = communicationSetting(setting, tag(setting) === LEARNED_DISCLOSURE, channels);
    const signal = one(tagged(outputs, channels ? CHANNELS + '/execution' : SIGNAL), 'emission');
    const observed = tagged(outputs, channels ? CHANNELS + '/observation' : RECEIVED);
    const interpreted = tagged(outputs, CHANNELS + '/interpretation');
    const payload = signal[channels ? 5 : 6], cue = channels ? signal[6] : undefined;
    requireMatch(time(signal[1]) === at && observed.length === 2 &&
        interpreted.length === (channels ? 2 : 0), 'communication time or multiplicity');
    requireMatch(!list(payload).length || (source.delivery && signal[4] === true), 'undelivered signal');
    requireMatch(channels || signal[5] === !!list(payload).length, 'delivery flag');
    requireMatch(!cue || !list(cue).length || source.displayEnabled, 'suppressed display');
    const recipients = observed.map((row, i) => {
        const o = list(row[1]);
        requireMatch(time(o[2]) === at && (source.access[i] ? same(o[3], payload) : !list(o[3]).length),
            'recipient signal access');
        const hasCue = channels && !!list(o[5]).length;
        let meaning = o[3];
        if (channels) {
            requireMatch(source.cueAccess[i] ? same(o[5], cue!) : !hasCue, 'recipient cue access');
            requireMatch(dataUnsigned(o[4]) === source.contexts[i], 'recipient context');
            const result = one(interpreted.filter(r => same(list(r[1])[0], o[0])), 'interpretation');
            requireMatch(same(result[1], interpretReceipt(row[1])), 'received meaning');
            meaning = list(result[1])[3];
        }
        const heard = !!list(o[3]).length;
        if (heard && signal[7]) requireMatch(same(o[channels ? 6 : 4], signal[7]), 'topic');
        return { observer: atom(o[1]), access: source.access[i], cueAccess: source.cueAccess[i],
            signal: atom(o[3]), meaning: atom(meaning), cue: hasCue ? atom(o[5]) : [],
            topic: heard && signal[7] ? atom(signal[7]) : undefined };
    });
    requireMatch(!same(list(observed[0][1])[1], list(observed[1][1])[1]), 'distinct observers');
    return { channel: channels ? 'glyph' : 'claim', sent: atom(payload), cue: cue ? atom(cue) : [],
        topic: list(payload).length && signal[7] ? atom(signal[7]) : undefined, recipients };
}

export function observeInstant(outputs: readonly V[], inputs: readonly V[], at: number) {
    const settings = inputs.map(list).filter(a => same(a[2], COMM_SOURCE) && time(a[0]) === at);
    const bodies = tagged(outputs, ACTION_BODY);
    const opportunities = tagged(outputs, OPPORTUNITY_RESULT);
    const records = outputs.filter(v => type(v, 433n));
    const actions = bodies.map(b => {
        const outcome = one(records.filter(o => same(field(o, 1), b[1])), 'world outcome');
        const attempt = field(outcome, 2), plan = field(attempt, 2);
        const decision = field(field(plan, 2), 2), option = field(chosenData(decision), 1);
        requireMatch(time(field(decision, 2)) === at && same(field(attempt, 1), b[2])
            && same(field(option, 2), b[3]), 'attempt provenance');
        const requested = Number(dataUnsigned(field(plan, 3))), completed = Number(dataUnsigned(field(outcome, 3)));
        const status = dataText(b[5]);
        requireMatch((status === 'Withheld') === (requested === 0), 'withholding');
        // Keep protocol receipt and world result separate. Neither the raw
        // expression nor the body's private reserve change is a public signal.
        const actor = atom(field(option, 1));
        const opportunity = opportunities.filter(o => same(o[2], b[1]) && same(o[3], b[2]));
        return { actor, attempt: requested ? { action: atom(b[3]), requested, completed } : null,
            status, available: opportunity.length ? atom(one(opportunity, 'opportunity')[5]) : undefined };
    });
    const signals = [...tagged(outputs, SIGNAL), ...tagged(outputs, CHANNELS + '/execution')];
    if (signals.length) requireMatch(bodies.length === 1 && same(signals[0][3], bodies[0][3]), 'speaker action');
    return {
        actions,
        speech: signals.length ? message(outputs, one(settings, 'communication source')[3], at) : undefined,
        // Absence of a physical receipt is not evidence of a deliberate refusal.
        diagnostics: { unjoined: records.length - bodies.length, communicationSources: settings.length,
            delayedReceipts: tagged(outputs, ACTION_BODY_RECEIPT).length }
    };
}

type Counts = Record<string, number>;
function add(counts: Counts, name: string) { counts[name] = (counts[name] ?? 0) + 1; }
export function fields(bytes: Uint8Array) {
    const counts: Counts = {};
    for (const { path } of restoreAuthoritativeState(decode(bytes)).entries())
        add(counts, path.rootStateTypeId + '/' + path.fieldId);
    return counts;
}

function costs() {
    return { events: {} as Counts, contributions: {} as Counts, mutations: {} as Counts,
        draws: [] as { purpose: unknown; key: string; address: string; result: unknown; span: unknown }[],
        otherDrawRecords: 0, episodeAdds: 0, episodeRemovals: 0 };
}
// Count each traced event once even when multiple owners contribute. Distinguish
// trace contributions from evaluations that cannot be recovered from the trace.
export async function traceCosts(bytes: Uint8Array) {
    const byTime = new Map<number, ReturnType<typeof costs>>();
    const events = new Set<bigint>();
    for (const t of list(decode(bytes))) {
        const e = field(t, 4), id = dataUnsigned(field(e, 1)), at = time(field(e, 2));
        const row = byTime.get(at) ?? costs();
        byTime.set(at, row);
        if (!events.has(id)) {
            events.add(id);
            add(row.events, JSON.stringify(atom(field(e, 5))));
        }
        add(row.contributions, JSON.stringify(atom(field(t, 5))));
        for (const diff of list(field(t, 17))) {
            const p = field(diff, 1), name = dataUnsigned(field(p, 1)) + '/' + dataUnsigned(field(p, 2));
            add(row.mutations, name);
            if (name === '346/1') {
                if (!field(diff, 2) && field(diff, 4)) row.episodeAdds++;
                if (field(diff, 2) && !field(diff, 4)) row.episodeRemovals++;
            }
        }
        for (const d of list(field(t, 14))) {
            if (!type(d, 411n)) { row.otherDrawRecords++; continue; }
            const address = field(d, 1);
            row.draws.push({ purpose: atom(field(address, 2)), key: await digest(canonicalEncode(field(d, 2))),
                address: await digest(canonicalEncode(address)), result: atom(field(d, 3)), span: atom(field(d, 4)) });
        }
    }
    return byTime;
}
