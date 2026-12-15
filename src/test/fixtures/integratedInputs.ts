import { expect } from 'vitest';
import { GENERAL_HABIT_REGISTRY, GENERAL_HABIT_RULES } from '../../assembled/model';
import { BENEFIT } from '../../assembled/delayedBenefit';
import { COUNT } from '../../assembled/countedGoal';
import { BODY_SAMPLE } from '../../assembled/body';
import { NEED_RESPONSES } from '../../assembled/need';
import { SLEEP_SOURCE } from '../../assembled/sleepControl';
import { isAppearancePath } from '../../assembled/familiarity';
import { isSummaryPath } from '../../assembled/recollection';
import { stressValue } from '../../assembled/regulatoryStress';
import { decodeCognitive as decode } from '../../assembled/codecs';
import { GOAL_MEANING, SPATIAL_MEANING, compileGoalMeaning } from '../../assembled/goalMeaning';
import { EXTENDED_TIME_LIMIT } from '../../assembled/timeDomain';
import { AuthoritativeState, restoreAuthoritativeState } from '../../substrate/state';
import { ExactRational as Q } from '../../substrate/exactMath';
import { dataItems, dataIdentity, dataText, dataUnsigned, dataKey as key } from '../../campaign2/canonicalData';
import { canonicalEncode as encode, list, signed, text, unsigned, rational, set,
    type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { rows } from './sleepPair';
import { sensePair } from './stressSense';

export const jobs = ['wakeA','wakeB','sleep118','sleep119','evicted','correction','linked'] as const;
export type Job = typeof jobs[number];
const time = (v: V) => {
    if (typeof v === 'boolean' || v.kind !== 'signed') throw Error('Expected instant');
    return Number(v.value);
};

// Rebuild only scenario inputs, never a second reference trajectory.
async function contest(drain: number) {
    const need = await import('./assembledNeedCurrent');
    const { lift } = await import('./assembledActivationNative');
    const { finalHabit } = await import('./assembledHabitFinal');
    const base = lift(need.fixture({ goals: true }));
    const bundle = finalHabit({ ...base, s: { ...base.s, rulesVersion: GENERAL_HABIT_RULES,
        registrySchemaVersion: GENERAL_HABIT_REGISTRY, registry: encode(list([...rows(decode(base.s.registry)),
            list([text(BENEFIT),list([])]),list([text(COUNT),list([])])])) } });
    const slots = [...rows(decode(bundle.s.registry))], body = [...rows(slots[6])], effects = rows(slots[10]);
    body[2] = rational(drain,7);
    slots[6] = list(body);
    slots[58] = list([text(NEED_RESPONSES),list([rows(rows(slots[58])[1])[1]])]);
    slots[10] = list([effects[0],effects[1],set(dataItems(effects[2],'set').map(v => {
        const action = rows(v)[0];
        return dataText(dataIdentity(action).payload) === 'definition/protocol-contact-two'
            ? list([action,rational(30,1),unsigned(0)]) : v;
    }))]);
    for (const [i, n, at] of [[32,4,4],[37,5,6]]) slots[i] = list([...rows(slots[i]).slice(0,n),unsigned(at)]);
    const events = rows(decode(bundle.d.orderedInputs)).flatMap(v => {
        const a = rows(v), t = time(a[0]);
        if (t === 2 && key(a[2]) === key(BODY_SAMPLE)) return [];
        return [t === 3 || t === 4 ? list([signed(t+4),...a.slice(1)]) : v];
    });
    return { s: { ...bundle.s, registry: encode(list(slots)) }, d: { ...bundle.d,
        initialState: need.fixture({ goals: true, reserve: 23 }).d.initialState, orderedInputs: encode(list(events)) },
        tier: { holder: need.C,
            reserve: compileGoalMeaning(slots[32],Q.of(100n),GOAL_MEANING,true,EXTENDED_TIME_LIMIT),
            spatial: compileGoalMeaning(slots[37],Q.of(7n),SPATIAL_MEANING,true,EXTENDED_TIME_LIMIT) } };
}

async function sleep(level: number) {
    const { input, source, events } = await sensePair(0);
    const slots = [...rows(decode(source.registry))], settings = [...rows(slots[54])];
    settings[2] = unsigned(0);
    settings[3] = unsigned(10);
    slots[54] = list(settings);
    const entries = restoreAuthoritativeState(decode(input.initialState)).entries();
    const start = new AuthoritativeState(entries.map(e => e.path.rootStateTypeId === 455n && e.path.fieldId === 2n
        ? { ...e, value: stressValue(0n, level) } : e));
    const extra = [...rows(events.find(v => key(rows(v)[2]) === key(SLEEP_SOURCE))!)];
    extra[0] = signed(4);
    extra[3] = list([rows(extra[3])[0],false,list([true,true,true,true]),
        list([signed(0),signed(0),signed(0),signed(0)]),unsigned(0)]);
    return { s: { ...source, registry: encode(list(slots)) }, d: { ...input,
        initialState: encode(start.canonicalValue()),
        orderedInputs: encode(list([rows(decode(input.orderedInputs))[0],...events,list(extra)])) } };
}

type Bundle = { s: Parameters<typeof import('../../assembled/character').prepareCharacterModel>[0];
    d: Parameters<typeof import('../../assembled/character').createCharacterRun>[1] };
type Domain = { tier?: Awaited<ReturnType<typeof contest>>['tier'];
    appearance?: import('./integratedDomains').Appearance };
export async function setup(job: Job): Promise<Bundle & Domain> {
    switch (job) {
        case 'wakeA': case 'wakeB': return contest(job === 'wakeA' ? 3 : 4);
        case 'sleep118': case 'sleep119': return sleep(job === 'sleep118' ? 118 : 119);
        case 'correction': {
            const { fixture } = await import('./assembledCraving');
            const { finalRelief } = await import('./assembledHabitFinal');
            return finalRelief(fixture('correction'));
        }
        case 'linked': {
            const { fixture } = await import('./assembledValueProvenance');
            const { promote } = await import('./assembledReasonReference');
            const { receiveRoles } = await import('./assembledAttentionRolesFinal');
            return receiveRoles(promote(fixture(true)));
        }
        case 'evicted': {
            const { fixture155 } = await import('./assembledRecollection');
            const { currentMemory } = await import('./assembledMemoryFinal');
            const { finalCandidate } = await import('./assembledFinalCandidate');
            const b = finalCandidate(currentMemory(fixture155('evicted')));
            const retention = rows(rows(decode(b.s.registry))[8]);
            expect([dataUnsigned(retention[5]), rows(retention[4]).length]).toEqual([2n,0]);
            expect(restoreAuthoritativeState(decode(b.d.initialState)).entries()
                .some(e => isAppearancePath(e.path) || isSummaryPath(e.path))).toBe(false);
            return { ...b, appearance: { capacity: 2, empty: true, exclusive: true, protected: false } as const };
        }
    }
}
