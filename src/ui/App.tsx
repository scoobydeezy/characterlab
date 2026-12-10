import {useEffect,useRef,useState} from 'react';
import {initialSession,RunSession,type Session} from './session';
import type {Decision,Frame,Evidence} from './view';
import {END_INSTANT} from './scenario';
import {Editor} from './Editor';
import {Knowledge} from './Knowledge';
import {defaultSetup,sameSetup,validateSetup,presetName,type Setup} from './setup';
const percent=(v:number)=>(100*v).toFixed(1)+'%';
const seconds=(ms:number)=>(ms/1000).toFixed(2)+' s';
function DecisionCard({decision:d}:{decision:Decision}){
 return <div className="choice"><div className="choice-heading"><span className="event-tag">Chose</span><h3>{d.chosen}</h3><span className="mode">{d.mode}</span></div>
  <div className="probabilities" aria-label="Recorded choice probabilities">{d.options.map(o=><div className="probability" key={o.action}><div><span>{o.action}</span><strong>{percent(o.probability.value)}</strong></div><div className="bar"><span style={{width:percent(o.probability.value)}}/></div></div>)}</div>
  <p className="small">Choice recorded; {d.observedOutcomes} permitted outcome {d.observedOutcomes===1?'observation':'observations'} linked to this decision.</p>
  <details><summary>What informed this choice?</summary>
   <p className="small">These are the recorded reason inputs. Positive values support an action; negative values oppose it. The simulation combines them into the probabilities above.</p>
   <div className="table-scroll"><table><caption>Reasons at this instant</caption><thead><tr><th>Action / task</th><th>Role</th><th>Strength</th><th>Evidence</th></tr></thead><tbody>{d.reasons.map((r,i)=><tr key={i}><td><strong>{r.action}</strong><br/>{r.task}</td><td>{r.role}</td><td className="number">{r.strength.exact}</td><td>{r.evidence} {r.evidence===1?'record':'records'}</td></tr>)}</tbody></table></div>
   <p className="small">Exact probabilities: {d.options.map(o=>o.action+' '+o.probability.exact).join(' · ')}</p>
  </details>
 </div>;
}
function HistoryStep({frame}:{frame:Frame}){
 return <li className="history-step"><div className="time-marker" aria-label={'Instant '+frame.at}>{String(frame.at).padStart(2,'0')}</div><article className="history-card" id={'instant-'+frame.at} tabIndex={-1}><div className="step-heading"><h3>Instant {frame.at}</h3><span>Committed</span></div>
  {frame.events.map(e=><p className="event" id={'evidence-'+e.kind+e.id} tabIndex={-1} key={e.kind+e.id}><span className={'event-dot '+e.kind}/>{e.text}</p>)}
  {!frame.events.length&&!frame.decisions.length&&<p className="small">No new person evidence or choice in this view.</p>}
  <div className="knowledge-line"><span>Retained person estimate <strong>{frame.estimate?.exact??'Unknown'}</strong></span><span>Own cooperative encounters <strong>{frame.cooperations}</strong></span></div>
  {frame.decisions.map(d=><DecisionCard key={d.id} decision={d}/>)}
 </article></li>;
}
export function App(){
 const [session,setSession]=useState<Session>(initialSession),[draft,setDraft]=useState<Setup>(defaultSetup),controller=useRef<RunSession>();
 const [view,setView]=useState<'history'|'knowledge'>('history'),[selection,setSelection]=useState<{run:number;at:number}|null>(null),[jump,setJump]=useState<Evidence|null>(null);
 useEffect(()=>{if(jump&&view==='history'){document.getElementById('evidence-'+jump.kind+jump.id)?.focus();setJump(null);}},[jump,view]);
 useEffect(()=>{const c=new RunSession(setSession);controller.current=c;return ()=>c.dispose();},[]);
 const running=session.status==='running',last=session.frames.at(-1),chosen=last?.decisions.at(-1);
 const selected=session.frames.find(f=>selection?.run===session.id&&f.at===selection.at)??last;
 const openEvidence=(e:Evidence)=>{setSelection({run:session.id,at:e.at});setView('history');setJump(e);};
 const errors=validateSetup(draft),invalid=Object.keys(errors).length>0,pending=!!session.setup&&!sameSetup(draft,session.setup),prepared=session.frames.find(f=>f.at===3);
 const status=running?(last?'Settling the next instant…':'Preparing your character…'):session.status==='paused'?'Paused at instant 4':session.status==='cancelled'?'Run cancelled':session.status==='error'?'Run stopped':'Ready when you are';
 return <div className="app"><a className="skip-link" href="#history">Skip to history</a>
  <header className="masthead"><a className="brand" href="./" aria-label="CharacterLab home"><span className="brand-icon" aria-hidden="true">c<span>l</span></span>CharacterLab</a><span className="header-note"><span className="status-dot"/> One continuing character</span></header>
  <main><div className="page-heading"><div><p className="eyebrow">Character studio</p><h1>Experience becomes a choice.</h1><p className="intro">Run a short situation. Follow what your character learns and what it decides to do.</p></div><span className="edition">One shared simulation</span></div>
   <div className="workspace"><aside className="character-panel" aria-label="Starting character"><div className="character-banner"><div className="avatar" aria-hidden="true"><span/></div><span className="pill">Character draft</span><h2>Your character</h2><p>Set the starting point. Experience follows.</p></div>
    <div className="character-body"><Editor draft={draft} onChange={setDraft} pending={pending}/>
     <div className="separator"/><p className="section-label">The situation</p><h3>Two tasks. One familiar person.</h3><p>Mixed person evidence and two cooperative encounters come before a choice between available actions.</p>
     <div className="scene-facts"><span>1 simulated character</span><span>4 instants</span><span>Seed · 0</span></div>
     <p className="quiet">The other person is supplied by the situation. A third declared task has no qualifying evidence in this scene.</p>
    </div>
   </aside>
   <section className="results" aria-label="Simulation"><div className="run-panel"><div><p className="section-label">Short simulation</p><h2>From first impression to decision</h2><p>Run your draft, or repeat the recorded setup exactly.</p></div><div className="run-actions"><button className="primary" disabled={running||invalid} onClick={()=>controller.current?.start(draft)}><span aria-hidden="true">▶</span>Run draft</button>{session.setup&&!running&&<button className="secondary" onClick={()=>controller.current?.start(session.setup!)}>Repeat run</button>}{running&&<button className="secondary" onClick={()=>controller.current?.cancel()}>Cancel run</button>}</div></div>
    {invalid&&<p className="validation-note" role="status">Fix the highlighted fields to run this draft. Any recorded run is unchanged.</p>}
    {session.setup&&<div className="recorded-setup" aria-label="Recorded run setup"><div><span className="section-label">{running?'Running setup':'Recorded setup'}</span>{pending&&<span className="draft-badge pending">Draft differs</span>}</div><strong>{presetName(session.setup)}</strong><p>Reserve {session.setup.reserve} · Workspace {session.setup.workspace} · Goals {session.setup.importanceA} / {session.setup.importanceB} · Person evidence {session.setup.reportsVisible?'visible':'hidden'}</p></div>}
    <div className="run-status" role="status" aria-live="polite"><span className={running?'status-dot working':'status-dot'}/><span>{status}</span><span className="run-count">{session.frames.length} / {END_INSTANT}</span>{session.timing&&<span className="duration">{seconds(session.timing.total)}</span>}</div>
    <progress max={END_INSTANT} value={session.frames.length} aria-label="Committed instants"/>
    {session.status==='error'&&<div className="error" role="alert"><strong>The simulation could not reach its pause.</strong><p>{session.error}</p><p>The committed history below is retained. You can retry the same setup.</p></div>}
    {session.status==='cancelled'&&<p className="notice">Stopped before the planned pause. Only committed instants are shown; Repeat run starts the same setup from the beginning.</p>}
    {prepared&&<section className="preparation-result" aria-label="After preparation"><p className="section-label">After preparation · instant 3</p><div><p>Person estimate <strong>{prepared.estimate?.exact??'Unknown'}</strong></p><p>Own cooperative encounters <strong>{prepared.cooperations}</strong></p></div><p className="small">Built during this run from {prepared.reports} admitted person {prepared.reports===1?'observation':'observations'} and its own encounters. These are separate kinds of experience.</p></section>}
    <div className="history-heading" id="history" tabIndex={-1}><h2>Explore the character</h2><span>One run, seen from two angles</span></div>
    <div className="view-toolbar"><div className="view-switch" aria-label="Character views"><button aria-pressed={view==='history'} onClick={()=>setView('history')}>History</button><button aria-pressed={view==='knowledge'} onClick={()=>setView('knowledge')}>Knowledge</button></div>
     {selected&&<div className="instant-picker"><label htmlFor="view-instant">Through instant</label><select id="view-instant" value={selected.at} onChange={e=>setSelection({run:session.id,at:Number(e.target.value)})}>{session.frames.map(f=><option key={f.at} value={f.at}>{f.at}</option>)}</select><button onClick={()=>setSelection(null)} disabled={selected===last}>Latest</button></div>}</div>
    {selected&&<p className="inspection-note">Showing committed knowledge and history through instant {selected.at}.{selected!==last?' Later instants are available in this run.':''}</p>}
    {session.frames.length===0?<div className="empty-state"><div className="empty-orbit" aria-hidden="true"><i/><i/><i/></div><h3>{running?'Your character is getting started.':'A character, before the first encounter.'}</h3><p>{running?'The page stays available while the simulation runs.':'Run the situation to explore observations, personal experience and a real decision.'}</p><div className="empty-steps"><span>Notice</span><b>→</b><span>Learn</span><b>→</b><span>Choose</span></div></div>:view==='knowledge'?<Knowledge frames={session.frames} frame={selected!} onEvidence={openEvidence}/>:<ol className="history-list">{session.frames.filter(f=>f.at<=selected!.at).map(frame=><HistoryStep key={frame.at} frame={frame}/>)}</ol>}
    {session.status==='paused'&&<div className="finish-note"><span aria-hidden="true">✓</span><div><strong>{chosen?'The character chose '+chosen.chosen+'.':'Four instants are recorded.'}</strong><p>Paused here for inspection. Later events remain in the scenario; this is not the end of its history.</p></div></div>}
    {session.timing&&<details className="run-details"><summary>Run details</summary><dl className="technical"><div><dt>Worker startup</dt><dd>{seconds(session.timing.startup)}</dd></div><div><dt>Preparation</dt><dd>{seconds(session.timing.prepare)}</dd></div><div><dt>Simulation</dt><dd>{seconds(session.timing.settle)}</dd></div><div><dt>History projection</dt><dd>{seconds(session.timing.project)}</dd></div><div><dt>State fingerprint</dt><dd className="fingerprint">{session.fingerprint}</dd></div></dl><p>Accepted assembled engine · rules 0.186 · M488 source · seed 0. Fresh run with the recorded settings. All future events remain in the scenario.</p></details>}
   </section></div>
  </main><footer><span>CharacterLab</span><span>One character. One history.</span></footer>
 </div>;
}
