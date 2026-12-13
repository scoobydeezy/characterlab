import { expect, it, vi } from 'vitest';
// @ts-expect-error Native research evidence only.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Native lossless evidence.
import { gunzipSync, gzipSync, inflateSync } from 'node:zlib';
// @ts-expect-error Native hashes for pinned data.
import { createHash } from 'node:crypto';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { prepareCharacterModel, characterModelIdentity, createCharacterRun, restorePreparedCharacterRun } from '../assembled/character';
import { decodeCognitive as decode } from '../assembled/codecs';
import { isTimedComparison } from '../assembled/timedComparison';
import { JOINT_APPRAISAL } from '../assembled/appraisal';
import { WORKSPACE } from '../assembled/workspace';
import { SOCIAL_EPISODE } from '../assembled/memory';
import { personMean, personConfidence, personHistory, SOCIAL, SOCIAL_PEOPLE, SOCIAL_APPRAISAL } from '../assembled/social';
import { dataItems, dataKey as key } from '../campaign2/canonicalData';
import { readQ } from '../campaign2/cognitiveMath';
import { list, signed, text, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { restoreAuthoritativeState } from '../substrate/state';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { breadthReadouts, loadBreadthArm, manifestHash, readBreadthManifest } from '../ui/breadthRunner';
import baseline from '../ui/breadthBaseline.json';
import manifest from '../ui/breadth.json';
import { estimate, installPersonEstimate, decoder, version, type Report } from './fixtures/personEstimate';
import { fields, observeInstant, traceCosts } from './fixtures/reductionObservation';

const file = 'docs/planning/CHARACTER_REDUCTION_E2.json.gz';
const archive = 'evidence-archives/assembled-character-m439-confidence-evidence.json.gz';
const controls = 'docs/planning/CHARACTER_REDUCTION_CONTROLS.json.gz';
const read = (path: string) => JSON.parse(gunzipSync(readFileSync(path)).toString('utf8'));
const sha = (v: Uint8Array | string): string => createHash('sha256').update(v).digest('hex');
const rows = (x: V) => dataItems(x, 'list');
const same = (a: V, b: V) => key(a) === key(b);
const tagged = (os: readonly V[], name: string) => os.filter(x => typeof x !== 'boolean' &&
    x.kind === 'list' && x.items.length && same(x.items[0], text(name))).map(rows);
const fraction = (v: V) => {
    const q = rows(v)[0];
    if (q === undefined) return 'unknown';
    const value = readQ(q);
    return value.numerator + '/' + value.denominator;
};
const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v));

// The 17 prefixes and boundary cases are replayed as captured function inputs.
// They are never supplied to the running character.
function captured() {
    const m = read(archive);
    const unpack = (part: { deflate: string; hash: string }) => {
        const bytes = new Uint8Array(inflateSync(Uint8Array.from(atob(part.deflate), c => c.charCodeAt(0))));
        expect(sha(bytes)).toBe(part.hash);
        return decode(bytes);
    };
    const state = restoreAuthoritativeState(unpack(m.primary.probe.state));
    const history = personHistory(state.entries().find(e => e.path.rootStateTypeId === 810n)!.value);
    expect(history).toHaveLength(17);
    const input = (xs: readonly V[]) => list([text(SOCIAL), list(xs)]);
    function compare(xs: readonly V[], emitted?: V) {
        const v = input(xs), original = personConfidence(v), result = estimate(v);
        expect(result.mean).toEqual(personMean(v));
        expect(key(result.confidence)).toBe(key(original));
        if (emitted !== undefined) expect(key(original)).toBe(key(emitted));
        const c = rows(result.confidence);
        return { visits: result.visits, support: result.eligible, ids: rows(c[4]).map(key),
            mean: fraction(c[1]), confidence: fraction(c[3]), report: sha(key(original)) };
    }
    const prefixes = history.map((_, i) => compare(history.slice(0, i + 1)));
    expect([0, 7, 8, 16].map(i => [prefixes[i].mean, prefixes[i].confidence]))
        .toEqual([['1/1', '1/2'], ['1/1', '8/9'], ['8/9', '9/10'], ['8/17', '17/18']]);
    const boundaries = ['accurate', 'unknown', 'denied', 'no-opportunity'].map((name, i) => {
        const outputs = rows(unpack(m[name].outputs));
        const reports = tagged(outputs, SOCIAL_PEOPLE + '/appraisal').flatMap(r => r.slice(1)).map(rows)
            .filter(r => same(r[0], text(SOCIAL_APPRAISAL)) && same(r[1], signed(18)) && rows(r[5]).length);
        const expected = m[name].row;
        const matches = reports.filter(row => {
            const c = rows(row[row.length - 1]);
            return (rows(c[1]).map(key)[0] ?? 'unknown') === expected.mean &&
                (rows(c[3]).map(key)[0] ?? 'unknown') === expected.confidence && rows(c[4]).length === expected.support;
        });
        expect(matches.length, name).toBeGreaterThan(0);
        return { name, results: matches.map(row => {
            const result = compare(rows(row[3]), row[row.length - 1]);
            expect(result.mean).toBe(['0/1', 'unknown', '1/1', '1/1'][i]);
            return result;
        }) };
    });
    const censored = [...rows(history[0])];
    censored[6] = list([]);
    const nonbinary = compare([list(censored)]);
    expect(nonbinary.mean).toBe('unknown');
    const duplicate = input([history[0], history[0]]);
    for (const fn of [personConfidence, estimate]) expect(() => fn(duplicate)).toThrow('duplicate confidence support');
    return { prefixes, boundaries, nonbinary, duplicateRejected: true };
}

// Resolve the live target and effective support inside the actual joint report.
// Reference traversal counts are source-derived from these pinned histories.
function decodeReport(report: Report, fresh: readonly V[], at: number) {
    expect(report.at).toBe(at);
    expect(tagged(fresh, JOINT_APPRAISAL).some(r => r[6] && same(r[6], report.report))).toBe(true);
    const people = rows(report.report).slice(1).map(rows);
    return report.readings.map(({ target, result, priorMeanCalls }) => {
        const matches = people.filter(r => same(r[0], text(SOCIAL_APPRAISAL)) && same(r[2], target));
        expect(matches).toHaveLength(1);
        const r = matches[0], c = rows(result.confidence), prior = rows(r[6]);
        expect(key(r[r.length - 1])).toBe(key(result.confidence));
        expect(key(r[4])).toBe(key(c[1]));
        expect(rows(r[3])).toHaveLength(result.visits);
        expect(prior[0]).toEqual(text('assembled-social-memory-context/0.1'));
        const recall = rows(prior[3]).map(id => {
            const delivery = tagged(fresh, WORKSPACE).flatMap(w => rows(w[4])).map(rows).find(d => same(d[0], id));
            const episode = rows(delivery![1]);
            expect(episode[0]).toEqual(text(SOCIAL_EPISODE));
            expect(rows(r[3]).some(o => same(o, episode[2]))).toBe(true);
            return { id: key(id), acquired: key(episode[5]) };
        });
        const h = result.visits, n = result.eligible;
        return { holder: key(report.holder), target: key(target), joint: sha(key(report.report)),
            mean: fraction(r[4]), confidence: fraction(c[3]), ids: rows(c[4]).map(key),
            eligible: n, visits: h, fullVisits: 3 * h + 3 * n, handoffs: 1, guards: 1,
            priorMeanCalls, priorRows: rows(prior[1]).length, prior: fraction(prior[2]), recall };
    });
}

const cases = readBreadthManifest(manifest);
const a0 = read(controls);
type Pair = 'sleep' | 'memory';
type Mode = 'candidate' | 'repeat' | 'restore';
const pin = (id: Pair, arm: number) => baseline.results.find(x => x.caseId === id && x.arm === arm)!;
const choices = (xs: { label: string; value: string }[]) => xs.filter(x => x.label.startsWith('Choice history @ '));

// Use published inputs only. No historical fixture modules or other shortcuts.
async function runArm(id: Pair, arm: number, mode: Mode, resume?: Uint8Array) {
    const c = cases.cases.find(x => x.id === id)!, ref = pin(id, arm);
    const { source, input } = await loadBreadthArm(cases, c, arm);
    expect(source.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    const model = await prepareCharacterModel(source);
    expect(sha(characterModelIdentity(model))).toBe(ref.model);
    const drain = installPersonEstimate();
    try {
        const run = resume ? await restorePreparedCharacterRun(model, {
            initialState: input.initialState, orderedInputs: input.orderedInputs, save: resume
        }) : await createCharacterRun(model, input);
        expect(sha(run.runIdentity())).toBe(ref.run);
        const replay = drain().map(r => ({ at: r.at, report: sha(key(r.report)) }));
        const start = run.snapshot();
        if (resume) {
            expect(start.clock).toBe(25n);
            expect(sha(run.save())).toBe(sha(resume));
        }
        const raw = rows(decode(input.orderedInputs)), first = raw[0];
        const mapped = typeof first !== 'boolean' && first?.kind === 'record' && first.schema.typeId === 116n;
        const inputs = mapped || isTimedComparison(first) ? raw.slice(1) : raw;
        let offset = rows(decode(start.outputs)).length, checkpoint: Uint8Array | undefined;
        const points = [];
        for (const p of ref.checkpoints.filter(p => !resume || p.at > 25)) {
            expect(await run.settleNextInstant()).toBe(true);
            const s = run.snapshot(), at = Number(s.clock), save = run.save();
            const hashes = { at, state: sha(s.state), outputs: sha(s.outputs), trace: sha(s.trace),
                decisions: sha(run.decisionHistory()) };
            expect(hashes, id + '/' + arm + ' at ' + at).toEqual(p);
            if (at === 25) checkpoint = save;
            const outputs = rows(decode(s.outputs)), fresh = outputs.slice(offset);
            offset = outputs.length;
            const reports = drain();
            const measures = reports.flatMap(r => decodeReport(r, fresh, at));
            points.push({ at, hashes, save: sha(save), measures, fields: fields(s.state),
                outputAdds: fresh.length, ...observeInstant(fresh, inputs, at) });
        }
        const end = run.snapshot();
        expect(Number(end.clock)).toBe(c.endpoint);
        expect(sha(run.save())).toBe(ref.save);
        const trace = await traceCosts(end.trace);
        const readouts = breadthReadouts(end, run.decisionHistory(), source);
        const result = { id, arm, mode, version, decoder, model: ref.model, run: ref.run,
            initial: sha(input.initialState), inputs: sha(input.orderedInputs), seed: sha(input.runSeed),
            replay, choices: choices(readouts.readings), save: ref.save,
            points: points.map(p => ({ ...p, ...trace.get(p.at)! })) };
        return { result: plain(result), checkpoint };
    } finally { vi.restoreAllMocks(); }
}

type Result = Awaited<ReturnType<typeof runArm>>['result'];
function check(r: Result) {
    const ref = pin(r.id, r.arm);
    const before = a0.arms.find((a: Result) => a.id === r.id && a.arm === r.arm);
    expect([r.version, r.decoder, r.model, r.run, r.seed, r.save, r.choices]).toEqual(
        [version, decoder, ref.model, ref.run, before.seed, ref.save, choices(ref.readings)]);
    const suffix = r.mode === 'restore';
    expect(r.points.map(p => p.hashes)).toEqual(ref.checkpoints.filter(p => !suffix || p.at > 25));
    for (const { hashes, save, measures, ...p } of r.points) {
        expect(p).toEqual(before.points.find((x: { at: number }) => x.at === p.at));
        const deliberations = p.events['[1001,"event/deliberation-opportunity"]'] ?? 0;
        expect(measures).toHaveLength(2 * deliberations);
        if (!deliberations) continue;
        expect(new Set(measures.map(m => m.target)).size).toBe(2);
        const live = measures.filter(m => m.eligible);
        if (r.id === 'sleep') {
            expect([4, 7]).toContain(p.at);
            expect(live).toHaveLength(1);
            expect(live[0].recall).toHaveLength(0);
            expect(live[0].prior).toBe(live[0].mean);
            expect(p.actions.map(a => a.status)).toEqual(['Applied']);
        } else if (p.at === 10) {
            expect(live).toHaveLength(0);
            expect(p.actions).toHaveLength(0);
        } else {
            expect(p.at).toBe(26);
            expect(live).toHaveLength(1);
            expect([live[0].prior, live[0].mean, live[0].confidence]).toEqual(['1/2', r.arm ? '0/1' : '1/1', '1/2']);
            expect(live[0].recall.map(x => x.acquired)).toEqual([key(signed(r.arm ? 11 : 10))]);
            expect(p.actions.map(a => a.status)).toEqual(['Blocked']);
        }
    }
    expect(r.points.some(p => p.measures.some(m => m.visits > 0 && m.fullVisits > m.visits))).toBe(true);
}

const plan: [Pair, number, Mode][] = [
    ['sleep', 0, 'candidate'], ['sleep', 1, 'candidate'],
    ['memory', 0, 'candidate'], ['memory', 1, 'candidate'],
    ['memory', 0, 'repeat'], ['memory', 0, 'restore']
];
const header = {
    version, decoder, revision: '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963', manifest: baseline.manifest,
    rng: RANDOM_ALGORITHM_VERSION, controls: sha(readFileSync(controls)), archive: sha(readFileSync(archive)),
    sources: ['src/test/characterPersonEstimate.test.ts', 'src/test/fixtures/personEstimate.ts',
        'src/test/fixtures/reductionObservation.ts', 'src/assembled/social.ts', 'src/assembled/socialExecution.ts',
        'src/ui/breadthBaseline.json'].map(path => [path, sha(readFileSync(path, 'utf8').replaceAll('\r\n', '\n'))])
};
type Receipt = { header: typeof header; formula: ReturnType<typeof captured>; runs: Result[]; failure?: string };

it('E2 shares the effective history scan within each target report', async () => {
    expect(header.archive).toBe('42859f73765325a22533b23b0eb0f97684208c8c0ad9e14aa190f235b9ab6d9e');
    expect(header.controls).toBe('a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349');
    expect([a0.revision, a0.rng, a0.manifest, await manifestHash(cases)])
        .toEqual([header.revision, header.rng, header.manifest, header.manifest]);
    // No selection = receipt readback. Each collection group runs exactly once.
    const group = process.env.CHARACTER_E2;
    const start = ['sleep', 'memory', 'continuation'].indexOf(group ?? '') * 2;
    const formula = captured();
    if (start === 0) expect(existsSync(file), 'preserve original evidence').toBe(false);
    const receipt: Receipt = start === 0 ? { header, formula, runs: [] } : read(file);
    expect(receipt.header).toEqual(header);
    expect(receipt.formula).toEqual(formula);
    expect(receipt.failure).toBeUndefined();
    expect(receipt.runs).toHaveLength(start < 0 ? 6 : start);
    function verify(r: Result, i: number) {
        expect([r.id, r.arm, r.mode]).toEqual(plan[i]);
        check(r);
        if (i >= 4) {
            const original = receipt.runs[2];
            const restore = i === 5;
            expect(r).toEqual({ ...original, mode: r.mode,
                replay: restore ? original.points.flatMap(p => p.at <= 25 && p.measures.length
                    ? [{ at: p.at, report: p.measures[0].joint }] : []) : [],
                points: original.points.filter(p => !restore || p.at > 25) });
        }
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
        for (let i = start; i < start + 2; i++) {
            const [id, arm, mode] = plan[i];
            if (mode === 'restore') expect(checkpoint).toBeDefined();
            const result = await runArm(id, arm, mode, mode === 'restore' ? checkpoint : undefined);
            checkpoint = result.checkpoint;
            receipt.runs.push(result.result);
            persist();
            verify(result.result, i);
            const targets = result.result.points.flatMap(p => p.measures);
            console.info('E2', id, arm, mode, 'visits', targets.map(t => [t.fullVisits, t.visits]));
        }
    } catch (error) {
        receipt.failure = String(error);
        persist();
        throw error;
    }
}, 560_000);
