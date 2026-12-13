import { vi } from 'vitest';
import * as skill from '../assembled/skill';
import { dataKey } from '../campaign2/canonicalData';
import { surveyFamily, ratio, fingerprint } from './fixtures/surveyFamily';

surveyFamily('A8', record => {
    const { disusedSkill } = skill;
    const starting = new Map<string, ReturnType<typeof disusedSkill>['K']>();
    const pending = new Set<string>();
    // The two cross-module reads are the execution assessment and its phase
    // 140 association check. The owner's internal evolution keeps learning.
    vi.spyOn(skill, 'disusedSkill').mockImplementation((...args) => {
        const prior = disusedSkill(...args), key = dataKey(args[1]);
        const K = starting.get(key) ?? prior.anchorK;
        starting.set(key, K);
        const tag = key + '/' + args[2];
        const check = pending.delete(tag);
        if (!check) pending.add(tag);
        record(check ? 'association' : 'performance', ratio(prior.K), ratio(K),
            [fingerprint(args[1]), prior.count.toString(), prior.intervals.toString()]);
        return { ...prior, K };
    });
}, uses => {
    if (uses.filter(u => u.op === 'performance').length !== uses.filter(u => u.op === 'association').length)
        throw Error('Unpaired competence assessment');
});
