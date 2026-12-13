import { expect } from 'vitest';
import { compareAffectFactors as reference } from '../campaign3/affectFactorComparison';
import { ExactRational as Q } from '../substrate/exactMath';
import { decoder, installExposure, project, version } from './fixtures/exposure';
import { exactTrial } from './fixtures/exactTrial';

function controls() {
    const zero = Q.of(0n), one = Q.of(1n), domain = [undefined, zero, Q.of(1n, 3n), one];
    let missing = 0, known = 0;
    for (const likelihood of domain) for (const severity of domain)
        for (const vulnerability of domain) for (const control of domain) {
            const factors = { likelihood, severity, vulnerability, control };
            const { result } = project(factors, 'SplitExposure');
            expect(result).toEqual(reference(factors, 'SplitExposure'));
            if (result.status === 'Known') known++;
            else missing++;
        }
    const factors = { likelihood: one, severity: one, vulnerability: one, control: Q.of(1n, 3n) };
    for (const law of ['HistoricalProduct', 'ScalarUncontrolled'] as const)
        expect(project(factors, law).result).toEqual(reference(factors, law));
    for (const invalid of [{ ...factors, control: Q.of(-1n) },
        { ...factors, likelihood: undefined, severity: Q.of(2n) }, { ...factors, extra: zero }]) {
        expect(() => reference(invalid, 'SplitExposure')).toThrow();
        expect(() => project(invalid, 'SplitExposure')).toThrow();
    }
    return { known, missing, invalid: 3, otherLaws: 2 };
}

exactTrial({
    code: 'E5', id: 'sleep', split: 4, version, decoder, controls, install: installExposure,
    sources: ['src/test/characterExposure.test.ts', 'src/test/fixtures/exposure.ts',
        'src/campaign3/affectFactorComparison.ts', 'src/substrate/exactMath.ts', 'src/assembled/appraisal.ts',
        ...['reappraisal', 'selfBelief', 'embarrassment', 'causalAttribution', 'personInference',
            'interferenceExpectation'].map(name => 'src/assembled/' + name + '.ts')],
    check(points) {
        const readings = points.flatMap(p => p.measures);
        expect(readings.some(r => r.noControl && r.arithmetic < r.fullArithmetic)).toBe(true);
        expect(readings.some(r => r.branch === 'missing')).toBe(true);
        for (const r of readings) {
            expect(r.branch).not.toBe('full');
            expect(r.coordinates).toHaveLength(r.inputs.includes(null) ? 0 : 2);
            if (r.noControl) expect(r.coordinates[1]).toBe(r.coordinates[0]);
        }
        expect(points.find(p => p.at === 7)!.actions[0].status).toBe('Applied');
    }
});
