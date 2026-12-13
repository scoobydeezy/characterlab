import { expect } from 'vitest';
import { dataKey as key } from '../campaign2/canonicalData';
import { list, text, unsigned } from '../substrate/canonicalEncoding';
import { ExactRational as Q } from '../substrate/exactMath';
import { DISUSE_PROCEDURES, disusedSkill, q } from '../assembled/skill';
import { decoder, installSkillAge, matches, version } from './fixtures/skillAge';
import { exactTrial } from './fixtures/exactTrial';

function controls() {
    const procedure = text('A'), parent = 9n;
    const value = (anchor = 3n, count = 1n) =>
        list([text(DISUSE_PROCEDURES), q(Q.of(0n)), unsigned(count), procedure, unsigned(anchor)]);
    const input: Parameters<typeof disusedSkill> = [value(), procedure, 7n, 100n];
    const age = disusedSkill(...input), entry = { parent, input, age };
    const rate = Q.of(1n, 2n);
    const profile = { practiceRate: rate, expectationRate: rate, formationRate: rate,
        interferenceLoss: rate, disuseInterval: 4n, disuseRetention: rate };
    expect(matches(entry, parent, [value(), procedure, 7n, 100n])).toBe(true);
    const differences: Record<string, typeof input> = {
        missing: [undefined, procedure, 7n, 100n], anchor: [value(4n), procedure, 7n, 100n],
        count: [value(3n, 2n), procedure, 7n, 100n], procedure: [value(), text('B'), 7n, 100n],
        time: [value(), procedure, 8n, 100n], limit: [value(), procedure, 7n, 1000000n],
        calibration: [value(), procedure, 7n, 100n, profile]
    };
    for (const changed of Object.values(differences)) expect(matches(entry, parent, changed)).toBe(false);
    expect(matches(entry, 10n, input)).toBe(false);
    expect(matches(undefined, parent, input)).toBe(false);
    expect(disusedSkill(...differences.anchor).K).toEqual(age.K);
    expect(disusedSkill(...differences.anchor).intervals).toBe(0n);
    expect(age.intervals).toBe(1n);
    expect(() => disusedSkill(...differences.procedure)).toThrow();
    expect(() => disusedSkill(value(8n), procedure, 7n, 100n)).toThrow();
    return { refused: [...Object.keys(differences), 'parent', 'interrupted'], rejected: ['procedure', 'future'] };
}

const ratio = (v: Q) => v.numerator + '/' + v.denominator;
exactTrial({
    code: 'E3', id: 'skill', split: 6, version, decoder, controls,
    sources: ['src/test/characterSkillAge.test.ts', 'src/test/fixtures/skillAge.ts',
        'src/assembled/skill.ts', 'src/assembled/skillExecution.ts', 'src/assembled/body.ts',
        'src/assembled/runtime.ts', 'src/campaign3/developmentComponent.ts'],
    install() {
        const drain = installSkillAge();
        return () => drain().map(({ holder, parent, procedure, at, eligible, loss, hit, before, after }) => ({
            holder: key(holder), parent: String(parent), procedure: key(procedure), at: Number(at), eligible,
            loss, hit, present: before.present, anchor: Number(before.anchorAt), intervals: Number(before.intervals),
            count: Number(before.count), stored: ratio(before.anchorK), current: ratio(before.K), after: ratio(after),
            evaluations: hit ? 1 : 3, fullEvaluations: 3, powers: Number(before.anchorK.numerator !== 0n)
        }));
    },
    check(points, arm, mode) {
        for (const p of points) {
            const events = p.events['[1001,"event/assembled-practice"]'] ?? 0;
            expect(p.measures).toHaveLength(events);
            for (const m of p.measures) {
                expect([m.at, m.hit, m.eligible, m.loss]).toEqual([p.at, true,
                    [3, 6, 7, 8].includes(p.at), p.at === 7 && arm === 1]);
                expect(p.mutations['785/1'] ?? 0).toBe(Number(m.eligible));
                if (p.at === 7 || p.at === 8) expect(p.actions[0].status).toBe('Blocked');
            }
        }
        const readings = points.flatMap(p => p.measures);
        expect(readings.map(m => m.at)).toEqual(mode === 'restore' ? [7, 8, 9, 10] : [3, 4, 6, 7, 8, 9, 10]);
        const read = (at: number) => readings.find(m => m.at === at)!;
        expect([read(7).anchor, read(7).intervals, read(7).current, read(7).after])
            .toEqual([3, 1, '1/4', arm ? '1/8' : '3/8']);
        expect(read(9).procedure).not.toBe(read(7).procedure);
        expect([read(9).anchor, read(9).current]).toEqual([6, '1/2']);
        expect([read(10).procedure, read(10).current, points.at(-1)!.actions[0].status])
            .toEqual([read(7).procedure, arm ? '1/4' : '1/2', arm ? 'Blocked' : 'Applied']);
    }
});
