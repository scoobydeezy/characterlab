import { expect, it } from 'vitest';
import { characterModelIdentity, createCharacterRun, prepareCharacterModel, restoreCharacterRun } from '../assembled/character';
import { digest } from '../ui/breadthRunner';
import reference from './fixtures/characterOptimizationReference.json';
import { scenario } from '../ui/scenario';
import { defaultSetup } from '../ui/setup';
import { changeSituation } from '../ui/tasks';

// O1 Control: reserve 10, participating history and visible reports, seed 0.
// Mixed needs person evidence. The two work tasks are independent of reports.
const cases = [defaultSetup, changeSituation(defaultSetup, 'demanding-work')];
type Run = Awaited<ReturnType<typeof createCharacterRun>>;

async function checkpoint(run: Run) {
    const { clock, state, outputs, trace } = run.snapshot();
    return {
        at: Number(clock),
        state: await digest(state),
        outputs: await digest(outputs),
        trace: await digest(trace),
        decisions: await digest(run.decisionHistory()),
        save: await digest(run.save()),
    };
}

// Exact changes only. Never derive the expected values from the engine under test.
// A changed contract needs its own mapped comparison against the original run.
it.each(cases)('O1 $situation matches full 0.187 at every checkpoint', async setup => {
    const expected = reference.cases.find(c => c.situation === setup.situation)!;
    expect(expected.checkpoints).toHaveLength(setup.situation === 'mixed' ? 4 : 8);
    const { source, input } = scenario(setup);
    expect(source.rulesVersion).toBe(expected.rules);
    expect(await digest(input.initialState)).toBe(expected.initialState);
    expect(await digest(input.orderedInputs)).toBe(expected.orderedInputs);
    expect(await digest(input.runSeed)).toBe(expected.seed);
    const model = await prepareCharacterModel(source);
    expect(await digest(characterModelIdentity(model))).toBe(expected.model);
    const run = await createCharacterRun(model, input);
    expect(await digest(run.runIdentity())).toBe(expected.run);

    let restored: Run | undefined;
    for (const point of expected.checkpoints) {
        const label = setup.situation + ' at ' + point.at;
        expect(await run.settleNextInstant(), label).toBe(true);
        expect(await checkpoint(run), label).toEqual(point);
        if (restored) {
            expect(await restored.settleNextInstant(), 'continued ' + label).toBe(true);
        } else if (setup.situation === 'demanding-work' && point.at === 4) {
            restored = await restoreCharacterRun(source, {
                initialState: input.initialState, orderedInputs: input.orderedInputs, save: run.save(),
            });
            expect(await digest(restored.runIdentity())).toBe(expected.run);
        }
        if (restored) expect(await checkpoint(restored), 'restored ' + label).toEqual(point);
    }
    if (setup.situation === 'demanding-work') expect(restored).toBeDefined();
}, 290_000);
