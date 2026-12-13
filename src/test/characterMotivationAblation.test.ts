import { expect, it } from 'vitest';
import { familySurvey } from './fixtures/familySurvey';
import { installMotivationAblation } from './fixtures/motivationAblation';

it('A2 Need and motivation against the pinned intact arms', () => familySurvey({
    version: 'characterlab/track-a/motivation/1',
    decoder: 'motivationObservation/1',
    selection: 'CHARACTER_A2',
    path: 'docs/planning/CHARACTER_REDUCTION_MOTIVATION.json.gz',
    files: ['src/test/fixtures/motivationAblation.ts', 'src/test/characterMotivationAblation.test.ts'],
    install: installMotivationAblation,
    check(point, opportunities) {
        for (const op of ['need', 'reasons', 'arbitration'])
            expect(point.uses.filter(u => u.op === op)).toHaveLength(opportunities);
        // The existing no-choice branch ends before expression or world execution.
        expect(point.actions).toHaveLength(0);
        expect(point.speech).toBeUndefined();
    }
}), 580_000);
