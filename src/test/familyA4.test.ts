import { expect, vi } from 'vitest';
import * as workspace from '../assembled/configurationWorkspace';
import * as attribution from '../assembled/retainedAttribution';
import { list } from '../substrate/canonicalEncoding';
import { dataItems } from '../campaign2/canonicalData';
import { fingerprint, surveyFamily } from './fixtures/surveyFamily';

surveyFamily('A4', record => {
    const { workspaceOutput } = workspace;
    vi.spyOn(workspace, 'workspaceOutput').mockImplementation((...args) => {
        const reads = args[6];
        let requested = false;
        args[6] = { ...reads, prediction() {
            requested = true;
            record('prediction', fingerprint(reads.prediction()), null);
            return undefined;
        } };
        const outcome = workspaceOutput(...args);
        if (!requested) record('noRequest', null, null, outcome.unavailable);
        return outcome;
    });
    const { deriveRetainedAttribution } = attribution;
    vi.spyOn(attribution, 'deriveRetainedAttribution').mockImplementation((w, input, at, allocate, carried) => {
        const before = deriveRetainedAttribution(w, input, at, allocate, carried);
        const empty = list(dataItems(w, 'list').map((v, i) => i === 4 ? list([]) : v));
        const after = deriveRetainedAttribution(empty, list([]), at, () => { throw Error('Unbacked attribution'); }, carried);
        record('attribution', fingerprint(before), fingerprint(after), dataItems(input, 'list').length);
        return after;
    });
}, (uses, n) => expect(uses.filter(u => u.op === 'prediction' || u.op === 'noRequest')).toHaveLength(n));
