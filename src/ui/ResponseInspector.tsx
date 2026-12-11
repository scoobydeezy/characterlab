import { useEffect,useRef } from 'react';
import type { Frame } from './view';
import type { Response } from './explanation';
export function ResponseInspector({ frame,response: r,onClose }: {
  frame: Frame;
  response: Response;
  onClose: () => void;
}) {
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(() => { const d=dialog.current!,previous=document.activeElement as HTMLElement|null; d.showModal(); return () => { d.close(); previous?.focus(); }; },[]);
  const decision=frame.decisions.find(d => d.id===r.id),cited=new Set(decision?.reasons.flatMap(x => x.evidenceRefs)??[]),evidence=frame.evidence.filter(e => cited.has(e.id));
  return <dialog ref={dialog} className="profile-dialog response-dialog" aria-labelledby="response-title" onCancel={e => { e.preventDefault(); onClose(); }}>
    <header className="profile-header">
      <div>
        <p className="eyebrow">Recorded response · instant {r.at}
        </p>
        <h2 id="response-title">Why this response?</h2>
        <p>
          {decision?.chosen??r.verdict}
        </p>
      </div>
      <button className="secondary" onClick={onClose}>Close explanation</button>
    </header>
    <div className="profile-scroll">
      <p>These are the frozen inputs and outcome of this response. Later experiences do not revise this explanation.</p>
      <section>
        <h3>1. What was available to think about?</h3>
        <p>Active tasks: {r.tasks.join(', ')||'None selected'}. Task forecast: <strong>
          {r.forecast??'Unknown / unavailable'}
        </strong>.</p>
      </section>
      <section>
        <h3>2. How did those tasks look?</h3>
        {r.appraisals.length? <ul>
          {r.appraisals.map(a => <li key={a.task}>
            {a.task}: {a.status}{a.distance? ' · distance '+a.distance:''}
          </li>)}
        </ul>:<p>No task appraisal rows.</p>}
      </section>
      <section>
        <h3>3. Which actions and reasons reached the decision?</h3>
        <p>
          {r.verdict}. Candidates: {r.candidates.map(c => c.label).join(', ')||'None'}.</p>
        {decision&&<>
          <div className="table-scroll">
            <table>
              <caption>Recorded support and opposition</caption>
              <thead>
                <tr>
                  <th>Task / action</th>
                  <th>Role</th>
                  <th>Strength</th>
                  <th>Basis records</th>
                </tr>
              </thead>
              <tbody>
                {decision.reasons.map((x,i) => <tr key={i}>
                  <td>
                    {x.task} · {x.action}
                  </td>
                  <td>
                    {x.role}
                  </td>
                  <td>
                    {x.strength.exact}
                  </td>
                  <td>
                    {x.evidence}
                    <small>
                      {x.basisTypes?.join(', ')??'Source kinds not mapped'}
                    </small>
                  </td>
                </tr>)}
              </tbody>
            </table>
          </div>
          <p>
            {decision.mode}: {decision.options.map(o => o.action+' '+o.probability.exact).join(' · ')}.</p>
          <p className="small">Recorded margin {r.margin}; conflict mass {r.conflict}; stake {r.stake}. These are model quantities, not a general confidence score. A candidate absent from the final probabilities has no mapped arbitration entry; absence alone does not establish inhibition.</p>
        </>}
      </section>
      <details className="arbitration-detail">
        <summary>How reason strengths become probabilities</summary>
        <p>The recorded role totals are compiled into reason score distributions. The engine combines those distributions by action and calculates winning probabilities; automatic decisions may require no draw. These are the recorded operands, not a reconstructed explanation.</p>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Action</th>
                <th>Role totals</th>
                <th>Die / modifiers</th>
                <th>Score: probability</th>
              </tr>
            </thead>
            <tbody>
              {r.nuclei?.map((n,i) =>
                <tr key={i}>
                  <th>
                    {n.action}
                  </th>
                  <td>
                    {n.roles}
                  </td>
                  <td>
                    {n.die} sides; standing {n.standing}; situation {n.situation}; context {n.context??'Not present'}
                  </td>
                  <td>
                    {n.distribution}
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>
        {!r.nuclei?.length&&<p>No compiled reason distributions for this response.</p>}
      </details>
      <section>
        <h3>4. Which evidence is linked?</h3>
        {evidence.length? <ul>
          {evidence.map(e => <li key={e.kind+e.id}>Instant {e.at}: {e.text}
          </li>)}
        </ul>:<p>No person-observation source is mapped. Other recorded source kinds are listed with the reasons above.</p>}
      </section>
      <section>
        <h3>5. What was attempted and what happened?</h3>
        {r.execution.length? <ul>
          {r.execution.map((x,i) => <li key={i}>Requested {x.requested} physical units; completed {x.completed}. <strong>Simulator outcome</strong>.</li>)}
        </ul>:<p>No linked execution record.</p>}
        <p>Permitted outcome observations: {decision?.observedOutcomes??0}. A simulator outcome does not automatically become character knowledge.</p>
      </section>
      <section>
        <h3>6. What changed afterward?</h3>
        <p>Use the history and Body &amp; learning readouts at this instant and the next. They show committed changes; this inspector does not attribute every same-instant change to this one response.</p>
      </section>
      <details>
        <summary>Reading this explanation</summary>
        <p>The task forecast, person belief and bodily evidence are separate. This inspector shows frozen operands, not every upstream exclusion cause. Non-person evidence kinds remain visible even when their links are not mapped. A citation is not proof of sole causation, and a simulator outcome is not automatically character knowledge.</p>
      </details>
    </div>
  </dialog>;
}
