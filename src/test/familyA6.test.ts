import { expect, vi } from 'vitest';
import * as control from '../assembled/control';
import * as work from '../assembled/workMaintenance';
import { list } from '../substrate/canonicalEncoding';
import { dataItems, dataUnsigned } from '../campaign2/canonicalData';
import { surveyFamily } from './fixtures/surveyFamily';

surveyFamily('A6', record => {
    const { controlAllocation } = control;
    vi.spyOn(control, 'controlAllocation').mockImplementation((...args) => {
        const full = controlAllocation(...args);
        const [capacity, used, , , , , card, limit] = args;
        const empty = controlAllocation(capacity, used, false, false, false, false, card, limit);
        record('maintenance', full, empty, args);
        return empty;
    });
    const { createWorkMaintenance } = work;
    vi.spyOn(work, 'createWorkMaintenance').mockImplementation((...args) => {
        const stateModel = args[3];
        args[3] = { ...stateModel, applyPatch(state, patch, owner, scope) {
            for (const op of patch.operations) {
                if (op.kind !== 'set' || op.path.rootStateTypeId !== 1014n || op.path.fieldId !== 2n) continue;
                const a = dataItems(op.newValue, 'list');
                record('carry', dataItems(a[2], 'list').map(v => Number(dataUnsigned(v))), []);
                // Change this owner's proposed write before validation. Trace and
                // committed diff then describe the same empty carry list.
                Object.assign(op, { newValue: list([a[0], a[1], list([])]) });
            }
            return stateModel.applyPatch(state, patch, owner, scope);
        } };
        return createWorkMaintenance(...args);
    });
}, (uses, n) => expect(uses.filter(u => u.op === 'maintenance')).toHaveLength(n));
