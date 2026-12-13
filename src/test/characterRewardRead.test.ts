import { dataItems } from '../campaign2/canonicalData';
import { expect } from 'vitest';
import { informedExpectation, OBSERVED_OBS, rewardValue } from '../assembled/habit';
import { list, text, unsigned, typedIdentifier } from '../substrate/canonicalEncoding';
import { consume, decoder, installRewardRead, version } from './fixtures/rewardRead';
import { exactTrial } from './fixtures/exactTrial';

function controls() {
    const sample = (at: number, amount: number) => list([text(OBSERVED_OBS), typedIdentifier(1164, unsigned(at)),
        unsigned(at), list([]), false, amount > 0, unsigned(amount)]);
    const one = sample(1, 200), two = sample(2, 200);
    for (const samples of [[one], [one, two], [sample(1, 0)], [sample(1, 0), sample(2, 1)]]) {
        const value = informedExpectation(samples);
        const full = rewardValue(value, 100n, 'informed')!;
        const ticket = { value, limit: 100n } as const;
        const decoded = consume(ticket, [value, 100n, 'informed']);
        expect(decoded).toEqual(full);
        expect(decoded!.supports.length).toBe(samples.length);
        expect(consume(ticket, [structuredClone(value), 100n, 'informed'])).toBeUndefined();
        expect(consume(ticket, [value, 1000000n, 'informed'])).toBeUndefined();
        expect(consume(ticket, [value, 100n, 'observed'])).toBeUndefined();
        expect(consume(undefined, [value, 100n, 'informed'])).toBeUndefined();
    }
    const [tag, positive, last, at, , ids, rows] = dataItems(informedExpectation([one]), 'list');
    const forged = list([tag, positive, last, at, list([unsigned(201)]), ids, rows]);
    expect(() => rewardValue(forged, 100n, 'informed')).toThrow();
    expect(() => informedExpectation([one, one])).toThrow();
    return { inputs: [[200], [200, 200], [0], [0, 1]], rejected: ['edited mean', 'duplicate'],
        guarded: ['other object', 'limit', 'mode', 'no ticket'] };
}

exactTrial({
    code: 'E4', id: 'relapse', split: 8, version, decoder, controls, install: installRewardRead,
    sources: ['src/test/characterRewardRead.test.ts', 'src/test/fixtures/rewardRead.ts',
        'src/assembled/habit.ts', 'src/assembled/habitExecution.ts', 'src/assembled/actionReward.ts',
        'src/assembled/state.ts', 'src/assembled/runtime.ts'],
    check(points, arm) {
        const uses = points.flatMap(p => p.measures);
        expect(uses.length).toBeGreaterThan(0);
        for (const p of points) {
            for (const m of p.measures) {
                expect(m.at).toBe(p.at);
                expect(m.path).toBeTruthy();
                expect(m.hit).toBe(m.present);
                expect(m.samples).toBe(m.supports.length);
            }
            if (p.at >= 9) {
                expect(p.measures.map(m => m.phase)).toEqual([70, 80]);
                const [offer, reason] = p.measures;
                expect(offer).toEqual({ ...reason, phase: 70 });
                expect([offer.samples, offer.mean]).toEqual([5, 200]);
            }
        }
        expect(points.flatMap(p => p.draws)).toHaveLength(arm ? 0 : 3);
    }
});
