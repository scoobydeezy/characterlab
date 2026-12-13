import { expect, it, vi } from 'vitest';
// @ts-expect-error Native receipt capture only.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Native receipt capture only.
import { gzipSync, gunzipSync } from 'node:zlib';
// @ts-expect-error Opt-in, bounded collection. Normal tests read evidence only.
import process from 'node:process';
import { prepareCharacterModel, createCharacterRun, characterModelIdentity } from '../assembled/character';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { readBreadthManifest, manifestHash, loadBreadthArm, digest } from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import baseline from '../ui/breadthBaseline.json';
import { installCensus, type Call } from './fixtures/operationCensus';

const path = 'docs/planning/CHARACTER_REDUCTION_N1.json.gz';
const controls = 'docs/planning/CHARACTER_REDUCTION_CONTROLS.json.gz';
const cases = readBreadthManifest(manifest);
const revision = '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963';
type Control = { id: string; arm: number; model: string; run: string; seed: string;
    points: { at: number; events: Record<string, number> }[] };
type Arm = { id: string; arm: number; save: string; points: { at: number; calls: Call[] }[] };
const key = (a: { id: string; arm: number }) => a.id + '/' + a.arm;
const reference = (a: Control) => baseline.results.find(b => b.caseId === a.id && b.arm === a.arm)!;

// The pinned manifest supplies all initial bodies, task dependencies, social
// channels, access rules and seeds. No model switch. Only settle calls metered.
async function collect(a: Control): Promise<Arm> {
    const c = cases.cases.find(c => c.id === a.id)!;
    const { source, input } = await loadBreadthArm(cases, c, a.arm);
    expect(source.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    const model = await prepareCharacterModel(source);
    expect(await digest(characterModelIdentity(model))).toBe(a.model);
    const run = await createCharacterRun(model, input);
    expect(await digest(run.runIdentity())).toBe(a.run);
    const points = [];
    const finish = installCensus();
    for (const expected of reference(a).checkpoints) {
        expect(await run.settleNextInstant()).toBe(true);
        const calls = finish();
        const s = run.snapshot(), at = Number(s.clock);
        const [state, outputs, trace, decisions] =
            await Promise.all([s.state, s.outputs, s.trace, run.decisionHistory()].map(digest));
        expect({ at, state, outputs, trace, decisions }, key(a)).toEqual(expected);
        points.push({ at, calls });
        expect(finish(), 'diagnostic calls outside settlement').toEqual([]);
    }
    expect(points.at(-1)?.at).toBe(c.endpoint);
    const save = await digest(run.save());
    expect(save).toBe(reference(a).save);
    return { id: a.id, arm: a.arm, save, points };
}

it('N1 binds intact settlement calls to A0 and every pinned checkpoint', async () => {
    const bytes = readFileSync(controls);
    const a0 = JSON.parse(gunzipSync(bytes).toString('utf8'));
    const controlsByKey = new Map((a0.arms as Control[]).map(a => [key(a), a]));
    expect(controlsByKey.size).toBe(30);
    expect([a0.revision, a0.rng, a0.manifest, await manifestHash(cases)])
        .toEqual([revision, RANDOM_ALGORITHM_VERSION, baseline.manifest, baseline.manifest]);
    expect(await digest(bytes)).toBe('a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349');
    const sourceHash = (file: string) => digest(new TextEncoder().encode(readFileSync(file, 'utf8').replaceAll('\r\n', '\n')));
    const header = { version: 'characterlab/intact-census/1', revision, manifest: baseline.manifest,
        rng: a0.rng, controls: await digest(bytes),
        probe: await sourceHash('src/test/fixtures/operationCensus.ts'),
        runner: await sourceHash('src/test/characterOperationCensus.test.ts') };
    const receipt: { header: typeof header; arms: Arm[] } = existsSync(path)
        ? JSON.parse(gunzipSync(readFileSync(path)).toString('utf8')) : { header, arms: [] };
    expect(receipt.header).toEqual(header);
    const selected: string[] = process.env.CHARACTER_N1?.split(',') ?? [];
    expect(new Set(selected).size).toBe(selected.length);
    for (const id of selected) expect(controlsByKey.has(id + '/0')).toBe(true);
    const seen = new Set<string>();
    function check(arm: Arm) {
        const a = controlsByKey.get(key(arm))!, ref = reference(a);
        const c = cases.cases.find(c => c.id === arm.id)!;
        expect(seen.has(key(arm))).toBe(false);
        seen.add(key(arm));
        expect([a.model, a.run, a.seed, arm.save]).toEqual([ref.model, ref.run, c.arms[arm.arm].input.runSeed, ref.save]);
        const times = ref.checkpoints.map(p => p.at);
        expect(arm.points.map(p => p.at)).toEqual(times);
        expect(a.points.map(p => p.at)).toEqual(times);
        arm.points.forEach((p, i) => {
            const opportunities = a.points[i].events['[1001,"event/deliberation-opportunity"]'] ?? 0;
            for (const op of ['workspace', 'readiness', 'fatigue', 'offer', 'reason'])
                expect(p.calls.filter(r => r.op === op), key(a) + ' at ' + p.at + ' ' + op).toHaveLength(opportunities);
        });
    }
    receipt.arms.forEach(check);
    for (const a of controlsByKey.values()) {
        if (!selected.includes(a.id) || seen.has(key(a))) continue;
        try { receipt.arms.push(await collect(a)); } finally { vi.restoreAllMocks(); }
        const out = gzipSync(JSON.stringify(receipt), { level: 9 });
        writeFileSync(path, out);
        console.info('N1', key(a), receipt.arms.length, 'arms', out.length, 'bytes');
        expect(out.length + (receipt.arms.length < 30 ? 65536 : 0)).toBeLessThanOrEqual(1048576);
        check(receipt.arms[receipt.arms.length - 1]);
    }
    if (!selected.length || seen.size === 30) {
        expect(seen.size).toBe(30);
        const points = receipt.arms.flatMap(a => a.points);
        expect(points).toHaveLength(278);
        const ops = new Set(points.flatMap(p => p.calls.map(r => r.op)));
        for (const op of ['pressure', 'factors', 'motor', 'familiarity', 'instructions', 'allocation',
            'route', 'reward', 'skill', 'relationship', 'formation', 'communication'])
            expect(ops.has(op), op).toBe(true);
    }
}, 580_000);
