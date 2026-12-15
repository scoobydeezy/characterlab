import { expect } from 'vitest';
import { disusedPractice, disusedSkill } from '../assembled/skill';
import { text } from '../substrate/canonicalEncoding';
import { ExactRational as Q } from '../substrate/exactMath';
import { decoder, decode, installSkillMemory, practice, readPacket, version, type Packet } from './fixtures/skillMemory';
import { exactTrial } from './fixtures/exactTrial';

const unit = 2 ** 30;
function controls() {
    const p = text('A');
    let comparisons = 0;
    function step(row: Packet | undefined, at: bigint, phase = 4, eligible = true, loss = false) {
        const next = practice(readPacket(row, at), p, phase, eligible, loss);
        const full = disusedPractice(decode(row, p, at), p, at, 100n, phase, eligible, loss);
        expect(next.result).toEqual(full);
        if (full.changed) expect(decode(next.write, p, at)).toEqual(full.value);
        else expect(next.write).toBeUndefined();
        comparisons++;
        return next.write ?? row;
    }
    const train = (start: bigint) => step(step(undefined, start), 4n)!;
    const first = train(1n), second = train(3n);
    expect(first).toEqual(second);
    const restore = (r: Packet) => {
        const [units, count, anchor] = JSON.parse(JSON.stringify([Number(r.units), Number(r.count), Number(r.anchor)]));
        return { units: BigInt(units), count: BigInt(count), anchor: BigInt(anchor) };
    };
    // Equal packets survive loss, an idle gap and a subsequent intervention.
    const future = (r: Packet) => step(step(step(r, 8n, 4, true, true), 12n, 4, false), 17n);
    expect(future(first)).toEqual(future(restore(second)));
    const old = step(undefined, 1n)!, recent = step(undefined, 2n)!;
    expect(readPacket(old, 4n).units).toBe(readPacket(recent, 4n).units);
    expect(readPacket(old, 5n).units * 2n).toBe(readPacket(recent, 5n).units);
    const zero = step(old, 2n, 4, false, true)!;
    expect([zero.units, zero.count, zero.anchor]).toEqual([0n, 1n, 1n]);
    expect(readPacket(zero, 5n).before).not.toEqual(readPacket(undefined, 5n).before);
    expect(step(zero, 5n)!.count).toBe(2n);
    const full = step(step(undefined, 1n, 0), 2n, 0)!;
    const residual = step(full, 7n, 4, false, true)!;
    expect([residual.anchor, readPacket(residual, 10n).before.K]).toEqual([6n, Q.of(1n, 8n)]);
    expect(step(full, 7n, 4, false)).toEqual(full);
    // One more successful practice can change only the support and date.
    let almost = full;
    for (let at = 3n; at <= 99n; at++) almost = step(almost, at, 0)!;
    const limit = step(almost, 100n, 0)!;
    expect([limit.units, limit.count]).toEqual([full.units, 100n]);
    expect(() => practice(readPacket(limit, 100n), p, 0, true, false)).toThrow(/bound/);
    expect(() => disusedPractice(decode(limit, p, 100n), p, 100n, 100n, 0, true, false)).toThrow();
    // Equal saturated strength. The 99-use history can still learn.
    expect(almost.count).toBe(99n);
    for (const invalid of [{ ...old, units: 1n }, { ...old, units: -1n }, { ...old, count: 0n },
        { ...old, anchor: 5n }, { ...old, count: 101n }])
        expect(() => readPacket(invalid, 4n)).toThrow(/invalid/);
    expect(() => practice(readPacket(old, 1n), p, 5, true, true)).toThrow(/phase/);
    expect(() => disusedSkill(decode(old, p, 1n), text('B'), 1n, 100n)).toThrow();

    // Cover every elapsed gap, gain and loss/eligibility combination at
    // the component boundary, including the last exact low bit.
    for (let phase = 0; phase <= 4; phase++) {
        const initial = step(undefined, 0n, phase);
        for (let gap = 0n; gap <= 100n; gap++)
            for (const eligible of [false, true]) for (const loss of [false, true])
                step(initial, gap, phase, eligible, loss);
    }
    const odd = step(undefined, 0n, 1)!;
    expect(readPacket(odd, 100n).units).toBe(13n);
    expect(() => readPacket(odd, 104n)).toThrow(/time/);
    const beyond = disusedSkill(decode(odd, p, 0n), p, 104n, 1000000n).K;
    expect(beyond).toEqual(Q.of(13n, 1n << 31n));
    // Rounding that residue down changes a later performance test.
    expect(Q.of(6n, BigInt(unit)).compare(beyond)).toBeLessThan(0);
    return { comparisons, scale: unit, latest: 13, beyond: '13/2147483648',
        equalHistories: [[1, 4], [3, 4]], continuation: [8, 12, 17],
        separated: ['absence', 'anchor', 'count', 'procedure', 'residual', 'precision'] };
}

exactTrial({
    code: 'H6', id: 'skill', split: 5, version, decoder, controls, install: installSkillMemory,
    sources: ['src/test/characterSkillMemory.test.ts', 'src/test/fixtures/skillMemory.ts',
        'src/assembled/skill.ts', 'src/assembled/skillExecution.ts', 'src/assembled/body.ts',
        'src/assembled/memory.ts', 'src/assembled/retention.ts', 'src/assembled/runtime.ts',
        'src/campaign3/developmentComponent.ts', 'src/substrate/exactMath.ts'],
    check(points, arm, mode) {
        for (const point of points) {
            expect(point.measures).toHaveLength(1);
            const m = point.measures[0], n = point.events['[1001,"event/assembled-practice"]'] ?? 0;
            expect([m.at, m.reads, Number(!!m.attempt)]).toEqual([point.at, n * 2, n]);
            expect(point.mutations['785/1'] ?? 0).toBe(Number(!!m.attempt?.write));
            expect(Object.keys(m.rows)).toHaveLength(point.fields['785/1'] ?? 0);
            if (m.attempt) expect([m.attempt.eligible, m.attempt.loss])
                .toEqual([[3, 6, 7, 8].includes(m.at), arm === 1 && m.at === 7]);
            if (point.at >= 5) expect(m.positionDates).toEqual([]);
        }
        const point = (at: number) => points.find(p => p.at === at)!;
        const read = (at: number) => point(at).measures[0];
        const attempt = (at: number) => read(at).attempt!;
        const a = attempt(7).path, b = attempt(6).path;
        expect(a).not.toBe(b);
        if (mode !== 'restore') {
            expect(read(4).positionDates).toEqual([3, 4]);
            expect(point(5).episodeRemovals).toBe(2);
            expect(read(5).rows).toEqual({ [a]: [unit / 2, 1, 3] });
            expect(read(5).rows).toEqual(read(4).rows);
        }
        expect([attempt(7).intervals, attempt(7).current, attempt(7).after])
            .toEqual([1, unit / 4, arm ? unit / 8 : 3 * unit / 8]);
        for (const at of [7, 8]) {
            expect(point(at).actions[0].status).toBe('Blocked');
            expect(attempt(at).write).toBe(true);
        }
        expect([attempt(9).path, attempt(9).current, point(9).actions[0].status])
            .toEqual([b, unit / 2, 'Applied']);
        expect(read(10).rows).toEqual({ [a]: [arm ? unit / 4 : unit / 2, 3, 8], [b]: [unit / 2, 1, 6] });
        expect([attempt(10).path, attempt(10).current, point(10).actions[0].status])
            .toEqual([a, arm ? unit / 4 : unit / 2, arm ? 'Blocked' : 'Applied']);
    }
});
