import { vi } from 'vitest';
import { select, version as integrated } from './integrated';
import * as history from './outputHistory';
import { compact, type Sample } from './minimumSchedule';
import { calendar } from './minimumCalendar';
import { installReaders } from './minimumReaders';

export const version = 'characterlab/minimum/2', decoder = 'minimumDecoder/2';

// Single character and single scheduler. H3 swaps the active state for a
// fresh holder at commit and keeps the canonical reporting archive off it.
export function minimum(mode: typeof version, through: number) {
    if (mode !== version) throw Error('Unrecognized character profile');
    const samples: Sample[] = [];
    const read = installReaders(), detached = history.detached;
    vi.spyOn(history,'detached').mockImplementation((Original,config,log) => {
        const book = calendar(config.initialQueue ?? []);
        function hold(input: Parameters<typeof compact>[1]) {
            return compact(Original,input,samples,book);
        }
        return detached(hold as unknown as typeof Original,config,log);
    });
    const adapter = select(integrated,through);
    return { ...adapter, drain() {
        const work = adapter.drain();
        const steps = samples.splice(0);
        if (steps.some(s => !s.state || !s.calendar)) throw Error('Uncommitted compact frame');
        return { work, steps, readers:read() };
    } };
}
