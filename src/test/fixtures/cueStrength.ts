import { vi } from 'vitest';
import * as habit from '../../assembled/habit';
import { assertTimeLimit, LEGACY_TIME_LIMIT } from '../../assembled/timeDomain';
import { dataItems } from '../../campaign2/canonicalData';
import { ExactRational as Q } from '../../substrate/exactMath';

export const version = 'characterlab/cueStrength/1';
export const decoder = 'cueStrengthDecoder/1';
const reference = habit.cueStrength;

export function strength(...input: Parameters<typeof reference>) {
    const [rows, cue, law = 1, limit = LEGACY_TIME_LIMIT, numeric = false] = input;
    const fallback = () => ({ result: reference(...input), live: false, matched: 0, positives: 0 });
    if (law !== 1 || rows.length > 16) return fallback();
    assertTimeLimit(limit);
    // Matching outcomes, oldest first, are the low-to-high binary digits
    // of the exact numerator. An observation of the other cue does not age it.
    let bits = 0n, scale = 1n, matched = 0, positives = 0;
    for (const row of rows) {
        const observation = habit.habitObservation(row, limit, numeric);
        const cues = dataItems(observation[3], 'list');
        if (cues.length !== 1 || observation[4] !== true) return fallback();
        if (cues[0] !== cue) continue;
        if (observation[5] === true) {
            bits += scale;
            positives++;
        }
        scale *= 2n;
        matched++;
    }
    return { result: Q.of(bits, scale), live: true, matched, positives };
}

export function installCueStrength() {
    const readings: { rows: number; cue: boolean; live: boolean; matched: number; positives: number;
        value: string; fullVisits: number; visits: number }[] = [];
    vi.spyOn(habit, 'cueStrength').mockImplementation((...input) => {
        const { result, live, matched, positives } = strength(...input);
        const rows = input[0].length;
        readings.push({ rows, cue: input[1], live, matched, positives, value: result.numerator + '/' + result.denominator,
            fullVisits: 3 * rows, visits: live ? rows : 3 * rows });
        return result;
    });
    return () => readings.splice(0);
}
