import {assignmentFor} from './tasks';
import { RunInsights,InspectionHelp } from './RunInsights';
import type { InspectionRun } from './inspection';
import { SemanticComparison } from './InspectionPanels';
import { BreadthPanel } from './BreadthPanel';
import { BatchPanel } from './BatchPanel';
import { RunControls } from './RunControls';
import { runOptions,MAX_CHECKPOINTS,type RunOptions } from './runOptions';
import { ResponseInspector } from './ResponseInspector';
import type { Response } from './explanation';
import { Profile } from './CharacterProfile';
import { changedProfile } from './profile';
import { useEffect,useRef,useState } from 'react';
import { initialSession,RunSession,completedRun,type Session } from './session';
import type { Decision,Frame,Evidence } from './view';
import { Editor } from './Editor';
import { Knowledge } from './Knowledge';
import { Comparison } from './Comparison';
import { experiment,parseExperiment,pinRun,inspectRecord,MAX_ARCHIVE_BYTES,type RunRecord } from './archive';
import { PROFILE_IMPLEMENTATION,defaultSetup,sameSetup,validateSetup,presetName,situationName,situationEnd,type Setup } from './setup';
const percent=(v: number) => (100*v).toFixed(1)+'%';
const seconds=(ms: number) => (ms/1000).toFixed(2)+' s';
function DecisionCard({ decision: d }: {
  decision: Decision;
}) {
  return <div className="choice">
    <div className="choice-heading">
      <span className="event-tag">Chose</span>
      <h3>
        {d.chosen}
      </h3>
      <span className="mode">
        {d.mode}
      </span>
    </div>
    <div className="probabilities" aria-label="Recorded choice probabilities">
      {d.options.map(o => <div className="probability" key={o.action}>
        <div>
          <span>
            {o.action}
          </span>
          <strong>
            {percent(o.probability.value)}
          </strong>
        </div>
        <div className="bar">
          <span style={{ width: percent(o.probability.value) }} />
        </div>
      </div>)}
    </div>
    <p className="small">Choice recorded; {d.observedOutcomes} permitted outcome {d.observedOutcomes===1? 'observation':'observations'} linked to this decision.</p>
    <details>
      <summary>What informed this choice?</summary>
      <p className="small">These are the recorded reason inputs. Positive values support an action; negative values oppose it. The simulation combines them into the probabilities above.</p>
      <div className="table-scroll">
        <table>
          <caption>Reasons at this instant</caption>
          <thead>
            <tr>
              <th>Action / task</th>
              <th>Role</th>
              <th>Strength</th>
              <th>Evidence</th>
            </tr>
          </thead>
          <tbody>
            {d.reasons.map((r,i) => <tr key={i}>
              <td>
                <strong>
                  {r.action}
                </strong>
                <br />
                {r.task}
              </td>
              <td>
                {r.role}
              </td>
              <td className="number">
                {r.strength.exact}
              </td>
              <td>
                {r.evidence} {r.evidence===1? 'record':'records'}
              </td>
            </tr>)}
          </tbody>
        </table>
      </div>
      <p className="small">Exact probabilities: {d.options.map(o => o.action+' '+o.probability.exact).join(' · ')}
      </p>
    </details>
  </div>;
}
function HistoryStep({ frame,onExplain }: {
  frame: Frame;
  onExplain: (r: Response) => void;
}) {
  return <li className="history-step">
    <div className="time-marker" aria-label={'Instant '+frame.at}>
      {String(frame.at).padStart(2,'0')}
    </div>
    <article className="history-card" id={'instant-'+frame.at} tabIndex={-1}>
      <div className="step-heading">
        <h3>Instant {frame.at}
        </h3>
        <span>Committed</span>
      </div>
      {frame.events.map(e => <p className="event" id={'evidence-'+e.kind+e.id} tabIndex={-1} key={e.kind+e.id}>
        <span className={'event-dot '+e.kind} />
        {e.text}
      </p>)}
      {!frame.events.length&&!frame.decisions.length&&<p className="small">No mapped observation or choice at this instant. Expand simulator details to inspect other activity.</p>}
      {frame.personMapped!==false&&<div className="knowledge-line">
        <span>Retained person estimate <strong>
          {frame.estimate?.exact??'Unknown'}
        </strong>
        </span>
        <span>Own cooperative encounters <strong>
          {frame.cooperations}
        </strong>
        </span>
      </div>}
      {frame.responses?.map(r => <button className="secondary" key={r.id} onClick={() => onExplain(r)}>Explain response · {r.verdict}
      </button>)}
      {frame.decisions.map(d => <DecisionCard key={d.id} decision={d} />)}
    </article>
  </li>;
}
export function App() {
  const [session,setSession]=useState<Session>(initialSession),[draft,setDraft]=useState<Setup>(defaultSetup),controller=useRef<RunSession>();
  const [seed,setSeed]=useState('0'),[steps,setSteps]=useState(''),[batchBusy,setBatchBusy]=useState(false),[breadthBusy,setBreadthBusy]=useState(false);
  const [explanation,setExplanation]=useState<{
    frame: Frame;
    response: Response;
  }>();
  const [downloadUrl,setDownloadUrl]=useState(''),[profileOpen,setProfileOpen]=useState(false);
  const [inspected,setInspected]=useState<InspectionRun>(),[pinnedView,setPinnedView]=useState<InspectionRun>();
  const [pinned,setPinned]=useState<RunRecord>(),[comparing,setComparing]=useState(false),[fileError,setFileError]=useState(''),[reading,setReading]=useState(false),fileInput=useRef<HTMLInputElement>(null);
  useEffect(() => {
    if(session.imported) {
      setPinned(session.imported.pinned);
      setPinnedView(session.imported.pinned? inspectRecord(session.imported.pinned):undefined);
      setInspected(undefined);
      setComparing(!!session.imported.pinned);
    }
  },[session.imported]);
  const [view,setView]=useState<'history'|'knowledge'>('history'),[selection,setSelection]=useState<{
    run: number;
    at: number;
  }|null>(null),[jump,setJump]=useState<Evidence|null>(null);
  useEffect(() => {
    if(jump&&view==='history') {
      document.getElementById('evidence-'+jump.kind+jump.id)?.focus();
      setJump(null);
    }
  },[jump,view]);
  useEffect(() => { const c=new RunSession(setSession); controller.current=c; return () => c.dispose(); },[]);
  const running=session.status==='running',busy=running||reading||batchBusy||breadthBusy,current=completedRun(session),last=session.frames.at(-1),chosen=session.frames.flatMap(f => f.decisions).at(-1);
  const activeView: InspectionRun={ label: session.setup? presetName(session.setup)+' · '+situationName(session.setup):'Active run',implementation: session.setup?.implementation??'Not run',frames: current? inspectRecord(current).frames:session.frames,schedule: session.schedule??[],seed: session.seedIdentity };
  const displayed=inspected??activeView,displayFrames=displayed.frames,displayLast=displayFrames.at(-1);
  const openInspection=(r: InspectionRun) => { setInspected(structuredClone(r)); setSelection(null); setView('history'); setComparing(false); };
  const pinInspection=(r: InspectionRun) => { setPinnedView(structuredClone(r)); setComparing(true); };
  const selected=displayFrames.find(f => selection?.run===session.id&&f.at===selection.at)??displayLast;
  const inspectionAt=selection?.run===session.id? selection.at:selected?.at;
  const availableInstants=[...new Set([...displayFrames,...(comparing&&pinnedView? pinnedView.frames:[])].map(f => f.at))].sort((a,b) => a-b);
  const openEvidence=(e: Evidence) => { setComparing(false); setSelection({ run: session.id,at: e.at }); setView('history'); setJump(e); };
  let options: RunOptions|undefined,optionError='';
  try {
    options=runOptions(draft,{ seed,steps: steps.trim()===''? situationEnd(draft):/^\d+$/.test(steps)? Number(steps):NaN });
  }
  catch(e) {
    optionError=String(e);
  }
  const errors=validateSetup(draft),invalid=Object.keys(errors).length>0||!!optionError,pending=!!session.setup&&(!sameSetup(draft,session.setup)||JSON.stringify(options)!==JSON.stringify(runOptions(session.setup,session.options))),prepared=displayFrames.find(f => f.at===3&&f.personMapped!==false);
  const status=reading? 'Reading experiment file…':running? (session.importing? 'Verifying saved experiment…':last? 'Settling the next instant…':'Preparing your character…'):session.status==='paused'? (session.exhausted? 'Queue exhausted at instant ':'Paused at instant ')+(last?.at??situationEnd(draft)):session.status==='cancelled'? 'Run cancelled':session.status==='error'? 'Run stopped':'Ready when you are';
  useEffect(() => {
    if(!current) {
      setDownloadUrl('');
      return;
    }
    const contents=JSON.stringify(experiment(current,pinned));
    if(contents.length>MAX_ARCHIVE_BYTES) {
      setFileError('Experiment exceeds the 64 MiB file limit.');
      setDownloadUrl('');
      return;
    }
    const url=URL.createObjectURL(new Blob([contents],{ type: 'application/json' }));
    setDownloadUrl(url);
    return () => URL.revokeObjectURL(url);
  },[session.save,session.status,pinned]);
  const openExperiment=async (file?: File) => {
    if(!file)
      return; setFileError(''); setReading(true); try {
        if(file.size>MAX_ARCHIVE_BYTES)
          throw Error('Experiment exceeds the 64 MiB file limit.');
        const saved=parseExperiment(await file.text());
        controller.current?.importExperiment(saved);
      }
    catch(error) {
      setFileError(error instanceof Error? error.message:String(error));
    }
    finally {
      setReading(false);
      if(fileInput.current)
        fileInput.current.value='';
    }
  };
  return <div className="app">
    {explanation&&<ResponseInspector {...explanation} onClose={() => setExplanation(undefined)} />}{profileOpen&&<Profile draft={draft} onChange={setDraft} onClose={() => setProfileOpen(false)} />}
    <a className="skip-link" href="#history">Skip to history</a>
    <header className="masthead">
      <a className="brand" href="./" aria-label="CharacterLab home">
        <span className="brand-icon" aria-hidden="true">c<span>l</span>
        </span>CharacterLab</a>
      <span className="header-note">
        <span className="status-dot" /> One continuing character</span>
    </header>
    <main>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Character studio</p>
          <h1>Character studio</h1>
          <p className="intro">Configure a character. Run a situation. Compare what changes.</p>
        </div>
        <span className="edition">One shared simulation</span>
      </div>
      <div className="workspace">
        <aside className="character-panel" aria-label="Starting character">
          <div className="character-banner">
            <div className="avatar" aria-hidden="true">
              <span />
            </div>
            <span className="pill">Character draft</span>
            <h2>Your character</h2>
            <p>Set the starting point. Experience follows.</p>
          </div>
          <div className="character-body">
            <Editor draft={draft} onChange={setDraft} pending={pending} onOpenProfile={() => setProfileOpen(true)} />
            <RunControls seed={seed} steps={steps} onSeed={setSeed} onSteps={setSteps} fallback={situationEnd(draft)} />
            {optionError&&<p className="field-error">
              {optionError}
            </p>}
            <div className="separator" />
            <p className="section-label">Run schedule</p>
            <h3>
              {situationName(draft)}
            </h3>
            <p>
              {assignmentFor(draft).id==='social'?'Reports arrive at instants 1–3. The first choice opportunity is at 4.':'Preparation at instants 1–3. Task opportunities at 4 and 7. Person reports are optional for these tasks.'}
            </p>
            <div className="scene-facts">
              <span>1 simulated character</span>
              <span>
                {situationEnd(draft)} instants</span>
              <span>Seed · {seed}
              </span>
            </div>

          </div>
        </aside>
        <section className="results" aria-label="Simulation">
          <div className="run-panel">
            <div>
              <p className="section-label">Short simulation</p>
              <h2>From evidence to response</h2>
              <p>Run your draft, or repeat the recorded setup exactly.</p>
            </div>
            <div className="run-actions">
              <button className="primary" disabled={busy||invalid} onClick={() => { setInspected(undefined); controller.current?.start(draft,options); }}>
                <span aria-hidden="true">▶</span>Run draft</button>
              {session.setup&&!busy&&!inspected&&<button className="secondary" onClick={() => controller.current?.start(session.setup!,session.options)}>Repeat run</button>}{current&&!busy&&!inspected&&!current.exhausted&&current.frames.length<MAX_CHECKPOINTS&&<button className="secondary" onClick={() => controller.current?.continue()}>Continue {Math.min(4,MAX_CHECKPOINTS-current.frames.length)} checkpoints</button>}{running&&<button className="secondary" onClick={() => controller.current?.cancel()}>Cancel run</button>}
            </div>
          </div>
          <div className="experiment-bar" aria-label="Experiment controls">
            <button className="secondary" disabled={!displayFrames.length||busy} onClick={() => {
              pinInspection(displayed); if(current&&!inspected)
                setPinned(pinRun(current));
              else
                setPinned(undefined);
            }}>
              {pinnedView? 'Replace pinned A':'Pin as A'}
            </button>
            <a className="secondary" href={current&&!busy&&!inspected? downloadUrl:undefined} download="characterlab-experiment.json" aria-disabled={!current||busy||!!inspected||!downloadUrl} onClick={e => {
              if(!current||busy||inspected||!downloadUrl)
                e.preventDefault();
            }}>Save experiment</a>
            <button className="secondary" disabled={busy} onClick={() => fileInput.current?.click()}>Open experiment</button>
            <input ref={fileInput} type="file" accept=".json,application/json" aria-label="Experiment file" hidden onChange={e => void openExperiment(e.target.files?.[0])} />
          </div>
          <BatchPanel draft={draft} options={options} disabled={running||reading||breadthBusy} onBusy={setBatchBusy} onOpen={r => openInspection(inspectRecord(r))} onPin={r => { setPinned(pinRun(r)); pinInspection(inspectRecord(r)); }} />
          <BreadthPanel disabled={running||reading||batchBusy} onBusy={setBreadthBusy} onOpen={openInspection} onPin={r => { setPinned(undefined); pinInspection(r); }} />
          {pinnedView&&<div className="pinned-strip">
            <span>
              <strong>A is pinned</strong> · {pinnedView.label}
            </span>
            <button className="evidence-link" disabled={busy} onClick={() => { setPinned(undefined); setPinnedView(undefined); setComparing(false); }}>Clear A</button>
          </div>}
          {inspected&&<div className="notice">
            <strong>Inspecting {inspected.label}
            </strong>
            <p>
              {inspected.implementation} · {displayFrames.length} recorded checkpoints. This view does not change your draft or active simulation.</p>
            <button className="evidence-link" onClick={() => { setInspected(undefined); setSelection(null); }}>Return to active run</button>
          </div>}
          {session.notice&&<p className="notice" role="status">
            {session.notice}
          </p>}
          {fileError&&<p className="error" role="alert">
            {fileError} The recorded run and pin are unchanged.</p>}
          {invalid&&<p className="validation-note" role="status">Fix the highlighted fields to run this draft. Any recorded run is unchanged.</p>}
          {!inspected&&<>
            {session.setup&&<div className="recorded-setup" aria-label="Recorded run setup">
              <div>
                <span className="section-label">
                  {running? 'Running setup':'Recorded setup'}
                </span>
                {pending&&<span className="draft-badge pending">Draft differs</span>}
              </div>
              <strong>
                {presetName(session.setup)} · {changedProfile(session.setup.profile).length+Object.keys(session.setup.taskEdits??{}).length} edits · {situationName(session.setup)}
              </strong>
              <p>{session.setup.legacyTasks?'Original task set · ':''}{assignmentFor(session.setup).goals.map(g=>g.name).join(' · ')}</p>
              <p>Seed {session.options?.seed??'0'} · Checkpoint limit {session.options?.steps??situationEnd(session.setup)} · Full character {session.setup.implementation===PROFILE_IMPLEMENTATION? '0.187 configurable':'0.186 accepted'} · Reserve {session.setup.reserve} · Workspace {session.setup.workspace} · Goals {session.setup.importanceA} / {session.setup.importanceB} · Person evidence {session.setup.reportsVisible? 'visible':'hidden'}
              </p>
            </div>}
            <div className="run-status" role="status" aria-live="polite">
              <span className={running? 'status-dot working':'status-dot'} />
              <span>
                {status}
              </span>
              <span className="run-count">
                {session.frames.length} / {(session.options?.steps??options?.steps??situationEnd(draft))}
              </span>
              {session.timing&&<span className="duration">
                {seconds(session.timing.total)}
              </span>}
            </div>
            <progress max={session.options?.steps??options?.steps??situationEnd(draft)} value={session.frames.length} aria-label="Committed checkpoints" />
            {session.error&&<div className="error" role="alert">
              <strong>
                {session.status==='error'? 'The simulation could not reach its pause.':'The requested update was not applied.'}
              </strong>
              <p>
                {session.error}
              </p>
              <p>The committed history below is retained. You can retry the same setup.</p>
            </div>}
            {session.status==='cancelled'&&<p className="notice">Stopped before the planned pause. Only committed instants are shown; Repeat run starts the same setup from the beginning.</p>}
          </>}
          {!inspected&&prepared&&<section className="preparation-result" aria-label="After preparation">
            <p className="section-label">After preparation · instant 3</p>
            <div>
              <p>Person estimate <strong>
                {prepared.estimate?.exact??'Unknown'}
              </strong>
              </p>
              <p>Own cooperative encounters <strong>
                {prepared.cooperations}
              </strong>
              </p>
            </div>
            <p className="small">Built during this run from {prepared.reports} admitted person {prepared.reports===1? 'observation':'observations'} and its own encounters. These are separate kinds of experience.</p>
          </section>}
          <div className="history-heading" id="history" tabIndex={-1}>
            <h2>Explore the character</h2>
            <span>One run, seen from two angles</span>
          </div>
          <div className="view-toolbar">
            <div className="view-switch" aria-label="Character views">
              <button aria-pressed={view==='history'} onClick={() => setView('history')}>History</button>
              <button aria-pressed={view==='knowledge'} onClick={() => setView('knowledge')}>Knowledge</button>
            </div>
            {pinnedView&&<button className="compare-toggle" aria-pressed={comparing} disabled={!displayFrames.length||busy} onClick={() => setComparing(!comparing)}>
              {comparing? 'Show current run':'Compare A / B'}
            </button>}
            {selected&&<div className="instant-picker">
              <label htmlFor="view-instant">Through instant</label>
              <select id="view-instant" value={inspectionAt} onChange={e => setSelection({ run: session.id,at: Number(e.target.value) })}>
                {availableInstants.map(at => <option key={at} value={at}>
                  {at}
                </option>)}
              </select>
              <button onClick={() => setSelection(null)} disabled={selected===displayLast}>Latest</button>
            </div>}
          </div>
          {selected&&<p className="inspection-note">
            {comparing? 'Comparing recorded runs at instant ':'Showing committed history through instant '}{inspectionAt}.{selected!==displayLast? ' Later instants are available in this run.':''}
          </p>}
          {!comparing&&selected?.metrics&&<section className="preparation-result" aria-label="Body and learning">
            <p className="section-label">Body &amp; learning · instant {selected.at}
            </p>
            <p className="small">Physical state is simulator information, not automatic character knowledge. Perceived values come from actual observations, before this instant’s consequences. The timestamp identifies the last stored update.</p>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Quantity</th>
                    <th>Value</th>
                    <th>Source</th>
                    <th>Updated at</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.metrics.map(m => <tr key={m.id}>
                    <th>
                      {m.label}
                    </th>
                    <td>
                      {m.value}
                    </td>
                    <td>
                      {m.kind}
                    </td>
                    <td>
                      {m.at}
                    </td>
                  </tr>)}
                </tbody>
              </table>
            </div>
          </section>}
          {displayFrames.length>0&&<RunInsights run={displayed} pinned={comparing? pinnedView:undefined} at={inspectionAt!} onInstant={at => setSelection({ run: session.id,at })} />}
          {displayFrames.length===0? <div className="empty-state">
            <div className="empty-orbit" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <h3>
              {running? 'Your character is getting started.':'A character, before the first encounter.'}
            </h3>
            <p>
              {running? 'The page stays available while the simulation runs.':'Run the situation to explore observations, personal experience and a real decision.'}
            </p>
            <div className="empty-steps">
              <span>Notice</span>
              <b>→</b>
              <span>Learn</span>
              <b>→</b>
              <span>Choose</span>
            </div>
          </div>:comparing&&pinnedView? <SemanticComparison a={pinnedView} b={displayed} at={inspectionAt!} onInstant={at => setSelection({ run: session.id,at })} />:view==='knowledge'? <Knowledge frames={displayFrames} frame={selected!} onEvidence={openEvidence} />:<ol className="history-list">
            {displayFrames.filter(f => f.at<=selected!.at).map(frame => <HistoryStep key={frame.at} frame={frame} onExplain={response => setExplanation({ frame,response })} />)}
          </ol>}
          {!inspected&&session.status==='paused'&&<div className="finish-note">
            <span aria-hidden="true">✓</span>
            <div>
              <strong>
                {chosen? 'The character chose '+chosen.chosen+'.':session.frames.length+' instants are recorded.'}
              </strong>
              <p>
                {session.exhausted? 'The original event queue is exhausted.':session.frames.length>=MAX_CHECKPOINTS? 'Reached the 24-checkpoint exploration limit. Save this checkpoint or start another run.':'Paused here for inspection. Continue uses the same original event queue and accumulated character.'}
              </p>
            </div>
          </div>}
          {!inspected&&session.timing&&<details className="run-details">
            <summary>Run details</summary>
            <dl className="technical">
              <div>
                <dt>Worker startup</dt>
                <dd>
                  {seconds(session.timing.startup)}
                </dd>
              </div>
              <div>
                <dt>Preparation</dt>
                <dd>
                  {seconds(session.timing.prepare)}
                </dd>
              </div>
              <div>
                <dt>Simulation</dt>
                <dd>
                  {seconds(session.timing.settle)}
                </dd>
              </div>
              <div>
                <dt>History projection</dt>
                <dd>
                  {seconds(session.timing.project)}
                </dd>
              </div>
              <div>
                <dt>State fingerprint</dt>
                <dd className="fingerprint">
                  {session.fingerprint}
                </dd>
              </div>
            </dl>
            <p>
              {session.setup?.implementation===PROFILE_IMPLEMENTATION? 'Configurable assembled engine · rules 0.187':'Accepted assembled engine · rules 0.186'} · M488 source · seed {session.options?.seed??'0'}. Run with the recorded settings. Imported files are verified before display. All future events remain in the scenario. Continuations include checkpoint verification in preparation time. {session.imported? 'Import time includes validation and history replay; individual stage timings describe the current history rebuild.':''}
            </p>
          </details>}
          <InspectionHelp />
        </section>
      </div>
    </main>
    <footer>
      <span>CharacterLab</span>
      <span>One character. One history.</span>
    </footer>
  </div>;
}
