import { decodeCognitive as decode } from '../../assembled/codecs';
import { CONTROL_VIEW } from '../../assembled/control';
import { MOTOR, READINESS, SLEEP_SOURCE, SLEEP_SAMPLE, sleepValue, sleepAnchor, sleepSource, compileSleep } from '../../assembled/sleepControl';
import { isTimedComparison } from '../../assembled/timedComparison';
import { dataItems, dataKey as key, dataUnsigned as uint } from '../../campaign2/canonicalData';
import { canonicalEncode as encode, list, signed, text, unsigned as u, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { AuthoritativeState, restoreAuthoritativeState, type StatePath } from '../../substrate/state';
import { loadBreadthArm, readBreadthManifest } from '../../ui/breadthRunner';
import manifest from '../../ui/breadth.json';

export const rows = (v: V) => dataItems(v, 'list');
export const sleep = (p: StatePath) => p.rootStateTypeId === 455n && p.fieldId === 3n;
export const base = readBreadthManifest(manifest);
export const origin = base.cases.find(c => c.id === 'relapse')!.arms[1];

export async function pair(arm: number) {
    if (arm !== 0 && arm !== 1) throw Error('S1 arm');
    const { source, input } = await loadBreadthArm(base, base.cases.find(c => c.id === 'relapse')!, 1);
    const slots = [...rows(decode(source.registry))], declaration = [...rows(slots[55])];
    declaration[4] = u(100);
    declaration[9] = u(300);
    slots[55] = list(declaration);
    const law = compileSleep(slots[55], true, true, true);
    const initial = restoreAuthoritativeState(decode(input.initialState)).entries();
    const anchor = initial.filter(e => sleep(e.path));
    if (anchor.length !== 1 || key(anchor[0].value) !== key(sleepValue(0n, 0))) throw Error('S1 initial conditions');
    const state = new AuthoritativeState(initial.map(e => sleep(e.path)
        ? { path: e.path, value: sleepValue(0n, 0, 15, 0, arm ? 700 : 300) } : e));
    const original = rows(decode(input.orderedInputs));
    if (!isTimedComparison(original[0])) throw Error('S1 comparison header');
    const sources: number[] = [];
    const events = original.slice(1).map(v => {
        const a = [...rows(v)];
        if (key(a[2]) !== key(SLEEP_SOURCE)) return v;
        const t = a[0];
        if (typeof t === 'boolean' || t.kind !== 'signed') throw Error('S1 source clock');
        const p = [...rows(a[3])];
        sources.push(Number(t.value));
        if (t.value === 9n) {
            p[3] = list([signed(0), signed(0), signed(0), signed(100)]);
            p[4] = u(700);
        }
        if (t.value === 10n) p[2] = list([true, true, false, true]);
        a[3] = list(p);
        sleepSource(a[3], true);
        return list(a);
    });
    if (sources.sort((a, b) => a - b).join() !== '8,9,10,11,12,13') throw Error('S1 source schedule');
    return { source: { ...source, registry: encode(list(slots)) }, law, events,
        input: { ...input, initialState: encode(state.canonicalValue()), orderedInputs: encode(list([original[0], ...events])) } };
}

const tag = (v: V, name: string) => typeof v !== 'boolean' && v.kind === 'list' && v.items.length > 0 &&
    key(v.items[0]) === key(text(name));
const option = (v: V) => rows(v).length ? Number(uint(rows(v)[0])) : null;
export function bodyReading(state: Uint8Array, fresh: readonly V[]) {
    const stored = restoreAuthoritativeState(decode(state)).entries().find(e => sleep(e.path))!;
    const anchor = sleepAnchor(stored.value);
    const outputs = (name: string) => fresh.filter(v => tag(v, name)).map(rows);
    const samples = outputs(SLEEP_SAMPLE).map(sample => rows(sample[4]).map(option));
    const motors = outputs(MOTOR).map(r => ({ burden: Number(uint(r[3])), challenge: Number(uint(r[4])),
        competence: Number(uint(r[5])), allowed: r[6] }));
    const controls = outputs(CONTROL_VIEW).map(c => {
        const r = rows(c.find(v => tag(v, READINESS))!);
        return { maintained: c[3], spare: Number(uint(c[8])), inhibited: c[9], capacity: option(r[2]),
            allowed: r[3], load: option(r[6]) };
    });
    return { anchor: { ...anchor, at: Number(anchor.at) }, samples, motors, controls };
}
