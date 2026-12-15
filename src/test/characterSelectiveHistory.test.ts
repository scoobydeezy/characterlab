import { expect, it, vi } from 'vitest';
// @ts-expect-error Native evidence only.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Native evidence only.
import { gzipSync, gunzipSync } from 'node:zlib';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import * as runtime from '../assembled/runtime';
import { prepareCharacterModel, createCharacterRun, characterModelIdentity } from '../assembled/character';
import { decisionHistoryView, decisionPresentationView } from '../assembled/decisionView';
import { decodeCognitive as decode } from '../assembled/codecs';
import { isTimedComparison } from '../assembled/timedComparison';
import { restoreAuthoritativeState } from '../substrate/state';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { canonicalEncode as encode, list, text, typedIdentifier, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { dataItems, dataKey as key } from '../campaign2/canonicalData';
import { loadBreadthArm, manifestHash, readBreadthManifest } from '../ui/breadthRunner';
import baseline from '../ui/breadthBaseline.json';
import manifest from '../ui/breadth.json';
import { fields, observeInstant, traceCosts } from './fixtures/reductionObservation';
import { sha } from './fixtures/pressureAlternative';
import { pack, unpack } from './fixtures/outputHistory';
import { SelectiveHistory, decoder, permissions, stamp, version } from './fixtures/selectiveHistory';

const cases = readBreadthManifest(manifest);
const controls = 'docs/planning/CHARACTER_REDUCTION_CONTROLS.json.gz';
const read = (path: string) => JSON.parse(gunzipSync(readFileSync(path)).toString('utf8'));
const a0 = read(controls);
const rows = (v: V) => dataItems(v, 'list');
const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const pin = (id: string, arm: number) => baseline.results.find(x => x.caseId === id && x.arm === arm)!;
const control = (id: string, arm: number) => a0.arms.find((x: { id: string; arm: number }) => x.id === id && x.arm === arm);
const foreign = typedIdentifier(1000n, text('observer/H4-foreign'));
type Policy = ReturnType<typeof permissions>;
type Query = ReturnType<SelectiveHistory['decision']>;
type Observation = ReturnType<typeof observeInstant>;
const digest = (v: V) => sha(encode(v));
function match(query: Query, reference: Uint8Array) {
    expect(sha(query.bytes)).toBe(sha(reference));
    return { hash: sha(query.bytes), ...query.cost };
}

// Compare only the four A0 recipient-visible channels. Permission flags,
// source assertion, raw topic and other people's answers stay private.
function atom(v: V): unknown {
    if (typeof v === 'boolean') return v;
    switch (v.kind) {
        case 'text': return v.value;
        case 'unsigned': case 'signed': return String(v.value);
        case 'typedIdentifier': return [Number(v.namespaceId), atom(v.payload)];
        case 'list': return v.items.map(atom);
        case 'rational': return v.numerator + '/' + v.denominator;
        default: throw Error('Unexpected H4 projection');
    }
}

function atInstant(reader: SelectiveHistory, policy: Policy, at: bigint, outputs: readonly V[],
    trace: readonly V[], speech: Observation['speech']) {
    const history = match(reader.decision('history', at), encode(rows(decisionHistoryView(outputs, trace))[1]));
    const player = match(reader.decision('player', at), encode(rows(decisionPresentationView(outputs))[1]));
    expect([history.pages, player.pages, player.traces]).toEqual([1, 1, 0]);
    const recipients = policy.recipients.map(holder => {
        const answer = reader.receipt(holder, at), cost = answer.cost;
        const r = speech?.recipients.find(x => JSON.stringify(x.observer) === JSON.stringify(atom(holder)));
        if (speech) expect(r).toBeDefined();
        const expected = r ? [r.signal, r.meaning, r.cue, r.topic ?? []] : [[], [], [], []];
        const visible = atom(decode(answer.bytes));
        expect(visible).toEqual(expected);
        expect(cost.traces).toBe(0);
        expect(cost.pages).toBe(1);
        expect(cost.outputs).toBeLessThanOrEqual(1);
        return { holder: digest(holder), hash: sha(answer.bytes), ...cost };
    });
    return { history, player, recipients };
}

async function execute(id: string, arm: number) {
    const c = cases.cases.find(x => x.id === id)!, ref = pin(id, arm);
    const { source, input } = await loadBreadthArm(cases, c, arm);
    expect(source.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    const model = await prepareCharacterModel(source);
    expect(sha(characterModelIdentity(model))).toBe(ref.model);
    // Passively record the actual compiled permissions once. The runtime,
    // decisions, observations, saving and settlement are all the original.
    const tap = vi.spyOn(runtime, 'createCharacterRuntime');
    const open = async () => {
        try {
            const run = await createCharacterRun(model, input);
            const [compiled, component] = tap.mock.calls[0];
            return { run, policy: permissions(compiled, component) };
        } finally { tap.mockRestore(); }
    };
    const { run, policy } = await open();
    expect(sha(run.runIdentity())).toBe(ref.run);
    const raw = rows(decode(input.orderedInputs)), first = raw[0];
    const mapped = typeof first !== 'boolean' && first?.kind === 'record' && first.schema.typeId === 116n;
    const inputs = mapped || isTimedComparison(first) ? raw.slice(1) : raw;
    expect(policy.recipients.length).toBe(2);
    const reader = new SelectiveHistory(policy, ref.run);
    const repeat = new SelectiveHistory(policy, ref.run);
    let restored: SelectiveHistory | undefined;
    const points = [];
    const before = new Map<bigint, ReturnType<typeof atInstant>>();
    let outputOffset = 0, traceOffset = 0, split = '';
    for (const p of ref.checkpoints) {
        expect(await run.settleNextInstant()).toBe(true);
        const s = run.snapshot(), at = Number(s.clock), save = sha(run.save());
        const original = run.decisionHistory(), presentation = run.decisionPresentation();
        const hashes = { at, state: sha(s.state), outputs: sha(s.outputs), trace: sha(s.trace),
            decisions: sha(original) };
        expect(hashes).toEqual(p);
        const outputs = rows(decode(s.outputs)), trace = rows(decode(s.trace));
        const fresh = outputs.slice(outputOffset), added = trace.slice(traceOffset);
        outputOffset = outputs.length; traceOffset = trace.length;
        const { packed } = pack(fresh), expanded = unpack(packed);
        expect(digest(list(expanded))).toBe(digest(list(fresh)));
        const observed = observeInstant(expanded, inputs, at);
        const block = { at: s.clock, packed, trace: added };
        const state = restoreAuthoritativeState(decode(s.state));
        const cost = reader.publish(block, state);
        expect(repeat.publish(structuredClone(block), state)).toEqual(cost);
        if (restored) expect(restored.publish(structuredClone(block), state)).toEqual(cost);
        const query = (archive: SelectiveHistory) => {
            const single = atInstant(archive, policy, s.clock, expanded, added, observed.speech);
            const history = match(archive.decision('history'), original);
            const player = match(archive.decision('player'), presentation);
            expect(player.traces).toBe(0);
            const holders = policy.holders.map(h => {
                const answer = match(archive.identity(h), run.identityBeliefView(h));
                expect(answer.outputs).toBeLessThanOrEqual(1);
                expect([answer.traces, answer.state]).toEqual([0, 1]);
                return { holder: digest(h), ...answer };
            });
            expect(() => archive.receipt(foreign, s.clock)).toThrow('unknown holder');
            expect(() => archive.identity(foreign)).toThrow('unknown holder');
            expect(() => archive.decision('history', s.clock + 1n)).toThrow('unpublished');
            expect(() => archive.receipt(policy.recipients[0], s.clock + 1n)).toThrow('unpublished');
            for (const [instant, prior] of before) {
                expect(sha(archive.decision('history', instant).bytes)).toBe(prior.history.hash);
                expect(sha(archive.decision('player', instant).bytes)).toBe(prior.player.hash);
                for (const [i, recipient] of policy.recipients.entries())
                    expect(sha(archive.receipt(recipient, instant).bytes)).toBe(prior.recipients[i].hash);
            }
            return { single, history, player, holders };
        };
        expect(() => run.identityBeliefView(foreign)).toThrow('unknown identity');
        const answers = query(reader);
        expect(query(reader)).toEqual(answers);
        expect(query(repeat)).toEqual(answers);
        if (s.clock === 3n) {
            const saved = reader.checkpoint();
            split = stamp(saved);
            expect(stamp(repeat.checkpoint())).toBe(split);
            expect(() => SelectiveHistory.restore(policy, pin(id, 1 - arm).run, saved, split)).toThrow('binding');
            expect(() => SelectiveHistory.restore(policy, ref.run, { ...saved, blocks: saved.blocks.slice(1) }, split))
                .toThrow('binding');
            restored = SelectiveHistory.restore(policy, ref.run, saved, split);
            saved.blocks.length = 0;
            expect(stamp(restored.checkpoint())).toBe(split);
            expect(() => restored!.publish(block, state)).toThrow('order');
        }
        if (restored) expect(query(restored)).toEqual(answers);
        before.set(s.clock, answers.single);
        expect(sha(run.save())).toBe(save);
        points.push({ at, hashes, save, cost, answers, outputOffset, traceOffset,
            outputAdds: fresh.length, fields: fields(s.state), ...observed });
    }
    expect(restored).toBeDefined();
    expect(sha(run.save())).toBe(ref.save);
    const final = stamp(reader.checkpoint());
    expect([stamp(repeat.checkpoint()), stamp(restored!.checkpoint())]).toEqual([final, final]);
    const costs = await traceCosts(run.snapshot().trace);
    return plain({ id, arm, version, decoder, model: ref.model, run: ref.run, split, final,
        seed: sha(input.runSeed), initial: sha(input.initialState), inputs: sha(input.orderedInputs),
        points: points.map(p => ({ ...p, ...costs.get(p.at)! })) });
}

type Result = Awaited<ReturnType<typeof execute>>;
for (const id of ['expression', 'identity', 'attachment']) it('H4 ' + id, async () => {
    const file = 'docs/planning/CHARACTER_REDUCTION_H4_' + id + '.json.gz';
    const collect = process.env.CHARACTER_H4 === 'collect';
    const h3 = id === 'attachment' ? undefined : 'docs/planning/CHARACTER_REDUCTION_H3_' + id + '.json.gz';
    const header = { version, decoder, controls: sha(readFileSync(controls)), rng: RANDOM_ALGORITHM_VERSION,
        revision: '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963', manifest: await manifestHash(cases),
        prior: h3 ? sha(readFileSync(h3)) : null,
        sources: ['src/test/characterSelectiveHistory.test.ts', 'src/test/fixtures/selectiveHistory.ts',
            'src/test/fixtures/outputHistory.ts', 'src/test/fixtures/reductionObservation.ts',
            'src/test/fixtures/pressureAlternative.ts', 'src/assembled/character.ts', 'src/assembled/runtime.ts',
            'src/assembled/decisionView.ts', 'src/assembled/selfBelief.ts', 'src/assembled/communicationChannels.ts',
            'src/assembled/communicationExecution.ts', 'src/ui/breadthBaseline.json'].map(path =>
                [path, sha(readFileSync(path, 'utf8').replaceAll('\r\n', '\n'))]) };
    expect(header.controls).toBe('a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349');
    expect([a0.rng, a0.revision, a0.manifest, baseline.manifest]).toEqual(
        [header.rng, header.revision, header.manifest, header.manifest]);
    if (h3) expect(header.prior).toBe(id === 'expression' ?
        'b5748fd7c7a56f89e29270515c5951c82153c14aa47c6362ebd9f1aec770aa37' :
        '7658c334ee8d47315c8f62120ae05ce63ff1f36d1c491f6393455b515b15e12e');
    if (collect) expect(existsSync(file)).toBe(false);
    const receipt: { header: typeof header; runs: Result[]; failure?: string } = collect ? { header, runs: [] } : read(file);
    expect(receipt.header).toEqual(header);
    expect(receipt.failure).toBeUndefined();
    function verify(r: Result, arm: number) {
        const ref = pin(id, arm), base = control(id, arm);
        const source = cases.cases.find(x => x.id === id)!.arms[arm].input;
        expect([r.id, r.arm, r.version, r.decoder, r.model, r.run, r.initial, r.inputs, r.seed])
            .toEqual([id, arm, version, decoder, ref.model, ref.run, source.initialState, source.orderedInputs, base.seed]);
        expect(r.points.map(p => p.hashes)).toEqual(ref.checkpoints);
        expect(r.points.at(-1)!.save).toBe(ref.save);
        expect(r.split).not.toBe(r.final);
        for (const [i, point] of r.points.entries()) {
            const { hashes, save, cost, answers, outputOffset, traceOffset, ...p } = point;
            expect(p).toEqual(base.points[i]);
            expect(answers.history.hash).toBe(hashes.decisions);
            expect(cost.outputs).toBe(p.outputAdds);
            expect(answers.single.history.outputs + answers.single.history.traces).toBeLessThan(outputOffset + traceOffset);
            expect(answers.single.player.outputs).toBeLessThan(outputOffset);
            if (h3) {
                const old = read(h3).runs[arm].points[i];
                expect([save, answers.player.hash, answers.holders.map(h => h.hash)])
                    .toEqual([old.save, old.presentation, old.views.map((v: {view: string}) => v.view)]);
            }
        }
        const second = r.points[1].answers.single, last = r.points.at(-1)!.answers;
        expect(second.history.links).toBeGreaterThan(0);
        expect(second.history.traces).toBeGreaterThan(0);
        if (id === 'attachment' && arm === 0) {
            expect(second.recipients.map(r => r.outputs)).toEqual([1, 0]);
            expect(second.recipients[1].hash).toBe(r.points[0].answers.single.recipients[1].hash);
        }
        if (id === 'expression') {
            expect(second.recipients.map(r => r.interpretations)).toEqual([1, 1]);
            expect(second.recipients[0].hash).not.toBe(second.recipients[1].hash);
            if (arm) expect(last.single.history.hash).toBe(digest(list([])));
        }
        if (id === 'identity' && arm) {
            expect(last.holders.length).toBeGreaterThan(0);
            expect(last.holders[0].hash).not.toBe(receipt.runs[0].points.at(-1)!.answers.holders[0].hash);
        }
    }
    if (!collect) {
        expect(receipt.runs).toHaveLength(2);
        receipt.runs.forEach(verify);
        return;
    }
    function persist() {
        const bytes = gzipSync(JSON.stringify(receipt), { level: 9 });
        writeFileSync(file, bytes);
        expect(bytes.length).toBeLessThan(1048576);
    }
    try {
        for (const arm of [0, 1]) {
            const run = await execute(id, arm);
            receipt.runs.push(run);
            persist();
            verify(run, arm);
            console.info('H4', id, arm, run.points.length, 'checkpoints');
        }
    } catch (e) {
        receipt.failure = String(e);
        persist();
        throw e;
    }
}, 580_000);
