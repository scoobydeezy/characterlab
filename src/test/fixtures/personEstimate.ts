import { vi } from 'vitest';
import { dataItems as items, dataKey as key, invalidModel } from '../../campaign2/canonicalData';
import { qValue } from '../../campaign2/cognitiveMath';
import { list, text, unsigned, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { ExactRational as Q } from '../../substrate/exactMath';
import * as social from '../../assembled/social';
import * as execution from '../../assembled/socialExecution';

export const version = 'characterlab/personEstimate/1';
export const decoder = 'personEstimateDecoder/1';

// Only the observations already selected by the original phase-50 owner.
// Keep support order and reject duplicate support, as in personConfidence.
export function estimate(history: V | undefined) {
    const support: V[] = [];
    let positives = 0n, visits = 0;
    for (const observation of social.personHistory(history)) {
        visits++;
        const row = items(observation, 'list'), outcome = items(row[6], 'list');
        if (outcome.length !== 1) continue;
        if (outcome[0] === true) positives++;
        support.push(row[0]);
    }
    const n = BigInt(support.length);
    const mean = n ? Q.of(positives, n) : undefined;
    if (new Set(support.map(key)).size !== support.length) invalidModel('social duplicate confidence support');
    const confidence = list([text(social.BELIEF_CONFIDENCE), list(mean ? [qValue(mean)] : []),
        unsigned(n), list(n ? [qValue(Q.of(n, n + 1n))] : []), list(support)]);
    return { mean, confidence, visits, eligible: support.length };
}

type Estimate = ReturnType<typeof estimate>;
type Reading = { target: V; result: Estimate; priorMeanCalls: number };
type Frame = {
    targets: readonly V[];
    readings: Reading[];
    pending?: { history: V | undefined; reading: Reading };
};
export type Report = { holder: V; at: number; report: V; readings: Reading[] };

// Single serial test run. The 0.186 appraiser asks for the effective mean
// first, then the prior (possibly the very same object), then confidence.
// Keep those intervening prior calls on the full path. A handoff exists for
// exactly one target; no lookup by value, previous target, or previous tick.
export function installPersonEstimate() {
    const { createSocialExecution } = execution;
    const { personMean, personConfidence } = social;
    const reports: Report[] = [];
    let frame: Frame | undefined;
    vi.spyOn(social, 'personMean').mockImplementation(history => {
        if (!frame) return personMean(history);
        if (frame.pending) {
            frame.pending.reading.priorMeanCalls++;
            return personMean(history);
        }
        const target = frame.targets[frame.readings.length];
        if (target === undefined) throw Error('Unbound E2 mean');
        const result = estimate(history);
        frame.pending = { history, reading: { target, result, priorMeanCalls: 0 } };
        return result.mean;
    });
    vi.spyOn(social, 'personConfidence').mockImplementation(history => {
        if (!frame) return personConfidence(history);
        const entry = frame.pending;
        if (!entry || entry.history !== history) throw Error('E2 effective history changed before confidence');
        frame.pending = undefined;
        frame.readings.push(entry.reading);
        return entry.reading.result.confidence;
    });
    vi.spyOn(execution, 'createSocialExecution').mockImplementation((...args) => {
        const full = createSocialExecution(...args);
        const [holder, settings] = args;
        if (!args[14]) throw Error('E2 requires the belief confidence reader');
        return { ...full, appraise(...input) {
            if (frame || input[0].phase !== 50n) throw Error('Invalid E2 appraisal scope');
            const current: Frame = { targets: settings.targets, readings: [] };
            frame = current;
            try {
                const result = full.appraise(...input);
                if (current.pending || current.readings.length !== current.targets.length)
                    throw Error('Incomplete E2 target report');
                reports.push({ holder, at: Number(input[0].dueAt), report: result.report, readings: current.readings });
                return result;
            } finally { frame = undefined; }
        } };
    });
    return () => reports.splice(0);
}
