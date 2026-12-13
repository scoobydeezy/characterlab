import { expect, it } from 'vitest';
// @ts-expect-error Native evidence capture only.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Native evidence capture only.
import { gzipSync, gunzipSync } from 'node:zlib';
// @ts-expect-error Explicit bounded selection for the one-time survey.
import process from 'node:process';

import { prepareCharacterModel, createCharacterRun, characterModelIdentity } from '../assembled/character';
import { decodeCognitive as decode } from '../assembled/codecs';
import { isTimedComparison } from '../assembled/timedComparison';
import { dataItems } from '../campaign2/canonicalData';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { readBreadthManifest, manifestHash, loadBreadthArm, digest, breadthReadouts } from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import baseline from '../ui/breadthBaseline.json';
import { fields, observeInstant, traceCosts } from './fixtures/reductionObservation';

const path = 'docs/planning/CHARACTER_REDUCTION_CONTROLS.json.gz';
const revision = '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963';
const format = 'characterlab/track-a/intact/1';
const cases = readBreadthManifest(manifest);
const selected: string[] = process.env.CHARACTER_A0?.split(',') ?? [];
const cap = 240 * 1024;

// Full 0.186 only. The pinned manifest supplies each task dependency, initial
// body, social context, sensor permissions, paired intervention and draw seed.
// Public actions and messages are decoded from committed outputs, never choices.
async function capture(id: string, arm: number) {
    const c = cases.cases.find(c => c.id === id)!;
    const ref = baseline.results.find(r => r.caseId === id && r.arm === arm)!;
    const { source, input } = await loadBreadthArm(cases, c, arm);
    expect(source.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    const model = await prepareCharacterModel(source);
    expect(await digest(characterModelIdentity(model))).toBe(ref.model);
    const run = await createCharacterRun(model, input);
    expect(await digest(run.runIdentity())).toBe(ref.run);
    // Match compileCharacterInputs. Draw correspondence belongs to the input
    // commitment but is not an event with an instant and source payload.
    const rows = dataItems(decode(input.orderedInputs), 'list'), first = rows[0];
    const mapped = typeof first !== 'boolean' && first?.kind === 'record' && first.schema.typeId === 116n;
    const inputs = mapped || isTimedComparison(first) ? rows.slice(1) : rows;
    const initial = fields(run.snapshot().state);
    const points = [];
    let offset = 0;
    for (const point of ref.checkpoints) {
        expect(await run.settleNextInstant()).toBe(true);
        const s = run.snapshot(), history = run.decisionHistory();
        const [state, outputs, trace, decisions] = await Promise.all([s.state, s.outputs, s.trace, history].map(digest));
        const at = Number(s.clock);
        expect({ at, state, outputs, trace, decisions }, id + '/' + arm + ' at ' + at).toEqual(point);
        const rows = dataItems(decode(s.outputs), 'list');
        const fresh = rows.slice(offset);
        offset = rows.length;
        points.push({ at, fields: fields(s.state), outputAdds: fresh.length,
            ...observeInstant(fresh, inputs, at) });
    }
    const last = run.snapshot();
    expect(Number(last.clock)).toBe(c.endpoint);
    expect(await digest(run.save())).toBe(ref.save);
    const { signals } = breadthReadouts(last, run.decisionHistory(), source);
    for (const name of c.watch)
        expect(signals.some(s => s.name.includes(name) && s.count > 0), name).toBe(true);
    const byTime = await traceCosts(last.trace);
    expect([...byTime.keys()]).toEqual(points.map(p => p.at));
    return { id, arm, model: ref.model, run: ref.run, seed: c.arms[arm].input.runSeed, initial,
        points: points.map(p => ({ ...p, ...byTime.get(p.at) })) };
}

function controls() {
    const index = { format, revision, manifest: baseline.manifest, rng: RANDOM_ALGORITHM_VERSION,
        implementation: 'src/assembled/character.ts', decoder: 'reductionObservation/1' };
    if (!existsSync(path)) return { ...index, arms: [] as Awaited<ReturnType<typeof capture>>[] };
    const { arms, ...header } = JSON.parse(gunzipSync(readFileSync(path)).toString('utf8'));
    expect(header).toEqual(index);
    return { ...index, arms: arms as Awaited<ReturnType<typeof capture>>[] };
}

it('A0 intact controls bind the 30 pinned arms', async () => {
    expect(await manifestHash(cases)).toBe(baseline.manifest);
    expect(new Set(selected).size).toBe(selected.length);
    const data = controls();
    const keys = cases.cases.flatMap(c => [0, 1].map(arm => c.id + '/' + arm));
    const stored = data.arms.map(a => a.id + '/' + a.arm);
    expect(new Set(stored).size).toBe(stored.length);
    for (const key of stored) expect(keys).toContain(key);
    if (!selected.length) {
        expect(stored.slice().sort()).toEqual(keys.sort());
        for (const a of data.arms) {
            const ref = baseline.results.find(r => r.caseId === a.id && r.arm === a.arm)!;
            expect([a.model, a.run]).toEqual([ref.model, ref.run]);
            expect(a.points.map(p => p.at)).toEqual(ref.checkpoints.map(p => p.at));
        }
        return;
    }
    for (const id of selected) {
        expect(cases.cases.some(c => c.id === id)).toBe(true);
        for (const arm of [0, 1]) {
            if (stored.includes(id + '/' + arm)) continue;
            const current = await capture(id, arm);
            data.arms.push(current);
            const bytes = gzipSync(JSON.stringify(data), { level: 9 });
            writeFileSync(path, bytes);
            console.info('A0', id, arm, current.points.length, 'points', data.arms.length, 'arms', bytes.length, 'bytes');
            expect(bytes.length).toBeLessThanOrEqual(cap);
            if (data.arms.length < 30 && bytes.length + 8192 > cap)
                throw Error('Checkpoint before next arm for evidence budget review');
        }
    }
}, 580_000);
