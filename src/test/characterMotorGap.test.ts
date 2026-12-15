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
import { base, origin, rows } from './fixtures/sleepPair';
import { fields, observeInstant, traceCosts } from './fixtures/reductionObservation';
import { motorPair, installMotor, decodeMotor, motorCosts, version, decoder, directChecks } from './fixtures/motorGap';

const root = 'docs/planning/CHARACTER_REDUCTION_S2';
const fullFile = root + '_FULL.json.gz', gapFile = root + '.json.gz';
const sha = (b: string | Uint8Array): string => createHash('sha256').update(b).digest('hex');
const sourcePin = (path: string) => [path, sha(readFileSync(path, 'utf8').replaceAll('\r\n', '\n'))];
const modes = ['arm0', 'arm1', 'repeat', 'restore'] as const;
type Mode = typeof modes[number];
type Fixture = Awaited<ReturnType<typeof motorPair>>;
const pin = ({ source, input }: Fixture) => ({
    rules: source.rulesVersion, content: sha(source.content), registry: sha(source.registry),
    parameters: sha(source.parameters), initial: sha(input.initialState), inputs: sha(input.orderedInputs), seed: sha(input.runSeed)
});

async function execute(reduced: boolean, mode: Mode, resume?: Uint8Array) {
    const arm = mode === 'arm0' ? 0 : 1;
    const fixture = await motorPair(arm);
    const { source, input, events } = fixture;
    const model = await prepareCharacterModel(source);
    const drain = installMotor(reduced);
    try {
        const run = resume ? await restorePreparedCharacterRun(model, {
            initialState: input.initialState, orderedInputs: input.orderedInputs, save: resume
        }) : await createCharacterRun(model, input);
        const start = run.snapshot();
        expect(Number(start.clock)).toBe(resume ? 10 : 0);
        if (resume) expect(sha(run.save())).toBe(sha(resume));
        const setup = drain();
        let offset = rows(decode(start.outputs)).length, checkpoint: Uint8Array | undefined;
        const points = [];
        for (let at = Number(start.clock) + 1; at <= 11; at++) {
            expect(await run.settleNextInstant()).toBe(true);
            const s = run.snapshot(), native = run.save();
            expect(Number(s.clock)).toBe(at);
            if (mode === 'repeat' && at === 10) checkpoint = native;
            const outputs = rows(decode(s.outputs)), fresh = outputs.slice(offset);
            offset = outputs.length;
            const decisions = sha(run.decisionHistory()), presentation = sha(run.decisionPresentation());
            const calls = drain();
            points.push({ at, state: sha(s.state), outputs: sha(s.outputs), trace: sha(s.trace),
                decisions, presentation, save: sha(native), body: decodeMotor(s.state, fresh, at, calls),
                fields: fields(s.state), outputAdds: fresh.length, work: motorCosts(calls),
                ...observeInstant(fresh, events, at) });
        }
        const trace = await traceCosts(run.snapshot().trace);
        const result = { mode, arm, model: sha(characterModelIdentity(model)), run: sha(run.runIdentity()),
            pin: pin(fixture), version: reduced ? version : '0.186', decoder: reduced ? decoder : 'identity',
            setup, points: points.map(p => ({ ...p, ...trace.get(p.at)! })) };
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
    const dose = 698 + r.arm;
    const point = (at: number) => r.points.find(p => p.at === at)!;
    if (r.mode !== 'restore') {
        const nine = point(9), ten = point(10);
        expect(nine.body.anchor).toMatchObject({ at: 9, burden: dose });
        expect(nine.body.motors).toEqual([{ burden: 0, challenge: 0, competence: 300, allowed: true }]);
        expect(nine.body.samples).toEqual([[200, 0, 0, 800]]);
        expect(ten.body.anchor).toEqual(nine.body.anchor);
        expect(ten.body).toMatchObject({ samples: [], receivers: 0, sensed: [false],
            controls: [{ capacity: null, inhibited: false, allowed: false }] });
        expect(ten.body.motors).toEqual([{ burden: dose - 100, challenge: 299 + r.arm, competence: 300, allowed: !r.arm }]);
        expect(ten.actions).toMatchObject([{ status: r.arm ? 'Blocked' : 'Applied', available: true,
            attempt: { action: [1027, 'definition/protocol-contact-one'], requested: 1 } }]);
        expect(ten.work[reduced ? 'gap' : 'full']).toBe(1);
        expect(nine.work[reduced ? 'zero' : 'full']).toBe(1);
    }
    const eleven = point(11);
    expect(eleven.body).toMatchObject({ receivers: 1, sensed: [true], anchor: { at: 11, burden: dose - 200 } });
    expect(eleven.body.samples[0][2]).toBe(490);
    expect(eleven.body.motors).toEqual([{ burden: dose - 200, challenge: 249 + r.arm, competence: 300, allowed: true }]);
    expect(eleven.work[reduced ? 'same' : 'full']).toBe(1);
    for (const p of r.points) {
        expect(p.fields['455/3']).toBe(1);
        expect(p.mutations['455/3'] ?? 0).toBe([8, 9, 11].includes(p.at) ? 2 : 0);
        expect(p.work.physicalReads).toBe(p.body.motors.length);
        expect(p.work.full).toBe(reduced ? 0 : p.body.motors.length);
    }
}

it('S2 preserves actual impairment and unknown readiness across a gap in sensing', async () => {
    const manifest = await manifestHash(base);
    expect(manifest).toBe('e93e0359d922e9050e11767fe9332e0a3daff479ba0d48aa689b139a2f931956');
    const a = await motorPair(0), b = await motorPair(1);
    const pins = [pin(a), pin(b)];
    expect(pins[0]).toEqual({ ...pins[1], inputs: pins[0].inputs });
    expect(pins[0].inputs).not.toBe(pins[1].inputs);
    expect(pins[0].seed).toBe(sha(new Uint8Array(32)));
    expect(pins[0].rules).toBe('rules/assembled-character/0.186-candidate');
    const header = { revision: '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963', manifest, origin: origin.input,
        seed: 0, through: 11, split: 10, rng: RANDOM_ALGORITHM_VERSION, pins,
        sources: ['src/test/characterMotorGap.test.ts', 'src/test/fixtures/motorGap.ts', 'src/test/fixtures/sleepPair.ts',
            'src/test/fixtures/reductionObservation.ts', 'src/assembled/character.ts', 'src/assembled/runtime.ts',
            'src/assembled/state.ts', 'src/assembled/inputs.ts', 'src/assembled/sleepControl.ts', 'src/assembled/body.ts',
            'src/assembled/controlExecution.ts', 'src/substrate/state.ts', 'src/substrate/scheduler.ts',
            'src/substrate/persistence.ts', 'src/substrate/exactMath.ts', 'src/ui/breadthRunner.ts'].map(sourcePin) };
    const group: string | undefined = process.env.CHARACTER_S2;
    if (group) expect(['full', 'full-resume', 'gap', 'gap-resume']).toContain(group);
    const reduced = !group || group.startsWith('gap');
    const start = !group ? 4 : group.endsWith('-resume') ? 2 : 0;
    const file = reduced ? gapFile : fullFile;
    if (!start) {
        expect(existsSync(file)).toBe(false);
        if (!reduced) {
            expect(existsSync(gapFile)).toBe(false);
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
        expect(r.points.map(p => p.at)).toEqual(i === 3 ? [11] : [1,2,3,4,5,6,7,8,9,10,11]);
        witness(r, candidate);
        if (candidate) {
            const ref = full.runs[i];
            expect([r.model, r.run]).toEqual([ref.model, ref.run]);
            expect(aligned(r)).toEqual(aligned(ref));
            expect(r.setup.map(({ branch, ...x }) => x)).toEqual(ref.setup.map(({ branch, ...x }) => x));
            expect(r.setup.every(x => x.branch !== 'full')).toBe(true);
        }
        if (i >= 2) {
            const primary = record.runs[1];
            expect([r.model, r.run]).toEqual([primary.model, primary.run]);
            expect(r.points).toEqual(primary.points.filter(p => i !== 3 || p.at > 10));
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
            console.info('S2', run.result.version, modes[i], 'matched', run.result.points.length);
        }
    } catch (e) {
        record.failure = String(e);
        write(file, record);
        throw e;
    }
}, 565_000);
