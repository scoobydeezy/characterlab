import { expect } from 'vitest';
import { list, signed, text, unsigned as u, typedIdentifier as id, rational } from '../../substrate/canonicalEncoding';
import { PRIORITY_ADOPTION_OBS } from '../../assembled/priority';
import * as intention from '../../assembled/intentionMemory';
import * as diagnosis from '../../assembled/causalAttribution';
import * as position from '../../assembled/positionPresentation';
import * as access from '../../campaign3/encodingAccessMath';
import * as H8 from './episodeSelection';
import { retainedEpisodeIds } from '../../assembled/retention';
import { ExactRational as Q } from '../../substrate/exactMath';
import type { integrate } from './integratedDomains';

const { recallInstructions } = intention, { inferCause } = diagnosis;
const { rankPositionPresentations } = position, { spreadingActivation } = access;

// Isolated direct calls after closing the last live point. Neither a
// character exposure nor a training event. Read through the installed seams.
export function probes(adapter: ReturnType<typeof integrate>) {
    const task = text('task'), holder = text('holder');
    const instructions = [300,7].map((n,i) => {
        const route = text('route'+n), at = i+1;
        const observation = list([text(PRIORITY_ADOPTION_OBS),id(1164,u(n)),u(at),task,
            list([rational(1,2)]),false,list([route])]);
        const value = list([text(intention.INTENTION_MEMORY),id(1125,u(n)),observation,task,route,signed(at)]);
        intention.instructionEpisode(value);
        return value;
    });
    for (const token of [[],[task],[text('other')]]) {
        const cue = list([text(intention.INTENTION_CUE),holder,list(token)]);
        expect(intention.recallInstructions(instructions,cue,holder,5n))
            .toEqual(recallInstructions(instructions,cue,holder,5n));
    }
    const receipts = [{ receipt:1n, motion:true, drag:null }, { receipt:2n, motion:false, drag:true },
        { receipt:1n, motion:true, drag:null }];
    for (const law of ['JointDiagnostics','MotionOnly'] as const)
        expect(diagnosis.inferCause(false,receipts,law)).toEqual(inferCause(false,receipts,law));
    const cohort = [1n,2n,3n].map(t => ({ acquisition:t, acquiredAt:t, history:[t,4n,5n,6n] }));
    const index = H8.certify(cohort,7n);
    const after = H8.rehearse(index,7n,1);
    for (const m of [index, after]) {
        const expected = rankPositionPresentations(m.rows,m.through,1,'PresentationFrequency');
        expect(position.rankPositionPresentations(m.rows,m.through,1,'PresentationFrequency')).toEqual(expected);
        expect(H8.choose(m,m.through,1)).toEqual({ path:'ordered', eligible:expected.eligible, selected:expected.selected });
    }
    const credited = cohort.map(r => ({ kind:'event' as const, acquisition:r.acquisition,
        acquiredAt:r.acquiredAt, useProtection:r.acquisition === 1n, significant:r.acquisition === 2n }));
    for (const law of ['AgeOnly','UseOnly','SignificanceFirst'] as const) {
        const kept = H8.retain(credited,7n,1,law);
        expect(kept.ids).toEqual(retainedEpisodeIds(credited,7n,{diagnostic:0,body:0,event:1},law));
        expect(kept.path).toBe('one');
    }
    const labels = ['a','b','c'], zero = Q.of(0n), half = Q.of(1n,2n);
    const weights = [[zero,half,zero],[half,zero,zero],[zero,zero,zero]];
    for (const cue of [0,2]) {
        const seed = labels.map((_,i) => Q.of(BigInt(i === cue)));
        expect(access.spreadingActivation(labels,weights,seed,half,1000n))
            .toEqual(spreadingActivation(labels,weights,seed,half,1000n));
    }
    const work = adapter.drain();
    expect(work).toMatchObject({ 'H12.instruction':3, 'H11.ticket':1, 'H11.full':1, 'H2.shared':2,
        'H10.solve':2, 'H10.keys':6, 'H10.active':3 });
    return { work, H8: { ordered:2, contested:3, comparisons:index.comparisons } };
}
