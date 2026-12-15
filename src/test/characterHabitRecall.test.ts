import { expect } from 'vitest';
import { cueStrength, OBSERVED_OBS, rewardValue, informedExpectation } from '../assembled/habit';
import { list, text, unsigned, typedIdentifier, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { ExactRational as Q } from '../substrate/exactMath';
import { version, decoder, empty, learn, access, strength, estimate, install } from './fixtures/habitRecall';
import { exactTrial } from './fixtures/exactTrial';

function controls() {
    const sample = (at: number, amount: number, cue: boolean | null = true, action = true, id = at) =>
        list([text(OBSERVED_OBS), typedIdentifier(1164, unsigned(id)), unsigned(at),
            list(cue === null ? [] : [cue]), action, amount > 0, unsigned(amount)]);
    let prefixes = 0;
    function compare(rows: V[]) {
        let m = empty;
        const practiced: V[] = [];
        for (const [i, row] of rows.entries()) {
            m = learn(structuredClone(m), row);
            const { samples, ...expected } = rewardValue(informedExpectation(rows.slice(0, i + 1)), 100n, 'informed')!;
            expect(estimate(m)).toEqual(expected);
            if (typeof row !== 'boolean' && row.kind === 'list' && row.items[4] &&
                typeof row.items[3] !== 'boolean' && row.items[3].kind === 'list' && row.items[3].items.length)
                practiced.push(row);
            for (const cue of [false, true]) {
                const full = cueStrength(practiced, cue, 1, 100n, 'informed');
                expect(strength(m, cue)).toEqual(full);
                expect(access(m, cue)).toBe(full.compare(Q.of(1n, 2n)) >= 0);
            }
            expect(access(m)).toBe(false);
            prefixes++;
        }
        return m;
    }
    const only = compare([sample(1, 1), sample(2, 0, null, false)]);
    expect([estimate(only)?.mean, access(only, true)]).toEqual([0n, true]);
    const reversed = compare([sample(1, 1), sample(2, 0)]);
    expect([estimate(reversed)?.mean, access(reversed, true)]).toEqual([0n, false]);
    const hidden = compare([sample(1, 1, false), sample(2, 0, null), sample(3, 300, true, false)]);
    expect([access(hidden, false), access(hidden, true)]).toEqual([true, false]);
    const a = compare([sample(1, 200), sample(2, 400)]), b = compare([sample(1, 300), sample(2, 300)]);
    expect(a).toEqual(b);
    expect(learn(a, sample(3, 0))).toEqual(learn(b, sample(3, 0)));
    expect(compare([sample(1, 0), sample(2, 400)]).high).not.toBe(a.high);
    const long = compare(Array.from({ length: 16 }, (_, i) => sample(i + 1, i ? 0 : 1)));
    expect([long.high, access(long, true)]).toEqual([1, false]);
    for (const bad of [sample(2, 1), sample(3, 1, true, true, 1), sample(3, 1001)])
        expect(() => learn(a, bad)).toThrow();
    expect(() => learn(long, sample(17, 1))).toThrow();
    // For every representable prior the top bit after one update is the new sign.
    for (let h = 0; h < 65536; h++) {
        if ((h >> 1) >= 32768 || ((h >> 1) | 32768) < 32768) throw Error('H7 threshold');
    }
    return { prefixes, transitions: 131072, reversal: [only.high, reversed.high], residual: long.high };
}
exactTrial({
    code: 'H7', id: 'relapse', split: 8, version, decoder, controls, install,
    sources: ['src/test/characterHabitRecall.test.ts', 'src/test/fixtures/habitRecall.ts',
        'src/assembled/habit.ts', 'src/assembled/habitExecution.ts', 'src/assembled/actionReward.ts',
        'src/campaign3/habitMath.ts', 'src/assembled/runtime.ts'],
    check(points, arm, mode) {
        const calls = points.flatMap(p => p.measures);
        expect(calls.filter(m => m.phase === 140).map(m => m.n)).toEqual(mode === 'restore' ? [] : [1,2,3,4,5]);
        for (const p of points) {
            for (const m of p.measures) {
                expect(m.at).toBe(p.at);
                if (m.phase !== 140) expect([m.reads, m.journal]).toEqual([1, Number(m.phase === 70)]);
                if (m.n === 5) expect([m.mean, m.high]).toEqual([200, 32768]);
            }
            if (p.at >= 9) expect(p.measures.map(m => m.phase)).toEqual([70, 80]);
        }
        expect(calls.some(m => m.gate !== undefined)).toBe(true);
        expect(points.flatMap(p => p.draws)).toHaveLength(arm ? 0 : 3);
    }
});
