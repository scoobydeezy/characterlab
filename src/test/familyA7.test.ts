import { vi, expect } from 'vitest';
import * as priority from '../assembled/priorityExecution';
import * as intention from '../assembled/intentionMemory';
import { cognitiveRecord, receivingRecord } from '../assembled/codecs';
import { list } from '../substrate/canonicalEncoding';
import { dataField, dataItems } from '../campaign2/canonicalData';
import { readQ } from '../campaign2/cognitiveMath';
import { surveyFamily, fingerprint, ratio } from './fixtures/surveyFamily';

surveyFamily('A7', record => {
    const { selectedInstructions } = intention;
    vi.spyOn(intention, 'selectedInstructions').mockImplementation(report => {
        const before = selectedInstructions(report);
        record('instructions', before.map(fingerprint), []);
        return [];
    });
    const { createPriorityExecution } = priority;
    vi.spyOn(priority, 'createPriorityExecution').mockImplementation((...args) => {
        const full = createPriorityExecution(...args);
        return { ...full, motive(...params) {
            const value = full.motive(...params), result = receivingRecord(value.output, 394n);
            const rows = dataItems(dataField(result, 3n), 'list').map(row => {
                const r = receivingRecord(row, 393n);
                return [fingerprint(dataField(r, 1n)), ratio(readQ(dataField(r, 2n)))];
            });
            record('priority', rows, [], fingerprint(value.report));
            const output = cognitiveRecord(394, [dataField(result, 1n), dataField(result, 2n), list([])]);
            return { ...value, output };
        } };
    });
}, (uses, n) => expect(uses.filter(u => u.op === 'priority')).toHaveLength(n));
