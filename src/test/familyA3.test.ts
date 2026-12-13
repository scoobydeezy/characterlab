import { vi, expect } from 'vitest';
import * as workspace from '../assembled/workspace';
import * as familiarity from '../assembled/familiarity';
import { dataItems, dataUnsigned } from '../campaign2/canonicalData';
import { fingerprint, surveyFamily } from './fixtures/surveyFamily';

surveyFamily('A3', record => {
    const { sharedWorkspace } = workspace;
    vi.spyOn(workspace, 'sharedWorkspace').mockImplementation((task, capacity, at, deliveries, ...rest) => {
        const full = sharedWorkspace(task, capacity, at, deliveries, ...rest);
        const empty = deliveries.map(d => ({ ...d, episodes: [] }));
        const short = deliveries.length ? sharedWorkspace(task, capacity, at, empty, ...rest) : full;
        record('recalled', full.sourceIds.map(fingerprint), short.sourceIds.map(fingerprint),
            deliveries.map(d => d.episodes.length));
        return short;
    });
    const { deriveFamiliarity } = familiarity;
    vi.spyOn(familiarity, 'deriveFamiliarity').mockImplementation((percept, imprints) => {
        const full = deriveFamiliarity(percept, imprints), short = deriveFamiliarity(percept, []);
        const view = (v: typeof full) => {
            const a = dataItems(v, 'list');
            return [Number(dataUnsigned(a[3])), fingerprint(a[4]), dataItems(a[5], 'list').length];
        };
        record('familiarity', view(full), view(short), imprints.length);
        return short;
    });
}, (uses, n) => expect(uses.filter(u => u.op === 'recalled')).toHaveLength(n));
