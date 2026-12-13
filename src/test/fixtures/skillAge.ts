import { vi } from 'vitest';
import * as execution from '../../assembled/skillExecution';
import * as skill from '../../assembled/skill';
import { dataKey as key } from '../../campaign2/canonicalData';
import { list, text, unsigned, type CanonicalValue as V } from '../../substrate/canonicalEncoding';

export const version = 'characterlab/skillAge/1';
export const decoder = 'skillAgeDecoder/1';
type Input = Parameters<typeof skill.disusedSkill>;
type Age = ReturnType<typeof skill.disusedSkill>;
type Entry = { parent: bigint; input: Input; age: Age };
const same = (a: V | undefined, b: V | undefined) =>
    a === undefined || b === undefined ? a === b : key(a) === key(b);

// One owner per execution instance. On the fixed 0.186 law the calibration
// argument is absent. Other profiles always take the reference branch.
export function matches(entry: Entry | undefined, parent: bigint | undefined, input: Input) {
    if (!entry || parent !== entry.parent) return false;
    const [raw, procedure, at, limit, profile] = entry.input;
    return !profile && !input[4] && at === input[2] && limit === input[3] &&
        same(procedure, input[1]) && same(raw, input[0]);
}

function practice(before: Age, procedure: V, at: bigint, phase: number, eligible: boolean, loss: boolean) {
    const result = skill.interferedPractice(before.K, before.count, phase, eligible, loss, procedure);
    const anchor = eligible ? at : before.anchorAt + before.intervals * 4n;
    return { ...result, before, value: list([text(skill.DISUSE_PROCEDURES), skill.q(result.after),
        unsigned(before.count + BigInt(eligible)), procedure, unsigned(anchor)]) };
}

export function installSkillAge() {
    const { createSkillExecution } = execution;
    const { disusedSkill, disusedPractice } = skill;
    type Frame = { stage: 'assess' | 'prepare'; parent?: bigint; entry?: Entry; checked?: Input; observation?: { result: ReturnType<typeof disusedPractice>; args: Parameters<typeof disusedPractice> } };
    let frame: Frame | undefined;
    const reports: { holder: V; parent: bigint; procedure: V; at: bigint; before: Age;
        eligible: boolean; loss: boolean; after: Age['K']; hit: boolean }[] = [];
    vi.spyOn(skill, 'disusedSkill').mockImplementation((...input) => {
        if (!frame) return disusedSkill(...input);
        if (frame.stage === 'assess') {
            const age = disusedSkill(...input);
            frame.entry = { parent: frame.parent!, input, age };
            return age;
        }
        if (!matches(frame.entry, frame.parent, input)) return disusedSkill(...input);
        frame.checked = input;
        return frame.entry!.age;
    });
    vi.spyOn(skill, 'disusedPractice').mockImplementation((...args) => {
        const [raw, procedure, at, limit, phase, eligible, loss, profile] = args;
        const checked = frame?.checked;
        // prepare passes the very same local variables to both calls.
        const hit = checked && checked[0] === raw && checked[1] === procedure && checked[2] === at &&
            checked[3] === limit && checked[4] === profile;
        const result = hit ? practice(frame!.entry!.age, procedure, at, phase, eligible, loss) : disusedPractice(...args);
        if (frame) {
            frame.checked = undefined;
            frame.observation = { result, args };
        }
        return result;
    });
    vi.spyOn(execution, 'createSkillExecution').mockImplementation((...args) => {
        const full = createSkillExecution(...args);
        if (!args[8] || args[10]) return full;
        let pending: Entry | undefined;
        return { ...full,
            begin(at) { pending = undefined; full.begin(at); },
            close() { pending = undefined; full.close(); },
            assess(context, eligible) {
                if (frame) throw Error('Nested E3 assessment');
                pending = undefined;
                const current: Frame = { stage: 'assess', parent: context.event.eventId };
                frame = current;
                try {
                    const result = full.assess(context, eligible);
                    pending = current.entry;
                    return result;
                } finally { frame = undefined; }
            },
            prepare(events, state) {
                if (frame) throw Error('Nested E3 practice');
                const event = events[0], entry = pending;
                pending = undefined;
                const current: Frame = { stage: 'prepare', entry, parent: event?.causalParentEventIds[0] };
                frame = current;
                // The full owner verifies the child fingerprint, rereads state,
                // checks the annex and phase, and alone constructs the patch.
                try {
                    const result = full.prepare(events, state);
                    const { result: evolved, args: [, procedure, at, , , eligible, loss] } = current.observation!;
                    reports.push({ holder: args[0], parent: current.parent!, procedure, at, eligible, loss,
                        before: evolved.before, after: evolved.after, hit: !!entry && evolved.before === entry.age });
                    return result;
                } finally { frame = undefined; }
            }
        };
    });
    return () => reports.splice(0);
}
