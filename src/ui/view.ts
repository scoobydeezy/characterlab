import type { CheckpointInspection } from './inspection';
import { projectResponses, type Response } from './explanation';
import { projectMetrics, type Metric } from './metrics';
import { decodeCognitive as decode, receivingRecord as rec } from '../assembled/codecs';
import { dataItems as items, dataField as f, dataKey as key, dataUnsigned as uint } from '../campaign2/canonicalData';
import { readQ } from '../campaign2/cognitiveMath';
import { restoreAuthoritativeState } from '../substrate/state';
import type { CanonicalValue } from '../substrate/canonicalEncoding';
import type { ExactRational } from '../substrate/exactMath';
import { personPath, personHistory, personMean } from '../assembled/social';
import { relationshipPath, relationshipHistory, relationshipFold } from '../assembled/relationship';
import { labelsFor, type ProjectionContext } from './scenario';
export type Ratio = {
    exact: string;
    value: number;
};
const ratio = (q: ExactRational): Ratio => ({ exact: q.numerator + '/' + q.denominator, value: Number(q.numerator) / Number(q.denominator) });
const time = (v: CanonicalValue) => { if (typeof v === 'boolean' || v.kind !== 'signed')
    throw Error('Expected committed time'); return Number(v.value); };
export type Evidence = {
    id: string;
    at: number;
    kind: 'observation' | 'interaction';
    text: string;
    receipt: string;
};
/** Only explicit observation provenance; other atom kinds are not guessed. */
export function observationReferences(basis: CanonicalValue): string[] {
    if (typeof basis === 'boolean' || basis.kind !== 'map')
        return [];
    const refs: string[] = [];
    for (const [atom] of basis.entries) {
        if (typeof atom === 'boolean' || atom.kind !== 'record' || atom.schema.typeId !== 399n || atom.schema.schemaVersion !== 1n || uint(f(atom, 1n)) !== 1n)
            continue;
        const source = f(atom, 2n);
        if (typeof source === 'boolean' || source.kind !== 'record' || source.schema.typeId !== 237n || source.schema.schemaVersion !== 1n || uint(f(source, 1n)) !== 1n)
            continue;
        refs.push(key(f(source, 2n)));
    }
    return [...new Set(refs)];
}
export type Reason = {
    actionId: string;
    taskId: string;
    evidenceRefs: string[];
    action: string;
    task: string;
    role: string;
    strength: Ratio;
    evidence: number;
    sourceId: string;
    basisTypes?: string[];
};
export type Decision = {
    chosenId: string;
    at: number;
    id: string;
    chosen: string;
    mode: string;
    options: {
        actionId: string;
        action: string;
        probability: Ratio;
    }[];
    reasons: Reason[];
    observedOutcomes: number;
};
export type Frame = {
    inspection?: CheckpointInspection;
    personMapped?: boolean;
    responses?: Response[];
    metrics?: Metric[];
    evidence: Evidence[];
    at: number;
    events: {
        id: string;
        text: string;
        kind: 'observation' | 'interaction';
    }[];
    estimate: Ratio | null;
    reports: number;
    cooperations: number;
    decisions: Decision[];
};
export function projectFrame(snapshot: {
    clock: bigint;
    state: Uint8Array;
    outputs?: Uint8Array;
}, history: Uint8Array, s: ProjectionContext): Frame {
    const at = Number(snapshot.clock), state = restoreAuthoritativeState(decode(snapshot.state)), { holder, person } = s.bindings, { label } = labelsFor(s);
    const belief = holder && person ? state.read(personPath(holder, person)).value : undefined, relationship = holder && person ? state.read(relationshipPath(holder, person)).value : undefined;
    const mean = personMean(belief), evidence: Evidence[] = [];
    for (const observation of personHistory(belief)) {
        const a = items(observation, 'list'), claim = items(a[6], 'list');
        if (claim.length)
            evidence.push({ id: key(a[0]), at: time(a[3]), kind: 'observation', receipt: 'Source kind ' + uint(a[4]) + ', receipt ' + uint(a[5]), text: claim[0] === true ? 'Received favorable evidence about the familiar person.' : 'Received unfavorable evidence about the familiar person.' });
    }
    for (const observation of relationshipHistory(relationship)) {
        const a = items(observation, 'list');
        evidence.push({ id: key(a[0]), at: time(a[3]), kind: 'interaction', receipt: 'Owned encounter record', text: uint(a[6]) === 1n ? 'Personally experienced cooperation with the familiar person.' : 'Personally experienced a breach with the familiar person.' });
    }
    const events = evidence.filter(e => e.at === at).map(({ id, kind, text }) => ({ id, kind, text }));
    const decisions = items(items(decode(history), 'list')[1], 'list').filter(v => time(items(v, 'list')[1]) === at).map(v => {
        const row = items(v, 'list'), e = items(row[3], 'list'), action = (candidate: CanonicalValue) => label(f(rec(candidate, 395n), 2n));
        return { at, id: key(row[0]), chosenId: key(f(rec(e[1], 395n), 2n)), chosen: action(e[1]), mode: ['', 'Automatic', 'Quiet roll', 'Visible roll'][Number(uint(e[10]))] ?? 'Recorded choice',
            options: items(e[4], 'list').map(p => { const a = items(p, 'list'); return { actionId: key(f(rec(a[0], 395n), 2n)), action: action(a[0]), probability: ratio(readQ(a[1])) }; }),
            reasons: items(e[2], 'list').map(v => {
                const a = items(v, 'list'), source = rec(a[0], 401n), basis = f(rec(a[2], 400n), 1n);
                return { actionId: key(f(rec(f(source, 1n), 395n), 2n)), taskId: key(f(source, 2n)), evidenceRefs: observationReferences(basis), action: action(f(source, 1n)), task: label(f(source, 2n)), role: ({ 1: 'Base', 2: 'Situation', 3: 'Standing', 4: 'Context' } as Record<number, string>)[Number(uint(f(source, 3n)))] ?? 'Other', strength: ratio(readQ(a[1])), evidence: typeof basis !== 'boolean' && basis.kind === 'map' ? basis.entries.length : 0, sourceId: key(a[0]), basisTypes: typeof basis !== 'boolean' && basis.kind === 'map' ? [...new Set(basis.entries.map(([v]) => typeof v !== 'boolean' && v.kind === 'record' ? v.schema.name + ' (' + v.schema.typeId + '/' + v.schema.schemaVersion + ')' : 'Unmapped source'))] : [] };
            }), observedOutcomes: items(row[4], 'list').length };
    });
    return { personMapped: !!(holder && person), responses: projectResponses(snapshot.outputs, at, s), metrics: holder ? projectMetrics(state, { source: s.source, bindings: { holder } }, snapshot.clock, snapshot.outputs) : [], at, evidence, events, estimate: mean ? ratio(mean) : null, reports: personHistory(belief).length, cooperations: Number(relationshipFold(relationship).count), decisions };
}
/** Exact source equality, never labels, positions or evidence-count inference. */
export function consumersOf(e: Evidence, decisions: Decision[]) {
    return decisions.flatMap(d => d.reasons.filter(r => r.evidenceRefs.includes(e.id)).map(reason => ({ decision: d, reason })));
}
