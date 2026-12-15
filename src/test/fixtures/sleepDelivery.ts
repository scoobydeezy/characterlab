import { expect, vi } from 'vitest';
import * as sleep from '../../assembled/sleepControl';
import { BODY_OBSERVER, BODY_OWNER, bodyId } from '../../assembled/bodyIdentifiers';
import { stressAnchor, stressPath, stressTransition } from '../../assembled/regulatoryStress';
import { pattern } from '../../assembled/skill';
import { compileCharacterModel } from '../../assembled/model';
import { compileCharacterState } from '../../assembled/state';
import { compileCharacterInputs } from '../../assembled/inputs';
import { decodeCognitive } from '../../assembled/codecs';
import { dataKey as key, dataField, dataRecord, dataUnsigned, dataText, dataIdentity } from '../../campaign2/canonicalData';
import { list, signed, text, typedIdentifier, unsigned, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { scheduledEventValue } from '../../substrate/persistence';
import { AuthoritativeState, ContractReadProjection, type StatePath } from '../../substrate/state';
import { DeterministicScheduler, SchedulerContractError, type ScheduledEvent, type EventHandler, type EventEmission } from '../../substrate/scheduler';
import { traceRecordValue, type TraceRecord } from '../../substrate/trace';
import { admitObservationLane, freezeAndStageSemanticExperience, validateSuccessfulExperienceSettlement,
    SEMANTIC_PHASE_CONTRACT_VERSION, type ExperienceReservation, type StagedSemanticExperience } from '../../semanticBinding/phaseOrdering';
import { assemblePreRecognitionExperience } from '../../semanticBinding/perceptualEventFiles';
import { preRecognitionSemanticExperienceValue } from '../../semanticBinding/semanticEvidenceCodecs';
import { rows } from './sleepPair';

export const version = 'characterlab/sleepDelivery/1';
export const decoder = 'sleepDeliveryDecoder/1';
const reference = sleep.createSleepExecution;
type Factory = typeof reference;
const phases = [10n, 11n, 12n, 13n, 14n, 20n, 120n];
const types = phases.map(p => p === 10n ? sleep.SLEEP_SOURCE : bodyId(1001, 'event/assembled-sleep-' + p));
const observer = dataText(BODY_OBSERVER.payload);
const sampleTag = text(sleep.SLEEP_SAMPLE);
const fingerprint = (e: ScheduledEvent) => key(scheduledEventValue(e));
const marker = (p: bigint) => p >= 11n && p <= 14n;
const fail = (why: string): never => { throw new SchedulerContractError('INPUT_NOT_ADMITTED', 'sleep: ' + why); };
const clamp = (x: number) => Math.max(0, Math.min(1000, x));
const counters = () => ({ seals: 0, markers: 0, binds: 0, consumes: 0, carrierChecks: 0,
    freezeReads: 0, decodedInputs: 0, decodedChildren: 0, deliveries: 0 });
type Costs = ReturnType<typeof counters>;
type Sealed = { carrier: V; observation: ReturnType<typeof typedIdentifier>; reservation: ExperienceReservation };

// The sealed value contains only list, identifier and scalar data. Reject other forms.
function seal(v: V): V {
    if (typeof v === 'boolean') return v;
    if (v.kind === 'list') return Object.freeze(list(Object.freeze(v.items.map(seal))));
    if (v.kind === 'typedIdentifier') return Object.freeze({ ...v, payload: seal(v.payload) });
    if (v.kind === 'text' || v.kind === 'unsigned' || v.kind === 'signed') return Object.freeze({ ...v });
    return fail('unexpected sample data');
}

// Expand only for audit. Use actual allocations, never infer the next ID.
function expand(e: ScheduledEvent, pending: Sealed | undefined, cost: Costs, child: boolean): ScheduledEvent {
    if (!marker(e.phase)) return e;
    if (!pending || rows(e.payload).length) return fail('invalid delivery marker');
    if (child) cost.decodedChildren++;
    else cost.decodedInputs++;
    return { ...e, payload: pending.carrier };
}

function delivery(cost: Costs, ...args: Parameters<Factory>): ReturnType<Factory> {
    const [law, stress, holder, stateModel, originals, modelIdentity, runIdentity] = args;
    if (!law.intoxication || stress.profile) fail('outside S4');
    const path = sleep.sleepPath(holder);
    const roster: StatePath = { rootStateTypeId: 268n, fieldId: 1n, selectors: [{ kind: 'mapKey', key: BODY_OBSERVER }] };
    const used = new Set<bigint>(), bound = new Set<string>();
    let time: bigint | undefined, open = 0;
    let pending: Sealed | undefined, current: sleep.SleepEvidence | undefined;
    let reservation: ExperienceReservation | undefined, frozen: StagedSemanticExperience | undefined;

    function close() {
        time = undefined;
        open = 0;
        pending = current = reservation = frozen = undefined;
        bound.clear();
        used.clear();
    }
    return {
        eventTypes: () => [...types],
        evidence: () => current,
        begin(at) {
            if (time !== undefined) fail('already active');
            time = at;
        },
        close,
        prepareCommit() {
            if (time === undefined || pending || bound.size || open ||
                originals.some(e => e.dueAt === time && !used.has(e.eventId))) fail('unfinished instant');
            validateSuccessfulExperienceSettlement(reservation ? [reservation] : [], frozen ? [frozen] : []);
        },
        execute({ state, event, allocateRuntimeId }) {
            const { phase, dueAt, payload } = event;
            const type = types[phases.indexOf(phase)];
            if (time !== dueAt || used.has(event.eventId) || !type || key(type) !== key(event.eventTypeId) ||
                !(phase === 10n ? originals.some(e => fingerprint(e) === fingerprint(event)) : bound.delete(fingerprint(event))))
                fail('source/child authentication');
            used.add(event.eventId);
            if (phase !== 10n) cost.consumes++;
            let nextState = state;
            const outputs: V[] = [], emittedEvents: EventEmission[] = [], quant: V[] = [];
            const reads: TraceRecord['actualReadRecords'][number][] = [];
            let patch: TraceRecord['statePatch'] = { operations: [] }, diffs: TraceRecord['structuralMutationDiffs'] = [];
            let source: V | undefined;
            const emit = (p: bigint, value: V) => emittedEvents.push({ dueAt, phase: p, payload: value,
                eventTypeId: types[phases.indexOf(p)], dependencies: list([]) });
            function read(p: StatePath) {
                const projection = new ContractReadProjection(state, [pattern(p)], {
                    physical: { kind: 'direct', accessorId: bodyId(1028, 'accessor/sleep-physical'), path: p }
                });
                const result = projection.read('physical') ?? fail('required physical anchor');
                reads.push(...projection.actualReadRecords());
                return result;
            }
            function commitBody(prior: V, newValue: V) {
                patch = { operations: [{ kind: 'set', path, expected: { presence: true, value: prior }, newValue }] };
                const applied = stateModel.applyPatch(state, patch, BODY_OWNER, { writableRoots: [455n], targetPaths: [path] });
                nextState = applied.state;
                diffs = applied.diffs;
            }
            if (phase === 10n) {
                if (reservation || key(dataField(dataRecord(read(roster), 267n), 1n)) !== key(holder))
                    fail('observer holder binding');
                const input = sleep.sleepSource(payload, true);
                const prior = read(path), elapsed = sleep.sleepElapsed(prior, dueAt, law);
                commitBody(prior, elapsed);
                const body = sleep.sleepAnchor(elapsed);
                // The source trace records elapsed stress before any sensor floor.
                const floors: V[] = [];
                const axes = input.permitted.map((allowed, i) => {
                    if (!allowed) return list([]);
                    let truth: number;
                    if (i === 1) {
                        const s = stressTransition(read(stressPath(holder)), dueAt, undefined, stress);
                        quant.push(...s.quant);
                        truth = stressAnchor(s.value).level;
                    } else if (i === 0) truth = clamp(body.debt + (body.phase < 6 ? law.nightDrive : 0));
                    else truth = i === 2 ? body.burden : body.arousal;
                    const value = unsigned(law.resolution * Math.floor(clamp(truth + input.bias[i]) / law.resolution));
                    floors.push(list([text('sleep-sensor-floor'), unsigned(i), unsigned(truth),
                        signed(input.bias[i]), unsigned(law.resolution), value]));
                    return list([value]);
                });
                quant.push(...floors);
                const observation = typedIdentifier(1115, unsigned(allocateRuntimeId()));
                reservation = admitObservationLane({ lane: 'Current', dueAt, observerId: observer,
                    emitsCharacterAccessibleEvidence: true }, allocateRuntimeId).reservation!;
                const sample = list([sampleTag, observation, holder, signed(dueAt), list(axes)]);
                const carrier = seal(list([sample, unsigned(reservation.experienceId)]));
                pending = Object.freeze({ reservation: Object.freeze(reservation), carrier,
                    observation: dataIdentity(rows(rows(carrier)[0])[1]) });
                cost.seals++;
                outputs.push(sample);
                emit(11n, list([]));
                emit(120n, list([text(sleep.SLEEP), input.asleep, unsigned(input.exposure)]));
            } else if (marker(phase)) {
                const record = pending ?? fail('unbound marker');
                cost.markers++;
                source = record.observation;
                if (phase < 14n) emit(phase + 1n, list([]));
                else {
                    cost.freezeReads++;
                    const pair = rows(record.carrier), sample = rows(pair[0]);
                    cost.carrierChecks++;
                    if (pair.length !== 2 || sample.length !== 5 || key(sample[0]) !== key(sampleTag) ||
                        key(sample[1]) !== key(record.observation) || key(sample[2]) !== key(holder) ||
                        key(sample[3]) !== key(signed(dueAt)) || dataUnsigned(pair[1]) !== record.reservation.experienceId)
                        fail('carrier');
                    const experience = assemblePreRecognitionExperience({
                        experienceId: record.reservation.experienceId, observerId: observer, occurredAt: dueAt,
                        perceptualEventReferentIds: [], perceivedBindings: [], perceptualClassifications: [],
                        perceptualEventClassifications: [], transformationVersion: SEMANTIC_PHASE_CONTRACT_VERSION,
                        supportingObservationIds: [{ observerId: observer, observationId: dataUnsigned(record.observation.payload) }]
                    });
                    frozen = freezeAndStageSemanticExperience(record.reservation, experience, phase);
                    const value = preRecognitionSemanticExperienceValue(frozen.experience);
                    outputs.push(value);
                    emit(20n, list([pair[0], value]));
                }
            } else if (phase === 20n) {
                if (current || !frozen) fail('duplicate or early delivery');
                const pair = rows(payload), sample = rows(pair[0]);
                if (pair.length !== 2 || sample.length !== 5 || key(sample[0]) !== key(sampleTag) ||
                    key(sample[2]) !== key(holder) || key(sample[3]) !== key(signed(dueAt))) fail('carrier');
                source = sample[1];
                const values = rows(sample[4]).map(axis => {
                    const a = rows(axis);
                    if (a.length > 1 || (a.length && dataUnsigned(a[0]) > 1000n)) fail('observation axis');
                    return a.length ? Number(dataUnsigned(a[0])) : undefined;
                });
                const receipt = list([text(sleep.SLEEP_RECEIPT), source, signed(dueAt), ...pair]);
                current = { receipt, values, event: structuredClone(event) };
                outputs.push(receipt);
                cost.deliveries++;
            } else {
                const effect = rows(payload), prior = read(path);
                if (effect.length !== 3 || dataText(effect[0]) !== sleep.SLEEP || typeof effect[1] !== 'boolean' ||
                    sleep.sleepAnchor(prior).at !== dueAt) fail('consequence');
                commitBody(prior, sleep.sleepRecover(prior, effect[1] as boolean, law, Number(dataUnsigned(effect[2]))));
            }

            open++;
            let finished = false;
            return { nextState, outputs, emittedEvents, traceContributions: [], traceFactory(children) {
                if (finished || children.length !== emittedEvents.length) fail('child binding');
                children.forEach((child, i) => {
                    const expected = { ...emittedEvents[i], eventId: child.eventId, eventSequence: child.eventSequence,
                        causalParentEventIds: [event.eventId] };
                    const fp = fingerprint(child);
                    if (child.eventSequence <= event.eventSequence || fp !== fingerprint(expected) || bound.has(fp))
                        fail('child mismatch');
                    bound.add(fp);
                    cost.binds++;
                });
                const logical = expand(event, pending, cost, false);
                const trace = traceRecordValue({
                    modelIdentity, runIdentity, event: logical, recordKind: event.eventTypeId,
                    traceSchemaVersion: 'trace/0.2-candidate', seamId: bodyId(1036, 'seam/assembled-sleep'),
                    seamVersion: sleep.INTOXICATION_VERSION, subjectIds: [dataIdentity(holder), BODY_OBSERVER],
                    sourceRecordIds: source === undefined ? [] : [dataIdentity(source)],
                    registeredReadDomain: reads.map(r => pattern(r.path)), actualReadRecords: reads,
                    inputProjection: logical.payload, outputProjection: list(outputs), randomDrawRecords: [],
                    quantizationOperations: quant, statePatch: patch, structuralMutationDiffs: diffs,
                    emittedEvents: children.map(child => expand(child, pending, cost, true)), invariantResults: []
                });
                if (phase === 14n) pending = undefined;
                finished = true;
                open--;
                return [trace];
            } };
        }
    };
}

export function installDelivery() {
    const cost = counters();
    vi.spyOn(sleep, 'createSleepExecution').mockImplementation((...args) => delivery(cost, ...args));
    return () => {
        const result = { ...cost };
        Object.assign(cost, counters());
        return result;
    };
}

function field(v: V, i: bigint) {
    if (typeof v === 'boolean' || v.kind !== 'record') throw Error('Expected trace record');
    return dataField(v, i);
}

// Decode only the published trace. Verify every parent projection agrees
// with the later input, including the allocated sequence and observation.
export function deliveryOrder(bytes: Uint8Array) {
    const points = new Map<number, { freeze: string[]; links: { phase: number; id: string; sequence: string; parent: string }[] }>();
    const children = new Map<string, string>();
    const names = types.map(key);
    const freeze = new Map(['body-freeze', 'sleep-14', 'reward-14'].map(name =>
        [key(bodyId(1001, 'event/assembled-' + name)), name]));
    for (const row of rows(decodeCognitive(bytes))) {
        const event = field(row, 4n), kind = key(field(event, 5n)), due = field(event, 2n);
        if (typeof due === 'boolean' || due.kind !== 'signed') throw Error('Event time');
        const at = Number(due.value);
        const point = points.get(at) ?? { freeze: [], links: [] };
        points.set(at, point);
        if (freeze.has(kind)) point.freeze.push(freeze.get(kind)!);
        if (!names.includes(kind)) continue;
        const id = String(dataUnsigned(field(event, 1n))), phase = dataUnsigned(field(event, 3n));
        expect(kind).toBe(names[phases.indexOf(phase)]);
        expect(key(field(event, 6n))).toBe(key(field(row, 12n)));
        if (phase !== 10n) {
            expect(children.get(id)).toBe(key(event));
            children.delete(id);
            const parents = rows(field(event, 8n));
            expect(parents).toHaveLength(1);
            point.links.push({ id, phase: Number(phase), parent: String(dataUnsigned(parents[0])),
                sequence: String(dataUnsigned(field(event, 4n))) });
        }
        for (const child of rows(field(row, 18n))) {
            const cid = String(dataUnsigned(field(child, 1n)));
            expect(children.has(cid)).toBe(false);
            expect(rows(field(child, 8n))).toEqual([unsigned(BigInt(id))]);
            expect(key(field(child, 2n))).toBe(key(due));
            children.set(cid, key(child));
        }
    }
    expect(children.size).toBe(0);
    return points;
}

// Small isolated owner transactions. No character runs, policy choices or RNG.
export async function directChecks(fixture: { source: Parameters<typeof compileCharacterModel>[0];
    input: Parameters<typeof compileCharacterInputs>[2] }) {
    const model = await compileCharacterModel(fixture.source);
    const component = await compileCharacterState(model);
    const inputs = await compileCharacterInputs(model, component, fixture.input);
    const initial = component.initialState(fixture.input.initialState);
    const source = inputs.sleepEvents.find(e => e.dueAt === 8n)!;
    const args: Parameters<Factory> = [model.body!.sleep!, model.body!.stress!, component.tasks[0].character,
        component.stateModel, [source], model.modelIdentity.value, inputs.runIdentity.value];
    for (const owner of [reference(...args), delivery(counters(), ...args)]) {
        owner.begin(7n);
        expect(owner.evidence()).toBeUndefined();
        owner.prepareCommit();
        owner.close();
    }
    async function transaction(reduced: boolean, mode: string) {
        const cost = counters();
        const owner = reduced ? delivery(cost, ...args) : reference(...args);
        const handlers = new Map<string, EventHandler<AuthoritativeState>>();
        const handle: EventHandler<AuthoritativeState> = ctx => {
            const event = ctx.event, phase = event.phase;
            if (phase <= 20n) expect(owner.evidence()).toBeUndefined();
            if (mode === 'omit' && phase === 14n)
                return { nextState: ctx.state, emittedEvents: [], outputs: [], traceContributions: [] };
            let input = event;
            if (phase === 12n) {
                if (mode === 'foreign') input = { ...event, eventId: event.eventId + 1000n };
                if (mode === 'payload') input = { ...event, payload: list([false]) };
                if (mode === 'early') input = { ...event, eventTypeId: types[5], phase: 20n };
                if (mode === 'parent') input = { ...event, causalParentEventIds: [source.eventId] };
                if (mode === 'sequence') input = { ...event, eventSequence: event.eventSequence + 1n };
            }
            const result = owner.execute({ ...ctx, event: input });
            if (phase === 12n && mode === 'duplicate') owner.execute(ctx);
            return result;
        };
        for (const type of owner.eventTypes()) handlers.set(key(type), handle);
        const peer = bodyId(1001, 'event/s4-interleaving-control');
        handlers.set(key(peer), ({ state, event }) => ({ nextState: state, outputs: [], traceContributions: [],
            emittedEvents: event.phase < 14n ? [{ phase: event.phase + 1n, eventTypeId: peer, dueAt: event.dueAt,
                payload: list([]), dependencies: list([]) }] : [] }));
        const other = { ...source, eventId: source.eventId + 1n, eventSequence: source.eventSequence + 1n,
            eventTypeId: peer, payload: list([]) };
        const scheduler = new DeterministicScheduler<AuthoritativeState>({
            initialState: initial, handlers, initialQueue: [source, other],
            initialAllocators: { nextEventId: other.eventId + 1n, nextEventSequence: other.eventSequence + 1n,
                nextRuntimeId: mode === 'distinct' ? 5000n : 4000n },
            stateAdapter: { clone: s => new AuthoritativeState(s.entries()), canonicalValue: s => s.canonicalValue(),
                validate: s => component.stateModel.validateState(s) },
            maxSettlementWorkPerSimulationInstant: mode === 'limit' ? 8n : 12n,
            adaptationSettlement: {
                version: 'adaptation-settlement/0.2-candidate', beforeInstant: (_, at) => owner.begin(at),
                validateRuntimeEmission() {}, prepare() { throw Error('Unexpected adaptation'); },
                beforeCommit() { owner.prepareCommit(); if (mode === 'late') fail('injected late abort'); },
                close: owner.close
            }
        });
        const alloc = scheduler.getAllocatorState();
        if (mode === 'success' || mode === 'distinct') {
            const settled = (await scheduler.settleNextInstant())!;
            const hops = settled.executedEvents.filter(e => marker(e.phase) && key(e.eventTypeId) !== key(peer));
            expect(hops.map(e => rows(e.payload).length)).toEqual(Array(4).fill(reduced ? 0 : 2));
            expect(hops[1].eventSequence - hops[0].eventSequence).toBeGreaterThan(1n);
            const sample = rows(settled.outputs[0]);
            expect(owner.evidence()).toBeUndefined();
            return { trace: key(list(settled.traceContributions)), outputs: key(list(settled.outputs)),
                state: key(settled.state.canonicalValue()), axes: key(sample[4]), observation: key(sample[1]) };
        }
        await expect(scheduler.settleNextInstant()).rejects.toBeInstanceOf(SchedulerContractError);
        const diagnostic = scheduler.failureDiagnostic!;
        expect(diagnostic.code).toBe(mode === 'limit' ? 'CASCADE_LIMIT_EXCEEDED' : 'INPUT_NOT_ADMITTED');
        expect(scheduler.getAllocatorState()).toEqual(alloc);
        expect(scheduler.getClock()).toBe(0n);
        expect(key(scheduler.getState().canonicalValue())).toBe(key(initial.canonicalValue()));
        expect(scheduler.getCommittedTrace()).toHaveLength(0);
        expect(scheduler.getOutputs()).toHaveLength(0);
        expect(scheduler.getPendingQueue().map(fingerprint)).toEqual([source, other].map(fingerprint));
        expect(owner.evidence()).toBeUndefined();
        owner.begin(7n);
        owner.prepareCommit();
        owner.close();
        return { code: diagnostic.code, event: String(diagnostic.currentEventId), chain: diagnostic.causalChain.map(String) };
    }
    const first = await transaction(true, 'success'), second = await transaction(true, 'distinct');
    expect(first).toEqual(await transaction(false, 'success'));
    expect(second).toEqual(await transaction(false, 'distinct'));
    expect(first.axes).toBe(second.axes);
    expect(first.observation).not.toBe(second.observation);
    const failures = [];
    for (const mode of ['foreign', 'payload', 'parent', 'sequence', 'early', 'duplicate', 'omit', 'late', 'limit']) {
        const normal = await transaction(false, mode), compact = await transaction(true, mode);
        expect(compact).toEqual(normal);
        failures.push({ mode, ...compact });
    }
    return { observations: [first.observation, second.observation], failures };
}
