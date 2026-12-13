import { expect, vi } from 'vitest';
import * as affect from '../campaign3/affectFactorComparison';
import { ZERO } from '../campaign2/cognitiveMath';
import { ratio, surveyFamily } from './fixtures/surveyFamily';

surveyFamily('A5', record => {
    const { compareAffectFactors } = affect;
    vi.spyOn(affect, 'compareAffectFactors').mockImplementation((factors, law) => {
        const full = compareAffectFactors(factors, law);
        if (law !== 'SplitExposure') return full;
        const input = [factors.likelihood, factors.severity, factors.vulnerability, factors.control].map(ratio);
        if (full.status === 'Unavailable') {
            record('unavailable', null, null, input);
            return full;
        }
        const coordinates = full.coordinates.map(() => ZERO);
        record('affect', full.coordinates.map(ratio), coordinates.map(ratio), input);
        return { status: 'Known', coordinates };
    });
}, (uses, n) => expect(uses.length).toBeGreaterThanOrEqual(n));
