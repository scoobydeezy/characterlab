import { expect } from 'vitest';
import { text } from '../substrate/canonicalEncoding';
import { decoder, installRelationshipRead, sameInputs, version } from './fixtures/relationshipRead';
import { exactTrial } from './fixtures/exactTrial';

function controls() {
    const own = [text('experience')], person = [text('person')], cue = text('cue');
    const inputs: Parameters<typeof sameInputs>[0] = [own, person, cue];
    expect(sameInputs(inputs, [own, person, cue])).toBe(true);
    expect(sameInputs(inputs, [[...own], person, cue])).toBe(false);
    expect(sameInputs(inputs, [own, [...person], cue])).toBe(false);
    expect(sameInputs(inputs, [own, person, text('changed')])).toBe(false);
    expect(sameInputs(inputs, [own, person, undefined])).toBe(false);
    expect(sameInputs([[], [], undefined], [[], [], undefined])).toBe(true);
    return { refused: ['new history', 'new person evidence', 'changed cue', 'missing cue'] };
}

exactTrial({
    code: 'E8', id: 'attachment', split: 2, version, decoder, controls, install: installRelationshipRead,
    recovered: {
        file: 'docs/planning/CHARACTER_REDUCTION_E8_INITIAL.json.gz',
        hash: 'ce4a27c01d4ce60f5e5223e001a8816022a225dfa14446f03b1124bb10865a62',
        test: 'src/test/characterRelationshipRead.test.ts',
        testHash: '18ea5d1de6448cd0454090df0158c9909205e8483df7eed52d92226dce4feafe'
    },
    sources: ['src/test/characterRelationshipRead.test.ts', 'src/test/fixtures/relationshipRead.ts',
        'src/assembled/relationship.ts', 'src/assembled/relationshipExecution.ts',
        'src/assembled/social.ts', 'src/assembled/attachment.ts'],
    check(points, arm, mode) {
        const active = [];
        for (const p of points) {
            const targets = new Set(p.measures.map(m => m.target));
            expect(targets.size).toBe(p.measures.length);
            for (const m of p.measures) {
                expect([m.at, m.mismatches]).toEqual([p.at, 0]);
                const n = m.lenses.length;
                expect([m.incidentCalls, m.valenceCalls, m.incidentHits, m.valenceHits]).toEqual([n + 1, n + 1, n, n]);
                if (n) {
                    expect(m.lenses).toEqual(['trust', 'comfort']);
                    expect(m.comfort).toBe(arm ? '1/1' : '0/1');
                    active.push(m.trust);
                }
            }
        }
        expect(active).toEqual(mode === 'restore' ? ['1/2', '1/2'] : ['unknown', '1/1', '1/2', '1/2']);
    }
});
