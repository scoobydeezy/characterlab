import { expect } from 'vitest';
import { cueStrength, OBSERVED_OBS } from '../assembled/habit';
import { list, text, unsigned, typedIdentifier } from '../substrate/canonicalEncoding';
import { decoder, installCueStrength, strength, version } from './fixtures/cueStrength';
import { exactTrial } from './fixtures/exactTrial';

function controls() {
    const sample = (at: number, cue: boolean, positive: boolean) => list([text(OBSERVED_OBS),
        typedIdentifier(1164, unsigned(at)), unsigned(at), list([cue]), true, positive, unsigned(positive ? 1 : 0)]);
    const histories = ['', '1', '10', '01', '1000', '1a0b', 'b0a1', '1111111111111111', '1000000000000000'];
    const cases = histories.flatMap(history => [true, false].map(cue => {
        const rows = [...history].map((c, i) => sample(i + 1, '01'.includes(c), '1b'.includes(c)));
        const expected = cueStrength(rows, cue, 1, 100n, 'informed');
        const { live, result } = strength(rows, cue, 1, 100n, 'informed');
        expect(live).toBe(true);
        expect(result).toEqual(expected);
        return { history, cue, value: result.numerator + '/' + result.denominator };
    }));
    expect(cases.filter(c => c.cue && ['10', '01'].includes(c.history)).map(c => c.value)).toEqual(['1/4', '1/2']);
    const rows = [sample(1, true, true)];
    for (const law of [2, 3]) {
        const alternative = strength(rows, true, law, 100n, 'informed');
        expect(alternative.live).toBe(false);
        expect(alternative.result).toEqual(cueStrength(rows, true, law, 100n, 'informed'));
    }
    for (const fn of [cueStrength, strength]) expect(() => fn([list([])], true, 1, 100n, 'informed')).toThrow();
    return { cases, fallback: [2, 3], rejected: 'malformed' };
}

exactTrial({
    code: 'E6', id: 'relapse', split: 8, version, decoder, controls, install: installCueStrength,
    sources: ['src/test/characterCueStrength.test.ts', 'src/test/fixtures/cueStrength.ts',
        'src/assembled/habit.ts', 'src/assembled/habitExecution.ts', 'src/assembled/actionReward.ts',
        'src/campaign3/habitMath.ts', 'src/substrate/exactMath.ts'],
    check(points, arm, mode) {
        const readings = points.flatMap(p => p.measures);
        expect(readings.every(m => m.live)).toBe(true);
        expect(readings.filter(m => m.rows).map(m => m.rows)).toEqual(mode === 'restore' ?
            [4, 4, 4, 4, 4] : [1, 2, 3, 4, 4, 4, 4, 4]);
        expect(readings.some(m => m.matched > 0 && m.visits < m.fullVisits)).toBe(true);
        expect(points.filter(p => p.at >= 9).map(p => p.actions[0].status)).toEqual(Array(5).fill('Withheld'));
        expect(points.flatMap(p => p.draws)).toHaveLength(arm ? 0 : 3);
    }
});
