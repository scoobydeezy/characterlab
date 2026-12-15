import { it, expect, vi } from 'vitest';
// @ts-expect-error Native receipt I/O in Vitest only.
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
// @ts-expect-error Native compression in Vitest only.
import { gzipSync, gunzipSync, inflateSync } from 'node:zlib';
// @ts-expect-error Explicit one-time collection.
import process from 'node:process';
// @ts-expect-error M507 binary windows in Node only.
import { Buffer } from 'node:buffer';
import { createCharacterRun, prepareCharacterModel, restorePreparedCharacterRun, characterModelIdentity } from '../assembled/character';
import { decodeCognitive as decode, receivingRecord as rec } from '../assembled/codecs';
import { GENERAL_HABIT_REGISTRY, GENERAL_HABIT_RULES } from '../assembled/model';
import { BENEFIT } from '../assembled/delayedBenefit';
import { COUNT } from '../assembled/countedGoal';
import { NEED } from '../assembled/need';
import { JOINT_APPRAISAL } from '../assembled/appraisal';
import { CHANNELS as IDENTITY } from '../assembled/identityEligibility';
import { atom, reserveBin, deficitPressure } from '../campaign3/embodiedMath';
import { dataItems, dataField as f, dataUnsigned as uint, dataText, dataKey as key } from '../campaign2/canonicalData';
import { readQ } from '../campaign2/cognitiveMath';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { ExactRational as Q } from '../substrate/exactMath';
import { canonicalEncode as enc, list, text, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { sha } from './fixtures/pressureAlternative';
import { readerChecks, installBands, scale, ratio, version, decoder, decodeLevel } from './fixtures/pressureBands';
import { fields, observeInstant, traceCosts } from './fixtures/reductionObservation';

const collect = process.env.CHARACTER_S5 === 'collect';
const root = 'docs/planning/CHARACTER_REDUCTION_S5';
const file = root + '.json.gz', failure = root + '_FAILURE2.json.gz';
const pin = 'docs/planning/ASSEMBLED_CHARACTER_M507_EVIDENCE.json';
const read = (name: string): string => readFileSync(name, 'utf8').replaceAll('\r\n', '\n');
const original = JSON.parse(read(pin));
const sources = [pin, 'src/test/characterPressureBands.test.ts', ...['pressureBands', 'pressureAlternative',
    'reductionObservation', 'assembledActivationBody', 'assembledEmbodimentCurrent', 'assembledBodyTrajectory',
    'assembledHabitFinal'].map(n => 'src/test/fixtures/' + n + '.ts')];
const interrupted = readFileSync(root + '_FAILURE.json.gz');
const archived = readFileSync(failure);
const header = { archived:sha(archived), interrupted: sha(interrupted), version, decoder, reference: '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',
    rng: RANDOM_ALGORITHM_VERSION, sources: sources.map(n => [n, sha(new TextEncoder().encode(read(n)))]) };
const rows = (v: V) => dataItems(v, 'list');
const is = (v: V, n: number) => typeof v !== 'boolean' && v.kind === 'record' && v.schema.typeId === BigInt(n);
const tag = (v: V) => {
    const h = typeof v !== 'boolean' && v.kind === 'list' && v.items[0];
    return h && typeof h !== 'boolean' && h.kind === 'text' ? h.value : '';
};
function signed(v: V) {
    if (typeof v === 'boolean' || v.kind !== 'signed') throw Error('Missing signed value');
    return Number(v.value);
}
function q(s: string) { const [a,b] = s.split('/'); return Q.of(BigInt(a), BigInt(b)); }
const scalar = (v: V) => ratio(readQ(v));
const zero = Q.of(0n), one = Q.of(1n);
const absolute = (x: Q) => x.numerator < 0n ? zero.subtract(x) : x;
const equalBytes = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i]);

// Boundary checks exercise the same classifier used after admission. No assertion
// about a character learning, selecting or acting follows from these pure calls.
function controls() {
    const T = Q.of(60n), band = scale(T);
    const tests = [[0,5],[1,4],[14,4],[15,3],[16,3],[29,3],[30,2],[31,2],
        [44,2],[45,1],[46,1],[59,1],[60,0],[61,0],[100,0]];
    for (const [n, expected] of tests) {
        const u = Q.of(BigInt(n)), { code } = band(u);
        expect(code).toBe(expected);
        expect(absolute(decodeLevel(code)!.subtract(deficitPressure(u,T))).compare(Q.of(1n,8n))).toBeLessThanOrEqual(0);
    }
    expect(decodeLevel(undefined)).toBeUndefined();
    expect(decodeLevel(0)!.equals(zero)).toBe(true);
    expect(() => band(Q.of(-1n))).toThrow();
    expect(() => scale(zero)).toThrow();
    expect(() => scale(Q.of(-1n))).toThrow();
    expect(() => decodeLevel(6)).toThrow();
    const alias = [11n,19n].map(n => {
        const { upper } = reserveBin(Q.of(n), Q.of(100n), Q.of(10n));
        return [ratio(upper), ratio(decodeLevel(band(upper).code)!)];
    });
    expect(alias).toEqual([['20/1','5/8'],['20/1','5/8']]);
    return { tests, alias };
}

type Odds = Record<string, string>;
type Decision = { at: number; occurrence: string; status: number; options: string[];
    odds: Odds; net: string[]; alignment: string[]; authorship?: string; qualifications: string[][] };
function decision(v: V, outputs: readonly V[]): Decision {
    const d = rec(v,409n), context = rec(f(d,3n),408n), status = rec(f(d,4n),419n);
    const raw = rec(f(context,2n),403n), candidates = rec(f(raw,2n),398n);
    const options = rows(f(candidates,3n)).map(x => key(f(rec(x,397n),1n)));
    const net = rows(f(context,3n)).map(x => scalar(f(rec(f(rec(x,407n),2n),406n),3n)));
    const kind = Number(uint(f(status,1n))), odds: Odds = {};
    const result: Decision = { at: signed(f(d,2n)), occurrence: key(f(d,1n)), status: kind, options, net, odds,
        alignment: [], qualifications: [] };
    if (kind !== 3) return result;
    const data = rec(f(status,2n),420n);
    result.authorship = scalar(f(data,7n));
    for (const v of rows(f(data,2n))) {
        const p = rec(v,421n), id = key(f(p,1n));
        if (!options.includes(id) || id in odds) throw Error('Unmatched probability');
        odds[id] = scalar(f(p,2n));
    }
    expect(Object.keys(odds).sort()).toEqual([...options].sort());
    expect(Object.values(odds).reduce((a,b) => a.add(q(b)),zero).equals(one)).toBe(true);
    for (const v of outputs.filter(x => is(x,426)))
        result.alignment.push(...rows(f(rec(v,426n),3n)).map(c => scalar(f(rec(c,427n),2n))));
    for (const v of outputs.filter(x => tag(x) === IDENTITY))
        for (const c of rows(v).slice(1)) result.qualifications.push([dataText(rows(c)[3]), scalar(rows(c)[4])]);
    return result;
}

// Same actor and occurrence within an arm. Across interventions an option
// absent from one arm has zero mass, with eligibility checked separately.
function distance(a: Odds, b: Odds, x: Odds = {}, y: Odds = {}) {
    const changes: Odds = {};
    let max = zero, sum = zero, direction = true;
    for (const k of new Set([a,b,x,y].flatMap(v => Object.keys(v)))) {
        const full = q(a[k] ?? '0/1').subtract(q(x[k] ?? '0/1'));
        const trial = q(b[k] ?? '0/1').subtract(q(y[k] ?? '0/1'));
        const delta = trial.subtract(full), abs = absolute(delta);
        if (full.compare(zero) !== trial.compare(zero)) direction = false;
        changes[k] = ratio(delta);
        if (abs.compare(max) > 0) max = abs;
        sum = sum.add(abs);
    }
    const tv = sum.divide(Q.of(2n)), limit = Q.of(1n,100n);
    return { changes, max: ratio(max), tv: ratio(tv), direction,
        flagged: max.compare(limit) > 0 || tv.compare(limit) > 0 };
}

// Compare the complete fresh trace and output trees. Only named private scalar
// slots may differ. Record keys, event and read order, evidence, basis weights,
// disclosures, state writes, eligibility and addressed dice remain exact.
type Delta = { field: string; from: string; to: string; first: string; copies: number };
const privateFields = new Set([
    JOINT_APPRAISAL + '[4][][2]', JOINT_APPRAISAL + '[4][][3]', JOINT_APPRAISAL + '[4][][4]',
    NEED + '[3]', '386.2', '402.2', '403.4.value', '405.2', '405.5', '406.3', '407.3',
    'assembled-formation/0.1/reasons[3][][1]',
    'assembled-reason-sources/0.1/compilation[1][][2]',
    'assembled-reason-sources/0.1/compilation[1][][3][][3]',
    'assembled-reason-sources/0.1/compilation[1][][3][][6]'
]);
function listSlot(label:string, field:string, i:number) {
    const owner = label.startsWith('assembled-') ? label : field;
    const index = owner.endsWith('[4]') && owner.startsWith(JOINT_APPRAISAL) ||
        owner.endsWith('[3]') && owner.startsWith('assembled-formation/') ||
        ['assembled-reason-sources/0.1/compilation[1]', 'assembled-reason-sources/0.1/compilation[1][][3]'].includes(owner)
        ? '[]' : '[' + i + ']';
    return owner + index;
}
function differences(left: V, right: V, decisions: Decision[], ref: Decision[]) {
    const changes = new Map<string, Delta>(), unexpected: string[] = [];
    function visit(a: V, b: V, field: string, path: string) {
        if (a === b) return;
        if (typeof a === 'boolean' || typeof b === 'boolean' || a.kind !== b.kind) {
            unexpected.push(path); return;
        }
        if (a.kind === 'record' && b.kind === 'record') {
            if (a.schema.typeId !== b.schema.typeId || a.schema.schemaVersion !== b.schema.schemaVersion ||
                a.fields.size !== b.fields.size) { unexpected.push(path); return; }
            for (const [i,v] of a.fields) {
                const k = a.schema.typeId + '.' + i;
                if (!b.fields.has(i)) unexpected.push(path + '/' + k);
                else visit(v, b.fields.get(i)!, k, path + '/' + k);
            }
            return;
        }
        if ((a.kind === 'list' || a.kind === 'set') && (b.kind === 'list' || b.kind === 'set')) {
            if (a.items.length !== b.items.length) { unexpected.push(path + '/length'); return; }
            const label = tag(a);
            a.items.forEach((v,i) => {
                visit(v, b.items[i], listSlot(label,field,i), path + '[' + i + ']');
            });
            return;
        }
        if (a.kind === 'map' && b.kind === 'map') {
            if (a.entries.length !== b.entries.length) { unexpected.push(path + '/size'); return; }
            a.entries.forEach(([k,v],i) => {
                if (key(k) !== key(b.entries[i][0])) unexpected.push(path + '/key');
                visit(v,b.entries[i][1],field + '.value',path + '/value' + i);
            });
            return;
        }
        if (a.kind === 'rational' && b.kind === 'rational') {
            if (a.numerator === b.numerator && a.denominator === b.denominator) return;
            const from = scalar(a), to = scalar(b), id = [field,from,to].join('|');
            const old = changes.get(id);
            if (old) old.copies++;
            else changes.set(id,{ field, from, to, first: path, copies: 1 });
            return;
        }
        if (key(a) !== key(b)) unexpected.push(path + '/' + field);
    }
    visit(left,right,'','');
    for (const { field, from, to, first } of changes.values()) {
        if (privateFields.has(field)) continue;
        // An alignment can only be a duplicate of the pre-choice numeric
        // formation weight here. Never waive a qualified identity effect.
        if (field === '427.2' && changes.has('assembled-formation/0.1/reasons[3][][1]|' + from + '|' + to) &&
            [decisions,ref].every(ds => ds.length === 1 && ds[0].authorship === '0/1' &&
                ds[0].qualifications.length === 2 && ds[0].qualifications.every(r => r[1] === '0/1'))) continue;
        if (field === '421.2' && [decisions,ref].every(ds => ds.length === 1 && ds[0].options.length > 1)) continue;
        unexpected.push(field + ' at ' + first);
    }
    return { changes: [...changes.values()], unexpected };
}

type Arm = 'fast' | 'slow' | 'no-delivery';
type Mode = 'full' | 'candidate' | 'restore';
// Import the historic fixture graph only under the explicit, filtered run.
const historical = collect ? await import('./fixtures/assembledEmbodimentCurrent') : undefined;
const lift = collect ? await import('./fixtures/assembledActivationBody') : undefined;
const final = collect ? await import('./fixtures/assembledHabitFinal') : undefined;
async function prepare(name: Arm) {
    const base = lift!.candidate271(historical!.reserve(name),true);
    const slots = rows(decode(base.s.registry));
    const b = final!.finalHabit({ ...base, s: { ...base.s, rulesVersion: GENERAL_HABIT_RULES,
        registrySchemaVersion: GENERAL_HABIT_REGISTRY, registry: enc(list([...slots,
            list([text(BENEFIT), list([])]), list([text(COUNT), list([])])])) } });
    const pin = original[name], model = await prepareCharacterModel(b.s);
    const ids = { model: sha(characterModelIdentity(model)), registry: sha(b.s.registry), content: sha(b.s.content),
        parameters: sha(b.s.parameters), initial: sha(b.d.initialState), input: sha(b.d.orderedInputs), seed: [...b.d.runSeed] };
    expect([ids.registry,ids.initial,ids.input,ids.seed]).toEqual([pin.registry,pin.initial,pin.input,Array(32).fill(0)]);
    const body = rows(slots[6]);
    expect([scalar(body[2]),scalar(body[3]),scalar(body[4])]).toEqual([name === 'slow' ? '1/2' : '1/1','10/1','60/1']);
    return { name, model, b, ids, threshold: readQ(body[4]) };
}
type Setup = Awaited<ReturnType<typeof prepare>>;

function witnesses(at: number, traces: readonly V[], fresh: readonly V[]) {
    const sample = fresh.find(v => is(v,461));
    const quant = traces.flatMap(t => rows(f(rec(t,160n),15n))).find(v => is(v,484));
    const delivery = fresh.find(v => is(v,479));
    const projections = traces.flatMap(t => {
        const v = f(rec(t,160n),13n);
        return typeof v !== 'boolean' && v.kind === 'list' ? [...v.items] : [v];
    });
    const coordinates = projections.filter(v => tag(v) === JOINT_APPRAISAL)
        .flatMap(v => rows(rows(v)[4]).map(a => rows(a).map(x =>
            typeof x !== 'boolean' && x.kind === 'rational' ? scalar(x) : key(x))));
    const decisions = fresh.filter(v => is(v,409)).map(v => decision(v,fresh));
    const physical = delivery ? [1n,2n,3n,4n,5n].map(i => scalar(f(rec(delivery,479n),i))) : undefined;
    const native = [31,41,61].includes(at) ? sha(enc(list([...traces,...fresh.filter(v => is(v,409)),
        ...fresh.filter(v => is(v,433))]))) : undefined;
    return { level: quant ? scalar(f(rec(quant,484n),1n)) : undefined, sample: sample && key(sample),
        interval: sample && key(f(rec(sample,461n),5n)), coordinates, physical, decisions, native };
}

type Point = Awaited<ReturnType<typeof inspect>>;
type Packet = { point: Point; save: Uint8Array };
const probes = [31,41,61];
async function inspect(run: Awaited<ReturnType<typeof createCharacterRun>>, bytes: Uint8Array,
    drain: ReturnType<typeof installBands>, inputs: readonly V[], offset: { trace: number; out: number }) {
    // SchedulerSave/132 contains the committed state, future work and both complete logs.
    const s = rec(decode(bytes),132n), at = signed(f(s,4n)), trace = rows(f(s,11n)), outputs = rows(f(s,12n));
    const ts = trace.slice(offset.trace), fresh = outputs.slice(offset.out);
    offset.trace = trace.length;
    offset.out = outputs.length;
    const state = enc(f(s,5n)), costs = await traceCosts(enc(list(ts)));
    if (costs.size !== 1 || !costs.has(at)) throw Error('Unaligned trace instant');
    const digests = { save: sha(bytes), state: sha(state), decisions: sha(run.decisionHistory()),
        trace: sha(enc(f(s,11n))), outputs: sha(enc(f(s,12n))),
        continuation: sha(enc(list(Array.from({length:10},(_,i) => f(s,BigInt(i+1)))))) };
    return { at, digests, pressure: drain(), fields: fields(state), costs: costs.get(at)!,
        outputAdds: fresh.length, ...observeInstant(fresh,inputs,at), ...witnesses(at,ts,fresh),
        records: enc(list([list(ts),list(fresh)])) };
}

function checkPin(p: Point, name: Arm) {
    const pin = original[name], ref = pin.rows.find((r: {t:number}) => r.t === p.at);
    if (ref) {
        expect([p.level,p.interval,p.sample]).toEqual([ref.level,ref.interval,ref.sample]);
        if (probes.includes(p.at)) {
            expect(p.coordinates).toEqual(ref.rows);
            expect(p.decisions.map(d => d.net)).toEqual([ref.net]);
            // M507 appends every outcome through 101, including future ones.
            // Project the frozen window down to this instant for the live check.
            const saved = pin.native.causal.find((v:{t:string}) => Number(v.t) === p.at);
            const originalWindow = new Uint8Array(inflateSync(Buffer.from(saved.deflate,'base64')));
            expect(sha(originalWindow)).toBe(saved.sha256);
            const local = rows(decode(originalWindow)).filter(v => {
                if (!is(v,433)) return true;
                const attempt = rec(f(rec(v,433n),2n),432n), plan = rec(f(attempt,2n),431n);
                const intent = rec(f(plan,2n),425n), d = rec(f(intent,2n),409n);
                return signed(f(d,2n)) === p.at;
            });
            expect(p.native).toBe(sha(enc(list(local))));
        }
    }
    if (p.at === 31 && pin.checkpoint) expect(p.digests.save).toBe(pin.checkpoint);
    if (p.at === 101) expect(p.digests.save).toBe(pin.terminal);
}
const exposed = (p: Omit<Point,"records">) => {
    const { level, sample, interval, physical, fields, actions, diagnostics, speech, costs, outputAdds } = p;
    return { at:p.at, level,sample,interval,physical,fields,actions,diagnostics,speech,costs,outputAdds,
        state: p.digests.state,
        evidence: p.pressure.rows.map(({ path, comparisons, code, pressure, ...row }) => row),
        choices: p.decisions.map(({ odds,net,alignment,...d }) => d) };
};
function oddsAt(p: Pick<Point,"decisions">) { return p.decisions[0]?.odds ?? {}; }
function compare(p: Point, full: Point) {
    const diff = differences(decode(full.records),decode(p.records),p.decisions,full.decisions);
    const odds = distance(oddsAt(full),oddsAt(p));
    return { ...diff, odds, continuation: p.digests.continuation };
}
function checkPoint(p: Point, full: Point, diff: ReturnType<typeof compare>) {
    expect(exposed(p)).toEqual(exposed(full));
    expect(diff.unexpected.slice(0,10)).toEqual([]);
    expect(diff.odds.direction).toBe(true);
    if (diff.changes.length) {
        if (!p.pressure.classifications) {
            expect([32,42,62]).toContain(p.at);
            expect(diff.changes.every(x => x.field.startsWith(JOINT_APPRAISAL))).toBe(true);
        }
        // No learned or identity-related probability drift can pass. All
        // M507 decision probes have single-option Auto arbitration.
        if (diff.odds.max !== '0/1') throw Error('Unexpected competitive choice outside M507 coverage');
    }
    for (const [i,r] of p.pressure.rows.entries()) {
        const prior = full.pressure.rows[i];
        if (r.path !== 'bands') { expect(r.pressure).toEqual(prior.pressure); continue; }
        expect(prior.path).toBe('full');
        expect(q(r.pressure!).compare(zero)).toBe(q(prior.pressure!).compare(zero));
        expect(absolute(q(r.pressure!).subtract(q(prior.pressure!))).compare(Q.of(1n,8n))).toBeLessThanOrEqual(0);
    }
}
type RunReceipt = { name: Arm; mode: Mode; ids: Setup['ids']; path: string; decoder: string; run?: string;
    setup?: ReturnType<ReturnType<typeof installBands>>;
    points: (Omit<Point,'records'> & { diff?: ReturnType<typeof compare> })[] };
const report = { header, controls: controls(), runs: [] as RunReceipt[],
    contrasts: [] as { name: Arm; at: number; odds: ReturnType<typeof distance> }[],
    outcome: 'running', failure: '' };

const prior: typeof report = JSON.parse(gunzipSync(archived));

// Comparison-only correspondence. These projections never enter a run.
// Fast already has a complete full receipt, including every save digest.
// Recover only the recorded private scalar differences from the interrupted
// comparison. Require an exact match to each independently pinned full log.
function reverseWeights(v: V, changes: Delta[], field = ''): V {
    if (typeof v === 'boolean') return v;
    const project = (x: V,k: string) => reverseWeights(x,changes,k);
    if (v.kind === 'rational') {
        const m = changes.find(d => d.field === field && d.to === scalar(v));
        return m ? atom(q(m.from)) : v;
    }
    if (v.kind === 'record') return {...v,fields:new Map([...v.fields].map(([i,x]) =>
        [i,project(x,v.schema.typeId + '.' + i)] as const))};
    if (v.kind === 'map') return {...v,entries:v.entries.map(([k,x]) => [k,project(x,field+'.value')] as const)};
    if (v.kind === 'list' || v.kind === 'set') {
        const label = tag(v);
        return {...v,items:v.items.map((x,i) => project(x,listSlot(label,field,i)))};
    }
    return v;
}

// The pending event is executable. Only reverse the nested joint values in
// its diagnostic attachment. Keep the actual stress status and coordinates,
// event identity, order, subjects, prior state and every other field exact.
function continuationProof(bytes: Uint8Array, baseline: string, changes: Delta[]) {
    const save = rec(decode(bytes),132n);
    const part = Array.from({length:10},(_,i) => f(save,BigInt(i+1)));
    let matches = 0;
    part[6] = list(rows(part[6]).map(event => {
        const e = rec(event,130n), payload = f(e,6n);
        if (tag(payload) !== 'assembled-regulatory-stress/0.1') return event;
        const packet = [...rows(payload)], report = [...rows(packet[4])];
        expect([tag(packet[4]),dataText(report[5]),rows(report[6]).length]).toEqual(
            ['assembled-reappraisal/0.2/appraisal','Unavailable',0]);
        const detail = [...rows(report[7])];
        expect(tag(detail[1])).toBe(JOINT_APPRAISAL);
        detail[1] = reverseWeights(detail[1],changes.filter(d => d.field.startsWith(JOINT_APPRAISAL)));
        report[7] = list(detail);
        packet[4] = list(report);
        matches++;
        return {...e,fields:new Map(e.fields).set(6n,list(packet))};
    }));
    expect(matches).toBe(1);
    const restored = sha(enc(list(part)));
    expect(restored).toBe(baseline);
    return restored;
}

function archivedFast() {
    const prefix = prior.runs[1], fast = prior.runs[0];
    expect(fast.points.at(-1)!.digests.save).toBe(original.fast.terminal);
    expect(prefix.points.at(-1)!.at).toBe(31);
    const changes = prefix.points.at(-1)!.diff!.changes;
    const trace: V[] = [], outputs: V[] = [];
    return (point: Point, i: number) => {
        const ref = fast.points[i];
        if (i < prefix.points.length) expect(point.digests).toEqual(prefix.points[i].digests);
        const fresh = decode(point.records);
        const projected = [31,32,61,62].includes(point.at) ? reverseWeights(fresh,changes) : fresh;
        const pair = rows(projected);
        trace.push(...rows(pair[0]));
        outputs.push(...rows(pair[1]));
        // The original receipt supplies the independent oracle. No candidate
        // observation can create an expectation or replace the full hashes.
        if (point.at >= 31) {
            expect(sha(enc(list(trace)))).toBe(ref.digests.trace);
            expect(sha(enc(list(outputs)))).toBe(ref.digests.outputs);
        } else expect(point.digests.save).toBe(ref.digests.save);
        return {...ref,records:enc(projected)};
    };
}

function retain() {
    const data = gzipSync(JSON.stringify(report), {level:9});
    if (data.length > 5 * 1024 * 1024) throw Error('S5 receipt cap');
    writeFileSync(file,data,{flag:'wx'});
}

async function execute(setup: Setup, mode: Mode, compareTo?: Packet[], resume?: Uint8Array) {
    const { name, ids, b, model, threshold } = setup;
    const path = mode === 'full' ? 'full' : version;
    const drain = installBands(path,threshold);
    const result: RunReceipt = { name,mode,ids,path,decoder:path === 'full' ? '0.186' : decoder,points:[] };
    report.runs.push(result);
    console.log('S5', name, mode);
    const packets: Packet[] = [];
    const fastRef = name === 'fast' && mode === 'candidate' ? archivedFast() : undefined;
    try {
        const run = resume ? await restorePreparedCharacterRun(model,
            { initialState:b.d.initialState, orderedInputs:b.d.orderedInputs, save:resume })
            : await createCharacterRun(model,b.d);
        result.run = sha(run.runIdentity());
        result.setup = drain();
        const inputs = rows(decode(b.d.orderedInputs)).filter(v => typeof v !== 'boolean' && v.kind === 'list');
        const offset = { trace:0, out:0 };
        if (resume) {
            expect(equalBytes(run.save(),resume)).toBe(true);
            const prior = rec(decode(resume),132n);
            expect(signed(f(prior,4n))).toBe(31);
            offset.trace = rows(f(prior,11n)).length;
            offset.out = rows(f(prior,12n)).length;
        }
        for (let i=0; i<64; i++) {
            if (!await run.settleNextInstant()) throw Error('Early termination');
            const save = run.save(), point = await inspect(run,save,drain,inputs,offset);
            const { records,...stored } = point;
            const receipt: RunReceipt['points'][number] = stored;
            result.points.push(receipt);
            packets.push({point,save});
            expect(point.diagnostics.unjoined).toBe(0);
            expect(point.decisions.length).toBeLessThanOrEqual(1);
            if (mode === 'full') checkPin(point,name);
            else {
                if (mode === 'candidate') {
                    const ref = fastRef ? fastRef(point,i) : compareTo![i].point;
                    expect(point.at).toBe(ref.at);
                    receipt.diff = compare(point,ref);
                    if (point.digests.continuation !== ref.digests.continuation)
                        receipt.diff.continuation = continuationProof(save,ref.digests.continuation,receipt.diff.changes);
                    checkPoint(point,ref,receipt.diff);
                } else {
                    const target = compareTo![i];
                    expect(point.at).toBe(target.point.at);
                    expect(equalBytes(save,target.save)).toBe(true);
                    expect(equalBytes(records,target.point.records)).toBe(true);
                    expect(point.digests).toEqual(target.point.digests);
                    expect(point.pressure).toEqual(target.point.pressure);
                }
            }
            if (probes.includes(point.at)) {
                const reads = point.pressure.rows;
                expect(reads.map(r => r.reader)).toEqual(['context','offer','reason']);
                expect(reads.every(r => r.path === (mode === 'full' ? 'full' : 'bands') &&
                    r.event === reads[0].event && r.sample === reads[0].sample && r.pressure === reads[0].pressure)).toBe(true);
                expect(point.coordinates.length).toBeGreaterThan(0);
                expect(point.coordinates.every(r => r[2] === reads[0].pressure)).toBe(true);
                expect(point.decisions).toHaveLength(1);
                console.log(name,mode,point.at,point.level,reads[0].pressure,point.decisions[0].net);
            }
            if (point.at === 101) break;
        }
        expect(packets.at(-1)!.point.at).toBe(101);
        expect(packets.filter(t => probes.includes(t.point.at)).map(t => t.point.at)).toEqual(resume ? [41,61] : probes);
        if (mode === 'full') {
            // Rebuild M507's complete windows only after the run has ended.
            const decoded = packets.map(({point}) => rows(decode(point.records)));
            const outcomes = decoded.flatMap(pair => rows(pair[1]).filter(v => is(v,433)));
            for (const window of original[name].native.causal) {
                const pair = decoded[packets.findIndex(x => x.point.at === Number(window.t))];
                const all = list([...rows(pair[0]), ...rows(pair[1]).filter(v => is(v,409)), ...outcomes]);
                expect(sha(enc(all))).toBe(window.sha256);
            }
        }
        if (compareTo) expect(packets.length).toBe(compareTo.length);
        if (mode === 'candidate' && name === 'fast') {
            const checks = readerChecks(drain);
            Object.assign(report, {readerChecks:checks});
            expect(checks).toEqual(['5/8','5/8','0/1','missing'].map(x => [x,x,x]));
        }
        return packets;
    } finally { vi.restoreAllMocks(); }
}

const pointsOf = (name: Arm, mode: Mode) => report.runs.find(r => r.name === name && r.mode === mode)!.points;
const probe = (name: Arm, mode: Mode, at: number) => pointsOf(name,mode).find(p => p.at === at)!;
function progress(name: Arm, mode: Mode) {
    const samples = [1,...probes].map(at => probe(name,mode,at));
    const changes = (a: string, b: string, dt: number) => {
        const delta = q(b).subtract(q(a));
        return { delta:ratio(delta), perInstant:ratio(delta.divide(Q.of(BigInt(dt)))) };
    };
    return samples.slice(1).map((p,i) => {
        const prev = samples[i], dt = p.at-prev.at;
        return { at:p.at,dt,reserve:changes(prev.level!,p.level!,dt),
            pressure:i ? changes(prev.coordinates[0][2],p.coordinates[0][2],dt) : null };
    });
}
function checkArm(name: Arm) {
    const ord = (m: Mode) => {
        const v = probes.map(t => q(probe(name,m,t).coordinates[0][2]));
        return v.flatMap(x => [zero,...v].map(y => x.compare(y)));
    };
    expect(ord('candidate')).toEqual(ord('full'));
    for (const mode of ['full','candidate'] as const)
        Object.assign(pointsOf(name,mode).find(p => p.at === 101)!,{ intervals:progress(name,mode) });
    if (name === 'fast') return;
    for (const p of pointsOf(name,'full')) {
        const at = p.at, left = probe('fast','full',at), right = probe('fast','candidate',at);
        const b = probe(name,'candidate',at);
        if (!left.decisions.length && !p.decisions.length) continue;
        const odds = distance(oddsAt(left),oddsAt(right),oddsAt(p),oddsAt(b));
        report.contrasts.push({name,at,odds});
        expect(odds.direction).toBe(true);
        if (probes.includes(at)) {
            const order = (x: typeof left, y: typeof left) => q(x.coordinates[0][2]).compare(q(y.coordinates[0][2]));
            expect(order(right,b)).toBe(order(left,p));
            if (at === 41 && name === 'no-delivery')
                expect(right.decisions[0].net).not.toEqual(b.decisions[0].net);
        }
    }
}
function audit() {
    expect(report.runs.map(r => [r.name,r.mode])).toEqual([
        ['fast','slow','no-delivery'].flatMap(name => [[name,'full'],[name,'candidate']]),
        [['fast','restore']]
    ].flat());
    for (const r of report.runs) {
        expect(r.path).toBe(r.mode === 'full' ? 'full' : version);
        expect(r.run).toBe(report.runs.find(f => f.name === r.name)!.run);
        expect(r.points.at(-1)!.at).toBe(101);
        for (const p of r.points) {
            const control = probe(r.name,'full',p.at);
            if (r.mode === 'full') {
                if (p.at === 101) expect(p.digests.save).toBe(original[r.name].terminal);
            } else if (r.mode === 'candidate') {
                expect(exposed(p)).toEqual(exposed(control));
                expect(p.diff!.continuation).toBe(control.digests.continuation);
                expect(p.diff!.unexpected).toEqual([]);
                expect(p.diff!.odds).toEqual(distance(oddsAt(control),oddsAt(p)));
                if (probes.includes(p.at)) expect(p.pressure.classifications).toBe(3);
            } else expect(p.digests).toEqual(probe('fast','candidate',p.at).digests);
        }
    }
}

if (collect) {
    if (existsSync(file)) throw Error('Existing S5 evidence');
    expect(header.archived).toBe('4dfa7990dda00975fc50d7b09318355f423dc2ccc94857084de796ea8a53e1c8');
    expect(prior.header.sources.filter(a => a[0] !== sources[1])).toEqual(header.sources.filter(a => a[0] !== sources[1]));
    report.runs.push(prior.runs[0]);
    let fast: Packet[], first: Setup;
    const start = Date.now();
    // Serial checks, one bounded job. Do not spend another arm after failure.
    for (const name of ['fast','slow','no-delivery','continuation'] as const) {
        it('S5 collects ' + name, async () => {
            if (report.failure) throw Error('S5 stopped');
            try {
                if (Date.now()-start > 970000) throw Error('Verification budget');
                if (name === 'continuation') {
                    // Prior candidate stopped at 31. Its exact repeated prefix
                    // supplies the identical save, then restore tests the rest.
                    await execute(first,'restore',fast.filter(x => x.point.at > 31),fast.find(x => x.point.at === 31)!.save);
                    audit();
                    report.outcome = 'local comparison complete';
                    retain();
                } else {
                    const setup = await prepare(name);
                    const full = name === 'fast' ? undefined : await execute(setup,'full');
                    const candidate = await execute(setup,'candidate',full);
                    if (name === 'fast') { first = setup; fast = candidate; }
                    checkArm(name);
                }
            } catch (error) {
                report.failure = String(error).slice(0,1800);
                report.outcome = 'stopped';
                retain();
                throw error;
            }
        },580000);
    }
} else {
    it('S5 preserves the local comparison and source pins', () => {
        const saved = JSON.parse(gunzipSync(readFileSync(file)));
        expect(saved.header).toEqual(header);
        expect(saved.controls).toEqual(report.controls);
        expect(saved.outcome).toBe('local comparison complete');
        Object.assign(report,saved);
        audit();
    });
}
