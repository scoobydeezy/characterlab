import { useEffect, useRef, useState } from 'react';
import { profiles, situations, type Setup, presetName, situationName } from './setup';
import { planBatch, type BatchCase } from './batch';
import { BatchSession, initialBatch, type BatchState } from './batchSession';
import type { RunOptions } from './runOptions';
import type { RunRecord } from './archive';
export function BatchPanel({ draft, options, disabled, onBusy, onOpen, onPin }: {
    draft: Setup;
    options?: RunOptions;
    disabled: boolean;
    onBusy: (v: boolean) => void;
    onOpen: (r: RunRecord) => void;
    onPin: (r: RunRecord) => void;
}) {
    const [characters, setCharacters] = useState(['current', '', '']), [scenes, setScenes] = useState(['current', '', '']), [seeds, setSeeds] = useState('0,1'), [state, setState] = useState<BatchState>(initialBatch), controller = useRef<BatchSession>();
    useEffect(() => { const c = new BatchSession(s => { setState(s); onBusy(s.status === 'running'); }); controller.current = c; return () => c.dispose(); }, [onBusy]);
    let plan: BatchCase[] = [], error = '';
    try {
        if (!options)
            throw Error('Correct the run controls first.');
        plan = planBatch(draft, characters.filter(Boolean), scenes.filter(Boolean), seeds, options.steps);
    }
    catch (e) {
        error = e instanceof Error ? e.message : String(e);
    }
    const running = state.status === 'running', busy = disabled || running;
    const select = (label: string, values: string[], set: (v: string[]) => void, choices: readonly {
        id: string;
        label: string;
    }[]) => <fieldset><legend>{label}</legend>{values.map((v, i) => <label key={i}>{label} {i + 1}<select aria-label={label + ' ' + (i + 1)} value={v} disabled={busy} onChange={e => set(values.map((old, j) => j === i ? e.target.value : old))}><option value="">None</option><option value="current">Current draft</option>{choices.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>)}</fieldset>;
    return <details className="batch-panel"><summary>Compare a small set of runs <span>Presets × situations × seeds</span></summary><div className="batch-body">
 <p>Run up to six configurations, one at a time, with at most 48 total checkpoints. Each starts fresh from the recorded settings; this does not continue an existing character.</p>
 <div className="batch-fields">{select('Character', characters, setCharacters, profiles)}{select('Situation', scenes, setScenes, situations)}<fieldset><legend>Run options</legend><label>Seeds, separated by commas<input aria-label="Batch seeds" value={seeds} disabled={busy} onChange={e => setSeeds(e.target.value)}/></label><p>{options?.steps ?? '—'} checkpoints per run, from Run controls. At most three seeds.</p></fieldset></div>
 {error && <p className="field-error" role="status">{error}</p>}<div className="run-actions"><button className="secondary" disabled={busy || !!error} onClick={() => controller.current?.start(plan)}>Run {plan.length || 'selected'} {plan.length === 1 ? 'case' : 'cases'}</button>{running && <button className="secondary" onClick={() => controller.current?.cancel()}>Cancel comparison set</button>}</div>
 <p role="status">{state.status === 'ready' ? 'No comparison set run yet.' : state.status === 'running' ? 'Running case ' + (state.rows.length + 1) + ' of ' + state.plan.length + '…' : state.status === 'complete' ? 'Comparison set complete.' : state.status === 'cancelled' ? 'Cancelled; completed results retained.' : 'Stopped; completed results retained.'}</p>{state.error && <p className="error" role="alert">{state.error}</p>}
 {state.rows.length > 0 && <div className="table-scroll"><table><caption>Recorded comparison results · {state.rows.length} / {state.plan.length}</caption><thead><tr><th>Character / situation</th><th>Seed / checkpoints</th><th>Latest choice & probabilities</th><th>Inspect</th></tr></thead><tbody>{state.rows.map(({ index, record: r }) => { const choice = r.frames.flatMap(f => f.decisions).at(-1); return <tr key={index}><td><strong>{presetName(r.setup)}</strong><br />{situationName(r.setup)}</td><td>{r.options?.seed}<br />{r.frames.length} checkpoints · instant {r.frames.at(-1)?.at ?? '—'}</td><td>{choice ? <><strong>{choice.chosen}</strong><small>Instant {choice.at}</small>{choice.options.map(o => <small key={o.actionId}>{o.action}: {(o.probability.value * 100).toFixed(1)}%</small>)}</> : 'No recorded choice'}<details><summary>Choice history</summary>{r.frames.flatMap(f => f.decisions).map(d => <p key={d.id}>Instant {d.at}: {d.chosen}<br />{d.options.map(o => o.action + ' ' + o.probability.exact).join(' · ')}</p>)}</details></td><td><button className="evidence-link" disabled={busy} onClick={() => onOpen(r)}>Open run</button><button className="evidence-link" disabled={busy} onClick={() => onPin(r)}>Pin as A</button></td></tr>; })}</tbody></table></div>}
 <p className="small">Open shows this completed in-session record without replaying it. Imported files are verified separately. Pin one result and open another for A/B. Equal seeds do not establish shared random draws; a changed sampled choice alone is not a causal comparison.</p>
 </div></details>;
}
