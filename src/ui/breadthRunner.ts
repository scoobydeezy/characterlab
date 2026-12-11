import { prepareCharacterModel, createCharacterRun, characterModelIdentity, type CharacterModelSource } from '../assembled/character';
import { decodeCognitive as decode } from '../assembled/codecs';
import { dataItems as items, dataField as rawField, dataKey as key } from '../campaign2/canonicalData';
import { readQ } from '../campaign2/cognitiveMath';
import { restoreAuthoritativeState } from '../substrate/state';
import { projectMetrics } from './metrics';
import type { CanonicalValue as V } from '../substrate/canonicalEncoding';
import type { BreadthManifest, BreadthCase, BreadthResult, BreadthBaseline, Sample, Arm } from './breadthTypes';
/** Validate the installed pair shape while narrowing JSON arrays to two-arm tuples. */
export function readBreadthManifest(value: {
    format: string;
    sourceRevision: string;
    cases: (Omit<BreadthCase, 'arms'> & {
        arms: Arm[];
    })[];
    blobs: Record<string, string>;
}): BreadthManifest {
    if (value.format !== 'characterlab-breadth/1' || value.cases.length !== 15 || new Set(value.cases.map(c => c.id)).size !== 15)
        throw Error('Unsupported breadth manifest.');
    const cases: BreadthCase[] = value.cases.map(c => { if (c.arms.length !== 2 || !Number.isInteger(c.endpoint) || c.endpoint < 1 || c.endpoint > 100)
        throw Error('Invalid comparison pair.'); return { ...c, arms: [c.arms[0], c.arms[1]] }; });
    return { ...value, format: 'characterlab-breadth/1', cases };
}
export const digest = async (b: Uint8Array) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array(b).buffer)), v => v.toString(16).padStart(2, '0')).join('');
export const manifestHash = (m: BreadthManifest) => digest(new TextEncoder().encode(JSON.stringify(m)));
export async function loadBreadthArm(m: BreadthManifest, c: BreadthCase, arm: number) {
    if (m.format !== 'characterlab-breadth/1' || !m.cases.includes(c) || ![0, 1].includes(arm) || !Number.isInteger(c.endpoint) || c.endpoint < 1 || c.endpoint > 100)
        throw Error('Invalid breadth selection.');
    const a = c.arms[arm], bytes = async (id: string) => { if (!/^[a-f0-9]{64}$/.test(id) || !m.blobs[id])
        throw Error('Missing source bytes.'); const b = Uint8Array.from(atob(m.blobs[id]), x => x.charCodeAt(0)); if (await digest(b) !== id)
        throw Error('Source integrity check failed.'); return b; };
    const source = { ...a.source, content: await bytes(a.source.content), registry: await bytes(a.source.registry), parameters: await bytes(a.source.parameters) } as CharacterModelSource;
    const input = { initialState: await bytes(a.input.initialState), orderedInputs: await bytes(a.input.orderedInputs), runSeed: await bytes(a.input.runSeed) };
    return { source, input };
}
export { breadthReadouts } from './fullReadouts';
import { breadthReadouts } from './fullReadouts';
import { implementation } from './adapters';
import { FULL_IMPLEMENTATION } from './setup';
import type { Frame } from './view';
export async function runBreadthArm(m: BreadthManifest, c: BreadthCase, arm: number, onProgress?: (at: number) => void) {
    const started = performance.now(), { source, input } = await loadBreadthArm(m, c, arm), engine = implementation(FULL_IMPLEMENTATION), model = await engine.prepare(source), run = await engine.create(model, input), checkpoints: Sample[] = [], frames: Frame[] = [];
    for (let n = 0; run.snapshot().clock < BigInt(c.endpoint); n++) {
        if (n >= 96 || performance.now() - started > 540000)
            throw Error('Declared suite run limit reached.');
        const settleStart = performance.now();
        if (!await run.settleNextInstant())
            throw Error('Queue stopped before the declared endpoint.');
        if (run.diagnostic())
            throw Error('Simulation diagnostic at instant ' + run.snapshot().clock);
        const settleMs = performance.now() - settleStart, projectStart = performance.now(), snapshot = run.snapshot();
        if (snapshot.clock > BigInt(c.endpoint))
            throw Error('Declared endpoint is not a settled instant.');
        const values = await Promise.all([snapshot.state, snapshot.outputs, snapshot.trace, run.decisionHistory()].map(digest));
        const frame = await engine.project(snapshot, run.decisionHistory(), source);
        if (frame.inspection)
            frame.inspection.cost = { settleMs, projectMs: performance.now() - projectStart };
        frames.push(frame);
        checkpoints.push({ at: Number(snapshot.clock), state: values[0], outputs: values[1], trace: values[2], decisions: values[3] });
        onProgress?.(Number(snapshot.clock));
    }
    const observations = breadthReadouts(run.snapshot(), run.decisionHistory(), source);
    for (const watched of c.watch)
        if (!observations.signals.some(s => s.name.includes(watched) && s.count > 0))
            throw Error('Required observation channel is unavailable: ' + watched);
    const result: BreadthResult = { caseId: c.id, arm, label: c.arms[arm].label, model: await digest(engine.modelIdentity(model)), run: await digest(run.runIdentity()), checkpoints, save: await digest(run.save()), ...observations, frames, schedule: engine.schedule(input.orderedInputs), seed: await digest(input.runSeed), elapsedMs: performance.now() - started };
    return { result, run, source, input, model };
}
/** Same model/schema only. An optimized successor with new identities needs a separately declared semantic comparison. */
export function compareBreadth(result: BreadthResult, baseline: BreadthBaseline) {
    const old = baseline.results.find(r => r.caseId === result.caseId && r.arm === result.arm);
    if (!old)
        return 'No recorded reference';
    if (old.model !== result.model)
        return 'Model identity differs — semantic review required';
    for (let i = 0; i < Math.max(old.checkpoints.length, result.checkpoints.length); i++)
        if (JSON.stringify(old.checkpoints[i]) !== JSON.stringify(result.checkpoints[i]))
            return 'Changed at instant ' + (result.checkpoints[i]?.at ?? old.checkpoints[i]?.at);
    return old.save === result.save ? 'Exact reference match' : 'Checkpoint differs';
}
