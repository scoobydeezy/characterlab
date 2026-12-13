import { expect, it, vi } from 'vitest';
import { createCharacterRun, prepareCharacterModel, restoreCharacterRun } from '../assembled/character';
import { implementation, recordRun } from '../ui/execution';
import { defaultSetup, situationEnd, type Setup } from '../ui/setup';
import { changeSituation, assignmentFor } from '../ui/tasks';
import { scenario, fromBase64 } from '../ui/scenario';
import type { RunPort, Snapshot } from '../ui/inspection';
import { compareBreadth, manifestHash, readBreadthManifest, runBreadthArm } from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import baseline from '../ui/breadthBaseline.json';

// O1: seed zero uses the supplied bytes. Control starts at reserve 10, participates
// and sees the reports. Only the two social goals require evidence about a person.
const now = () => performance.now();
const size = (s: Snapshot) => s.state.length + s.outputs.length + s.trace.length;
const observe = (run: RunPort) => ({ ...run.snapshot(), history: run.decisionHistory() });
type Point = Snapshot & { history: Uint8Array };
function sameBytes(a: Uint8Array, b: Uint8Array, label: string) {
    expect(a.length, label).toBe(b.length);
    const mismatch = a.findIndex((v, i) => v !== b[i]);
    expect(mismatch, label + ' first differing byte').toBe(-1);
}
function samePoint(a: Point, b: Point) {
    expect(a.clock).toBe(b.clock);
    for (const k of ['state', 'outputs', 'trace', 'history'] as const)
        sameBytes(a[k], b[k], k + ' at ' + a.clock);
}
async function fresh(setup: Setup) {
    const { source, input } = scenario(setup);
    return createCharacterRun(await prepareCharacterModel(source), input);
}

async function direct(setup: Setup) {
    const steps = situationEnd(setup), start = now(), run = await fresh(setup);
    const ready = now();
    for (let i = 0; i < steps; i++)
        if (!await run.settleNextInstant()) throw Error('Unexpected queue end');
    const end = now(), save = run.save(), saved = now();
    return { run, save, ms: { prepare: ready - start, settle: end - ready, save: saved - end } };
}

// Multiple WebCrypto requests overlap. This is elapsed time with at least
// one digest pending, including any JS that ran concurrently, not CPU time.
function watchHashes() {
    const digest = crypto.subtle.digest.bind(crypto.subtle);
    const totals = { calls: 0, bytes: 0, pendingMs: 0 };
    let pending = 0, start = 0;
    const spy = vi.spyOn(crypto.subtle, 'digest').mockImplementation(async (algorithm, data) => {
        totals.calls++;
        totals.bytes += data.byteLength;
        if (!pending++) start = now();
        try { return await digest(algorithm, data); }
        finally { if (!--pending) totals.pendingMs += now() - start; }
    });
    return { totals, stop: () => spy.mockRestore() };
}

async function recorded(setup: Setup) {
    const engine = implementation(setup.implementation);
    const { create, project } = engine;
    const snapshots: Snapshot[] = [], histories: Uint8Array[] = [];
    let snapshotMs = 0, historyMs = 0, projectMs = 0, saveMs = 0, finishReadMs = 0;
    let save!: Uint8Array, finishHashes: ReturnType<typeof watchHashes> | undefined;
    const hashes = { calls: 0, bytes: 0, pendingMs: 0 };
    const steps = situationEnd(setup);
    const createSpy = vi.spyOn(engine, 'create').mockImplementation(async (model, input) => {
        const run = await create(model, input);
        return {
            ...run,
            snapshot() {
                const t = now(), s = run.snapshot(), elapsed = now() - t;
                if (snapshots.length === steps) {
                    finishReadMs = elapsed;
                } else snapshotMs += elapsed;
                snapshots.push(s);
                return s;
            },
            decisionHistory() {
                const t = now(), h = run.decisionHistory();
                historyMs += now() - t;
                histories.push(h);
                return h;
            },
            save() {
                const t = now();
                save = run.save();
                saveMs += now() - t;
                return save;
            },
        };
    });
    const projectSpy = vi.spyOn(engine, 'project').mockImplementation(async (...args) => {
        const probe = watchHashes();
        try {
            const t = now(), frame = await project(...args);
            projectMs += now() - t;
            return frame;
        } finally {
            probe.stop();
            if (snapshots.length === steps) finishHashes = watchHashes();
            hashes.calls += probe.totals.calls;
            hashes.bytes += probe.totals.bytes;
            hashes.pendingMs += probe.totals.pendingMs;
        }
    });
    try {
        const start = now(), { run, record, timing } = await recordRun(setup);
        const total = now() - start;
        expect(snapshots).toHaveLength(steps + 1);
        expect(histories).toHaveLength(steps);
        expect(finishHashes?.totals.calls).toBe(2);
        expect(finishHashes?.totals.bytes).toBe(snapshots[steps].state.length + 32);
        const points = histories.map((history, i) => ({ ...snapshots[i], history }));
        samePoint({ ...snapshots[steps], history: histories[steps - 1] }, points[steps - 1]);
        sameBytes(fromBase64(record.save), save, 'archive');
        const first = record.frames.find(f => f.at === 4)!, last = record.frames.at(-1)!;
        expect(last.at).toBe(steps);
        expect(last.inspection?.stateLayout).toBe('rules/assembled-character/0.187-candidate');
        for (const g of assignmentFor(setup).goals) {
            const a = first.responses![0].appraisals.find(a => a.task === g.name);
            expect(a?.status).toMatch(/^(Below|Within|Above) target$/);
            expect(first.decisions[0].options.some(o => o.action === g.action)).toBe(true);
        }
        expect(first.decisions[0].reasons.length).toBeGreaterThan(0);
        if (setup.situation === 'mixed') expect(last.estimate?.exact).toBe('2/3');
        else expect(last.metrics?.find(m => m.id === 'practices')?.value).toBe('2');
        const ms = { prepare: timing.prepare, settle: timing.settle, snapshotMs, historyMs, projectMs,
            finishReadMs, saveMs, total };
        const reads = { snapshots: snapshots.length, snapshotBytes: snapshots.reduce((n, s) => n + size(s), 0),
            repeatBytes: size(snapshots[steps]), histories: histories.length,
            historyBytes: histories.reduce((n, h) => n + h.length, 0) };
        return { points, save, id: run.runIdentity(), ms, reads, hashes, finish: finishHashes!.totals };
    } finally {
        finishHashes?.stop();
        projectSpy.mockRestore();
        createSpy.mockRestore();
    }
}

async function verify(setup: Setup, points: Point[], save: Uint8Array) {
    const run = await fresh(setup);
    let prefix: Uint8Array | undefined;
    for (const p of points) {
        expect(await run.settleNextInstant()).toBe(true);
        samePoint(observe(run), p);
        const checkpoint = run.save();
        if (p.clock === 4n) prefix = checkpoint;
        console.info('growth', setup.situation, Number(p.clock), p.state.length, p.outputs.length,
            p.trace.length, p.history.length, checkpoint.length);
    }
    sameBytes(run.save(), save, 'repeat');
    if (!prefix) throw Error('Missing checkpoint at 4');
    return prefix;
}

async function continuation(setup: Setup, points: Point[], save: Uint8Array, prefix: Uint8Array) {
    const { source, input } = scenario(setup);
    const data = { initialState: input.initialState, orderedInputs: input.orderedInputs, save: prefix };
    const start = now(), restored = await restoreCharacterRun(source, data), replay = now() - start;
    samePoint(observe(restored), points[3]);
    sameBytes(restored.save(), data.save, 'prefix');
    let advance = 0;
    for (const p of points.slice(4)) {
        const t = now(), settled = await restored.settleNextInstant();
        advance += now() - t;
        expect(settled).toBe(true);
        samePoint(observe(restored), p);
    }
    sameBytes(restored.save(), save, 'continued');
    return { replay, advance };
}

it.each([defaultSetup, changeSituation(defaultSetup, 'demanding-work')])(
    'O1 $situation advancement, inspection and replay', async setup => {
        let prefix: Uint8Array;
        let reference: Awaited<ReturnType<typeof recorded>> | undefined;
        for (let pair = 0; pair <= 3; pair++) {
            let a: Awaited<ReturnType<typeof direct>>, b: Awaited<ReturnType<typeof recorded>>;
            if (pair % 2 === 0) {
                a = await direct(setup);
                b = await recorded(setup);
            } else {
                b = await recorded(setup);
                a = await direct(setup);
            }
            sameBytes(a.run.runIdentity(), b.id, 'paired run identity');
            samePoint(observe(a.run), b.points.at(-1)!);
            sameBytes(a.save, b.save, 'paired save');
            if (!reference) {
                prefix = await verify(setup, b.points, b.save);
                reference = b;
                console.info('reads', setup.situation, JSON.stringify(b.reads));
            } else {
                b.points.forEach((p, i) => samePoint(p, reference!.points[i]));
                sameBytes(reference.save, b.save, 'repeat save');
            }
            const resume = setup.situation === 'demanding-work' ? await continuation(setup, b.points, b.save, prefix!) : undefined;
            console.info('pair', setup.situation, pair, JSON.stringify({
                direct: a.ms, recorded: b.ms, hashes: b.hashes, finish: b.finish, resume,
            }, (_, v) => typeof v === 'number' ? +v.toFixed(2) : v));
        }
    }, 590_000);

it('O1 memory growth at the pinned checkpoints', async () => {
    const m = readBreadthManifest(manifest), c = m.cases.find(c => c.id === 'memory')!;
    expect(await manifestHash(m)).toBe(baseline.manifest);
    expect(c.endpoint).toBe(26);
    for (const arm of [0, 1]) {
        const { result, run, source } = await runBreadthArm(m, c, arm);
        expect(source.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
        expect(result.signals.some(s => s.name.includes('recall') && s.count > 0)).toBe(true);
        expect(result.run).toBe(baseline.results.find(r => r.caseId === c.id && r.arm === arm)!.run);
        expect(compareBreadth(result, { ...baseline, format: 'characterlab-breadth-baseline/1' })).toBe('Exact reference match');
        console.info('memory', result.label, run.save().length, JSON.stringify(result.frames!.map(f => {
            const s = f.inspection!;
            return [f.at, s.stateBytes, s.outputBytes, s.traceBytes];
        })));
    }
}, 590_000);
