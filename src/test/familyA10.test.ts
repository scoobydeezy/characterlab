import { expect, vi } from 'vitest';
import * as social from '../assembled/socialExecution';
import { fingerprint, ratio, surveyFamily } from './fixtures/surveyFamily';

surveyFamily('A10', record => {
    const { createSocialExecution } = social;
    vi.spyOn(social, 'createSocialExecution').mockImplementation((...args) => {
        const full = createSocialExecution(...args);
        return { ...full,
            appraise(...a) {
                const value = full.appraise(...a);
                const likelihoods = new Map(value.likelihoods);
                const before = [...likelihoods.values()].map(ratio);
                for (const task of likelihoods.keys()) likelihoods.set(task, undefined);
                record('likelihood', before, [...likelihoods.values()].map(ratio), [...likelihoods.keys()]);
                return { ...value, likelihoods };
            },
            motive(event, input) {
                const value = full.motive(event, input);
                if (!value) return value;
                record('knowledge', fingerprint(value.output), fingerprint(input));
                return { ...value, output: input };
            }
        };
    });
}, (uses, n) => expect(uses.filter(u => u.op === 'likelihood')).toHaveLength(n));
