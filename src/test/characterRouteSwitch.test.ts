import { expect } from 'vitest';
// @ts-expect-error Native pinned evidence only.
import { readFileSync } from 'node:fs';
// @ts-expect-error Native pinned evidence only.
import { gunzipSync } from 'node:zlib';
import { monitorRoute } from '../assembled/performance';
import { decoder, installRouteSwitch, route, version } from './fixtures/routeSwitch';
import { exactTrial, sha } from './fixtures/exactTrial';

function controls() {
    const bytes = gunzipSync(readFileSync('evidence-archives/ASSEMBLED_CHARACTER_M447_EVIDENCE.json.gz'));
    const gates = JSON.parse(bytes.toString('utf8'));
    const failure = gates['monitor-failure-gate'].rows, success = gates['monitor-success-gate'].rows;
    const actions = [failure[0].action, failure[2].action];
    expect(new Set(actions).size).toBe(2);
    // Reconstruct just the public monitor contrast. Do not run an M447 character.
    for (const observed of [failure, success]) {
        const rows: { at: bigint; route: number; success: boolean }[] = [];
        for (const point of observed) {
            const next = route(0, 0, [true, true], 3n, rows);
            expect([next.count, actions[next.selected]]).toEqual([point.count, point.action]);
            rows.push({ at: BigInt(point.at), route: 0, success: observed === success });
        }
    }
    let checks = 0, switches = 0;
    for (const prior of [0, 1, 2]) for (const selected of [0, 1, 2])
        for (const mask of [0, 1, 2, 3]) for (const start of [1n, 2n, 3n, 4n])
            for (const pattern of ['', 'F', 'FF', 'FFF', 'SF', 'FS', 'OFF', 'FOF', 'FFS']) {
                const rows = [...pattern].map((x, i) => ({
                    at: BigInt(i + 1), route: x === 'O' ? (prior + 1) % 3 : prior, success: x === 'S'
                }));
                const available = [!!(mask & 1), !!(mask & 2)];
                const { visits, ...actual } = route(prior, selected, available, start, rows);
                expect(actual).toEqual(monitorRoute(prior, selected, available, start, rows));
                checks++;
                switches += Number(actual.switched);
            }
    expect(switches).toBeGreaterThan(0);
    return { checks, switches, archivePayload: sha(bytes), failure, success };
}

exactTrial({
    code: 'E7', id: 'skill', split: 6, version, decoder, controls, install: installRouteSwitch,
    sources: ['src/test/characterRouteSwitch.test.ts', 'src/test/fixtures/routeSwitch.ts',
        'src/assembled/performance.ts', 'src/assembled/performanceExecution.ts'],
    check(points, arm) {
        const reads = points.flatMap(p => p.measures);
        expect(reads.some(m => m.rows === 0)).toBe(true);
        expect(reads.some(m => m.rows > 0)).toBe(true);
        expect(reads.every(m => m.checks < m.fullChecks && !m.switched && m.next === m.selected)).toBe(true);
        expect(points.at(-1)!.actions[0].status).toBe(arm ? 'Blocked' : 'Applied');
    }
});
