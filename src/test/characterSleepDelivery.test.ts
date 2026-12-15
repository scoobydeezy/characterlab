import { expect, it, vi } from 'vitest';
// @ts-expect-error Native evidence only.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
// @ts-expect-error Native evidence only.
import { gzipSync, gunzipSync } from 'node:zlib';
// @ts-expect-error Native evidence only.
import { createHash } from 'node:crypto';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { characterModelIdentity, createCharacterRun, prepareCharacterModel, restorePreparedCharacterRun } from '../assembled/character';
import { decodeCognitive as decode } from '../assembled/codecs';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { manifestHash } from '../ui/breadthRunner';
import { base, origin, rows, bodyReading } from './fixtures/sleepPair';
import { fields, observeInstant, traceCosts } from './fixtures/reductionObservation';
import { sensePair, decodeStress, receiptCount } from './fixtures/stressSense';
import { version, decoder, installDelivery, directChecks, deliveryOrder } from './fixtures/sleepDelivery';

const root = 'docs/planning/CHARACTER_REDUCTION_S3';
const fullFile = root + '_FULL.json.gz', file = 'docs/planning/CHARACTER_REDUCTION_S4.json.gz';
const sha = (b: string | Uint8Array): string => createHash('sha256').update(b).digest('hex');
const sourcePin = (path: string) => [path, sha(readFileSync(path, 'utf8').replaceAll('\r\n', '\n'))];
const modes = ['arm0', 'arm1', 'repeat', 'restore'] as const;
type Mode = typeof modes[number];
type Fixture = Awaited<ReturnType<typeof sensePair>>;
const pin = ({ source, input }: Fixture) => ({
    rules: source.rulesVersion, content: sha(source.content), registry: sha(source.registry),
    parameters: sha(source.parameters), initial: sha(input.initialState), inputs: sha(input.orderedInputs), seed: sha(input.runSeed)
});

async function execute(mode: Mode, resume?: Uint8Array) {
    const arm = mode === 'arm0' ? 0 : 1;
    const fixture = await sensePair(arm);
    const { source, input, events } = fixture;
    const model = await prepareCharacterModel(source);
    const drain = installDelivery();
    try {
        const run = resume ? await restorePreparedCharacterRun(model, {
            initialState: input.initialState, orderedInputs: input.orderedInputs, save: resume
        }) : await createCharacterRun(model, input);
        const start = run.snapshot();
        expect(Number(start.clock)).toBe(resume ? 9 : 0);
        if (resume) expect(sha(run.save())).toBe(sha(resume));
        const setup = drain();
        let offset = rows(decode(start.outputs)).length, checkpoint: Uint8Array | undefined;
        const points = [];
        for (let at = Number(start.clock) + 1; at <= 11; at++) {
            expect(await run.settleNextInstant()).toBe(true);
            const s = run.snapshot(), native = run.save();
            expect(Number(s.clock)).toBe(at);
            if (mode === 'repeat' && at === 9) checkpoint = native;
            const outputs = rows(decode(s.outputs)), fresh = outputs.slice(offset);
            offset = outputs.length;
            const decisions = sha(run.decisionHistory()), presentation = sha(run.decisionPresentation());
            const calls = drain();
            points.push({ at, state: sha(s.state), outputs: sha(s.outputs), trace: sha(s.trace),
                decisions, presentation, save: sha(native), body: bodyReading(s.state, fresh), receipts: receiptCount(fresh),
                fields: fields(s.state), outputAdds: fresh.length, work: calls,
                ...observeInstant(fresh, events, at) });
        }
        const bytes = run.snapshot().trace, trace = await traceCosts(bytes), stress = decodeStress(bytes), order = deliveryOrder(bytes);
        const result = { mode, arm, model: sha(characterModelIdentity(model)), run: sha(run.runIdentity()),
            pin: pin(fixture), version, decoder,
            setup, points: points.map(p => ({ ...p, stress: stress(p.at), order: order.get(p.at)!, ...trace.get(p.at)! })) };
        return { result: JSON.parse(JSON.stringify(result)) as typeof result, checkpoint };
    } finally { vi.restoreAllMocks(); }
}
type Run = Awaited<ReturnType<typeof execute>>['result'];
type Evidence = { header: unknown; runs: Run[]; failure?: string };
const read = (path: string): Evidence => JSON.parse(gunzipSync(readFileSync(path)).toString('utf8'));
function write(path: string, receipt: Evidence) {
    const bytes = gzipSync(JSON.stringify(receipt), { level: 9 });
    writeFileSync(path, bytes);
    expect(bytes.length).toBeLessThan(2.5 * 1024 * 1024);
}

// S3 measured the stress sensor, S4 measures delivery. Compare every other field.
const aligned = (r: Run) => r.points.map(({ work, order, ...point }) => point);
function witness(r: Run) {
    const point = (at: number) => r.points.find(p => p.at === at)!;
    if (r.mode !== 'restore') {
        expect(point(8).order.freeze).toEqual(['sleep-14', 'reward-14', 'reward-14']);
        expect(point(9).body.controls[0]).toMatchObject({ capacity: r.arm ? 795 : 800, inhibited: !r.arm });
        expect(point(9).body.samples[0][1]).toBe(r.arm ? 110 : 100);
        expect(point(9).actions[0].status).toBe(r.arm ? 'Applied' : 'Withheld');
    }
    expect(point(10).body.samples[0][2]).toBeNull();
    expect(point(10).actions[0].status).toBe('Blocked');
    expect(point(11).body.samples[0][1]).toBeNull();
    expect(point(11).receipts).toBe(1);
    for (const p of r.points) {
        const n = Number(p.at >= 8);
        if (p.at >= 9) expect(p.order.freeze).toEqual(['body-freeze', 'sleep-14', 'reward-14']);
        expect(p.order.links.map(e => e.phase)).toEqual(n ? [11,12,13,14,20,120] : []);
        expect(p.work).toEqual({ seals: n, markers: n * 4, binds: n * 6, consumes: n * 6,
            carrierChecks: n, freezeReads: n, decodedInputs: n * 4, decodedChildren: n * 4, deliveries: n });
    }
}

it('S4 preserves ordered sleep evidence with one sealed observation', async () => {
    const reference = sha(readFileSync(fullFile));
    expect(reference).toBe('e5ae7b8e65796692a01fd62fd367f31610f92d1d2bfc664de5a8bd0941cd0d32');
    const full = read(fullFile);
    expect(full.failure).toBeUndefined();
    expect(full.runs).toHaveLength(4);
    const manifest = await manifestHash(base);
    const a = await sensePair(0), pins = [pin(a), pin(await sensePair(1))];
    const sources = (full.header as { sources: [string, string][] }).sources;
    expect(sources).toHaveLength(20);
    const original = { revision: '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963', manifest, origin: origin.input,
        seed: 0, through: 11, split: 9, rng: RANDOM_ALGORITHM_VERSION, pins,
        sources: sources.map(([path]) => sourcePin(path)) };
    expect(full.header).toEqual(original);
    const header = { ...original, reference, version, decoder,
        implementation: ['src/test/fixtures/sleepDelivery.ts', 'src/test/characterSleepDelivery.test.ts',
            'src/semanticBinding/perceptualEventFiles.ts', 'src/semanticBinding/semanticEvidenceCodecs.ts',
            'src/substrate/trace.ts', 'src/assembled/rewardExperience.ts'].map(sourcePin) };
    const group: string | undefined = process.env.CHARACTER_S4;
    if (group) expect(['controls', 'primary', 'resume']).toContain(group);
    if (group === 'controls') {
        expect(existsSync(file)).toBe(false);
        const controls = await directChecks(a);
        write(file, { header: { ...header, controls }, runs: [] });
        console.info('S4 controls', controls.failures.map(x => x.mode));
        return;
    }
    const record = read(file);
    const { controls, ...active } = record.header as typeof header & { controls: Awaited<ReturnType<typeof directChecks>> };
    expect(active).toEqual(header);
    expect(controls.failures).toHaveLength(9);
    if (!group) expect(await directChecks(a)).toEqual(controls);
    const start = !group ? 4 : group === 'resume' ? 2 : 0;
    expect(record.failure).toBeUndefined();
    expect(record.runs).toHaveLength(start);
    function verify(r: Run, i: number) {
        const ref = full.runs[i];
        expect([r.mode, r.arm, r.pin, r.version, r.decoder]).toEqual([modes[i], Number(i > 0), pins[r.arm], version, decoder]);
        expect([ref.mode, ref.arm, ref.pin, ref.version]).toEqual([r.mode, r.arm, r.pin, '0.186']);
        expect([r.model, r.run]).toEqual([ref.model, ref.run]);
        expect(r.points.map(p => p.at)).toEqual(i === 3 ? [10,11] : [1,2,3,4,5,6,7,8,9,10,11]);
        expect(r.setup.markers).toBe(i === 3 ? 8 : 0);
        witness(r);
        expect(aligned(r)).toEqual(aligned(ref));
        if (i >= 2) {
            const primary = record.runs[1];
            expect([r.model, r.run]).toEqual([primary.model, primary.run]);
            expect(r.points).toEqual(primary.points.filter(p => i !== 3 || p.at > 9));
        }
    }
    record.runs.forEach(verify);
    if (!group) return;
    let checkpoint: Uint8Array | undefined;
    try {
        for (let i = start; i < start + 2; i++) {
            if (i === 3) expect(checkpoint).toBeDefined();
            const run = await execute(modes[i], checkpoint);
            checkpoint = run.checkpoint;
            record.runs.push(run.result);
            write(file, record);
            verify(run.result, i);
            console.info('S4', modes[i], 'matched', run.result.points.length);
        }
    } catch (e) {
        record.failure = String(e);
        write(file, record);
        throw e;
    }
}, 565_000);
