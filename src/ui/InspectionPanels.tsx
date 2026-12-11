import { useState } from 'react';
import { compareInspection,pairedDraws,type InspectionRun } from './inspection';
import type { Frame } from './view';
export function SemanticComparison({ a,b,at,onInstant }: {
  a: InspectionRun;
  b: InspectionRun;
  at: number;
  onInstant: (n: number) => void;
}) {
  const result=compareInspection(a,b),pair=pairedDraws(a,b,at),[onlyDifferent,setOnlyDifferent]=useState(true);
  const times=[...new Set([...a.frames,...b.frames].map(f => f.at))].sort((a,b) => a-b),groups=[...new Set([...a.frames,...b.frames].flatMap(f => f.inspection?.fields.map(v => v.group)??[])),'Coverage'];
  const af=a.frames.find(f => f.at===at),bf=b.frames.find(f => f.at===at),left=af?.inspection?.fields??[],right=bf?.inspection?.fields??[];
  const keys=[...new Set([...left,...right].map(f => f.key))];
  return <section className="comparison" aria-label="Run comparison">
    <h2>What changed?</h2>
    <button className="evidence-link" onClick={() => { const url=URL.createObjectURL(new Blob([JSON.stringify({ format: 'characterlab-semantic-comparison/1',a,b,result })],{ type: 'application/json' })); const link=document.createElement('a'); link.href=url; link.download='characterlab-semantic-comparison.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url),1000); }}>Export semantic comparison</button>
    <p>
      <strong>A:</strong> {a.label} · {a.implementation}
      <br />
      <strong>B:</strong> {b.label} · {b.implementation}
    </p>
    <p>
      {result.complete? 'All mapped semantic fields agree.':result.rows.length+' differences or coverage gaps.'} {result.matched} fields match across the recorded checkpoints.</p>
    {result.first&&<button className="evidence-link" onClick={() => onInstant(result.first!.at)}>First difference · instant {result.first.at} · {result.first.label}
    </button>}
    <details>
      <summary>Recorded configurations</summary>
      <p>A · {a.implementation}
      </p>
      <pre>
        {a.sourceKey??'Configuration identity unavailable'}
      </pre>
      <p>B · {b.implementation}
      </p>
      <pre>
        {b.sourceKey??'Configuration identity unavailable'}
      </pre>
    </details>
    <p className="small">This checks mapped semantics, not complete model equivalence. Different configurations may intentionally differ. Missing instants and unsupported mappings cannot pass.</p>
    <details>
      <summary>Differences across the whole history</summary>
      <div className="table-scroll">
        <table>
          <caption>Instant × comparison stage</caption>
          <thead>
            <tr>
              <th>Instant</th>
              {groups.map(g => <th key={g}>
                {g}
              </th>)}
            </tr>
          </thead>
          <tbody>
            {times.map(t => <tr key={t}>
              <th>
                <button onClick={() => onInstant(t)}>
                  {t}
                </button>
              </th>
              {groups.map(g => {
                const n=result.rows.filter(r => r.at===t&&r.group===g).length; const present=[...a.frames,...b.frames].some(f => f.at===t&&f.inspection?.fields.some(x => x.group===g)); return <td key={g} className={n? 'changed-row':''}>
                  {n? n+' differences':!a.frames.some(f => f.at===t)||!b.frames.some(f => f.at===t)? 'Checkpoint missing':g==='Coverage'? '—':result.rows.some(r=>r.at===t&&r.group==='Coverage')? 'Not compared':present? 'Match':'Not mapped'}
                </td>;
              })}
            </tr>)}
          </tbody>
        </table>
      </div>
    </details>
    <label className="inspection-filter">
      <input type="checkbox" checked={onlyDifferent} onChange={e => setOnlyDifferent(e.target.checked)} /> Differences only</label>
    <div className="table-scroll">
      <table>
        <caption>Semantic values at instant {at}
        </caption>
        <thead>
          <tr>
            <th>Quantity</th>
            <th>A</th>
            <th>B</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {result.rows.filter(r=>r.at===at&&r.group==='Coverage').map(r=><tr key={'coverage/'+r.key} className="changed-row"><th>{r.label}</th><td>{r.a}</td><td>{r.b}</td><td>{r.status}</td></tr>)}
          {!result.rows.some(r=>r.at===at)&&onlyDifferent&&<tr><td colSpan={4}>All mapped fields agree at this instant.</td></tr>}
          {keys.filter(k => !onlyDifferent||result.rows.some(r => r.at===at&&r.key===k)).map(k => {
            const l=left.find(f => f.key===k),r=right.find(f => f.key===k),diff=result.rows.find(r => r.at===at&&r.key===k); return <tr key={k} className={diff? 'changed-row':''}>
              <th>
                {(l??r)!.label}
              </th>
              <td>
                {l? l.value:'Not mapped'}
              </td>
              <td>
                {r? r.value:'Not mapped'}
              </td>
              <td>
                {diff?.status??'Match'}
              </td>
            </tr>;
          })}
        </tbody>
      </table>
    </div>
    {(!af||!bf)&&<p>Checkpoint missing in {!af? 'A':'B'}; no comparison is inferred.</p>}
    <p>
      <strong>Shared dice:</strong> {pair.status} · {pair.matched} matched, {pair.totalA} / {pair.totalB} recorded draws. Pairing is per purpose/key/domain, not a single cumulative-probability roll.</p>
    <details>
      <summary>Simulator storage differences at this instant</summary>
      {af?.inspection&&bf?.inspection&&af.inspection.stateLayout===bf.inspection.stateLayout? <div className="table-scroll">
        <table>
          <caption>Same-layout state paths · hashes cover full values; previews are abbreviated</caption>
          <thead>
            <tr>
              <th>Family / path</th>
              <th>A</th>
              <th>B</th>
            </tr>
          </thead>
          <tbody>
            {[...new Set([...af.inspection.state,...bf.inspection.state].map(s => s.path))].map(path => {
              const x=af.inspection!.state.find(s => s.path===path),y=bf.inspection!.state.find(s => s.path===path); if(x?.hash===y?.hash)
                return null; return <tr key={path}>
                  <th>
                    {(x??y)!.family}
                    <small>
                      {(x??y)!.label}
                    </small>
                  </th>
                  <td>
                    {x?.value??'Absent'}
                  </td>
                  <td>
                    {y?.value??'Absent'}
                  </td>
                </tr>;
            })}
          </tbody>
        </table>
      </div>:<p>Storage layouts differ or are unavailable. Use the semantic comparison above; old paths are not preservation requirements.</p>}
    </details>
  </section>;
}
export function RetainedKnowledge({ frame }: {
  frame: Frame;
}) {
  const fields=frame.inspection?.fields.filter(f => ['Knowledge','Learned','Perceived','Retained state and appraisal'].includes(f.group))??[];
  return fields.length? <section className="preparation-result" aria-label="Retained state and appraisal">
    <h3>What experience has left behind</h3>
    <p className="small">Retained state, perceived quantities and recorded appraisal. These are not all beliefs; physical world state is kept in the simulator details.</p>
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Quantity</th>
            <th>Value</th>
            <th>Kind</th>
          </tr>
        </thead>
        <tbody>
          {fields.map(f => <tr key={f.key}>
            <th>
              {f.label}
            </th>
            <td>
              {f.value}
            </td>
            <td>
              {f.group}
            </td>
          </tr>)}
        </tbody>
      </table>
    </div>
  </section>:null;
}
