import { expect, vi } from 'vitest';
import * as relationship from '../assembled/relationshipExecution';
import { receivingRecord } from '../assembled/codecs';
import { dataField, dataItems } from '../campaign2/canonicalData';
import { readQ } from '../campaign2/cognitiveMath';
import type { CanonicalValue as V } from '../substrate/canonicalEncoding';
import { fingerprint, ratio, surveyFamily } from './fixtures/surveyFamily';

function signals(raw: V) {
    return dataItems(dataField(receivingRecord(raw, 403n), 3n), 'set').map(v => {
        const signal = receivingRecord(v, 402n);
        return [fingerprint(dataField(signal, 1n)), ratio(readQ(dataField(signal, 2n))),
            fingerprint(dataField(signal, 3n))];
    });
}
surveyFamily('A11', record => {
    const { createRelationshipExecution } = relationship;
    vi.spyOn(relationship, 'createRelationshipExecution').mockImplementation((...args) => {
        const full = createRelationshipExecution(...args);
        return { ...full, raw(event, state, input) {
            const before = full.raw(event, state, input);
            record('standing', signals(before.output), signals(input), fingerprint(before.report));
            return { ...before, output: input };
        } };
    });
}, (uses, n) => expect(uses.filter(u => u.op === 'standing')).toHaveLength(n));
