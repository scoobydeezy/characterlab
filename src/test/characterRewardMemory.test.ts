import { expect } from 'vitest';
import { habitJournal, habitObservation, cueStrength, informedExpectation, OBSERVED_OBS, rewardValue } from '../assembled/habit';
import { dataItems as items } from '../campaign2/canonicalData';
import { list, text, unsigned, typedIdentifier, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { append, decode, decoder, empty, installMemory, rebuild, strength, version } from './fixtures/rewardMemory';
import { exactTrial } from './fixtures/exactTrial';

function controls() {
    const sample = (at: number, amount: number, action = false, cue: boolean | null = true, source = at) =>
        list([text(OBSERVED_OBS), typedIdentifier(1164, unsigned(source)), unsigned(at),
            list(cue === null ? [] : [cue]), action, amount > 0, unsigned(amount)]);
    function check(rows: V[]) {
        let m = empty;
        const past: V[] = [];
        for (const row of rows) {
            past.push(row);
            m = append(m, row, 100n);
            const view = decode(m);
            const value = informedExpectation(past);
            expect(view.value).toEqual(value);
            expect(view.belief).toEqual(rewardValue(value, 100n, 'informed'));
            const experienced = past.filter(v => {
                const a = habitObservation(v, 100n, 'informed');
                return a[4] === true && items(a[3], 'list').length > 0;
            });
            expect(habitJournal(view.journal, 100n, 'informed')).toEqual(experienced);
            for (const cue of [false, true])
                expect(strength(m, cue)).toEqual(cueStrength(experienced, cue, 1, 100n, 'informed'));
            const restored = rebuild(structuredClone(m.rows), 100n);
            expect(restored).toEqual(m);
            m = restored;
        }
        expect(decode(m)).toEqual(decode(m));
        return { mean: Number(decode(m).belief?.mean ?? -1n), supports: m.rows.length,
            practice: decode(m).history.length, high: Number(m.high), low: Number(m.low) };
    }
    const one = [sample(2, 200)], two = [sample(1, 200), ...one], contradiction = sample(100, 0);
    const support = [check(one), check(two), check([...one, contradiction]), check([...two, contradiction])];
    expect(support.map(x => x.mean)).toEqual([200, 200, 100, 133]);
    const zero = [sample(1, 0), sample(2, 0)], tie = [sample(1, 1), sample(2, 0)], next = sample(100, 1);
    const rounding = [check([]), check(zero), check(tie), check([...zero, next]), check([...tie, next])];
    expect(rounding.map(x => x.mean)).toEqual([-1, 0, 0, 0, 1]);
    const history = [check([sample(1, 200, true), sample(2, 0, true)]),
        check([sample(1, 0, true), sample(2, 200, true)]), check([sample(1, 200), sample(2, 0)]),
        check([sample(1, 200, true, false), sample(2, 100, false, null)])];
    expect(history.map(x => x.high)).toEqual([16384, 32768, 0, 0]);
    expect(history[3].low).toBe(32768);
    const full = Array.from({ length: 16 }, (_, i) => sample(i + 1, i === 0 ? 1000 : 0, true));
    const boundary = check(full);
    expect(boundary.high).toBe(1);
    const first = append(empty, full[0], 100n);
    for (const bad of [sample(1, 0, false, null, 2), sample(2, 0, false, null, 1), sample(2, 1001)])
        expect(() => append(first, bad, 100n)).toThrow();
    expect(() => append(full.reduce((m, v) => append(m, v, 100n), empty), sample(17, 0), 100n)).toThrow();
    expect(() => informedExpectation([...full, sample(17, 0)])).toThrow();
    expect(() => informedExpectation([full[0], sample(2, 0, false, null, 1)])).toThrow();
    return { support, rounding, history, boundary, rejected: ['order', 'duplicate', 'range', 'capacity'] };
}

exactTrial({
    code: 'H1', id: 'relapse', split: 8, version, decoder, controls, install: installMemory,
    sources: ['src/test/characterRewardMemory.test.ts', 'src/test/fixtures/rewardMemory.ts',
        'src/assembled/habit.ts', 'src/assembled/habitExecution.ts', 'src/assembled/actionReward.ts',
        'src/campaign3/habitMath.ts', 'src/assembled/state.ts', 'src/assembled/runtime.ts'],
    check(points, arm, mode) {
        const calls = points.flatMap(p => p.measures);
        const writes = calls.filter(m => !m.roots.length);
        expect(writes.map(m => m.n)).toEqual(mode === 'restore' ? [] : [1, 2, 3, 4, 5]);
        for (const p of points) {
            for (const m of p.measures) {
                expect(m.at).toBe(p.at);
                expect(m.path).toBeTruthy();
                if (m.phase !== 140) expect(m.reads).toBe(1);
                if (m.n) expect(m.compact).toBeLessThan(m.full);
            }
            if (p.at >= 9) {
                const uses = p.measures.filter(m => m.phase !== 140);
                expect(uses.map(m => m.phase)).toEqual([70, 80]);
                for (const m of uses) expect([m.n, m.mean]).toEqual([5, 200]);
            }
        }
        expect(points.flatMap(p => p.draws)).toHaveLength(arm ? 0 : 3);
    }
});
