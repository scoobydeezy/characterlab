import { vi } from 'vitest';
import * as performance from '../../assembled/performance';

export const version = 'characterlab/routeSwitch/1';
export const decoder = 'routeSwitchDecoder/1';
type Args = Parameters<typeof performance.monitorRoute>;

export function route(prior: Args[0], selected: Args[1], available: Args[2], started: Args[3], rows: Args[4]) {
    let count = 0, visits = 0;
    for (let i = rows.length - 1; i >= 0; i--) {
        const row = rows[i];
        visits++;
        if (row.at < started || row.route !== prior || row.success) break;
        count++;
    }
    // Never truncate the count in the report, including long failure streaks.
    if (count < 2) return { count, visits, switched: false, selected };
    const other = prior === 0 ? 1 : 0;
    const switched = prior < 2 && selected === prior && !!available[other];
    return { count, visits, switched, selected: switched ? other : selected };
}

export function installRouteSwitch() {
    const readings: { prior: number; selected: number; started: string; rows: number; count: number;
        visits: number; switched: boolean; next: number; fullChecks: number; checks: number;
        fullProbes: number; probes: number }[] = [];
    vi.spyOn(performance, 'monitorRoute').mockImplementation((prior, selected, available, started, rows) => {
        const { visits, ...result } = route(prior, selected, available, started, rows);
        // Instrumentation only. Count the reference's short-circuit branches
        // separately from looking up whether the other route is usable.
        const probes = Number(prior < 2 && selected === prior);
        const tests = 2 + Number(prior < 2); // choose other, check prior, compare selected
        readings.push({ prior, selected, started: String(started), rows: rows.length, count: result.count,
            visits, switched: result.switched, next: result.selected, fullProbes: probes,
            probes: result.count < 2 ? 0 : probes, fullChecks: tests + Number(probes && available[prior === 0 ? 1 : 0]),
            checks: result.count < 2 ? 1 : tests + 1 });
        return result;
    });
    return () => readings.splice(0);
}
