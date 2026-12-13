import { vi } from 'vitest';
import * as rel from '../../assembled/relationship';
import * as execution from '../../assembled/relationshipExecution';
import { dataItems, dataKey as key } from '../../campaign2/canonicalData';
import type { CanonicalValue as V } from '../../substrate/canonicalEncoding';
import type { ExactRational as Q } from '../../substrate/exactMath';

export const version = 'characterlab/relationshipRead/1';
export const decoder = 'relationshipReadDecoder/1';
type Inputs = Parameters<typeof rel.relationshipIncidents>;
type Incidents = ReturnType<typeof rel.relationshipIncidents>;
type Valence = ReturnType<typeof rel.relationshipValence>;
const ratio = (value?: Q) => value ? value.numerator + '/' + value.denominator : 'unknown';
const same = (a: readonly V[], b: readonly V[]) => a === b || (!a.length && !b.length);
export function sameInputs([own, person, cue]: Inputs, current: Inputs) {
    return same(own, current[0]) && same(person, current[1]) && cue === current[2];
}

type Group = {
    target: string; at: number; lenses: string[]; trust: string; comfort: string;
    own: number; person: number; valenceCalls: number; incidentCalls: number;
    valenceHits: number; incidentHits: number; mismatches: number;
};
type Scope = { inputs: Inputs; row: Group; incidents?: Incidents; valence?: Valence };
type Bindings = Parameters<typeof execution.createRelationshipExecution>[1]['bindings'];

export function installRelationshipRead() {
    const { createRelationshipExecution } = execution;
    const { relationshipDimensions, relationshipIncidents, relationshipValence } = rel;
    const reports: Group[] = [];
    let frame: { at: number; bindings: Bindings; index: number; group?: Scope } | undefined;
    vi.spyOn(rel, 'relationshipDimensions').mockImplementation((...inputs) => {
        const result = relationshipDimensions(...inputs);
        if (!frame) return result;
        const binding = frame.bindings[frame.index++];
        const row: Group = { target: key(binding.target), at: frame.at, lenses: binding.lenses.map(l => l.lens),
            trust: ratio(result.values.trust), comfort: ratio(result.values.comfort),
            own: inputs[0].length, person: inputs[1].length, valenceCalls: 0, incidentCalls: 0,
            valenceHits: 0, incidentHits: 0, mismatches: 0 };
        // Each binding opens a fresh group even when two people have no history.
        frame.group = { inputs, row };
        reports.push(row);
        return result;
    });
    vi.spyOn(rel, 'relationshipIncidents').mockImplementation((...inputs) => {
        const group = frame?.group;
        if (!group) return relationshipIncidents(...inputs);
        const { row } = group;
        row.incidentCalls++;
        if (!row.lenses.length) return relationshipIncidents(...inputs);
        if (!sameInputs(group.inputs, inputs)) {
            row.mismatches++;
            return relationshipIncidents(...inputs);
        }
        if (group.incidents) row.incidentHits++;
        return group.incidents ??= relationshipIncidents(...inputs);
    });
    vi.spyOn(rel, 'relationshipValence').mockImplementation(own => {
        const group = frame?.group;
        if (!group) return relationshipValence(own);
        const { row } = group;
        row.valenceCalls++;
        if (!row.lenses.length) return relationshipValence(own);
        if (!same(group.inputs[0], own)) {
            row.mismatches++;
            return relationshipValence(own);
        }
        if (group.valence) row.valenceHits++;
        return group.valence ??= relationshipValence(own);
    });
    vi.spyOn(execution, 'createRelationshipExecution').mockImplementation((...args) => {
        const full = createRelationshipExecution(...args), settings = args[1];
        if (!settings.multiple || !settings.valence) return full;
        return { ...full, raw(...input) {
            if (frame || input[0].phase !== 80n) throw Error('E8 scope');
            const start = reports.length;
            frame = { at: Number(input[0].dueAt), bindings: settings.bindings, index: 0 };
            try {
                const result = full.raw(...input);
                const emitted = dataItems(result.report, 'list').slice(1);
                if (frame.index !== emitted.length || emitted.length !== settings.bindings.length ||
                    emitted.some((v, i) => key(dataItems(v, 'list')[2]) !== reports[start + i].target))
                    throw Error('E8 target mismatch');
                return result;
            } finally { frame = undefined; }
        } };
    });
    return () => reports.splice(0);
}
