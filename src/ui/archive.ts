import type { InspectionRun, ScheduledInput } from './inspection';
import { runOptions, type RunOptions } from './runOptions';
import { defaultProfile } from './profile';
import { freezeSetup, FULL_IMPLEMENTATION, presetName, situationName, type Setup } from './setup';
import type { Frame } from './view';
export type RunRecord = {
    schedule?: ScheduledInput[];
    seedIdentity?: string;
    checkpointCosts?: {
        at: number;
        settleMs: number;
        projectMs: number;
    }[];
    options?: RunOptions;
    exhausted?: boolean;
    setup: Setup;
    frames: Frame[];
    fingerprint: string;
    save: string;
    measurement?: {
        prepare: number;
        settle: number;
        project: number;
        total: number;
    };
};
export type SavedRun = {
    options?: RunOptions;
    setup: Setup;
    save: string;
};
export type Experiment = {
    format: 'characterlab-experiment/5';
    scene: 'character-studio/3';
    current: SavedRun;
    pinned?: SavedRun;
};
export const MAX_ARCHIVE_BYTES = 64 * 1024 * 1024;
export function toBase64(bytes: Uint8Array) { let s = ''; for (let i = 0; i < bytes.length; i += 8192)
    s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s); }
function object(v: unknown, required: string[], optional: string[] = []): Record<string, unknown> {
    if (!v || typeof v !== 'object' || Array.isArray(v))
        throw Error('Expected an experiment object.');
    const r = v as Record<string, unknown>;
    if (required.some(k => !Object.hasOwn(r, k)) || Object.keys(r).some(k => !required.includes(k) && !optional.includes(k)))
        throw Error('Unrecognized or missing experiment fields.');
    return r;
}
function saved(v: unknown, version = 3): SavedRun {
    const r = object(v, ['setup', 'save', ...(version >= 4 ? ['options'] : [])]), s = object(r.setup, ['reserve', 'workspace', 'importanceA', 'importanceB', 'reportsVisible', 'history', ...(version === 1 ? [] : ['implementation', 'situation']), ...(version >= 3 ? ['profile'] : [])], version>=5?['legacyTasks','taskEdits']:[]);
    if (['reserve', 'workspace', 'importanceA', 'importanceB'].some(k => typeof s[k] !== 'string'))
        throw Error('Invalid saved numeric setting.');
    const setup = freezeSetup({ ...s, ...(version<5 && version>=3 && !['mixed','favorable','unfavorable'].includes(String(s.situation)) ? {legacyTasks:true} : {}), ...(version < 3 ? { profile: defaultProfile } : {}), ...(version === 1 ? { implementation: FULL_IMPLEMENTATION, situation: 'mixed' } : {}) } as unknown as Setup);
    if (version < 3 && !['mixed', 'favorable', 'unfavorable'].includes(setup.situation))
        throw Error('Unsupported legacy situation.');
    if (version < 3 && setup.implementation !== FULL_IMPLEMENTATION)
        throw Error('Unsupported legacy implementation.');
    if (version === 1 && setup.history === 'breach')
        throw Error('Unsupported legacy experience.');
    if (typeof r.save !== 'string' || r.save.length === 0 || r.save.length > MAX_ARCHIVE_BYTES || r.save.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(r.save))
        throw Error('Invalid canonical save encoding.');
    return { setup, save: r.save, options: runOptions(setup, version >= 4 ? r.options as RunOptions : undefined) };
}
export function validateExperiment(value: unknown): Experiment {
    const r = object(value, ['format', 'scene', 'current'], ['pinned']);
    const version = r.format === 'characterlab-experiment/1' && r.scene === 'familiar-person-ui/1' ? 1 : r.format === 'characterlab-experiment/2' && r.scene === 'character-studio/1' ? 2 : r.format === 'characterlab-experiment/3' && r.scene === 'character-studio/2' ? 3 : r.format === 'characterlab-experiment/4' && r.scene === 'character-studio/2' ? 4 : r.format === 'characterlab-experiment/5' && r.scene === 'character-studio/3' ? 5 : 0;
    if (!version)
        throw Error('This file uses an unsupported experiment or situation version.');
    return { format: 'characterlab-experiment/5', scene: 'character-studio/3', current: saved(r.current, version), ...(r.pinned !== undefined ? { pinned: saved(r.pinned, version) } : {}) };
}
export function parseExperiment(text: string) {
    if (text.length > MAX_ARCHIVE_BYTES)
        throw Error('Experiment exceeds the 64 MiB file limit.');
    let value: unknown;
    try {
        value = JSON.parse(text);
    }
    catch {
        throw Error('Choose a CharacterLab experiment JSON file.');
    }
    return validateExperiment(value);
}
export function experiment(current: RunRecord, pinned?: RunRecord): Experiment {
    return { format: 'characterlab-experiment/5', scene: 'character-studio/3', current: { setup: current.setup, save: current.save, options: runOptions(current.setup, current.options) }, ...(pinned ? { pinned: { setup: pinned.setup, save: pinned.save, options: runOptions(pinned.setup, pinned.options) } } : {}) };
}
/** Pin a detached display and complete save; later run/draft updates cannot alter it. */
export const pinRun = (run: RunRecord): RunRecord => structuredClone(run);
/** Detached presentation uses the same contract for ordinary and breadth runs. */
export function inspectRecord(r: RunRecord): InspectionRun { return { label: presetName(r.setup) + ' · ' + situationName(r.setup), implementation: r.setup.implementation, schedule: r.schedule ?? [], seed: r.seedIdentity, sourceKey: JSON.stringify(r.setup), frames: r.frames.map(f => { const cost = r.measurement ? r.checkpointCosts?.find(c => c.at === f.at) : undefined; return cost && f.inspection ? { ...f, inspection: { ...f.inspection, cost } } : f; }) }; }
