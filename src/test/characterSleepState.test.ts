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
import { base, origin, pair, rows, bodyReading } from './fixtures/sleepPair';
import { fields, observeInstant, traceCosts } from './fixtures/reductionObservation';
import { installCompact, decodeSave, directChecks, version, decoder } from './fixtures/sleepState';

const root = 'docs/planning/CHARACTER_REDUCTION_S1';
const fullFile = root + '_FULL.json.gz', compactFile = root + '.json.gz';
const sha = (b: string | Uint8Array): string => createHash('sha256').update(b).digest('hex');
const sourcePin = (path: string) => [path, sha(readFileSync(path, 'utf8').replaceAll('\r\n', '\n'))];
const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value));
const modes = ['arm0', 'arm1', 'repeat', 'restore'] as const;
type Mode = typeof modes[number];
const pin = ({ source, input }: Pick<Awaited<ReturnType<typeof pair>>, 'source' | 'input'>) => ({
    rules: source.rulesVersion, content: sha(source.content), registry: sha(source.registry),
    parameters: sha(source.parameters), initial: sha(input.initialState), inputs: sha(input.orderedInputs), seed: sha(input.runSeed)
});

async function execute(compact: boolean, mode: Mode, resume?: Uint8Array) {
    const arm = mode === 'arm0' ? 0 : 1;
    const { source, input, events } = await pair(arm);
    const model = await prepareCharacterModel(source);
    const modelId = sha(characterModelIdentity(model));
    const storage = compact ? installCompact(resume) : undefined;
    try {
        const run = resume ? await restorePreparedCharacterRun(model, {
            initialState: input.initialState, orderedInputs: input.orderedInputs, save: resume
        }) : await createCharacterRun(model, input);
        const start = run.snapshot();
        expect(Number(start.clock)).toBe(resume ? 8 : 0);
        if (resume) expect(sha(run.save())).toBe(sha(resume));
        const setup = storage?.drain();
        if (compact) expect(setup!.imports).toBe(Number(!!resume));
        let offset = rows(decode(start.outputs)).length, checkpoint: Uint8Array | undefined;
        const points = [];
        for (let at = Number(start.clock) + 1; at <= 11; at++) {
            expect(await run.settleNextInstant()).toBe(true);
            const s = run.snapshot(), native = run.save();
            expect(Number(s.clock)).toBe(at);
            if (mode === 'repeat' && at === 8) checkpoint = native;
            const outputs = rows(decode(s.outputs)), fresh = outputs.slice(offset);
            offset = outputs.length;
            const decoded = compact ? decodeSave(native) : undefined;
            if (decoded) expect(sha(decoded.state)).toBe(sha(s.state));
            const body = bodyReading(s.state, fresh);
            const decisions = sha(run.decisionHistory()), presentation = sha(run.decisionPresentation());
            const work = storage?.drain();
            if (work) {
                expect(work.saves).toBe(1);
                expect(work.clones).toBeGreaterThan(0);
                expect(work.reads).toBeGreaterThanOrEqual(body.samples.length * 2 + body.motors.length);
                expect(decoded!.width).toBe(at < 8 ? 4 : 5);
            }
            points.push({ at, state: sha(s.state), outputs: sha(s.outputs), trace: sha(s.trace),
                decisions, presentation,
                save: sha(decoded?.save ?? native), body, fields: fields(s.state), outputAdds: fresh.length,
                ...observeInstant(fresh, events, at), storage: { native: sha(native), width: decoded?.width ?? 5, work } });
        }
        const trace = await traceCosts(run.snapshot().trace);
        const result = { mode, arm, model: modelId, run: sha(run.runIdentity()), pin: pin({ source, input }),
            version: compact ? version : '0.186', decoder: compact ? decoder : 'identity', setup,
            points: points.map(p => ({ ...p, ...trace.get(p.at)! })) };
        return { result: plain(result), checkpoint };
    } finally { vi.restoreAllMocks(); }
}
type Run = Awaited<ReturnType<typeof execute>>['result'];
// The original collector drained immediately before two observer snapshots.
// Each snapshot clones once. Non-first points already include the previous
// point's two snapshots, so only the first point of each segment is short.
// This is a derived view for accounting. Never edit the original receipts.
function accounted(r: Run, original: boolean) {
    if (!original || !r.points[0].storage.work) return r.points;
    const [first, ...rest] = r.points;
    const { storage } = first, work = storage.work!;
    return [{ ...first, storage: { ...storage, work: { ...work, clones: work.clones + 2 } } }, ...rest];
}

const aligned = (r: Run) => r.points.map(({ storage, ...p }) => p);
function witness(r: Run) {
    const point = (at: number) => r.points.find(p => p.at === at)!;
    const arousal = r.arm ? 700 : 300;
    if (r.mode !== 'restore') {
        expect(point(7).body.anchor).toEqual({ at: 0, phase: 15, arousal, debt: 0, burden: 0 });
        const eight = point(8).body;
        expect(eight.anchor).toEqual({ at: 8, phase: 23, arousal, debt: 0, burden: 0 });
        expect(eight.samples[0][0]).toBe(800);
        expect(Math.abs(eight.samples[0][3]! - 500)).toBe(200);
    }
    const nine = point(9).body, ten = point(10).body, eleven = point(11).body;
    expect(nine.anchor).toEqual({ at: 9, phase: 0, arousal, debt: 100, burden: 700 });
    expect(nine.samples).toEqual([[200, 0, 0, arousal + 100]]);
    expect(nine.controls[0]).toMatchObject({ maintained: true, load: 0, capacity: r.arm ? 750 : 850, inhibited: !r.arm });
    expect(nine.motors[0]).toMatchObject({ burden: 0, allowed: true });
    expect(ten.samples[0][2]).toBeNull();
    expect(ten.controls[0]).toMatchObject({ capacity: null, inhibited: false });
    expect(ten.anchor.burden).toBe(600);
    expect(ten.motors[0]).toEqual({ burden: 600, challenge: 300, competence: 300, allowed: false });
    expect(eleven.anchor.burden).toBe(500);
    expect(eleven.motors[0]).toEqual({ burden: 500, challenge: 250, competence: 300, allowed: true });
    for (const p of r.points) {
        expect(p.fields['455/3']).toBe(1);
        expect(p.mutations['455/3'] ?? 0).toBe(p.at >= 8 ? 2 : 0);
    }
}

type Evidence = { header: unknown; runs: Run[]; failure?: string };
const read = (path: string): Evidence => JSON.parse(gunzipSync(readFileSync(path)).toString('utf8'));
function write(path: string, receipt: Evidence) {
    const bytes = gzipSync(JSON.stringify(receipt), { level: 9 });
    writeFileSync(path, bytes);
    expect(bytes.length).toBeLessThan(2.5 * 1024 * 1024);
}
it('S1 preserves the sleep, inhibition and motor contrast across a phase wrap', async () => {
    const manifest = await manifestHash(base);
    expect(manifest).toBe('e93e0359d922e9050e11767fe9332e0a3daff479ba0d48aa689b139a2f931956');
    const a = await pair(0), b = await pair(1);
    const pins = [pin(a), pin(b)];
    expect(pins[0]).toEqual({ ...pins[1], initial: pins[0].initial });
    expect(pins[0].initial).not.toBe(pins[1].initial);
    expect(pins[0].seed).toBe(sha(new Uint8Array(32)));
    const group = process.env.CHARACTER_S1;
    // Both raw collections and the collector revision are immutable. Only
    // the reader changed. All simulation, alternative and fixture hashes
    // still have to agree with the recorded headers.
    const original = !group && sha(readFileSync(compactFile)) ===
        '9559ce75d21e826b88a7af4609e987abac4fc5012cd81fe34849ae5463f960ad';
    if (original) expect(sha(readFileSync(fullFile))).toBe(
        'e08012cdee5b2e1f5de62e8e4b5933bb5850dc38e9075081155bcd2c6545aa1b');
    const header = { revision: '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963', manifest,
        origin: origin.input, seed: 0, through: 11, split: 8, rng: RANDOM_ALGORITHM_VERSION, pins,
        sources: ['src/test/characterSleepState.test.ts', 'src/test/fixtures/sleepPair.ts',
            'src/test/fixtures/reductionObservation.ts', 'src/assembled/character.ts', 'src/assembled/runtime.ts',
            'src/assembled/state.ts', 'src/assembled/inputs.ts', 'src/assembled/sleepControl.ts', 'src/assembled/body.ts',
            'src/assembled/controlExecution.ts', 'src/substrate/state.ts', 'src/substrate/scheduler.ts',
            'src/substrate/persistence.ts', 'src/ui/breadthRunner.ts'].map(path =>
                original && path === 'src/test/characterSleepState.test.ts'
                    ? [path, '9df02935ee0678abb8b08820c03ba7e7a299ca34fd0650d9937f15cf0d9fe6c2']
                    : sourcePin(path)) };
    if (group === 'pin') {
        expect(existsSync(fullFile) || existsSync(compactFile)).toBe(false);
        write(fullFile, { header, runs: [] });
        console.info('S1 input pins', pins);
        return;
    }
    const full = read(fullFile);
    expect(full.header).toEqual(header);
    expect(full.failure).toBeUndefined();
    const compact = !group || group.startsWith('compact');
    const path = compact ? compactFile : fullFile;
    const start = !group ? 4 : ['full', 'compact'].includes(group) ? 0 : 2;
    if (group) expect(['full', 'full-resume', 'compact', 'compact-resume']).toContain(group);
    if (compact) expect(full.runs).toHaveLength(4);
    const active = compact ? { ...header, version, decoder, implementation: sourcePin('src/test/fixtures/sleepState.ts'),
        reference: sha(readFileSync(fullFile)), boundaries: directChecks(a.law) } : header;
    if (compact && !start) expect(existsSync(path)).toBe(false);
    const record: Evidence = compact && !start ? { header: active, runs: [] } : read(path);
    expect(record.header).toEqual(active);
    expect(record.runs).toHaveLength(start);
    if (original) {
        expect(record.failure).toMatch(/^AssertionError: expected .*at: 9/);
        const before = record.runs[1].points[8], after = record.runs[3].points[0];
        expect([before.at, after.at, before.storage.work!.clones, after.storage.work!.clones]).toEqual([9, 9, 153, 151]);
        expect(record.runs[3].setup!.imports).toBe(1);
    } else expect(record.failure).toBeUndefined();
    function verify(r: Run, i: number) {
        expect([r.mode, r.arm, r.pin]).toEqual([modes[i], Number(i > 0), pins[r.arm]]);
        expect(r.points.map(p => p.at)).toEqual(i === 3 ? [9, 10, 11] : [1,2,3,4,5,6,7,8,9,10,11]);
        witness(r);
        if (compact) {
            const ref = full.runs[i];
            expect([r.model, r.run, r.version, r.decoder]).toEqual([ref.model, ref.run, version, decoder]);
            expect(aligned(r)).toEqual(aligned(ref));
            expect(r.points.every(p => p.storage.native !== p.save)).toBe(true);
        }
        if (i >= 2) {
            const primary = record.runs[1];
            expect([r.model, r.run]).toEqual([primary.model, primary.run]);
            expect(accounted(r, original)).toEqual(accounted(primary, original).filter(p => i !== 3 || p.at > 8));
        }
    }
    record.runs.forEach(verify);
    if (!group) return;
    let checkpoint: Uint8Array | undefined;
    try {
        for (let i = start; i < start + 2; i++) {
            if (i === 3) expect(checkpoint).toBeDefined();
            const run = await execute(compact, modes[i], checkpoint);
            checkpoint = run.checkpoint;
            record.runs.push(run.result);
            write(path, record);
            verify(run.result, i);
            console.info('S1', run.result.version, modes[i], 'matched', run.result.points.length);
        }
    } catch (e) {
        record.failure = String(e);
        write(path, record);
        throw e;
    }
}, 565_000);
