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
import { sensePair, installSensor, decodeStress, receiptCount, version, decoder, directChecks } from './fixtures/stressSense';

const root = 'docs/planning/CHARACTER_REDUCTION_S3';
const fullFile = root + '_FULL.json.gz', senseFile = root + '.json.gz';
const sha = (b: string | Uint8Array): string => createHash('sha256').update(b).digest('hex');
const sourcePin = (path: string) => [path, sha(readFileSync(path, 'utf8').replaceAll('\r\n', '\n'))];
const modes = ['arm0', 'arm1', 'repeat', 'restore'] as const;
type Mode = typeof modes[number];
type Fixture = Awaited<ReturnType<typeof sensePair>>;
const pin = ({ source, input }: Fixture) => ({
    rules: source.rulesVersion, content: sha(source.content), registry: sha(source.registry),
    parameters: sha(source.parameters), initial: sha(input.initialState), inputs: sha(input.orderedInputs), seed: sha(input.runSeed)
});

async function execute(reduced: boolean, mode: Mode, resume?: Uint8Array) {
    const arm = mode === 'arm0' ? 0 : 1;
    const fixture = await sensePair(arm);
    const { source, input, events } = fixture;
    const model = await prepareCharacterModel(source);
    const drain = installSensor(reduced);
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
        const bytes = run.snapshot().trace, trace = await traceCosts(bytes), stress = decodeStress(bytes);
        const result = { mode, arm, model: sha(characterModelIdentity(model)), run: sha(run.runIdentity()),
            pin: pin(fixture), version: reduced ? version : '0.186', decoder: reduced ? decoder : 'identity',
            setup, points: points.map(p => ({ ...p, stress: stress(p.at), ...trace.get(p.at)! })) };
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
const aligned = (r: Run) => r.points.map(({ work, ...point }) => point);

function witness(r: Run, reduced: boolean) {
    const point = (at: number) => r.points.find(p => p.at === at)!;
    if (r.mode !== 'restore') {
        const eight = point(8), nine = point(9);
        expect(eight.stress.applications).toHaveLength(1);
        expect(nine.stress.sensors[0]).toMatchObject({ truth: 109, bias: r.arm, sensed: 100 + r.arm * 10 });
        expect(nine.body.samples).toEqual([[200, 100 + r.arm * 10, 0, 400]]);
        expect(nine.body.controls).toMatchObject([{ load: 0, maintained: true,
            capacity: r.arm ? 795 : 800, inhibited: !r.arm }]);
        expect(nine.actions).toMatchObject([{ status: r.arm ? 'Applied' : 'Withheld' }]);
        expect(nine.body.motors[0].burden).toBe(0);
        expect(nine.body.anchor.burden).toBe(700);
    }
    const ten = point(10), eleven = point(11);
    expect(ten.stress.sensors[0].reads[0].at).toBe(8);
    expect(ten.stress.applications).toHaveLength(1);
    expect(ten.body.samples[0][2]).toBeNull();
    expect(ten.body.controls[0].capacity).toBeNull();
    expect(ten.body.motors).toEqual([{ burden: 600, challenge: 300, competence: 300, allowed: false }]);
    expect(eleven.body.samples[0][1]).toBeNull();
    expect(eleven.body.controls[0].capacity).toBeNull();
    expect(eleven.stress.applications).toHaveLength(1);
    expect(eleven.stress.sensors).toMatchObject([{ reads: [], truth: null, sensed: null, ticks: 0 }]);
    for (const p of r.points) {
        const observed = p.at >= 8, permitted = observed && p.at !== 11;
        expect(p.fields['455/2']).toBe(1);
        expect(p.stress.sensors).toHaveLength(Number(observed));
        expect(p.receipts).toBe(Number(observed));
        expect(p.work).toHaveLength(Number(permitted));
        expect(p.mutations['455/2'] ?? 0).toBe(p.stress.applications.length);
        for (const app of p.stress.applications) {
            expect(app.consequences).toBe(1);
            expect(app.after.at).toBe(p.at);
        }
        if (permitted) {
            const sensor = p.stress.sensors[0];
            expect(sensor.reads).toHaveLength(1);
            expect(sensor.sensed).toBe(p.body.samples[0][1]);
            expect(p.work[0]).toEqual({ at: p.at, prior: sensor.reads[0], ticks: sensor.ticks, quant: sensor.quant,
                level: sensor.truth, branch: reduced ? 'elapsed' : 'full', emptyConsequences: reduced ? 0 : 1 });
            for (const app of p.stress.applications) expect(app.prior).toEqual(sensor.reads[0]);
        }
    }
}

it('S3 preserves the inhibition threshold and separates stress sensing from application', async () => {
    const manifest = await manifestHash(base);
    expect(manifest).toBe('e93e0359d922e9050e11767fe9332e0a3daff479ba0d48aa689b139a2f931956');
    const a = await sensePair(0), b = await sensePair(1);
    const pins = [pin(a), pin(b)];
    expect(pins[0]).toEqual({ ...pins[1], inputs: pins[0].inputs });
    expect(pins[0].inputs).not.toBe(pins[1].inputs);
    expect(pins[0].seed).toBe(sha(new Uint8Array(32)));
    expect(pins[0].rules).toBe('rules/assembled-character/0.186-candidate');
    const header = { revision: '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963', manifest, origin: origin.input,
        seed: 0, through: 11, split: 9, rng: RANDOM_ALGORITHM_VERSION, pins,
        sources: ['src/test/characterStressSense.test.ts', 'src/test/fixtures/stressSense.ts', 'src/test/fixtures/sleepPair.ts',
            'src/test/fixtures/reductionObservation.ts', 'src/assembled/character.ts', 'src/assembled/runtime.ts',
            'src/assembled/state.ts', 'src/assembled/inputs.ts', 'src/assembled/sleepControl.ts', 'src/assembled/body.ts',
            'src/assembled/controlExecution.ts', 'src/assembled/regulatoryStress.ts', 'src/assembled/regulatoryProfile.ts',
            'src/campaign3/biologicalDynamics.ts', 'src/semanticBinding/phaseOrdering.ts', 'src/substrate/state.ts', 'src/substrate/scheduler.ts',
            'src/substrate/persistence.ts', 'src/substrate/exactMath.ts', 'src/ui/breadthRunner.ts'].map(sourcePin) };
    const group: string | undefined = process.env.CHARACTER_S3;
    if (group) expect(['full', 'full-resume', 'sense', 'sense-resume']).toContain(group);
    const reduced = !group || group.startsWith('sense');
    const start = !group ? 4 : group.endsWith('-resume') ? 2 : 0;
    const file = reduced ? senseFile : fullFile;
    if (!start) {
        expect(existsSync(file)).toBe(false);
        if (!reduced) {
            expect(existsSync(senseFile)).toBe(false);
            write(fullFile, { header, runs: [] });
        }
    }
    const full = read(fullFile);
    expect(full.header).toEqual(header);
    expect(full.failure).toBeUndefined();
    function verify(record: Evidence, candidate: boolean, i: number) {
        const r = record.runs[i];
        expect([r.mode, r.arm, r.pin]).toEqual([modes[i], Number(i > 0), pins[r.arm]]);
        expect([r.version, r.decoder]).toEqual(candidate ? [version, decoder] : ['0.186', 'identity']);
        expect(r.points.map(p => p.at)).toEqual(i === 3 ? [10,11] : [1,2,3,4,5,6,7,8,9,10,11]);
        witness(r, candidate);
        if (candidate) {
            const ref = full.runs[i];
            expect([r.model, r.run]).toEqual([ref.model, ref.run]);
            expect(aligned(r)).toEqual(aligned(ref));
            expect(r.setup.map(({ branch, emptyConsequences, ...x }) => x)).toEqual(ref.setup.map(({ branch, emptyConsequences, ...x }) => x));
            expect(r.setup.every(x => x.branch !== 'full')).toBe(true);
        }
        if (i >= 2) {
            const primary = record.runs[1];
            expect([r.model, r.run]).toEqual([primary.model, primary.run]);
            expect(r.points).toEqual(primary.points.filter(p => i !== 3 || p.at > 9));
        }
    }
    if (reduced) {
        expect(full.runs).toHaveLength(4);
        full.runs.forEach((_, i) => verify(full, false, i));
    }
    const active = reduced ? { ...header, version, decoder, reference: sha(readFileSync(fullFile)),
        boundaries: directChecks(a.law) } : header;
    const record: Evidence = reduced && !start ? { header: active, runs: [] } : read(file);
    expect(record.header).toEqual(active);
    expect(record.failure).toBeUndefined();
    expect(record.runs).toHaveLength(start);
    record.runs.forEach((_, i) => verify(record, reduced, i));
    if (!group) return;
    let checkpoint: Uint8Array | undefined;
    try {
        for (let i = start; i < start + 2; i++) {
            if (i === 3) expect(checkpoint).toBeDefined();
            const run = await execute(reduced, modes[i], checkpoint);
            checkpoint = run.checkpoint;
            record.runs.push(run.result);
            write(file, record);
            verify(record, reduced, i);
            console.info('S3', run.result.version, modes[i], 'matched', run.result.points.length);
        }
    } catch (e) {
        record.failure = String(e);
        write(file, record);
        throw e;
    }
}, 565_000);
