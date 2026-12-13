import { expect, vi } from 'vitest';
import * as formation from '../assembled/formation';
import * as self from '../assembled/selfBelief';
import { dataField } from '../campaign2/canonicalData';
import { receivingRecord } from '../assembled/codecs';
import type { CanonicalValue as V } from '../substrate/canonicalEncoding';
import { surveyFamily, fingerprint } from './fixtures/surveyFamily';

const signals = (v: V) => fingerprint(dataField(receivingRecord(v, 403n), 3n));

surveyFamily('A12', record => {
    const { finalFormationSignals } = formation;
    vi.spyOn(formation, 'finalFormationSignals').mockImplementation((...args) => {
        const full = finalFormationSignals(...args);
        args[2] = false;
        const after = finalFormationSignals(...args);
        record('standing', signals(full.output), signals(after.output), fingerprint(full.report));
        return after;
    });
    const { createSelfBeliefExecution } = self;
    vi.spyOn(self, 'createSelfBeliefExecution').mockImplementation((...args) => {
        const full = createSelfBeliefExecution(...args);
        return { ...full, replacedTask: () => {
            record('replacement', fingerprint(full.replacedTask()), null);
            return undefined;
        }, raw(event, input) {
            const result = full.raw(event, input);
            if (!result) return result;
            record('self', signals(result.output), signals(input), fingerprint(result.report));
            return { ...result, output: input };
        } };
    });
}, (uses, n) => expect(uses.filter(u => u.op === 'standing')).toHaveLength(n));
