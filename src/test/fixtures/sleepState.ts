import { expect, vi } from 'vitest';
import { decodeCognitive as decode } from '../../assembled/codecs';
import { sleepAnchor, sleepElapsed, sleepRecover, sleepValue, type SleepDeclaration } from '../../assembled/sleepControl';
import { dataField, dataKey, dataRecord, dataText, dataUnsigned } from '../../campaign2/canonicalData';
import { canonicalEncode as encode, list, record, signed, text, unsigned, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import * as persistence from '../../substrate/persistence';
import * as scheduler from '../../substrate/scheduler';
import { AuthoritativeState as State, restoreAuthoritativeState, statePathValue, type StatePath } from '../../substrate/state';
import { rows, sleep } from './sleepPair';

export const version = 'characterlab/sleepState/1';
export const decoder = 'sleepStateDecoder/1';
type Entry = ReturnType<State['entries']>[number];
type Profile = { phase0: number; arousal: number };
const counters = () => ({ reads: 0, projections: 0, clones: 0, packs: 0, saves: 0, imports: 0 });
type Counts = ReturnType<typeof counters>;

function clock(v: V) {
    if (typeof v === 'boolean' || v.kind !== 'signed' || v.value < 0n || v.value > 1000000n)
        throw Error('S1 clock');
    return v.value;
}
function bounded(v: V, max = 1000n) {
    const n = dataUnsigned(v);
    if (n > max) throw Error('S1 range');
    return Number(n);
}
function one(entries: readonly Entry[]) {
    const found = entries.filter(e => sleep(e.path));
    if (found.length !== 1) throw Error('S1 single holder required');
    return found[0];
}

// Only t, debt, and (for positive t) burden reside in the mutable leaf.
// Original phase and arousal belong to one immutable profile for the run.
function pack(v: V, profile: Profile) {
    const a = sleepAnchor(v);
    if (a.at > 1000000n || (!a.at && a.burden) || a.arousal !== profile.arousal ||
        a.phase !== (profile.phase0 + Number(a.at)) % 24) throw Error('S1 incompatible anchor');
    return list([signed(a.at), unsigned(a.debt), ...(a.at ? [unsigned(a.burden)] : [])]);
}
function expand(v: V, profile: Profile) {
    const parts = rows(v), t = clock(parts[0]);
    if (parts.length !== (t ? 3 : 2)) throw Error('S1 width');
    return sleepValue(t, bounded(parts[1]), (profile.phase0 + Number(t)) % 24,
        t ? bounded(parts[2]) : 0, profile.arousal);
}
function envelope(v: V, profile: Profile) {
    return list([text(version), unsigned(profile.phase0), unsigned(profile.arousal), ...rows(v)]);
}

// The external decoder takes only the candidate save. No live state, run
// inputs, comparison arm, trace search, profile lookup or simulation replay.
export function decodeSave(bytes: Uint8Array) {
    const save = dataRecord(decode(bytes), 132n);
    const now = clock(dataField(save, 4n));
    const entries = restoreAuthoritativeState(dataField(save, 5n)).entries();
    const leaf = one(entries), parts = rows(leaf.value);
    if (dataText(parts[0]) !== version) throw Error('S1 version');
    const origin = bounded(parts[1], 23n), arousal = bounded(parts[2]), t = clock(parts[3]);
    if (t > now || parts.length !== (t === 0n ? 5 : 6)) throw Error('S1 invalid save');
    const debt = bounded(parts[4]), burden = t === 0n ? 0 : bounded(parts[5]);
    const reconstructed = sleepValue(t, debt, Number((BigInt(origin) + t) % 24n), burden, arousal);
    const state = new State(entries.map(e => sleep(e.path) ? { path: e.path, value: reconstructed } : e)).canonicalValue();
    const fields = new Map(save.fields);
    fields.set(5n, state);
    return { state: encode(state), save: encode(record(save.schema, fields)), width: parts.length - 1,
        imported: { path: leaf.path, profile: { phase0: origin, arousal }, raw: list(parts.slice(3)), now } };
}

// The class's sole authoritative map holds packed entries. Consumers and
// ownership checks see temporary, exact logical projections. Raw clones and
// native persistence never have to consult a previous full anchor.
class Compact extends State {
    constructor(entries: readonly Entry[], private readonly profile: Profile, private readonly work: Counts) {
        super(entries);
    }
    copy() { return new Compact(super.entries(), this.profile, this.work); }
    override read(path: StatePath) {
        const result = super.read(path);
        if (!sleep(path) || !result.presence) return result;
        this.work.reads++;
        return { ...result, value: expand(result.value!, this.profile) };
    }
    override entries() {
        this.work.projections++;
        return super.entries().map(e => sleep(e.path) ? { path: e.path, value: expand(e.value, this.profile) } : e);
    }
    native() {
        this.work.saves++;
        return new State(super.entries().map(e => sleep(e.path)
            ? { path: e.path, value: envelope(e.value, this.profile) } : e)).canonicalValue();
    }
    importChecked(incoming: ReturnType<typeof decodeSave>['imported']) {
        const entries = super.entries(), current = one(entries);
        if (dataKey(current.value) !== dataKey(incoming.raw) ||
            this.profile.arousal !== incoming.profile.arousal || this.profile.phase0 !== incoming.profile.phase0 ||
            dataKey(statePathValue(current.path)) !== dataKey(statePathValue(incoming.path)))
            throw Error('S1 restored anchor differs from validated prefix');
        this.work.imports++;
        return new Compact(entries.map(e => sleep(e.path) ? { path: e.path, value: incoming.raw } : e),
            this.profile, this.work);
    }
}

function fromLogical(state: State, profile: Profile, work: Counts) {
    if (state instanceof Compact) return state.copy();
    const entries = state.entries();
    const leaf = one(entries);
    work.packs++;
    return new Compact(entries.map(e => e === leaf ? { path: e.path, value: pack(e.value, profile) } : e), profile, work);
}

// Test adapter for one run. Keep the real scheduler, transaction boundaries,
// state validation, event handlers, save grammar and prefix authentication.
export function installCompact(resume?: Uint8Array) {
    const Original = scheduler.DeterministicScheduler, save = persistence.createCanonicalSave;
    const work = counters();
    let pending = resume ? decodeSave(resume).imported : undefined;
    let installed = false;
    function create(config: scheduler.SchedulerConfiguration<State>) {
        if (installed || !config.adaptationSettlement) throw Error('S1 scheduler binding');
        installed = true;
        const initial = sleepAnchor(one(config.initialState.entries()).value);
        if (initial.at || initial.burden) throw Error('S1 invalid start');
        const profile = Object.freeze(pending?.profile ?? { phase0: initial.phase, arousal: initial.arousal });
        const stages = config.adaptationSettlement;
        let importing = false;
        return new Original({ ...config, stateAdapter: { ...config.stateAdapter, clone(state: State) {
            work.clones++;
            const compact = fromLogical(state, profile, work);
            if (!importing || !pending) return compact;
            // The next clone after beforeCommit is the scheduler's committed
            // state. Import the saved leaf itself, after exact comparison.
            const restored = compact.importChecked(pending);
            importing = false;
            pending = undefined;
            return restored;
        } }, adaptationSettlement: { ...stages, beforeCommit(state, at) {
            stages.beforeCommit(state, at);
            importing = pending?.now === at;
        } } });
    }
    const make = vi.spyOn(scheduler, 'DeterministicScheduler');
    make.mockImplementation(create as unknown as Parameters<typeof make.mockImplementation>[0]);
    const serialize = vi.spyOn(persistence, 'createCanonicalSave');
    serialize.mockImplementation(((context: persistence.SaveContext<State>) => save({
        ...context, stateAdapter: { ...context.stateAdapter, canonicalValue(state) {
            if (!(state instanceof Compact)) throw Error('S1 full state at save');
            return state.native();
        } }
    })) as typeof save);
    return { drain() {
        if (!installed || pending) throw Error('S1 missing implementation or import');
        make.mockClear();
        serialize.mockClear();
        const result = { ...work };
        Object.assign(work, counters());
        return result;
    } };
}

export function directChecks(law: SleepDeclaration) {
    const profile = { phase0: 4, arousal: 700 };
    const start = sleepValue(0n, 975, 4, 0, 700);
    const before = pack(start, profile);
    expect(rows(before)).toHaveLength(2);
    expect(expand(before, profile)).toEqual(start);
    const boundary = [1n, 2n, 24n].map(t => {
        const full = sleepElapsed(start, t, law);
        const raw = pack(full, profile), restored = expand(raw, profile);
        expect(restored).toEqual(full);
        expect(rows(raw)).toHaveLength(3);
        expect(sleepAnchor(restored).debt).toBe(1000);
        return sleepAnchor(restored).phase;
    });
    expect(boundary).toEqual([5, 6, 4]);
    const saturated = sleepRecover(sleepValue(1n, 100, 5, 900, 700), true, law, 700);
    expect(expand(pack(saturated, profile), profile)).toEqual(sleepValue(1n, 0, 5, 1000, 700));
    expect(sleepAnchor(sleepElapsed(saturated, 12n, law)).burden).toBe(0);
    expect(() => sleepElapsed(saturated, 0n, law)).toThrow();
    expect(() => expand(list([signed(-1), unsigned(0)]), profile)).toThrow();
    expect(() => expand(list([signed(1), unsigned(0)]), profile)).toThrow();
    expect(() => pack(sleepValue(0n, 0, 4, 1, 700), profile)).toThrow();
    expect(() => pack(sleepValue(1n, 0, 4, 0, 700), profile)).toThrow();
    return { boundary, initialDebt: 975, clamps: ['accrual', 'rest', 'exposure', 'clearance'],
        rejected: ['backward', 'negative', 'missing burden', 'initial exposure', 'changed phase'] };
}
