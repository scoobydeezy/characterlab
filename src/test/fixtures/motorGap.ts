import { expect, vi } from 'vitest';
import * as sleep from '../../assembled/sleepControl';
import { CONTROL_VIEW } from '../../assembled/control';
import { decodeCognitive } from '../../assembled/codecs';
import { dataKey, dataUnsigned } from '../../campaign2/canonicalData';
import { canonicalEncode, list, text, unsigned, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { roundEven } from '../../substrate/exactMath';
import { SchedulerContractError } from '../../substrate/scheduler';
import { bodyReading, pair, rows } from './sleepPair';

export const version = 'characterlab/motorGap/1';
export const decoder = 'motorGapDecoder/1';
type Law = sleep.SleepDeclaration;
const full = sleep.motorAssessment;

export async function motorPair(arm: 0 | 1) {
    const { source, input, law, events } = await pair(1);
    const [header] = rows(decodeCognitive(input.orderedInputs));
    const changed = events.flatMap((event): V[] => {
        const a = [...rows(event)];
        if (dataKey(a[2]) !== dataKey(sleep.SLEEP_SOURCE)) return [event];
        const t = a[0];
        if (typeof t === 'boolean' || t.kind !== 'signed') throw Error('Missing sleep time');
        if (t.value === 10n) return [];
        if (t.value !== 9n) return [event];
        const payload = [...rows(a[3])];
        payload[4] = unsigned(698 + arm);
        a[3] = list(payload);
        sleep.sleepSource(a[3], true);
        return [list(a)];
    });
    expect(changed.length).toBe(events.length - 1);
    expect(law).toMatchObject({ clearance: 100, motorCompetence: 300, intoxication: true });
    return { source, law, events: changed,
        input: { ...input, orderedInputs: canonicalEncode(list([header, ...changed])) } };
}

// This branch only projects actual burden. No access to sensed capacity or choice.
function project(value: V, at: bigint, law: Law) {
    if (!law.intoxication || law.motorCompetence === undefined)
        throw new SchedulerContractError('INPUT_NOT_ADMITTED', 'sleep: motor version');
    const anchor = sleep.sleepAnchor(value);
    if (at < anchor.at || at > 1000000n)
        throw new SchedulerContractError('INPUT_NOT_ADMITTED', 'sleep: elapsed time');
    const branch = anchor.burden === 0 ? 'zero' : at === anchor.at ? 'same' : 'gap';
    const burden = branch === 'gap'
        ? Math.max(0, anchor.burden - Number(at - anchor.at) * law.clearance) : anchor.burden;
    const challenge = branch === 'zero' ? 0 : Number(roundEven(BigInt(burden), 2n));
    const competence = law.motorCompetence;
    return { branch, result: { burden, challenge, competence, allowed: challenge < competence } } as const;
}

type Call = { at: number; branch: 'full' | 'zero' | 'same' | 'gap'; result: ReturnType<typeof full> };
export function installMotor(reduced: boolean) {
    const calls: Call[] = [];
    const evaluate = reduced ? project : (value: V, at: bigint, law: Law) =>
        ({ branch: 'full', result: full(value, at, law) } as const);
    vi.spyOn(sleep, 'motorAssessment').mockImplementation((value, at, law) => {
        const { branch, result } = evaluate(value, at, law);
        calls.push({ at: Number(at), branch, result });
        return result;
    });
    return () => calls.splice(0);
}

// Counts refer to B08 only. The unchanged source and consequence are counted separately.
export function motorCosts(calls: Call[]) {
    const n = calls.length;
    const count = (key: Call['branch']) => calls.filter(c => c.branch === key).length;
    const zero = count('zero'), same = count('same'), gap = count('gap'), full = count('full');
    return { full, zero, same, gap, physicalReads: n, strictComparisons: n, debt: full, phase: full,
        clearance: full + gap, rounds: n - zero, zeroTests: n - full, clockEquality: same + gap };
}

function tagged(v: V, tag: string) {
    return typeof v !== 'boolean' && v.kind === 'list' && v.items.length && dataKey(v.items[0]) === dataKey(text(tag));
}
// Unchanged canonical schema. Match the actual adapter calls to independent output records.
export function decodeMotor(state: Uint8Array, fresh: readonly V[], at: number, calls: Call[]) {
    const body = bodyReading(state, fresh);
    const receivers = fresh.filter(v => tagged(v, sleep.SLEEP_RECEIPT)).length;
    const sensed = fresh.filter(v => tagged(v, CONTROL_VIEW)).map(v => {
        const view = rows(rows(v).find(x => tagged(x, sleep.READINESS))!);
        return rows(view[4]).length > 0;
    });
    expect(calls.map(c => c.result)).toEqual(body.motors);
    const motors = fresh.filter(v => tagged(v, sleep.MOTOR)).map(rows);
    for (const [i, row] of motors.entries()) {
        const time = row[2];
        if (typeof time === 'boolean' || time.kind !== 'signed' || Number(time.value) !== at ||
            calls[i].at !== at || row.length !== 7 || dataUnsigned(row[5]) !== 300n) throw Error('Motor record');
    }
    return { ...body, receivers, sensed };
}

export function directChecks(law: Law) {
    const { sleepValue, sleepElapsed, sleepRecover } = sleep;
    const probes: unknown[] = [];
    function check(name: string, value: V, at: bigint, d = law) {
        const ref = full(value, at, d), cut = project(value, at, d);
        expect(cut.result, name).toEqual(ref);
        probes.push({ name, ...cut });
        return ref;
    }
    const anchor = (b: number) => sleepValue(9n, 940, 23, b, 700);
    const before = anchor(699);
    for (const t of [10n, 11n, 12n])
        expect(check('crossing ' + t, before, t).allowed).toBe(t >= 11n);
    const split = sleepElapsed(before, 10n, law);
    expect(check('split', split, 11n)).toEqual(full(before, 11n, law));
    expect(check('before dose', split, 10n).burden).toBe(599);
    const disturbed = sleepRecover(split, false, law, 100);
    expect(check('dose before crossing', disturbed, 11n).allowed).toBe(false);
    expect(check('saturated', sleepRecover(split, false, law, 1000), 11n).burden).toBe(900);
    expect(check('horizon', before, 1000000n).burden).toBe(0);
    expect(check('no clearance', before, 1000000n, { ...law, clearance: 0 }).burden).toBe(699);
    for (const [b, c, pass] of [[0,0,false], [0,1,true], [598,300,true], [599,300,false],
        [601,301,true], [602,301,false], [998,500,true], [999,500,false], [1000,501,true]] as const)
        expect(check(b + '/' + c, anchor(b), 9n, { ...law, motorCompetence: c }).allowed).toBe(pass);

    const rejected: string[] = [];
    for (const [v, t, d] of [[anchor(0), 8n, law], [anchor(0), 1000001n, law],
        [sleepValue(9n, 0, 24), 9n, law], [sleepValue(9n, 1001), 9n, law],
        [sleepValue(9n, 0, 8, 0, 1001), 9n, law], [anchor(0), 9n, { ...law, intoxication: false }]] as const) {
        const original = dataKey(v);
        const reject = (fn: typeof full | typeof project) => {
            try { fn(v, t, d); } catch (error) {
                if (!(error instanceof SchedulerContractError)) throw error;
                expect(dataKey(v)).toBe(original);
                return error.code + '/' + error.message;
            }
            throw Error('Invalid motor input accepted');
        };
        const reason = reject(full);
        expect(reject(project)).toBe(reason);
        rejected.push(reason);
    }
    return { probes, rejected };
}
