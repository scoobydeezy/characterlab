import { RetainedKnowledge } from './InspectionPanels';
import { useState } from 'react';
import { consumersOf, type Frame, type Evidence, type Decision } from './view';
type Props = {
    frames: Frame[];
    frame: Frame;
    onEvidence: (e: Evidence) => void;
};
export function Knowledge({ frames, frame, onEvidence }: Props) {
    const [selected, setSelected] = useState('belief');
    const prefix = frames.filter(f => f.at <= frame.at), decisions = prefix.flatMap(f => f.decisions);
    const reports = frame.evidence.filter(e => e.kind === 'observation'), owned = frame.evidence.filter(e => e.kind === 'interaction');
    const tasks = [...new Map(decisions.flatMap(d => d.reasons.map(r => [r.taskId, { id: r.taskId, label: r.task }] as const))).values()];
    const current = selected === 'experience' || selected === 'belief' || tasks.some(t => t.id === selected) ? selected : 'belief';
    const task = tasks.find(t => t.id === current);
    const records = task ? frame.evidence.filter(e => consumersOf(e, decisions).some(c => c.reason.taskId === task.id)) : current === 'experience' ? owned : reports;
    const connected = (es: Evidence[], id: string) => es.some(e => consumersOf(e, decisions).some(c => c.reason.taskId === id));
    const node = (x: number, y: number, label: string, value: string, id: string) => <g className={'map-node ' + (current === id ? 'selected' : '')} onClick={() => setSelected(id)}><rect x={x - 100} y={y - 27} width="200" height="54" rx="10"/><text x={x} y={y - 5}>{label}</text><text className="map-value" x={x} y={y + 14}>{value}</text></g>;
    const edge = (x1: number, y1: number, x2: number, y2: number, label: string) => <g className="map-edge"><path d={'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2} markerEnd="url(#knowledge-arrow)"/>{label && <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 7}>{label}</text>}</g>;
    return <><RetainedKnowledge frame={frame}/>{frame.personMapped !== false && <section className="knowledge-panel" aria-label={'Knowledge at instant ' + frame.at}>
  <div className="knowledge-title"><div><p className="section-label">Familiar person</p><h2>What experience has left behind</h2></div><span className="pill">Instant {frame.at}</span></div>
  <p className="small">The character's retained evidence and recorded reasons at this point in its history. Belief and personal experience are separate.</p>
  <svg className="knowledge-map" viewBox={'0 0 660 ' + (tasks.length ? 365 : 235)} role="img" aria-labelledby="knowledge-map-title knowledge-map-desc">
   <title id="knowledge-map-title">Person evidence and task reasons</title><desc id="knowledge-map-desc">Evidence-for links support the person estimate. Observed-in links identify owned encounters. Consumed-by links appear only for an observation explicitly cited by a recorded task reason. The same information and controls follow in the list.</desc>
   <defs><marker id="knowledge-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L8 4 L0 8" fill="#6b8b6a"/></marker></defs>
   {reports.length > 0 && edge(245, 65, 405, 65, 'evidence-for')}
   {owned.length > 0 && edge(245, 170, 405, 170, 'observed-in')}
   {tasks.map((t, i) => {
                const x = 660 * (i + 0.5) / tasks.length;
                return <g key={t.id}>
    {connected(reports, t.id) && <path className="source-edge" d={'M245 65 H310 V250 L' + x + ' 298'} markerEnd="url(#knowledge-arrow)"/>}
    {connected(owned, t.id) && <path className="source-edge" d={'M245 170 H345 V265 L' + x + ' 298'} markerEnd="url(#knowledge-arrow)"/>}
    {node(x, 325, t.label, connected(frame.evidence, t.id) ? 'Cited evidence' : 'Other reason evidence', t.id)}
   </g>;
            })}
   {tasks.some(t => connected(frame.evidence, t.id)) && <text className="map-edge-label" x="470" y="253">consumed-by</text>}
   {node(145, 65, 'Person observations', reports.length + ' retained', 'belief')}
   {node(505, 65, 'Person estimate', frame.estimate?.exact ?? 'Unknown', 'belief')}
   {node(145, 170, 'Owned encounters', owned.length + ' retained', 'experience')}
   {node(505, 170, 'Cooperative encounters', String(frame.cooperations), 'experience')}
  </svg>
  <div className="knowledge-legend"><span><i /> Evidence-for</span><span><i /> Observed-in</span>{tasks.some(t => connected(frame.evidence, t.id)) && <span><i /> Consumed-by a reason</span>}</div>
  <p className="small">A cited input is not proof that it alone caused the choice. The same observation can carry both a report and an encounter; its ID does not identify which interpretation a reason used. Counts are records, not confidence scores.</p>
  <div className="knowledge-select" aria-label="Inspect knowledge">
   <button aria-pressed={current === 'belief'} onClick={() => setSelected('belief')}>Person belief</button>
   <button aria-pressed={current === 'experience'} onClick={() => setSelected('experience')}>Own experience</button>
   {tasks.map(t => <button key={t.id} aria-pressed={current === t.id} onClick={() => setSelected(t.id)}>{t.label}</button>)}
  </div>
  <section className="knowledge-inspector" aria-label="Selected knowledge detail">
   <div className="inspector-heading"><h3>{task ? task.label : current === 'belief' ? 'Belief about the familiar person' : 'Personally experienced encounters'}</h3>
    {!task && <strong>{current === 'belief' ? frame.estimate?.exact ?? 'Unknown' : frame.cooperations + ' cooperative'}</strong>}</div>
   {current === 'belief' && <><p className="small">{frame.estimate ? 'Estimate: favorable admitted claims divided by all admitted claims. A value of 1/2 is an evenly balanced estimate, not missing knowledge.' : 'Unknown: no admitted claims support an estimate. There is no neutral fallback.'}</p>
    <div className="belief-changes" aria-label="Person estimate history">{prefix.map(f => <span key={f.at}>Instant {f.at}<strong>{f.estimate?.exact ?? 'Unknown'}</strong></span>)}</div></>}
   {current === 'experience' && <p className="small">Only encounters the character personally participated in are listed here. Observing cooperation can inform belief without adding an owned encounter.</p>}
   {task && <><p className="small">These are actual recorded reason inputs, grouped by task. A source not represented in this map remains an unmapped source; it is never filled in from the scenario.</p>
    <ul className="task-reasons">{decisions.flatMap(d => d.reasons.filter(r => r.taskId === task.id).map(r => <li key={d.id + r.sourceId}>Instant {d.at} · {r.action} · {r.role} <strong>{r.strength.exact}</strong><span>{r.evidence} basis records; {r.evidenceRefs.filter(id => frame.evidence.some(e => e.id === id)).length} observation sources represented here.</span></li>))}</ul></>}
   <h4>{task ? 'Mapped sources consumed by these reasons' : current === 'belief' ? 'Evidence for this estimate' : 'Evidence of personal experience'}</h4>
   {records.length ? <ul className="evidence-list">{records.map(e => <EvidenceRow key={e.kind + e.id} evidence={e} decisions={decisions} onOpen={() => onEvidence(e)}/>)}</ul> : <p className="knowledge-unknown">{task ? 'No mapped observation consumer was observed.' : current === 'belief' ? 'No admitted person evidence at this instant.' : 'No owned encounter at this instant.'}</p>}
  </section>
  {!decisions.length && <p className="small knowledge-coverage">No decision consumer has been recorded by this instant.</p>}
  <p className="small knowledge-coverage">This view covers person belief, owned encounters and their explicit observation links to task reasons. Other knowledge and memory records are not yet visualized.</p>
 </section>}</>;
}
function EvidenceRow({ evidence: e, decisions, onOpen }: {
    evidence: Evidence;
    decisions: Decision[];
    onOpen: () => void;
}) {
    const consumers = consumersOf(e, decisions);
    return <li><div className="evidence-heading"><span className={'event-dot ' + e.kind}/><strong>{e.kind === 'observation' ? 'Person observation' : 'Owned encounter'}</strong><button className="evidence-link" onClick={onOpen}>Open instant {e.at} in history</button></div>
  <p>{e.text}</p>
  {consumers.length ? <ul className="consumer-list">{consumers.map(({ decision: d, reason: r }) => <li key={d.id + r.sourceId}>Source cited by {r.task} / {r.action} / {r.role} reason at instant {d.at} · strength {r.strength.exact}</li>)}</ul> : <p className="small">No decision consumer observed for this source in the mapped view.</p>}
  <details className="source-identity"><summary>Record identity</summary><p className="small">{e.receipt}</p><code>{e.id}</code></details>
 </li>;
}
