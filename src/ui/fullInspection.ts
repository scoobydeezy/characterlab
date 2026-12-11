import {RANDOM_ALGORITHM_VERSION} from '../substrate/random';
/** Decoder for full assembled0.186/0.187 only. Raw data is simulator inspection. */
import { canonicalEncode as encode, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { decodeCognitive as decode } from '../assembled/codecs';
import { restoreAuthoritativeState, statePathValue } from '../substrate/state';
import { dataItems as items, dataField as rawField, dataKey as key } from '../campaign2/canonicalData';
import { projectFrame, type Frame } from './view';
import { breadthReadouts, preview } from './fullReadouts';
import type { ProjectionContext } from './scenario';
import type { CharacterModelSource } from '../assembled/character';
import type { Snapshot, SemanticField, TraceGroup, Draw, ScheduledInput } from './inspection';
export const hash = async (bytes: Uint8Array) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array(bytes).buffer)), x => x.toString(16).padStart(2, '0')).join('');
const f = (v: V, n: bigint) => { if (typeof v === 'boolean' || v.kind !== 'record')
    throw Error('Expected inspection record'); return rawField(v, n); };
const numeric = (v: V) => { if (typeof v === 'boolean' || !('value' in v))
    throw Error('Expected numeric inspection value'); return Number(v.value); };
export function inputSchedule(bytes: Uint8Array): ScheduledInput[] { return items(decode(bytes), 'list').map(v => { const a = items(v, 'list'); return { at: numeric(a[0]), phase: preview(a[1]), kind: preview(a[2]).replace('event/', ''), detail: preview(a[3]) }; }); }
function contextFor(snapshot: Snapshot, source: CharacterModelSource): ProjectionContext {
    const state = restoreAuthoritativeState(decode(snapshot.state)), body = state.entries().find(e => e.path.rootStateTypeId === 455n && e.path.fieldId === 1n), selector = body?.path.selectors[0];
    const holder = selector?.kind === 'mapKey' ? selector.key : undefined;
    const people = state.entries().filter(e => e.path.rootStateTypeId === 810n && e.path.fieldId === 1n).flatMap(e => { const s = e.path.selectors[0]; if (s?.kind !== 'mapKey')
        return []; const a = items(s.key, 'list'); return holder && key(a[0]) === key(holder) ? [a[1]] : []; });
    return { source, bindings: { holder, ...(people.length === 1 ? { person: people[0] } : {}) } };
}
export async function projectFull(snapshot: Snapshot, history: Uint8Array, source: CharacterModelSource, provided?: ProjectionContext): Promise<Frame> {
    const frame = projectFrame(snapshot, history, provided ?? contextFor(snapshot, source)), at = Number(snapshot.clock), fields: SemanticField[] = [];
    const add = (key: string, group: string, label: string, value: string) => fields.push({ key, group, label, value, status: value === 'Unknown' ? 'unknown' : /^(Unavailable|Not reported)/.test(value) ? 'unavailable' : 'known' });
    for (const m of frame.metrics ?? [])
        add('metric/' + m.id, m.kind, m.label, m.value);
    const readouts = breadthReadouts(snapshot, history, source);
    for (const r of readouts.readings) {
        const t = r.label.match(/ @ (\d+)$/);
        if (t && Number(t[1]) !== at)
            continue;
        if ((frame.metrics ?? []).some(m => m.label === r.label) || r.label.startsWith('Choice history') || r.label.startsWith('Latest '))
            continue;
        const label = r.label.replace(/ @ \d+$/, '');
        add('reading/' + label, 'Retained state and appraisal', label, r.value);
    }
    if (frame.personMapped) {
        add('person/estimate', 'Knowledge', 'Person estimate', frame.estimate?.exact ?? 'Unknown');
        add('person/encounters', 'Knowledge', 'Owned cooperative encounters', String(frame.cooperations));
    }
    add('decision/count', 'Decision', 'Decisions at instant', String(frame.decisions.length));
    // Multiple decisions lack declared cross-engine correspondence; do not pair by order.
    if (frame.decisions.length > 1)
        fields.push({ key: 'decision/alignment', group: 'Decision', label: 'Multiple decision alignment', value: 'No declared correspondence', status: 'unsupported' });
    else
        for (const d of frame.decisions) {
            add('decision/choice', 'Decision', 'Chosen action', d.chosenId);
            add('decision/mode', 'Decision', 'Decision mode', d.mode);
            for (const o of d.options)
                add('probability/' + o.actionId, 'Probabilities', o.action, o.probability.exact);
            for (const r of d.reasons)
                add('reason/' + r.taskId + '/' + r.actionId + '/' + r.role, 'Reasons', r.task + ' · ' + r.action + ' · ' + r.role, r.strength.exact);
        }
    if (frame.responses?.length === 1) {
        const r = frame.responses[0];
        add('response/verdict', 'Appraisal', 'Response', r.verdict);
        add('response/forecast', 'Appraisal', 'Forecast', r.forecast ?? 'Unknown');
        for (const a of r.appraisals)
            add('appraisal/' + a.taskId, 'Appraisal', a.task, a.status + (a.distance ? ' ' + a.distance : ''));
        add('execution', 'Execution', 'Requested / completed', JSON.stringify(r.execution));
    }
    const entries = restoreAuthoritativeState(decode(snapshot.state)).entries();
    const state = await Promise.all(entries.map(async (e) => ({ path: await hash(encode(statePathValue(e.path))), family: 'State family ' + e.path.rootStateTypeId, label: 'Field ' + e.path.fieldId + ' ' + e.path.selectors.map(s => preview(s.kind === 'mapKey' ? s.key : s.id)).join(' / '), value: preview(e.value), hash: await hash(encode(e.value)), bytes: encode(e.value).length })));
    const groups = new Map<string, TraceGroup>(), draws: Draw[] = [];
    for (const t of items(decode(snapshot.trace), 'list')) {
        const event = f(t, 4n);
        if (numeric(f(event, 2n)) !== at)
            continue;
        const name = preview(f(t, 5n)), phase = preview(f(event, 3n)), id = name + '/' + phase, old = groups.get(id);
        groups.set(id, { name, phase, count: (old?.count ?? 0) + 1, reads: (old?.reads ?? 0) + items(f(t, 11n), 'list').length, writes: (old?.writes ?? 0) + items(f(t, 17n), 'list').length, output: preview(f(t, 13n)).slice(0, 1600) });
        for (const d of items(f(t, 14n), 'list')) {
            if (typeof d === 'boolean' || d.kind !== 'record' || d.schema.typeId !== 411n)
                continue;
            const address = f(d, 1n);
            draws.push({ algorithm:RANDOM_ALGORITHM_VERSION,key: await hash(encode(f(d, 2n))), address: await hash(encode(address)), purpose: preview(f(address, 2n)), result: preview(f(d, 3n)), span: preview(f(d, 4n)) });
        }
    }
    frame.inspection = { version: 'inspection/1', fields, stateLayout: source.rulesVersion, state, draws, trace: [...groups.values()], stateBytes: snapshot.state.length, outputBytes: snapshot.outputs.length, traceBytes: snapshot.trace.length };
    return frame;
}
