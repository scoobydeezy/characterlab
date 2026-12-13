import { vi } from 'vitest';
import { dataItems } from '../../campaign2/canonicalData';
import { ZERO } from '../../campaign2/cognitiveMath';
import * as math from '../../campaign3/embodiedMath';
import * as factors from '../../campaign3/affectFactorComparison';
import * as appraisal from '../../assembled/appraisal';
import * as reappraisal from '../../assembled/reappraisal';
import * as need from '../../assembled/need';
import * as sleep from '../../assembled/sleepControl';
import * as fatigue from '../../assembled/fatigue';
import * as habit from '../../assembled/habit';
import * as habits from '../../assembled/habitExecution';
import { observeInstant } from './reductionObservation';

export const version = 'characterlab/track-a/body/1';
export const decoder = 'bodyObservation/1';
type Use = { op: string; from: unknown; to: unknown; inputs?: unknown };
const ratio = (q: typeof ZERO) => q.numerator + '/' + q.denominator;

// Install only in the isolated A1 worker, once per arm. The scheduler, clocks,
// evidence and journals remain the character's. Restrict shared math to the
// named synchronous readers. In particular never mask a learning/restore read.
export function installBodyAblation() {
    const uses: Use[] = [];
    let reader = '';
    function inside<T>(name: string, read: () => T) {
        const prior = reader;
        reader = name;
        try { return read(); } finally { reader = prior; }
    }
    const { jointAppraisal, contextAppraisal } = appraisal;
    const { assessment, needCandidates, needRaw } = need;
    const { deficitPressure } = math;
    vi.spyOn(appraisal, 'jointAppraisal').mockImplementation((...args) =>
        inside('current', () => jointAppraisal(...args)));
    vi.spyOn(appraisal, 'contextAppraisal').mockImplementation((...args) =>
        inside(args[3] ? 'current' : 'recalled', () => contextAppraisal(...args)));
    vi.spyOn(need, 'assessment').mockImplementation((...args) =>
        inside('relief', () => assessment(...args)));
    vi.spyOn(need, 'needCandidates').mockImplementation((...args) =>
        inside(args[2].length ? 'needOffer' : 'noResponsesOffer', () => needCandidates(...args)));
    vi.spyOn(need, 'needRaw').mockImplementation((...args) =>
        inside(args[1].length ? 'needReason' : 'noResponsesReason', () => needRaw(...args)));
    vi.spyOn(math, 'deficitPressure').mockImplementation((upper, threshold) => {
        const original = deficitPressure(upper, threshold);
        if (!reader) return original;
        uses.push({ op: reader, from: ratio(original), to: ratio(ZERO), inputs: [ratio(upper), ratio(threshold)] });
        return ZERO;
    });

    // SplitExposure can take reserve fraction independently of deficit pressure.
    const { createReappraisalExecution } = reappraisal;
    const { compareAffectFactors } = factors;
    vi.spyOn(reappraisal, 'createReappraisalExecution').mockImplementation((...args) => {
        const full = createReappraisalExecution(...args);
        if (!args[0].sharedSources || !args[0].reserveCapacity) return full;
        return { ...full, appraise: (...a) => inside('reserveFraction', () => full.appraise(...a)) };
    });
    vi.spyOn(factors, 'compareAffectFactors').mockImplementation((input, law) => {
        if (reader !== 'reserveFraction' || input.vulnerability === undefined)
            return compareAffectFactors(input, law);
        uses.push({ op: reader, from: ratio(input.vulnerability), to: ratio(ZERO),
            inputs: [input.likelihood !== undefined, input.severity !== undefined, input.control !== undefined] });
        return compareAffectFactors({ ...input, vulnerability: ZERO }, law);
    });

    const { readiness, motorAssessment } = sleep;
    const { fatigueCondition } = fatigue;
    vi.spyOn(sleep, 'readiness').mockImplementation((values, d, load) => {
        const before = readiness(values, d, load);
        const after = before.known ? readiness([0, 0, 0, 500], d, load) : before;
        uses.push({ op: 'readiness', from: [before.capacity, before.allowed], to: [after.capacity, after.allowed],
            inputs: { values, load, enabled: d.enabled, threshold: d.threshold, control: d.controlEnabled } });
        return after;
    });
    vi.spyOn(sleep, 'motorAssessment').mockImplementation((...args) => {
        const before = motorAssessment(...args);
        if (before.competence === undefined) throw Error('Missing motor competence');
        const after = { ...before, challenge: 0, allowed: 0 < before.competence };
        uses.push({ op: 'motor', from: [before.challenge, before.allowed], to: [after.challenge, after.allowed],
            inputs: [before.burden, before.competence] });
        return after;
    });
    vi.spyOn(fatigue, 'fatigueCondition').mockImplementation((v, c, law, limit) => {
        const before = fatigueCondition(v, c, law, limit);
        const after = fatigueCondition(v, c, 'NoFatigue', limit);
        uses.push({ op: 'fatigue', from: before.impaired, to: after.impaired, inputs: [law, before.grade?.toString()] });
        return after;
    });

    const { createHabitExecution } = habits;
    const { rewardValue } = habit;
    vi.spyOn(habits, 'createHabitExecution').mockImplementation((...args) => {
        const full = createHabitExecution(...args), reward = args[10];
        if (!reward) return full;
        const mode = (name: string) => reward.current().practice ? 'practice' : name;
        return { ...full,
            candidates: (...a) => inside(mode('rewardOffer'), () => full.candidates(...a)),
            raw: (...a) => inside(mode('rewardReason'), () => full.raw(...a)) };
    });
    vi.spyOn(habit, 'rewardValue').mockImplementation((v, limit, numeric) => {
        const before = rewardValue(v, limit, numeric);
        if (!['rewardOffer', 'rewardReason', 'practice'].includes(reader)) return before;
        const reports = before?.samples.filter(s => dataItems(s, 'list')[4] === false) ?? [];
        const after = reader === 'practice' || before?.mean === undefined ? before
            : reports.length ? rewardValue(habit.informedExpectation(reports, limit), limit, 'informed') : undefined;
        const view = (b: typeof before) => b ? [b.mean?.toString(), b.positive, b.supports.length] : null;
        uses.push({ op: reader, from: view(before), to: view(after), inputs: [numeric, reports.length] });
        return after;
    });

    return function decodeBodyInstant(...args: Parameters<typeof observeInstant>) {
        return { ...observeInstant(...args), uses: uses.splice(0) };
    };
}
