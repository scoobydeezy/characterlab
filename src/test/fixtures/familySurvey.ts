import { expect, vi } from 'vitest';
// @ts-expect-error Native evidence capture only.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Native evidence capture only.
import { gzipSync, gunzipSync } from 'node:zlib';
// @ts-expect-error Explicit arm selection. Default test only reads the receipt.
import process from 'node:process';

import { prepareCharacterModel, createCharacterRun, characterModelIdentity } from '../../assembled/character';
import { decodeCognitive as decode } from '../../assembled/codecs';
import { isTimedComparison } from '../../assembled/timedComparison';
import { dataItems } from '../../campaign2/canonicalData';
import { RANDOM_ALGORITHM_VERSION } from '../../substrate/random';
import { readBreadthManifest, manifestHash, loadBreadthArm, digest, breadthReadouts } from '../../ui/breadthRunner';
import manifest from '../../ui/breadth.json';
import baseline from '../../ui/breadthBaseline.json';
import { fields, observeInstant, traceCosts } from './reductionObservation';
type Observation = ReturnType<typeof observeInstant> & {
    uses: { op: string; from: unknown; to: unknown; inputs?: unknown }[];
};
type Survey = {
    version: string; decoder: string; selection: string; path: string; files: string[];
    install: () => (...args: Parameters<typeof observeInstant>) => Observation;
    check: (point: Observation, opportunities: number) => void;
};

const controls = 'docs/planning/CHARACTER_REDUCTION_CONTROLS.json.gz';
const cases = readBreadthManifest(manifest);
const cap = 240 * 1024;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const hash = (value: unknown) => digest(new TextEncoder().encode(JSON.stringify(value)));
type Point = ReturnType<typeof observeInstant> & {
    at: number; events: Record<string, number>; draws: unknown[]; otherDrawRecords: number;
};
type Control = { id: string; arm: number; model: string; run: string; seed: string;
    initial: Record<string, number>; points: Point[] };

// The pinned inputs have at most one deliberation and one communication source
// per instant. Require the same external anchors. A missing execution is distinct
// from an explicit withhold. Keep both in diagnostics, only attempts are acts.
function compare(before: Point[], after: Point[]) {
    const anchors = (points: Point[]) => points.map(p => {
        const count = p.events['[1001,"event/deliberation-opportunity"]'] ?? 0;
        expect(count).toBeLessThanOrEqual(1);
        expect(p.actions.length).toBeLessThanOrEqual(count);
        expect(p.diagnostics.communicationSources).toBeLessThanOrEqual(1);
        expect([p.diagnostics.unjoined, p.diagnostics.delayedReceipts, p.otherDrawRecords]).toEqual([0, 0, 0]);
        return [p.at, count, p.diagnostics.communicationSources];
    }).filter(([, count, sources]) => count || sources);
    const anchorsBefore = anchors(before);
    expect(anchors(after)).toEqual(anchorsBefore);
    const acts = (p: Point) => p.actions.filter(a => a.attempt).map(({ actor, attempt, status }) => ({ actor, attempt, status }));
    const changes = [];
    for (const [at] of anchorsBefore) {
        const a = before.find(p => p.at === at)!, b = after.find(p => p.at === at)!;
        if (!same(acts(a), acts(b))) changes.push({ at, channel: 'act', before: acts(a), after: acts(b) });
        if (!same(a.speech, b.speech)) changes.push({ at, channel: 'speech', before: a.speech, after: b.speech });
    }
    const draws = (ps: Point[]) => ps.flatMap(p => p.draws.map(d => JSON.stringify([p.at, d]))).sort();
    return { changes, drawsMatch: same(draws(before), draws(after)) };
}

async function capture(control: Control, implementation: string, survey: Survey) {
    const { id, arm } = control, c = cases.cases.find(c => c.id === id)!;
    const ref = baseline.results.find(r => r.caseId === id && r.arm === arm)!;
    const { source, input } = await loadBreadthArm(cases, c, arm);
    expect(source.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    expect([control.model, control.run, control.seed]).toEqual([ref.model, ref.run, c.arms[arm].input.runSeed]);
    // The outer experiment ID separates this path from its unchanged inner RNG namespace.
    const experiment = await hash([implementation, ref.model, ref.run]);
    const model = await prepareCharacterModel(source);
    expect(await digest(characterModelIdentity(model))).toBe(ref.model);
    const decodePoint = survey.install();
    const run = await createCharacterRun(model, input);
    expect(await digest(run.runIdentity())).toBe(ref.run);
    const rows = dataItems(decode(input.orderedInputs), 'list'), first = rows[0];
    const mapped = typeof first !== 'boolean' && first?.kind === 'record' && first.schema.typeId === 116n;
    const inputs = mapped || isTimedComparison(first) ? rows.slice(1) : rows;
    const initial = fields(run.snapshot().state);
    expect(initial).toEqual(control.initial);
    const points = [];
    let offset = 0;
    do {
        expect(await run.settleNextInstant()).toBe(true);
        const s = run.snapshot(), at = Number(s.clock);
        expect(at).toBeLessThanOrEqual(c.endpoint);
        const outputs = dataItems(decode(s.outputs), 'list'), fresh = outputs.slice(offset);
        offset = outputs.length;
        const decisions = await digest(run.decisionHistory());
        const pinned = ref.checkpoints.find(p => p.at === at);
        points.push({ at, fields: fields(s.state), outputAdds: fresh.length,
            ...decodePoint(fresh, inputs, at), changedDecisions: decisions === pinned?.decisions ? undefined : decisions });
    } while (points[points.length - 1].at < c.endpoint);
    const last = run.snapshot(), byTime = await traceCosts(last.trace);
    expect([...byTime.keys()]).toEqual(points.map(p => p.at));
    const settled = points.map(p => ({ ...p, ...byTime.get(p.at)! }));
    const { readings, signals } = breadthReadouts(last, run.decisionHistory(), source);
    const choices = (rs: typeof readings) => rs.filter(r => r.label.startsWith('Choice history @ '));
    for (const p of settled) survey.check(p, p.events['[1001,"event/deliberation-opportunity"]'] ?? 0);
    return { id, arm, experiment, model: ref.model, run: ref.run, seed: control.seed, initial,
        points: settled, save: await digest(run.save()), ...compare(control.points, settled),
        choices: same(choices(ref.readings), choices(readings)) ? undefined : choices(readings),
        lostWatch: c.watch.filter(name => !signals.some(s => s.name.includes(name) && s.count > 0)) };
}

export async function familySurvey(survey: Survey) {
    const { version, decoder, selection, path } = survey;
    const selected: string[] = process.env[selection]?.split(',') ?? [];
    expect(await manifestHash(cases)).toBe(baseline.manifest);
    const bytes = readFileSync(controls), controlHash = await digest(bytes);
    expect(controlHash).toBe('a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349');
    const a0 = JSON.parse(gunzipSync(bytes).toString('utf8'));
    expect(a0.rng).toEqual(RANDOM_ALGORITHM_VERSION);
    const files = ['src/test/fixtures/familySurvey.ts', 'src/test/fixtures/reductionObservation.ts', ...survey.files];
    const sources = await Promise.all(files.map(async f => [f, await digest(new TextEncoder().encode(
        readFileSync(f, 'utf8').replaceAll('\r\n', '\n')))]));
    const implementation = await hash([version, decoder, a0.revision, sources]);
    const index = { version, decoder, implementation, sources, controlHash, revision: a0.revision,
        manifest: baseline.manifest, rng: RANDOM_ALGORITHM_VERSION };
    type Arm = Awaited<ReturnType<typeof capture>>;
    const receipt = existsSync(path) ? JSON.parse(gunzipSync(readFileSync(path)).toString('utf8')) : { ...index, arms: [] };
    const { arms, ...header }: { arms: Arm[]; [k: string]: unknown } = receipt;
    expect(header).toEqual(index);
    const controlsByKey = new Map<string, Control>(a0.arms.map((a: Control) => [a.id + '/' + a.arm, a]));
    const keys = new Set(arms.map(a => a.id + '/' + a.arm));
    expect(keys.size).toBe(arms.length);
    expect(new Set(selected).size).toBe(selected.length);
    for (const a of arms) {
        const control = controlsByKey.get(a.id + '/' + a.arm)!;
        expect(a.experiment).toBe(await hash([implementation, control.model, control.run]));
        for (const p of a.points) survey.check(p, p.events['[1001,"event/deliberation-opportunity"]'] ?? 0);
        const comparison = compare(control.points, a.points);
        expect([a.changes, a.drawsMatch]).toEqual([comparison.changes, comparison.drawsMatch]);
    }
    if (!selected.length) {
        expect(keys.size).toBe(30);
        expect(arms.some(a => a.points.some(p => p.uses.some(u => !same(u.from, u.to))))).toBe(true);
        return;
    }
    for (const id of selected) for (const arm of [0, 1]) {
        const key = id + '/' + arm;
        if (keys.has(key)) continue;
        const control = controlsByKey.get(key);
        if (!control) throw Error('Unknown arm ' + key);
        try {
            arms.push(await capture(control, implementation, survey));
        } finally { vi.restoreAllMocks(); }
        const out = gzipSync(JSON.stringify(receipt), { level: 9 });
        writeFileSync(path, out);
        console.info(selection, key, arms.length, 'arms', out.length, 'bytes');
        expect(out.length + (arms.length < 30 ? 8192 : 0)).toBeLessThanOrEqual(cap);
    }
}
