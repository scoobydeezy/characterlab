import { vi } from 'vitest';
import { list, set, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { dataField as field, dataItems, dataKey, dataText, dataUnsigned } from '../../campaign2/canonicalData';
import { readQ } from '../../campaign2/cognitiveMath';
import { cognitiveRecord as record, receivingRecord as rec } from '../../assembled/codecs';
import * as need from '../../assembled/need';
import * as relief from '../../assembled/relief';
import * as reward from '../../assembled/actionReward';
import * as reasons from '../../assembled/reasons';
import { observeInstant } from './reductionObservation';

const items = (v: V) => dataItems(v, 'list');
function quantity(v: V) {
    const q = readQ(v);
    return q.numerator + '/' + q.denominator;
}
function options(value: V) {
    return items(field(rec(value, 398n), 3n)).map(v => {
        const option = rec(v, 397n);
        return { candidate: dataKey(field(option, 1n)), origins: dataItems(field(option, 2n), 'set').map(dataKey) };
    });
}
const source = (signal: V) => rec(field(rec(signal, 402n), 1n), 401n);
const role = (signal: V) => Number(dataUnsigned(field(source(signal), 3n)));
function description(row: V) {
    const [label, motive, signal] = items(row), s = source(signal);
    if (typeof motive === 'boolean' || motive.kind !== 'typedIdentifier') throw Error('Missing motive');
    return { label: dataText(label), motive: dataText(motive.payload), role: role(signal),
        strength: quantity(field(rec(signal, 402n), 2n)), candidate: dataKey(field(s, 1n)),
        referent: dataKey(field(s, 2n)) };
}

// A2 only. Originals below are local reader comparisons with the current inputs,
// never substitutes for the pinned intact trajectory. No state or dice writes.
export function installMotivationAblation() {
    const uses: { op: string; from: unknown; to: unknown; inputs?: unknown }[] = [];
    const { needCandidates } = need;
    vi.spyOn(need, 'needCandidates').mockImplementation((...args) => {
        const before = needCandidates(...args), report = items(before.report);
        uses.push({ op: 'need', inputs: { responses: args[2].length, status: dataText(report[2]),
            pressure: dataText(report[2]) === 'Unavailable' ? null : quantity(report[3]) },
            from: options(before.output), to: options(args[0]) });
        return { ...before, output: args[0] };
    });
    const { createRelief } = relief;
    vi.spyOn(relief, 'createRelief').mockImplementation((...args) => {
        const full = createRelief(...args);
        return { ...full, candidates(event, input) {
            const before = full.candidates(event, input);
            uses.push({ op: 'relief', inputs: { eligible: items(before.report)[2] },
                from: options(before.output), to: options(input) });
            return { ...before, output: input };
        } };
    });

    // The empty task-motive list is the native absent-demand case. Keep the
    // workspace and routes, including parallel origins for the same action.
    // Restore the original motive context for downstream signal production.
    const { actionRewardCandidates } = reward;
    vi.spyOn(reward, 'actionRewardCandidates').mockImplementation((...args) => {
        const before = actionRewardCandidates(...args);
        const c = rec(args[4], 398n), motive = rec(field(c, 2n), 394n);
        const empty = record(394, [field(motive, 1n), field(motive, 2n), list([])]);
        args[4] = record(398, [field(c, 1n), empty, field(c, 3n)]);
        const after = actionRewardCandidates(...args), a = rec(after.output, 398n);
        const demand = (result: typeof before) => quantity(items(result.report)[2]);
        uses.push({ op: 'demand', inputs: items(field(motive, 3n)).map(v =>
            [dataKey(field(rec(v, 393n), 1n)), quantity(field(rec(v, 393n), 2n))]),
            from: { demand: demand(before), options: options(before.output) },
            to: { demand: demand(after), options: options(after.output) } });
        return { ...after, output: record(398, [field(a, 1n), motive, field(a, 3n)]) };
    });

    // Raw 403/4 carries both the unique signal sets and the descriptions.
    // Keep them consistent. Standing, situation and context reach the same
    // compiler and must never create active reasons without a base.
    const { compileDescribedReasons } = reasons;
    vi.spyOn(reasons, 'compileDescribedReasons').mockImplementation((value, ...args) => {
        const raw = rec(value, 403n);
        if (raw.schema.schemaVersion !== 4n) throw Error('Expected Need receiving');
        const before = compileDescribedReasons(value, ...args);
        const signals = (n: bigint) => set(dataItems(field(raw, n), 'set').filter(v => role(v) !== 1));
        const rows = (n: bigint) => items(field(raw, n));
        const keep = (n: bigint) => list(rows(n).filter(v => role(items(v)[2]) !== 1));
        const filtered = record(403, [field(raw, 1n), field(raw, 2n), signals(3n), field(raw, 4n),
            signals(5n), keep(6n), keep(7n)], 4);
        const after = compileDescribedReasons(filtered, ...args);
        if (after.nuclei.length) throw Error('Modifier activated without motive');
        const inputs = [...rows(6n), ...rows(7n)].map(description);
        uses.push({ op: 'reasons', inputs, from: { bases: inputs.filter(d => d.role === 1).length,
            active: before.nuclei.length }, to: { bases: 0, active: after.nuclei.length } });
        return after;
    });

    return (...args: Parameters<typeof observeInstant>) => {
        const observation = observeInstant(...args);
        const decisions = args[0].filter(v => typeof v !== 'boolean' && v.kind === 'record' && v.schema.typeId === 409n);
        if (decisions.length !== uses.filter(u => u.op === 'reasons').length || decisions.length > 1)
            throw Error('Unjoined reason interception');
        for (const decision of decisions) {
            const d = rec(decision, 409n), context = rec(field(d, 3n), 408n);
            const available = options(field(rec(field(context, 2n), 403n), 2n));
            const status = dataUnsigned(field(rec(field(d, 4n), 419n), 1n));
            if (status !== (available.length ? 2n : 1n)) throw Error('Unexpected arbitration result');
            uses.push({ op: 'arbitration', from: available, to: available.length ? 'noActiveReason' : 'noOptions' });
        }
        return { ...observation, uses: uses.splice(0) };
    };
}
