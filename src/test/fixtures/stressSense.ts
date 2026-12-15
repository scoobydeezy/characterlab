import { expect, vi } from 'vitest';
import * as stress from '../../assembled/regulatoryStress';
import { regulatoryAnchor } from '../../assembled/regulatoryProfile';
import { SLEEP_SOURCE, SLEEP_RECEIPT, sleepSource } from '../../assembled/sleepControl';
import { decodeCognitive as decode } from '../../assembled/codecs';
import { dataField, dataKey, dataText, dataUnsigned } from '../../campaign2/canonicalData';
import { canonicalEncode as encode, list, signed, text, unsigned, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { roundEven, ExactRational } from '../../substrate/exactMath';
import { SchedulerContractError } from '../../substrate/scheduler';
import { pair, rows } from './sleepPair';

export const version = 'characterlab/stressSense/1';
export const decoder = 'stressSenseDecoder/1';
const full = stress.stressTransition;
const { stressAnchor, stressValue } = stress;

export async function sensePair(arm: 0 | 1) {
    const original = await pair(0);
    const registry = [...rows(decode(original.source.registry))];
    const declaration = [...rows(registry[54])];
    declaration[2] = unsigned(109);
    declaration[3] = unsigned(1000);
    registry[54] = list(declaration);
    const law = stress.compileStress(registry[54]);
    expect(law.enabled).toBe(true);
    const [header] = rows(decode(original.input.orderedInputs));
    const events = original.events.map(event => {
        const a = [...rows(event)], t = a[0];
        if (dataKey(a[2]) !== dataKey(SLEEP_SOURCE)) return event;
        if (typeof t === 'boolean' || t.kind !== 'signed') throw Error('Missing source time');
        const payload = [...rows(a[3])];
        if (t.value === 9n) {
            const bias = [...rows(payload[3])];
            bias[1] = signed(arm);
            payload[3] = list(bias);
        } else if (t.value === 11n) payload[2] = list([true, false, true, true]);
        a[3] = list(payload);
        sleepSource(a[3], true);
        return list(a);
    });
    return { law, events, source: { ...original.source, registry: encode(list(registry)) },
        input: { ...original.input, orderedInputs: encode(list([header, ...events])) } };
}

// Only the imported read used by the phase-10 sensor. The stress owner's
// internal phase-52 call retains the original function and its packet.
const project: typeof full = (prior, at, uncontrolled, law) => {
    if (uncontrolled !== undefined || law.profile) throw Error('S3 requires an unprofiled observation');
    if (regulatoryAnchor(prior).profiled)
        throw new SchedulerContractError('INPUT_NOT_ADMITTED', 'regulatory stress: legacy profile anchor');
    const anchor = stressAnchor(prior);
    if (at < anchor.at || at > 1000001n)
        throw new SchedulerContractError('INPUT_NOT_ADMITTED', 'regulatory stress: nonmonotone application');
    const quant: V[] = [];
    let level = anchor.level;
    for (let time = anchor.at; time < at; time++) {
        const numerator = BigInt(law.baseline - level) * BigInt(law.decay);
        const delta = roundEven(numerator, 1000n);
        quant.push(list([text('ties-even'), signed(numerator), unsigned(1000), signed(delta)]));
        const next = Math.max(0, Math.min(1000, level + Number(delta)));
        if (next === level) break;
        level = next;
    }
    return { value: stressValue(at, level), quant, threat: undefined, dose: 0n, terms: [] };
};

const tag = (v: V, name: string) => typeof v !== 'boolean' && v.kind === 'list' &&
    v.items.length > 0 && dataKey(v.items[0]) === dataKey(text(name));
const clock = (v: V) => {
    if (typeof v === 'boolean' || v.kind !== 'signed') throw Error('Expected signed value');
    return Number(v.value);
};
const field = (v: V, i: number) => {
    if (typeof v === 'boolean' || v.kind !== 'record') throw Error('Expected record');
    return dataField(v, BigInt(i));
};
const unpack = (v: V) => {
    const a = stressAnchor(v);
    return { at: Number(a.at), level: a.level };
};

export function installSensor(reduced: boolean) {
    const evaluate = reduced ? project : full;
    const calls: { at: number; branch: string; prior: ReturnType<typeof unpack>; level: number;
        ticks: number; quant: string; emptyConsequences: number }[] = [];
    vi.spyOn(stress, 'stressTransition').mockImplementation((prior, at, threat, law) => {
        if (threat !== undefined || law.profile) throw Error('Unexpected transition at sensor');
        const result = evaluate(prior, at, threat, law);
        calls.push({ at: Number(at), branch: reduced ? 'elapsed' : 'full', prior: unpack(prior),
            level: stressAnchor(result.value).level, ticks: result.quant.length, quant: dataKey(list(result.quant)),
            emptyConsequences: result.terms.filter(v => tag(v, 'impulse')).length });
        return result;
    });
    return () => calls.splice(0);
}

export const receiptCount = (fresh: readonly V[]) => fresh.filter(v => tag(v, SLEEP_RECEIPT)).length;

// Recover both readers independently from the published trace, including denied reads.
export function decodeStress(bytes: Uint8Array) {
    const entry = () => ({
        sensors: [] as { reads: ReturnType<typeof unpack>[]; ticks: number; quant: string; floors: number;
            truth: number | null; bias: number | null; sensed: number | null }[],
        applications: [] as { prior: ReturnType<typeof unpack>; after: ReturnType<typeof unpack>;
            ticks: number; rounds: number; dose: number; consequences: number }[]
    });
    const result = new Map<number, ReturnType<typeof entry>>();
    for (const record of rows(decode(bytes))) {
        const event = field(record, 4), type = dataKey(field(event, 5));
        const sensor = type === dataKey(SLEEP_SOURCE);
        if (!sensor && type !== dataKey(stress.STRESS_APPLY)) continue;
        const at = clock(field(event, 2)), point = result.get(at) ?? entry();
        result.set(at, point);
        expect(dataUnsigned(field(event, 3))).toBe(sensor ? 10n : 52n);
        const reads = rows(field(record, 11)).filter(read => {
            const path = field(read, 2);
            return dataUnsigned(field(path, 1)) === 455n && dataUnsigned(field(path, 2)) === 2n;
        }).map(read => unpack(field(read, 4)));
        const quant = rows(field(record, 15));
        if (sensor) {
            expect(point.applications).toHaveLength(0);
            const ticks = quant.filter(v => tag(v, 'ties-even'));
            const floors = quant.filter(v => tag(v, 'sleep-sensor-floor')).map(rows);
            const axis = floors.find(r => dataUnsigned(r[1]) === 1n);
            point.sensors.push({ reads, ticks: ticks.length, quant: dataKey(list(ticks)), floors: floors.length,
                truth: axis ? Number(dataUnsigned(axis[2])) : null, bias: axis ? clock(axis[3]) : null,
                sensed: axis ? Number(dataUnsigned(axis[5])) : null });
        } else {
            const report = rows(rows(field(record, 13))[0]);
            expect(dataText(report[0])).toBe(stress.STRESS + '/applied');
            const terms = rows(report[7]);
            expect(reads).toEqual([unpack(report[3])]);
            point.applications.push({ prior: reads[0], after: unpack(report[4]), dose: Number(dataUnsigned(report[6])),
                ticks: terms.filter(v => tag(v, 'elapsed')).length, rounds: quant.length,
                consequences: terms.filter(v => tag(v, 'impulse')).length });
        }
    }
    return (at: number) => result.get(at) ?? entry();
}

export function directChecks(law: stress.StressDeclaration) {
    const probes: unknown[] = [];
    const half = { ...law, decay: 500, baseline: 0 };
    function check(name: string, prior: V, time: bigint, d = half) {
        const ref = full(prior, time, undefined, d), cut = project(prior, time, undefined, d);
        expect(cut.value, name).toEqual(ref.value);
        expect(cut.quant, name).toEqual(ref.quant);
        expect(cut.terms).toHaveLength(0);
        expect(ref.terms.filter(v => tag(v, 'impulse'))).toHaveLength(1);
        probes.push({ name, before: unpack(prior), after: unpack(cut.value), ticks: cut.quant.length });
        return cut.value;
    }
    const start = stressValue(2n, 3);
    check('same time', start, 2n);
    expect(stressAnchor(check('negative tie then plateau', start, 5n)).level).toBe(1);
    expect(stressAnchor(check('positive tie', start, 3n, { ...half, baseline: 6 })).level).toBe(5);
    check('no decay', start, 1000000n, { ...law, decay: 0 });
    check('full decay from above', stressValue(0n, 999), 3n, law);
    const initial = stressValue(0n, 941), slow = { ...half, decay: 117, baseline: 91 };
    const whole = check('whole gap', initial, 19n, slow);
    const split = check('prefix', initial, 7n, slow);
    expect(check('suffix', split, 19n, slow)).toEqual(whole);
    const recent = full(start, 3n, ExactRational.of(1n), half);
    expect(recent.dose).toBe(500n);
    expect(stressAnchor(check('recent impulse', recent.value, 4n)).level).toBe(251);
    const zero = stressValue(0n, 0);
    expect(stressAnchor(check('known zero', zero, 1n)).level).toBe(0);
    expect(full(zero, 1n, ExactRational.of(0n), half).threat).toBe(0n);
    expect(project(zero, 1n, undefined, half).threat).toBeUndefined();
    expect(() => project(zero, 1n, ExactRational.of(0n), half)).toThrow(/unprofiled observation/);
    const rejected: string[] = [];
    for (const [v, t] of [[start, 1n], [start, 1000002n], [stressValue(0n, 1001), 1n],
        [list([text(stress.STRESS)]), 1n], [stressValue(-1n, 0), 0n]] as const) {
        const key = dataKey(v);
        const reject = (fn: typeof full) => {
            try { fn(v, t, undefined, half); } catch (e) {
                if (!(e instanceof SchedulerContractError)) throw e;
                expect(dataKey(v)).toBe(key);
                return e.code + '/' + e.message;
            }
            throw Error('Invalid observation accepted');
        };
        const reason = reject(full);
        expect(reject(project)).toBe(reason);
        rejected.push(reason);
    }
    return { probes, rejected };
}
