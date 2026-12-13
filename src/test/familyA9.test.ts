import { expect, vi } from 'vitest';
import * as execution from '../assembled/habitExecution';
import * as habit from '../assembled/habit';
import { dataItems } from '../campaign2/canonicalData';
import { ZERO } from '../campaign2/cognitiveMath';
import { surveyFamily, ratio, fingerprint } from './fixtures/surveyFamily';

surveyFamily('A9', record => {
    const { createHabitExecution } = execution, { rewardValue, cueStrength } = habit;
    let reader = '';
    function scoped<T>(op: string, f: () => T) {
        reader = op;
        try { return f(); } finally { reader = ''; }
    }
    vi.spyOn(execution, 'createHabitExecution').mockImplementation((...args) => {
        const full = createHabitExecution(...args);
        return { ...full,
            candidates: (...a) => scoped('offer', () => full.candidates(...a)),
            raw: (...a) => scoped('reason', () => full.raw(...a)) };
    });
    vi.spyOn(habit, 'cueStrength').mockImplementation((...args) => {
        const full = cueStrength(...args);
        if (!reader) return full;
        record('cue', ratio(full), ratio(ZERO), [args[0].length, args[1]]);
        return ZERO;
    });
    vi.spyOn(habit, 'rewardValue').mockImplementation((v, limit, numeric) => {
        const full = rewardValue(v, limit, numeric);
        if (!reader) return full;
        const reports = full?.samples.filter(s => dataItems(s, 'list')[4] === false) ?? [];
        const kept = reports.length ? rewardValue(habit.informedExpectation(reports, limit), limit, 'informed') : undefined;
        const view = (b: typeof full) => b ? [b.mean?.toString(), b.positive, b.supports.map(fingerprint)] : null;
        record(reader, view(full), view(kept), reports.length);
        return kept;
    });
}, (uses, n) => expect(uses.filter(u => u.op === 'offer').length).toBeGreaterThanOrEqual(n));
