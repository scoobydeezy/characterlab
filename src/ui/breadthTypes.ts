import type { Frame } from './view';
import type { ScheduledInput } from './inspection';
export type Arm = {
    label: string;
    source: Record<string, string>;
    input: Record<'initialState' | 'orderedInputs' | 'runSeed', string>;
};
export type BreadthCase = {
    id: string;
    title: string;
    description: string;
    families: number[];
    provenance: string;
    endpoint: number;
    watch: string[];
    arms: [
        Arm,
        Arm
    ];
};
export type BreadthManifest = {
    format: 'characterlab-breadth/1';
    sourceRevision: string;
    cases: BreadthCase[];
    blobs: Record<string, string>;
};
export type Sample = {
    at: number;
    state: string;
    outputs: string;
    trace: string;
    decisions: string;
};
export type Reading = {
    label: string;
    value: string;
};
export type BreadthResult = {
    caseId: string;
    arm: number;
    label: string;
    model: string;
    run: string;
    checkpoints: Sample[];
    save: string;
    readings: Reading[];
    signals: {
        name: string;
        count: number;
        last: string;
    }[];
    elapsedMs: number;
    frames?: Frame[];
    schedule?: ScheduledInput[];
    seed?: string;
};
export type BreadthBaseline = {
    format: 'characterlab-breadth-baseline/1';
    manifest: string;
    results: BreadthResult[];
};
