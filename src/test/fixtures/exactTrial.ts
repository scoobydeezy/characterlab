import { expect, it, vi } from 'vitest';
// @ts-expect-error Native research evidence only.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Native lossless evidence.
import { gunzipSync, gzipSync } from 'node:zlib';
// @ts-expect-error Native hashes for pinned data.
import { createHash } from 'node:crypto';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { prepareCharacterModel, characterModelIdentity, createCharacterRun, restorePreparedCharacterRun } from '../../assembled/character';
import { decodeCognitive as decode } from '../../assembled/codecs';
import { isTimedComparison } from '../../assembled/timedComparison';
import { dataItems } from '../../campaign2/canonicalData';
import type { CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { RANDOM_ALGORITHM_VERSION } from '../../substrate/random';
import { breadthReadouts, loadBreadthArm, manifestHash, readBreadthManifest } from '../../ui/breadthRunner';
import versions from './exactTrialVersions.json';
import baseline from '../../ui/breadthBaseline.json';
import manifest from '../../ui/breadth.json';
import { fields, observeInstant, traceCosts } from './reductionObservation';

const controls = 'docs/planning/CHARACTER_REDUCTION_CONTROLS.json.gz';
const read = (path: string) => JSON.parse(gunzipSync(readFileSync(path)).toString('utf8'));
export const sha = (v: Uint8Array | string): string => createHash('sha256').update(v).digest('hex');
const rows = (x: V) => dataItems(x, 'list');
const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v));
const cases = readBreadthManifest(manifest);
const a0 = read(controls);
const choices = (xs: { label: string; value: string }[]) => xs.filter(x => x.label.startsWith('Choice history @ '));
type Point = ReturnType<typeof observeInstant> & NonNullable<ReturnType<Awaited<ReturnType<typeof traceCosts>>['get']>> &
    { at: number; fields: ReturnType<typeof fields>; outputAdds: number };
type Mode = 'candidate' | 'repeat' | 'restore';

export function exactTrial<T>(config: {
    code: string; id: string; split: number; version: string; decoder: string; sources: string[];
    install: () => () => T[];
    controls: () => unknown;
    // Only for a completed first arm that failed a post-run assertion.
    recovered?: { file: string; hash: string; test: string; testHash: string };
    check: (points: (Point & { measures: T[] })[], arm: number, mode: Mode) => void;
}) {
    const { code, id, split, version, decoder } = config;
    const file = 'docs/planning/CHARACTER_REDUCTION_' + code + '.json.gz';
    const pin = (arm: number) => baseline.results.find(x => x.caseId === id && x.arm === arm)!;
    const header = {
        code, id, split, version, decoder, revision: '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',
        manifest: baseline.manifest, rng: RANDOM_ALGORITHM_VERSION, controls: sha(readFileSync(controls)),
        sources: [...config.sources, 'src/test/fixtures/exactTrial.ts', 'src/test/fixtures/reductionObservation.ts',
            'src/ui/breadthRunner.ts', 'src/ui/breadthBaseline.json'].map(path =>
            [path, sha(readFileSync(path, 'utf8').replaceAll('\r\n', '\n'))])
    };
    async function execute(arm: number, mode: Mode, resume?: Uint8Array) {
        const c = cases.cases.find(x => x.id === id)!, ref = pin(arm);
        const { source, input } = await loadBreadthArm(cases, c, arm);
        expect(source.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
        const model = await prepareCharacterModel(source);
        expect(sha(characterModelIdentity(model))).toBe(ref.model);
        try {
            const drain = config.install();
            const run = resume ? await restorePreparedCharacterRun(model, {
                initialState: input.initialState, orderedInputs: input.orderedInputs, save: resume
            }) : await createCharacterRun(model, input);
            expect(sha(run.runIdentity())).toBe(ref.run);
            const replay = drain();
            const start = run.snapshot();
            if (resume) {
                expect(start.clock).toBe(BigInt(split));
                expect(sha(run.save())).toBe(sha(resume));
            }
            const raw = rows(decode(input.orderedInputs)), first = raw[0];
            const mapped = typeof first !== 'boolean' && first?.kind === 'record' && first.schema.typeId === 116n;
            const inputs = mapped || isTimedComparison(first) ? raw.slice(1) : raw;
            let offset = rows(decode(start.outputs)).length, checkpoint: Uint8Array | undefined;
            const points = [];
            for (const p of ref.checkpoints.filter(p => !resume || p.at > split)) {
                expect(await run.settleNextInstant()).toBe(true);
                const s = run.snapshot(), at = Number(s.clock), save = run.save();
                const hashes = { at, state: sha(s.state), outputs: sha(s.outputs), trace: sha(s.trace),
                    decisions: sha(run.decisionHistory()) };
                expect(hashes, id + '/' + arm + ' at ' + at).toEqual(p);
                if (at === split) checkpoint = save;
                const outputs = rows(decode(s.outputs)), fresh = outputs.slice(offset);
                offset = outputs.length;
                points.push({ at, hashes, save: sha(save), measures: drain(), fields: fields(s.state),
                    outputAdds: fresh.length, ...observeInstant(fresh, inputs, at) });
            }
            const end = run.snapshot();
            expect(Number(end.clock)).toBe(c.endpoint);
            expect(sha(run.save())).toBe(ref.save);
            const trace = await traceCosts(end.trace);
            const readouts = breadthReadouts(end, run.decisionHistory(), source);
            const result = { id, arm, mode, version, decoder, model: ref.model, run: ref.run, endpoint: c.endpoint,
                initial: sha(input.initialState), inputs: sha(input.orderedInputs), seed: sha(input.runSeed),
                replay, choices: choices(readouts.readings), save: ref.save,
                points: points.map(p => ({ ...p, ...trace.get(p.at)! })) };
            return { result: plain(result), checkpoint };
        } finally { vi.restoreAllMocks(); }
    }
    type Result = Awaited<ReturnType<typeof execute>>['result'];
    type Receipt = { header: typeof header; controls: unknown; runs: Result[]; failure?: string };
    const plan: [number, Mode][] = [[0, 'candidate'], [1, 'candidate'], [1, 'repeat'], [1, 'restore']];
    it(code + ' compares ' + version + ' against the pinned ' + id + ' pair', async () => {
        expect(header.controls).toBe('a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349');
        expect([a0.revision, a0.rng, a0.manifest, await manifestHash(cases)])
            .toEqual([header.revision, header.rng, header.manifest, header.manifest]);
        const direct = plain(config.controls());
        const group = process.env['CHARACTER_' + code];
        const start = ['pair', 'continuation'].indexOf(group ?? '') * 2;
        const runner = 'src/test/fixtures/exactTrial.ts';
        const prior = (test?: { test: string; testHash: string }) => {
            expect(header.sources.find(([name]) => name === runner)?.[1]).toBe(versions.resumable);
            return { ...header, sources: header.sources.map(([name, hash]) =>
                [name, name === runner ? versions.original : name === test?.test ? test.testHash : hash]) };
        };
        const recovered = config.recovered;
        let prefix: Result[] = [];
        if (recovered) {
            expect(sha(readFileSync(recovered.file))).toBe(recovered.hash);
            const first: Receipt = read(recovered.file);
            expect(first.header).toEqual(prior(recovered));
            expect(first.controls).toEqual(direct);
            expect(first.failure).toContain('AssertionError');
            expect(first.runs).toHaveLength(1);
            prefix = first.runs;
        }
        if (start === 0) expect(existsSync(file), 'preserve original evidence').toBe(false);
        const receipt: Receipt = start === 0 ? { header, controls: direct, runs: [...prefix] } : read(file);
        // Earlier receipts were collected before resumption existed. Both
        // runner revisions are pinned. All other source hashes must match.
        const legacy = start < 0 && !recovered &&
            receipt.header.sources.some(([name, hash]) => name === runner && hash === versions.original);
        expect(receipt.header).toEqual(legacy ? prior() : header);
        expect(receipt.runs.slice(0, prefix.length)).toEqual(prefix);
        expect(receipt.controls).toEqual(direct);
        expect(receipt.failure).toBeUndefined();
        expect(receipt.runs).toHaveLength(start < 0 ? 4 : Math.max(start, prefix.length));
        function verify(r: Result, i: number) {
            const ref = pin(r.arm);
            const before = a0.arms.find((a: Result) => a.id === id && a.arm === r.arm);
            expect([r.arm, r.mode]).toEqual(plan[i]);
            expect([r.id, r.version, r.decoder, r.model, r.run, r.initial, r.seed, r.save, r.choices]).toEqual(
                [id, version, decoder, ref.model, ref.run, cases.cases.find(x => x.id === id)!.arms[r.arm].input.initialState, before.seed, ref.save, choices(ref.readings)]);
            expect(r.inputs).toBe(cases.cases.find(x => x.id === id)!.arms[r.arm].input.orderedInputs);
            const restored = r.mode === 'restore';
            expect(r.points.map(p => p.hashes)).toEqual(ref.checkpoints.filter(p => !restored || p.at > split));
            for (const { hashes, save, measures, ...p } of r.points)
                expect(p).toEqual(before.points.find((x: Point) => x.at === p.at));
            if (i >= 2) {
                const original = receipt.runs[1];
                expect(r).toEqual({ ...original, mode: r.mode,
                    replay: restored ? original.points.filter(p => p.at <= split).flatMap(p => p.measures) : [],
                    points: original.points.filter(p => !restored || p.at > split) });
            }
            config.check(r.points, r.arm, r.mode);
        }
        receipt.runs.forEach(verify);
        if (start < 0) return;
        const persist = () => {
            const bytes = gzipSync(JSON.stringify(receipt), { level: 9 });
            writeFileSync(file, bytes);
            expect(bytes.length).toBeLessThanOrEqual(1048576);
        };
        let checkpoint: Uint8Array | undefined;
        try {
            for (let i = receipt.runs.length; i < start + 2; i++) {
                const [arm, mode] = plan[i];
                if (mode === 'restore') expect(checkpoint).toBeDefined();
                const run = await execute(arm, mode, mode === 'restore' ? checkpoint : undefined);
                checkpoint = run.checkpoint;
                receipt.runs.push(run.result);
                persist();
                verify(run.result, i);
                console.info(code, id, arm, mode, run.result.points.length, 'checkpoints');
            }
        } catch (error) {
            receipt.failure = String(error);
            persist();
            throw error;
        }
    }, 560_000);
}
