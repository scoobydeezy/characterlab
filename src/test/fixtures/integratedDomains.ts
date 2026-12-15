import { vi } from 'vitest';
import { select, version as base } from './integrated';
import * as stress from '../../assembled/regulatoryStress';
import * as familiarity from '../../assembled/familiarity';
import * as recollection from '../../assembled/recollection';
import { MEMORY_FORMATION } from '../../assembled/memory';
import { dataField, dataItems, dataKey, dataRecord, dataUnsigned } from '../../campaign2/canonicalData';
import { signed, text, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import * as C1 from './decayGap';
import * as D2 from './boundTier';
import * as S16 from './reasonHistory';
import * as H5 from './forgetting';
import * as H8 from './episodeSelection';

export const version = 'characterlab/integratedDomains/1', decoder = 'integratedDomainsDecoder/1';
export const additions = [C1,D2,S16,H5,H8].map(x => [x.version, x.decoder]);
export { bindGoals, demote, resume } from './boundTier';

// Continuations start from an authenticated tier packet. The scheduler
// receives the same fully promoted bytes as an uninterrupted character.
export function wake(config: Parameters<typeof D2.resume>[0], run: string,
    packet: Parameters<typeof D2.resume>[2], at: bigint) {
    const dormant = D2.resume(config, run, packet);
    return { gate: dormant.gate, ...dormant.promote(at) };
}

// Offline only. Never re-enter live reason compilation from an archive.
export function reasons(save: Uint8Array, law: S16.Law) {
    const entry = S16.writeArchive(save, law);
    const { restored, work } = S16.readArchive(entry.archive, law);
    return { restored, work: { path: entry.work.path, removed: entry.work.copies, ...work } };
}

// Only the empty, single holder, appearance-only event budget with no
// protection and at most one formation per settled instant is eligible.
export type Appearance = { capacity: number; empty: true; exclusive: true; protected: false };
function appearances(scope: Appearance) {
    if (!scope.empty || !scope.exclusive || scope.protected) throw Error('H5 admission');
    const m = H5.empty(scope.capacity);
    const derive = familiarity.deriveFamiliarity;
    let answering = false, answer: ReturnType<typeof H5.recall> | undefined;
    let consumed = false;
    vi.spyOn(familiarity, 'deriveFamiliarity').mockImplementation((percept, prior) => {
        if (answering) return derive(percept, prior);
        if (answer) throw Error('H5 duplicate observation');
        answering = true;
        try {
            answer = H5.recall(m, percept);
            return answer.familiarity;
        } finally { answering = false; }
    });
    vi.spyOn(recollection, 'recollectAppearance').mockImplementation(report => {
        if (!answer || consumed || dataKey(report) !== dataKey(answer.familiarity)) throw Error('H5 binding');
        consumed = true;
        return answer.report;
    });
    return (trace: readonly V[], at: bigint) => {
        const events = new Map<string,V>();
        for (const t of trace) {
            const e = dataRecord(dataField(dataRecord(t,160n),4n),130n);
            if (dataKey(dataField(e,5n)) !== dataKey(MEMORY_FORMATION)) continue;
            const payload = dataField(e,6n);
            if (typeof payload === 'boolean' || payload.kind !== 'list' || !payload.items.length ||
                dataKey(dataItems(payload,'list')[0]) !== dataKey(text(familiarity.APPEARANCE_EPISODE))) continue;
            const id = dataKey(dataField(e,1n));
            if (dataUnsigned(dataField(e,3n)) !== 140n || dataKey(dataField(e,2n)) !== dataKey(signed(at)) ||
                events.has(id) && dataKey(events.get(id)!) !== dataKey(payload)) throw Error('H5 formation');
            events.set(id, payload);
        }
        if (events.size > 1 || !!answer !== consumed) throw Error('H5 incomplete handoff');
        const reads = Number(consumed);
        answer = undefined;
        consumed = false;
        return { reads, update: events.size ? H5.form(m, [...events.values()][0], at) : undefined };
    };
}

// Attach only after the sensor is bound. Longer unprofiled observations
// use C1. The existing S3 or full reader handles all other calls.
function elapsed() {
    const sensor = vi.mocked(stress.stressTransition);
    const work: { gap: number; rounds: number; spans: number; audit: number }[] = [];
    if (vi.isMockFunction(sensor)) {
        const fallback = sensor.getMockImplementation()!;
        sensor.mockImplementation((prior, at, threat, law) => {
            const p = stress.stressAnchor(prior);
            if (p.satiation !== undefined || threat !== undefined || law.profile || at > 1000000n || at <= p.at + 1n)
                return fallback(prior, at, threat, law);
            const gap = Number(at - p.at), quant: V[] = [];
            const result = C1.advance(p.level, law.baseline, law.decay, gap,
                b => C1.quantization(b, law.baseline, law.decay, quant));
            work.push({ gap, rounds: result.rounds, spans: result.spans, audit: quant.length });
            return { value: stress.stressValue(at, result.level), quant, terms: [], dose: 0n, threat: undefined };
        });
    }
    return () => work.splice(0);
}

export function integrate(mode: typeof version, horizon: number, scope?: Appearance) {
    if (mode !== version) throw Error('Integrated domain');
    const reader = select(base, horizon);
    const publish = scope && appearances(scope);
    return {
        ...reader,
        // The live prefix of a restored tier is reconstructed by I1.
        // H5 starts empty and can only attach to a fresh admitted run.
        begin() {
            if (publish && reader.journal.blocks.length) throw Error('H5 requires a fresh start');
            const gaps = elapsed();
            let cursor = reader.journal.blocks.length;
            return () => {
                const work = reader.drain(), changes = [];
                for (; publish && cursor < reader.journal.blocks.length; cursor++) {
                    const t = reader.journal.costs[cursor];
                    changes.push(publish(reader.journal.blocks[cursor].trace, BigInt(t.at)));
                }
                return { work, gaps: gaps(), changes };
            };
        }
    };
}
