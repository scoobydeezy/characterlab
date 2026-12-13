import { vi } from 'vitest';
import * as affect from '../../campaign3/affectFactorComparison';
import { ExactRational as Q } from '../../substrate/exactMath';

export const version = 'characterlab/exposure/1';
export const decoder = 'exposureDecoder/1';
const keys = ['likelihood', 'severity', 'vulnerability', 'control'] as const;
const zero = Q.of(0n), one = Q.of(1n), two = Q.of(2n);
const full = affect.compareAffectFactors;
const ratio = (v: Q) => v.numerator + '/' + v.denominator;

export function project(input: affect.AffectFactors, law: affect.AffectCandidate): {
    result: affect.AffectProjection; branch: string; unit?: boolean; free?: boolean;
} {
    const fallback = () => ({ result: full(input, law), branch: 'full' });
    if (law !== 'SplitExposure' || !input || Object.getPrototypeOf(input) !== Object.prototype) return fallback();
    const fields = Object.getOwnPropertyDescriptors(input);
    if (Reflect.ownKeys(fields).length !== 4 || keys.some(k => !fields[k] || !('value' in fields[k]))) return fallback();
    const values = keys.map(k => fields[k].value);
    for (const v of values) {
        if (v !== undefined && (!(v instanceof Q) || v.compare(zero) < 0 || v.compare(one) > 0)) return fallback();
    }
    if (values.some(v => v === undefined))
        return { result: Object.freeze({ status: 'Unavailable' as const }), branch: 'missing' };
    const [p, s, v, c] = values as Q[];
    const unit = v.numerator === v.denominator, free = c.numerator === 0n;
    const base = p.multiply(s);
    const exposure = unit ? base : base.multiply(one.add(v)).divide(two);
    const uncontrolled = free ? exposure : exposure.multiply(one.subtract(c));
    return { result: Object.freeze({ status: 'Known' as const, coordinates: Object.freeze([exposure, uncontrolled]) }),
        branch: 'exact', unit, free };
}

export function installExposure() {
    const reports: { branch: string; inputs: (string | null)[]; coordinates: string[]; unit: boolean;
        noControl: boolean; fullArithmetic: number; arithmetic: number; predicates: number }[] = [];
    vi.spyOn(affect, 'compareAffectFactors').mockImplementation((input, law) => {
        const { result, branch, unit, free } = project(input, law);
        const known = result.status === 'Known';
        reports.push({ branch, inputs: keys.map(k => input[k] ? ratio(input[k]!) : null),
            coordinates: known ? result.coordinates.map(ratio) : [], unit: !!unit, noControl: !!free,
            fullArithmetic: known ? 6 : 0, arithmetic: known ? 6 - (unit ? 3 : 0) - (free ? 2 : 0) : 0,
            predicates: branch === 'exact' ? 2 : 0 });
        return result;
    });
    return () => reports.splice(0);
}
