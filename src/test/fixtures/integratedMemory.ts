import { vi } from 'vitest';
import type { createCharacterRuntime } from '../../assembled/runtime';
import * as position from '../../assembled/positionPresentation';
import * as intention from '../../assembled/intentionMemory';
import * as causal from '../../assembled/causalAttribution';
import * as person from '../../assembled/personInference';
import * as associations from '../../campaign3/eventAssociationSettlement';
import * as access from '../../campaign3/encodingAccessMath';
import { dataItems } from '../../campaign2/canonicalData';
import * as H2 from './presentationMemory';
import * as H9 from './socialRecall';
import * as H10 from './associationRecall';
import * as H11 from './personalRecall';
import * as H12 from './prospectiveRecall';

export const readers = { H2, H9, H10, H11, H12 };

// These readers only see inputs already admitted by the assembled character.
// Rebuild summaries from the authorized prefix. No cross-holder or cross-run cache.
export function bindMemory(model: Parameters<typeof createCharacterRuntime>[0],
    hit: (key: string, n?: number) => void) {
    const rank = position.rankPositionPresentations;
    vi.spyOn(position, 'rankPositionPresentations').mockImplementation((rows, now, slots, law) => {
        if (law === 'PresentationFrequency' && rows.length > 1) {
            const p = H2.pack(rows, now);
            hit('H2.comparisons', p.comparisons);
            if (p.memory.kind === 'shared') {
                const result = H2.rank(p.memory, now, slots);
                hit('H2.shared');
                hit('H2.terms', result.terms);
                return result.result;
            }
        }
        hit('H2.full');
        return rank(rows, now, slots, law);
    });
    const rich = model.personInference?.rich, estimate = person.personEstimates;
    if (rich) vi.spyOn(person, 'personEstimates').mockImplementation((rows, current) => {
        const obs = rows.map(r => dataItems(r, 'list')[0]);
        if (obs.length && obs.every(r => [14, 17].includes(dataItems(r, 'list').length))) {
            const a = dataItems(obs[0], 'list');
            const m = obs.reduce(H9.observe, H9.person(a[2], a[3], rich.speaker));
            hit('H9.person');
            hit('H9.refold', rows.length);
            return H9.infer(m, current);
        }
        hit('H9.full');
        return estimate(rows, current);
    });
    const infer = causal.inferCause;
    vi.spyOn(causal, 'inferCause').mockImplementation((outcome, diagnostics, law) => {
        if ((law === undefined || law === 'JointDiagnostics') &&
            diagnostics.every(d => d.receipt >= 1n && d.receipt <= 16n && (d.motion !== null || d.drag !== null))) {
            const m = H11.ticket();
            for (const row of diagnostics) H11.readDiagnostic(m, row);
            hit('H11.ticket');
            hit('H11.refold', diagnostics.length);
            return H11.judge(m, outcome);
        }
        hit('H11.full');
        return infer(outcome, diagnostics, law);
    });
    vi.spyOn(intention, 'recallInstructions').mockImplementation((...args) => {
        hit('H12.instruction');
        hit('H12.rows', args[0].length);
        return H12.instruction(...args);
    });

    // H10 delegates the dense subproblem to these exact kernels. Do not
    // intercept that delegation or count it twice.
    const settle = associations.settleEventAssociation, solve = access.spreadingActivation;
    const lattice = (weights: Parameters<typeof solve>[1]) =>
        weights.every(row => row.every(q => q.numerator * 1000n % q.denominator === 0n));
    let nested = false;
    vi.spyOn(associations, 'settleEventAssociation').mockImplementation(input => {
        if (nested) return settle(input);
        const { prior, ...next } = input;
        if (next.calibration.scale === 1000n && lattice(prior.weights)) {
            const g = H10.pack(prior);
            if (3 * g.links.length < g.keys.length ** 2) {
                nested = true;
                try {
                    const r = H10.settle(g, next);
                    hit(r.reset ? 'H10.reset' : 'H10.sparse');
                    return H10.decode(r.graph);
                } finally { nested = false; }
            }
        }
        hit('H10.fullSettle');
        return settle(input);
    });
    vi.spyOn(access, 'spreadingActivation').mockImplementation((labels, weights, base, beta, scale) => {
        if (nested) return solve(labels, weights, base, beta, scale);
        const seed = base.findIndex(q => q.numerator === q.denominator);
        if (seed >= 0 && scale === 1000n && base.every((q,i) => i === seed || !q.numerator) &&
            lattice(weights) && beta.numerator >= 0n && beta.numerator < beta.denominator) {
            nested = true;
            try {
                const g = H10.pack({ keys: labels, weights, lastUpdatedAt: 0n });
                const { size, exact, quantized } = H10.solve(g, labels[seed], beta);
                hit('H10.solve');
                hit('H10.active', size);
                hit('H10.keys', labels.length);
                return { exact, quantized };
            } finally { nested = false; }
        }
        hit('H10.fullSolve');
        return solve(labels, weights, base, beta, scale);
    });
}
