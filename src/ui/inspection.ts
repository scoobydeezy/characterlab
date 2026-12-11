/** UI inspection/1: presentation semantics, never the full acceptance contract.
 * Values and declared semantic keys come from each engine adapter. Storage paths,
 * diagnostics and timing are optional simulator details, excluded from equivalence.
 */
import type { Frame } from './view';
export type SemanticField = {
    key: string;
    group: string;
    label: string;
    value: string;
    status: 'known' | 'unknown' | 'unavailable' | 'unsupported';
};
export type ScheduledInput = {
    at: number;
    phase: string;
    kind: string;
    detail: string;
};
export type StateLeaf = {
    path: string;
    family: string;
    label: string;
    value: string;
    hash: string;
    bytes: number;
};
export type Draw = {
    algorithm?:string;
    key: string;
    address: string;
    purpose: string;
    result: string;
    span: string;
};
export type TraceGroup = {
    name: string;
    phase: string;
    count: number;
    reads: number;
    writes: number;
    output: string;
};
export type CheckpointInspection = {
    version: 'inspection/1';
    fields: SemanticField[];
    stateLayout: string;
    state: StateLeaf[];
    draws: Draw[];
    trace: TraceGroup[];
    stateBytes: number;
    outputBytes: number;
    traceBytes: number;
    cost?: {
        settleMs: number;
        projectMs: number;
    };
};
export type InspectionRun = {
    label: string;
    implementation: string;
    frames: Frame[];
    schedule: ScheduledInput[];
    seed?: string;
    sourceKey?: string;
};
export type Snapshot = {
    clock: bigint;
    state: Uint8Array;
    outputs: Uint8Array;
    trace: Uint8Array;
};
export interface RunPort {
    settleNextInstant(): Promise<boolean>;
    snapshot(): Snapshot;
    decisionHistory(): Uint8Array;
    save(): Uint8Array;
    runIdentity(): Uint8Array;
    diagnostic(): Uint8Array | undefined;
}
export interface EngineAdapter {
    prepare(source: unknown): Promise<unknown>;
    create(model: unknown, input: unknown): Promise<RunPort>;
    restore(source: unknown, input: unknown): Promise<RunPort>;
    modelIdentity(model: unknown): Uint8Array;
    project(snapshot: Snapshot, history: Uint8Array, source: unknown, context?: unknown): Promise<Frame>;
    schedule(inputs: Uint8Array): ScheduledInput[];
}
export type Difference = {
    at: number;
    key: string;
    group: string;
    label: string;
    a: string;
    b: string;
    status: 'different' | 'missing' | 'unsupported';
};
export function compareInspection(a: InspectionRun, b: InspectionRun) {
    const rows: Difference[] = [];
    let matched = 0;
    const times = [...new Set([...a.frames, ...b.frames].map(f => f.at))].sort((a, b) => a - b);
    for (const at of times) {
        const af = a.frames.find(f => f.at === at), bf = b.frames.find(f => f.at === at);
        if (!af || !bf) {
            rows.push({ at, key: 'checkpoint', group: 'Coverage', label: 'Checkpoint', a: af ? 'Present' : 'Missing', b: bf ? 'Present' : 'Missing', status: 'missing' });
            continue;
        }
        const x = af.inspection, y = bf.inspection;
        if (!x || !y || x.version !== y.version) {
            rows.push({ at, key: 'projection', group: 'Coverage', label: 'Projection contract', a: x?.version ?? 'Unsupported', b: y?.version ?? 'Unsupported', status: 'unsupported' });
            continue;
        }
        if (new Set(x.fields.map(f => f.key)).size !== x.fields.length || new Set(y.fields.map(f => f.key)).size !== y.fields.length) {
            rows.push({ at, key: 'keys', group: 'Coverage', label: 'Ambiguous semantic keys', a: 'Unalignable', b: 'Unalignable', status: 'unsupported' });
            continue;
        }
        if(!x.fields.length&&!y.fields.length){rows.push({at,key:'fields',group:'Coverage',label:'Semantic fields',a:'None mapped',b:'None mapped',status:'unsupported'});continue;}
        for (const key of new Set([...x.fields, ...y.fields].map(f => f.key))) {
            const l = x.fields.find(f => f.key === key), r = y.fields.find(f => f.key === key), f = l ?? r!;
            const status = !l || !r ? 'missing' : l.status === 'unsupported' || r.status === 'unsupported' ? 'unsupported' : l.value !== r.value || l.status !== r.status ? 'different' : undefined;
            if (status)
                rows.push({ at, key, group: f.group, label: f.label, a: l ? l.status + ': ' + l.value : 'Not mapped', b: r ? r.status + ': ' + r.value : 'Not mapped', status });
            else
                matched++;
        }
    }
    return { rows, matched, first: rows[0], complete: times.length > 0 && matched > 0 && !rows.length };
}
export function pairedDraws(a: InspectionRun, b: InspectionRun, at: number) {
    const x = a.frames.find(f => f.at === at)?.inspection?.draws ?? [], y = b.frames.find(f => f.at === at)?.inspection?.draws ?? [];
    if (!a.seed || a.seed !== b.seed)
        return { matched: 0, totalA: x.length, totalB: y.length, status: 'Seed identity differs or is unavailable' };
    if(new Set(x.map(d=>d.key)).size!==x.length||new Set(y.map(d=>d.key)).size!==y.length)return {matched:0,totalA:x.length,totalB:y.length,status:'Duplicate draw keys cannot be aligned'};
    if([...x,...y].some(d=>!d.algorithm))return {matched:0,totalA:x.length,totalB:y.length,status:'Random algorithm identity unavailable'};
    const matches = x.filter(d => y.some(e => d.algorithm===e.algorithm && d.key === e.key && d.purpose===e.purpose && d.span === e.span && d.result === e.result));
    return { matched: matches.length, totalA: x.length, totalB: y.length, status: !x.length && !y.length ? 'No draws at this instant' : matches.length === x.length && matches.length === y.length ? 'All recorded draws paired' : matches.length ? 'Partial pairing' : 'No verified shared draws' };
}

/** Chart conversion only; exact values remain in tables. Unknown is never zero. */
export function numericValue(value:string):number|undefined{
 if(!/^[+-]?\d+(?:\.\d+)?(?:\/[+-]?\d+)?$/.test(value))return undefined;
 const [n,d=1]=value.split('/').map(Number),x=n/d;return Number.isFinite(x)?x:undefined;
}
export function chartPoints(run:InspectionRun,key:string,times?:number[]){return (times??run.frames.map(f=>f.at)).map(at=>{
 const i=run.frames.find(f=>f.at===at)?.inspection;let exact:string|undefined;
 if(key==='cost/settle')exact=i?.cost?String(i.cost.settleMs):undefined;
 else if(key==='cost/project')exact=i?.cost?String(i.cost.projectMs):undefined;
 else if(key==='size/state')exact=i?String(i.stateBytes):undefined;
 else if(key==='size/records')exact=i?String(i.state.length):undefined;
 else {const v=i?.fields.find(v=>v.key===key);if(v?.status==='known')exact=v.value;}
 return {at,exact,value:exact===undefined?undefined:numericValue(exact)};
});}
