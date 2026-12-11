import { useState } from 'react';
import { chartPoints,numericValue,pairedDraws,type InspectionRun } from './inspection';
export function RunInsights({ run,pinned,at,onInstant }: { run: InspectionRun; pinned?: InspectionRun; at: number; onInstant: (n: number) => void }) {
  const [key,setKey]=useState('metric/reserve'),[family,setFamily]=useState('All');
  const choices=[...new Map([...(pinned?.frames??[]),...run.frames].flatMap(f => f.inspection?.fields.filter(v => v.status==='known'&&numericValue(v.value)!==undefined).map(v => [v.key,v.group+' · '+v.label] as const)??[])).entries(),['cost/settle','Cost · simulation milliseconds'],['cost/project','Cost · projection milliseconds'],['size/state','Size · serialized state bytes'],['size/records','Size · stored state leaves']];
  const times=[...new Set([...(pinned?.frames??[]),...run.frames].map(f => f.at))].sort((a,b) => a-b);
  const chosen=choices.some(c => c[0]===key)? key:choices[0]?.[0]??'size/state',a=pinned? chartPoints(pinned,chosen,times):[],b=chartPoints(run,chosen,times),all=[...a,...b],values=all.flatMap(p => p.value===undefined? []:[p.value]);
  const low=Math.min(...values),high=Math.max(...values),pad=(high-low||1)*.08,minX=Math.min(...all.map(p => p.at)),maxX=Math.max(...all.map(p => p.at));
  const x=(n: number) => 50+(n-minX)/(maxX-minX||1)*600,y=(n: number) => 185-(n-low+pad)/(high-low+2*pad)*150;
  const path=(points: typeof a) => {
let active=false; return points.map(p => { if(p.value===undefined) { active=false; return ''; } const command=active? 'L':'M'; active=true; return command+x(p.at)+','+y(p.value); }).join(' ');
};
  const checkpoint=run.frames.find(f => f.at===at),inspection=checkpoint?.inspection,draws=pinned? pairedDraws(pinned,run,at):undefined;
  return <section className="run-insights" aria-label="History tools">
    <details open>
      <summary>History over time</summary>
      <label className="chart-select">Quantity<select aria-label="Chart quantity" value={chosen} onChange={e => setKey(e.target.value)}>
        {choices.map(([id,label]) =>
          <option value={id} key={id}>
            {label}
          </option>)}
      </select>
      </label>
      <p className="small">
        {pinned? 'A: '+pinned.label+' · B: '+run.label:run.label}. Missing or unknown samples leave gaps. Select a point or use the exact-values table.</p>
      {values.length? <svg viewBox="0 0 700 220" className="history-chart" role="img" aria-label={'History of '+choices.find(c => c[0]===chosen)?.[1]}>
        <line x1="50" y1="185" x2="650" y2="185" stroke="#a7b6a2" />
        <text x="5" y="40">
          {high.toPrecision(3)}
        </text>
        <text x="5" y="185">
          {low.toPrecision(3)}
        </text>
        <text x="50" y="212">
          {minX}
        </text>
        <text x="630" y="212">
          {maxX}
        </text>
        {[{ points: a,color: '#365caa',label: 'A' },{ points: b,color: '#39794c',label: pinned? 'B':'Run' }].map(s =>
          <g key={s.label}>
            <path d={path(s.points)} fill="none" stroke={s.color} strokeWidth="2" />
            {s.points.filter(p => p.value!==undefined).map(p =>
              <circle key={p.at} cx={x(p.at)} cy={y(p.value!)} r={p.at===at? 5:3} fill={s.color} role="button" tabIndex={0} aria-label={s.label+' instant '+p.at+' value '+p.exact} onClick={() => onInstant(p.at)} onKeyDown={e => { if(e.key==='Enter'||e.key===' ') onInstant(p.at); }}>
                <title>
                  {s.label+' · instant '+p.at+' · '+p.exact}
                </title>
              </circle>)}
          </g>)}
      </svg>:<p>No numeric samples for this quantity.</p>}
      <p className="chart-legend">
        {pinned&&<span className="series-a">A · blue</span>}
        <span className="series-b">
          {pinned? 'B':'Run'} · green</span>
      </p>
      <details>
        <summary>Exact values</summary>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Instant</th>
                {pinned&&<th>A</th>}
                <th>
                  {pinned? 'B':'Run'}
                </th>
              </tr>
            </thead>
            <tbody>
              {[...new Set(all.map(p => p.at))].sort((a,b) => a-b).map(t =>
                <tr key={t}>
                  <th>
                    <button onClick={() => onInstant(t)}>
                      {t}
                    </button>
                  </th>
                  {pinned&&<td>
                    {a.find(p => p.at===t)?.exact??'Unknown / not recorded'}
                  </td>}
                  <td>
                    {b.find(p => p.at===t)?.exact??'Unknown / not recorded'}
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </details>
    </details>
    <details>
      <summary>Supplied event schedule</summary>
      <p className="small">Simulator inputs, including future scheduled events. Being scheduled is not proof that the character perceived an event.</p>
      {[...(pinned? [pinned]:[]),run].map((r,i) =>
        <div key={i}>
          <h4>
            {pinned? (i? 'B · ':'A · '):''}{r.label}
          </h4>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Instant / phase</th>
                  <th>Supplied event</th>
                  <th>Input preview</th>
                </tr>
              </thead>
              <tbody>
                {r.schedule.map((s,j) =>
                  <tr key={j} className={s.at===at? 'changed-row':''}>
                    <th>
                      {s.at} / {s.phase}{s.at>at? ' · later':''}
                    </th>
                    <td>
                      {s.kind}
                    </td>
                    <td>
                      {s.detail}
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
          {!r.schedule.length&&<p>Schedule not available in this record.</p>}
        </div>)}
    </details>
    <details>
      <summary>Checkpoint costs and size</summary>
      <p className="small">Single-run measurements. Projection includes inspection work; serialized byte counts are not heap usage. Imported and continued runs omit benchmark timing. Per-stage timing is not instrumented.</p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Instant</th>
              <th>Simulation ms</th>
              <th>Projection ms</th>
              <th>State bytes</th>
              <th>Output / trace bytes</th>
              <th>State leaves</th>
            </tr>
          </thead>
          <tbody>
            {run.frames.map(f =>
              <tr key={f.at}>
                <th>
                  {f.at}
                </th>
                <td>
                  {f.inspection?.cost?.settleMs.toFixed(2)??'Not measured'}
                </td>
                <td>
                  {f.inspection?.cost?.projectMs.toFixed(2)??'Not measured'}
                </td>
                <td>
                  {f.inspection?.stateBytes.toLocaleString()??'Unavailable'}
                </td>
                <td>
                  {f.inspection? f.inspection.outputBytes.toLocaleString()+' / '+f.inspection.traceBytes.toLocaleString():'Unavailable'}
                </td>
                <td>
                  {f.inspection?.state.length??'Unavailable'}
                </td>
              </tr>)}
          </tbody>
        </table>
      </div>
    </details>
    <details>
      <summary>Simulator details · instant {at}
      </summary>
      <p className="small">World/internal diagnostics, separate from the character's permitted evidence. Previews are abbreviated; state fingerprints cover full values.</p>
      {inspection? <>
        <details>
          <summary>Trace activity by stage</summary>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Stage / phase</th>
                  <th>Events</th>
                  <th>Reads / writes</th>
                  <th>Last output preview</th>
                </tr>
              </thead>
              <tbody>
                {inspection.trace.map((t,i) =>
                  <tr key={i}>
                    <th>
                      {t.name} / {t.phase}
                    </th>
                    <td>
                      {t.count}
                    </td>
                    <td>
                      {t.reads} / {t.writes}
                    </td>
                    <td>
                      {t.output}
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </details>
        <details>
          <summary>Random draws</summary>
          <p>
            {draws? draws.status+' · '+draws.matched+' paired draws':'Pin another run to check pairing.'}
          </p>
          <p className="small">Bounded draw results are zero-based. Reason faces, rounding and tie draws have separate purposes; this is not one probability-wheel roll.</p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Purpose</th>
                  <th>Result / domain</th>
                  <th>Effective key</th>
                </tr>
              </thead>
              <tbody>
                {inspection.draws.map((d,i) =>
                  <tr key={i}>
                    <th>
                      {d.purpose}
                    </th>
                    <td>
                      {d.result} / {d.span}
                    </td>
                    <td>
                      <code>
                        {d.key}
                      </code>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
          {!inspection.draws.length&&<p>No random draw recorded at this instant.</p>}
        </details>
        <details>
          <summary>Stored state by family</summary>
          <label>State family<select aria-label="State family" value={family==='All'||inspection.state.some(s => s.family===family)? family:'All'} onChange={e => setFamily(e.target.value)}>
            <option>All</option>
            {[...new Set(inspection.state.map(s => s.family))].map(f =>
              <option key={f}>
                {f}
              </option>)}
          </select>
          </label>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Family / path</th>
                  <th>Preview</th>
                  <th>Bytes</th>
                </tr>
              </thead>
              <tbody>
                {inspection.state.filter(s => family==='All'||!inspection.state.some(x => x.family===family)||s.family===family).map(s =>
                  <tr key={s.path}>
                    <th>
                      {s.family}
                      <small>
                        {s.label}
                      </small>
                    </th>
                    <td>
                      {s.value}
                      <details>
                        <summary>Exact fingerprint</summary>
                        <code>
                          {s.hash}
                        </code>
                      </details>
                    </td>
                    <td>
                      {s.bytes}
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </details>
      </>:<p>No inspection checkpoint at this instant.</p>}
    </details>
  </section>;
}
export function InspectionHelp() {
return <details className="inspection-help">
    <summary>How to read these results</summary>
    <ul>
      <li>Physical state and scheduled world inputs are simulator information. Perceived and learned values come from recorded evidence.</li>
      <li>Unknown, unavailable, missing and zero are different. Cited evidence is not proof of sole causation.</li>
      <li>Semantic comparisons cover the mapped fields. Full acceptance tests remain necessary before claiming an optimized engine preserves behavior.</li>
      <li>Equal seeds alone do not prove shared dice. Pairing checks seed identity, effective key, domain and result.</li>
      <li>Timings describe this run and machine. Continue/import replay and stage-level profiling remain separate from simulation benchmarks.</li>
    </ul>
  </details>;
}
