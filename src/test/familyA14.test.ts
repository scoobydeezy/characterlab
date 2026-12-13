import { vi } from 'vitest';
import * as performance from '../assembled/performance';
import * as interference from '../assembled/interferenceExpectation';
import { surveyFamily, fingerprint } from './fixtures/surveyFamily';

surveyFamily('A14', record => {
    const { monitorRoute } = performance;
    vi.spyOn(performance, 'monitorRoute').mockImplementation((prior, selected, available, start, rows) => {
        const full = monitorRoute(prior, selected, available, start, rows);
        const empty = monitorRoute(prior, selected, available, start, []);
        record('monitor', full, empty, [prior, selected, available, start.toString(), rows.length]);
        return empty;
    });
    const { interferenceAppraisal } = interference;
    vi.spyOn(interference, 'interferenceAppraisal').mockImplementation((history, ...args) => {
        const full = interferenceAppraisal(history, ...args);
        const empty = interferenceAppraisal([], ...args);
        record('interference', fingerprint(full), fingerprint(empty), history.length);
        return empty;
    });
});
