import { vi } from 'vitest';
// @ts-expect-error Native comparison of read-only operands in this test worker.
import { isDeepStrictEqual as equal } from 'node:util';
// @ts-expect-error Private evidence fingerprints, never simulation inputs.
import { createHash } from 'node:crypto';
import { canonicalEncode, type CanonicalValue } from '../../substrate/canonicalEncoding';
import * as math from '../../campaign3/embodiedMath';
import * as factors from '../../campaign3/affectFactorComparison';
import * as appraisal from '../../assembled/appraisal';
import * as need from '../../assembled/need';
import * as sleep from '../../assembled/sleepControl';
import * as fatigue from '../../assembled/fatigue';
import * as workspace from '../../assembled/workspace';
import * as familiarity from '../../assembled/familiarity';
import * as intention from '../../assembled/intentionMemory';
import * as control from '../../assembled/control';
import * as habit from '../../assembled/habit';
import * as skill from '../../assembled/skill';
import * as social from '../../assembled/social';
import * as relationship from '../../assembled/relationship';
import * as formation from '../../assembled/formation';
import * as communication from '../../assembled/communication';
import * as performance from '../../assembled/performance';
import * as interference from '../../assembled/interferenceExpectation';

export type Call = {
    op: string;
    // Same operation, exact argument tuple. Within takes precedence over previous.
    repeat?: 'within' | 'previous';
    tag?: string;
    count?: number;
    sample?: string;
    operands?: string[];
};
const sampleId = (v?: CanonicalValue): string | undefined =>
    v === undefined ? undefined : createHash('sha256').update(canonicalEncode(v)).digest('hex');

// Only imported calls during settlement. Same-module calls bypass spies. Operands
// are read-only. Keep one instant plus the immediately preceding call per operation.
// No caching, extra evaluations, changes to returned references or simulation writes.
export function installCensus() {
    type Seen = { args: unknown[]; result: unknown };
    const last = new Map<string, Seen>(), current = new Map<string, Seen[]>();
    const calls: Call[] = [];
    let parent: Pick<Call, 'op' | 'sample'> | undefined;
    function watch<A extends unknown[], R>(op: string, fn: (...args: A) => R,
        describe: (args: A, result: R) => Partial<Call>,
        source?: (args: A) => CanonicalValue | undefined) {
        return (...args: A): R => {
            const outer = parent;
            if (source) parent = { op, sample: sampleId(source(args)) };
            try {
                const result = fn(...args);
                const row = { op, ...describe(args, result) };
                const group = current.get(op) ?? [];
                const same = group.find(entry => equal(entry.args, args));
                const prior = last.get(op);
                const match = same ?? (prior && equal(prior.args, args) ? prior : undefined);
                if (match) {
                    if (!equal(match.result, result)) throw Error('Equal operands, different result in ' + op);
                    row.repeat = same ? 'within' : 'previous';
                }
                group.push({ args, result });
                current.set(op, group);
                calls.push(row);
                return result;
            } finally { parent = outer; }
        };
    }
    const { jointAppraisal, contextAppraisal } = appraisal;
    const { needCandidates, needRaw, assessment } = need;
    const { deficitPressure } = math;
    const responses = (n: number, hasSample: boolean) => ({ count: n, tag: hasSample ? 'current' : 'absent' });
    vi.spyOn(appraisal, 'jointAppraisal').mockImplementation(watch('joint', jointAppraisal,
        ([, sample]) => ({ tag: sample ? 'current' : 'absent' }), a => a[1]));
    vi.spyOn(appraisal, 'contextAppraisal').mockImplementation(watch('context', contextAppraisal,
        a => ({ tag: a[3]?.sample ? 'current' : a[3] ? 'missingSample' : 'noCurrent' }), a => a[3]?.sample));
    vi.spyOn(need, 'assessment').mockImplementation(watch('assessment', assessment,
        ([e]) => ({ tag: e?.sample ? 'current' : 'absent' }), a => a[0]?.sample));
    vi.spyOn(need, 'needCandidates').mockImplementation(watch('offer', needCandidates,
        a => responses(a[2].length, !!a[3]?.sample), a => a[3]?.sample));
    vi.spyOn(need, 'needRaw').mockImplementation(watch('reason', needRaw,
        a => responses(a[1].length, !!a[2]?.sample), a => a[2]?.sample));
    vi.spyOn(math, 'deficitPressure').mockImplementation(watch('pressure', deficitPressure,
        (a, result) => ({ tag: (parent?.op ?? 'other') + (result.numerator === 0n ? '/zero' : '/positive'),
            sample: parent?.sample, operands: a.map(q => q.numerator + '/' + q.denominator) })));

    const { readiness, motorAssessment } = sleep;
    const { fatigueCondition } = fatigue;
    const { sharedWorkspace } = workspace;
    const { deriveFamiliarity } = familiarity;
    const { compareAffectFactors } = factors;
    const { controlAllocation } = control;
    const { selectedInstructions } = intention;
    vi.spyOn(sleep, 'readiness').mockImplementation(watch('readiness', readiness,
        (_, r) => ({ tag: r.known ? 'known' : 'unknown' })));
    vi.spyOn(sleep, 'motorAssessment').mockImplementation(watch('motor', motorAssessment,
        (_, r) => ({ tag: r.burden === 0 ? 'zero' : 'burden' })));
    vi.spyOn(fatigue, 'fatigueCondition').mockImplementation(watch('fatigue', fatigueCondition,
        (_, r) => ({ tag: r.known ? 'known' : 'unknown' })));
    vi.spyOn(workspace, 'sharedWorkspace').mockImplementation(watch('workspace', sharedWorkspace,
        ([, , , d], r) => ({ count: d.length, tag: !d.length ? 'noDelivery' :
            !d.some(x => x.episodes.length) ? 'noEpisodes' : !r.sourceIds.length ? 'noneSelected' : 'selected' })));
    vi.spyOn(familiarity, 'deriveFamiliarity').mockImplementation(watch('familiarity', deriveFamiliarity,
        ([, prior]) => ({ count: prior.length })));
    vi.spyOn(factors, 'compareAffectFactors').mockImplementation(watch('factors', compareAffectFactors,
        ([, law], r) => ({ tag: law + '/' + r.status })));
    vi.spyOn(control, 'controlAllocation').mockImplementation(watch('allocation', controlAllocation,
        (a, r) => ({ tag: a[2] ? 'active' : 'inactive', count: r.reserved })));
    vi.spyOn(intention, 'selectedInstructions').mockImplementation(watch('instructions', selectedInstructions,
        ([report], r) => ({ tag: report ? 'report' : 'absent', count: r.length })));

    const { cueStrength, rewardValue } = habit;
    const { disusedSkill } = skill;
    const { personConfidence } = social;
    const { relationshipRaw } = relationship;
    const { finalFormationSignals } = formation;
    const { communicationSetting } = communication;
    const { monitorRoute } = performance;
    const { interferenceAppraisal } = interference;
    const presence = (v: unknown) => ({ tag: v === undefined ? 'absent' : 'present' });
    vi.spyOn(habit, 'cueStrength').mockImplementation(watch('cue', cueStrength, ([rows]) => ({ count: rows.length })));
    vi.spyOn(habit, 'rewardValue').mockImplementation(watch('reward', rewardValue, ([v]) => presence(v)));
    vi.spyOn(skill, 'disusedSkill').mockImplementation(watch('skill', disusedSkill, ([v]) => presence(v)));
    vi.spyOn(social, 'personConfidence').mockImplementation(watch('confidence', personConfidence, ([v]) => presence(v)));
    vi.spyOn(relationship, 'relationshipRaw').mockImplementation(watch('relationship', relationshipRaw,
        ([, history]) => presence(history)));
    vi.spyOn(formation, 'finalFormationSignals').mockImplementation(watch('formation', finalFormationSignals,
        ([, prior]) => presence(prior)));
    vi.spyOn(communication, 'communicationSetting').mockImplementation(watch('communication', communicationSetting,
        (_, r) => ({ tag: r.delivery ? 'enabled' : 'disabled' })));
    vi.spyOn(performance, 'monitorRoute').mockImplementation(watch('route', monitorRoute,
        a => ({ count: a[4].length })));
    vi.spyOn(interference, 'interferenceAppraisal').mockImplementation(watch('interference', interferenceAppraisal,
        ([history]) => ({ count: history.length })));

    return () => {
        for (const [name, entries] of current) last.set(name, entries[entries.length - 1]);
        current.clear();
        vi.clearAllMocks();
        return calls.splice(0);
    };
}
