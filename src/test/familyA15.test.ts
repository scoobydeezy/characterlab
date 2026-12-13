import { expect, vi } from 'vitest';
import * as workspace from '../assembled/configurationWorkspace';
import { surveyFamily } from './fixtures/surveyFamily';
import baseline from '../ui/breadthBaseline.json';
import manifest from '../ui/breadth.json';

// Only this manifest was reviewed against the accepted input grammar.
// No boundary between life episodes is declared in it. Formation of a
// memory is not a boundary. A future boundary needs its own correspondence
// for each learning owner before a compound intervention can be admitted.
const reviewed = 'e93e0359d922e9050e11767fe9332e0a3daff479ba0d48aa689b139a2f931956';

surveyFamily('A15', record => {
    expect(baseline.manifest).toBe(reviewed);
    expect(manifest.cases.every(c => !('episodeBoundaries' in c) &&
        c.arms.every(a => !('episodeBoundaries' in a.input)))).toBe(true);
    const { workspaceOutput } = workspace;
    vi.spyOn(workspace, 'workspaceOutput').mockImplementation((...args) => {
        record('boundary', null, null, { at: Number(args[5]), status: 'NoDeclaredBoundary' });
        return workspaceOutput(...args);
    });
}, (uses, n) => expect(uses.filter(u => u.op === 'boundary')).toHaveLength(n));
