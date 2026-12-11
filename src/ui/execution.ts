import { runOptions, seededInput, MAX_CHECKPOINTS, type RunOptions } from './runOptions';
import { scenario, fromBase64 } from './scenario';
import type { Frame } from './view';
import { toBase64, type RunRecord, type SavedRun } from './archive';
import { situationEnd, freezeSetup, FULL_IMPLEMENTATION, PROFILE_IMPLEMENTATION, type Setup } from './setup';
import type { Timing } from './session';
export { implementation } from './adapters';
import { implementation } from './adapters';
import type { RunPort, EngineAdapter } from './inspection';
type CharacterRun = RunPort;
const checkpointCosts = new WeakMap<Frame, {
    at: number;
    settleMs: number;
    projectMs: number;
}>();
async function finish(run: CharacterRun, setup: Setup, options: RunOptions, frames: Frame[], timing: Timing, start: number, exhausted = false) {
    const digest = await crypto.subtle.digest('SHA-256', Uint8Array.from(run.snapshot().state));
    const fingerprint = Array.from(new Uint8Array(digest), v => v.toString(16).padStart(2, '0')).join('');
    const source = scenario(setup), engine = implementation(setup.implementation), seedBytes = seededInput(source.input, options.seed).runSeed;
    const seedIdentity = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', Uint8Array.from(seedBytes))), v => v.toString(16).padStart(2, '0')).join('');
    timing.total = performance.now() - start;
    const record: RunRecord = { schedule: engine.schedule(source.input.orderedInputs), seedIdentity, checkpointCosts: frames.flatMap(f => { const c = checkpointCosts.get(f); return c ? [c] : []; }), setup, options, exhausted, frames, fingerprint, save: toBase64(run.save()), measurement: { prepare: timing.prepare, settle: timing.settle, project: timing.project, total: timing.total } };
    return { record, run, timing };
}
async function advance(run: CharacterRun, s: ReturnType<typeof scenario>, engine: EngineAdapter, frames: Frame[], steps: number, timing: Timing, onFrame?: (frame: Frame) => void) {
    while (frames.length < steps) {
        const begin = performance.now(), settled = await run.settleNextInstant();
        const settleMs = performance.now() - begin;
        timing.settle += settleMs;
        if (!settled)
            return true;
        const projection = performance.now(), snapshot = run.snapshot();
        if (snapshot.clock <= BigInt(frames.at(-1)?.at ?? 0))
            throw Error('Committed instants must increase.');
        const frame = await engine.project(snapshot, run.decisionHistory(), s.source, s);
        frames.push(frame);
        const projectMs = performance.now() - projection;
        timing.project += projectMs;
        checkpointCosts.set(frame, { at: frame.at, settleMs, projectMs });
        onFrame?.(frame);
    }
    return false;
}
export async function recordRun(request: Setup, onFrame?: (frame: Frame) => void, requested?: RunOptions) {
    const setup = freezeSetup(request), options = runOptions(setup, requested), start = performance.now(), s = scenario(setup);
    const engine = implementation(setup.implementation), model = await engine.prepare(s.source), run = await engine.create(model, seededInput(s.input, options.seed));
    const timing: Timing = { startup: 0, prepare: performance.now() - start, settle: 0, project: 0, total: 0 }, frames: Frame[] = [];
    const exhausted = await advance(run, s, engine, frames, options.steps, timing, onFrame);
    return finish(run, setup, options, frames, timing, start, exhausted);
}
export async function restoreRecordedRun(saved: SavedRun) {
    const start = performance.now(), options = runOptions(saved.setup, saved.options), s = scenario(saved.setup);
    const run = await implementation(saved.setup.implementation).restore(s.source, { initialState: s.input.initialState, orderedInputs: s.input.orderedInputs, save: fromBase64(saved.save) });
    const rebuilt = await recordRun(saved.setup, undefined, options);
    if (rebuilt.record.save !== saved.save)
        throw Error('Rebuilt history does not match the complete imported save, seed or checkpoint count.');
    delete rebuilt.record.measurement;
    rebuilt.timing.total = performance.now() - start;
    return { ...rebuilt, run };
}
export async function continueRecordedRun(saved: SavedRun, additional = 4, onFrame?: (frame: Frame) => void) {
    if (!Number.isInteger(additional) || additional < 1 || additional > 4)
        throw Error('Continue by 1–4 checkpoints.');
    const start = performance.now(), restored = await restoreRecordedRun(saved), frames = [...restored.record.frames];
    if (restored.record.exhausted || frames.length >= MAX_CHECKPOINTS)
        throw Error('This run has reached its continuation limit.');
    const options = runOptions(saved.setup, { seed: runOptions(saved.setup, saved.options).seed, steps: Math.min(MAX_CHECKPOINTS, frames.length + additional) });
    const timing: Timing = { startup: 0, prepare: performance.now() - start, settle: 0, project: 0, total: 0 };
    const exhausted = await advance(restored.run, scenario(saved.setup), implementation(saved.setup.implementation), frames, options.steps, timing, onFrame);
    const result = await finish(restored.run, saved.setup, options, frames, timing, start, exhausted);
    delete result.record.measurement;
    return result;
}
