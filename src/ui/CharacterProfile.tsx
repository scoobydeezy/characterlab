import { effectiveProfile,fieldName,isTaskField,taskDefaults,assignmentFor } from './tasks';
import { StartingSettings } from './StartingSettings';
import { useEffect,useRef,useState } from 'react';
import { profileFields,profileGroups,profileCoverage,profileErrors,defaultProfile,changedProfile,parseProfileNumber } from './profile';
import { PROFILE_IMPLEMENTATION,presetName,defaultSetup,type Setup } from './setup';
export function Profile({ draft,onChange,onClose }: { draft: Setup; onChange: (s: Setup) => void; onClose: () => void }) {
  const dialog=useRef<HTMLDialogElement>(null),[search,setSearch]=useState(''),[changedOnly,setChangedOnly]=useState(false);
  useEffect(() => { const d=dialog.current!; d.showModal(); return () => d.close(); },[]);
  const close=() => { dialog.current?.close(); onClose(); document.getElementById("open-character-profile")?.focus(); };
  const profile=effectiveProfile(draft), defaults=taskDefaults(draft);
  const errors=profileErrors(profile,draft.reserve);
  if(!errors.firstDelay && parseProfileNumber(profile.firstDelay).numerator!==0n)errors.firstDelay='The first action requires immediate delivery.';
  const originalChanges=changedProfile(draft.profile);
  const changed=profileFields.filter(f=>isTaskField(f.id)?Object.hasOwn(draft.taskEdits??{},f.id):originalChanges.includes(f));
  const query=search.trim().toLowerCase();
  const visible=profileFields.map(f=>({...f,label:fieldName(draft,f.label),default:isTaskField(f.id)?defaults[f.id]:f.default,...(f.id==='firstDelay'?{max:'0',hint:'This action requires immediate delivery. The second action can be delayed.'}:{})})).filter(f => (!changedOnly||changed.some(c => c.id===f.id))&&(!query||(f.label+' '+f.group+' '+f.hint).toLowerCase().includes(query)));
  const showStarting=(!query||'starting point experience history preparation reserve workspace goals importance observations'.includes(query))&&(!changedOnly||(['reserve','workspace','importanceA','importanceB','history','reportsVisible'] as const).some(k => draft[k]!==defaultSetup[k]));
  const set=(id: string,value: string) => {
    if(isTaskField(id)){
      const taskEdits={...draft.taskEdits};
      if(value===defaults[id])delete taskEdits[id];
      else taskEdits[id]=value;
      onChange({...draft, taskEdits:Object.keys(taskEdits).length?taskEdits:undefined});
    }else onChange({ ...draft,implementation: PROFILE_IMPLEMENTATION,profile: { ...draft.profile,[id]: value } });
  };
  return <dialog ref={dialog} className="profile-dialog" aria-labelledby="profile-title" onCancel={e => { e.preventDefault(); close(); }}>
    <header className="profile-header">
      <div>
        <p className="eyebrow">Character draft</p>
        <h2 id="profile-title">Character profile</h2>
        <p>
          {presetName(draft)} · {profileFields.length} profile settings · {changed.length} edits · {assignmentFor(draft).goals.map(g=>g.name).join(' / ')}</p>
      </div>
      <button className="secondary" onClick={close}>Done</button>
    </header>
    <div className="profile-tools">
      <label className="profile-search">Find a setting<input autoFocus type="search" placeholder="Try satiation, recovery, memory…" value={search} onChange={e => setSearch(e.target.value)} />
      </label>
      <label className="profile-changed">
        <input type="checkbox" checked={changedOnly} onChange={e => setChangedOnly(e.target.checked)} />Only changed</label>
      <button className="secondary" disabled={!changed.length} onClick={() => onChange({ ...draft,profile: defaultProfile,taskEdits:undefined })}>Reset profile values</button>
    </div>
    <div className="profile-scroll">
      <details className="profile-coverage">
        <summary>Does this situation use every setting?</summary>
        <p>Not necessarily. The event schedule shows which experiences were supplied, and trace details show which stages ran. Per-setting consumption is not instrumented, so a setting is not labelled unused merely because a choice stayed the same. Compare probabilities and retained state as well as the final action.</p>
      </details>
      <p className="profile-intro">These settings configure one continuing character. Biology uses abstract simulation units. Knowledge, relationships and acquired skills still develop through experience. Starting conditions and preparation history are editable below and on the main page.</p>
      <p className="profile-version">Every value is saved with the run. You can restore reference values individually or reset the whole profile. The reference character remains available from the implementation menu.</p>
      {showStarting&&<section className="profile-group" aria-label="Starting point and experience">
        <div className="profile-group-heading">
          <h3>Starting point &amp; experience</h3>
          <p>These settings and the profile values below fully define each character preset. Selecting a preset restores all of them.</p>
        </div>
        <StartingSettings draft={draft} onChange={onChange} prefix="profile-start" />
      </section>}
      <p className="profile-results" role="status">
        {visible.length} profile settings shown{showStarting? ' · starting conditions shown':''}{Object.keys(errors).length? ' · '+Object.keys(errors).length+' issues to resolve before running':''}
      </p>
      {profileGroups.map((g,i) => {
const fields=visible.filter(f => f.group===g.name); return fields.length? <section className="profile-group" key={g.name} aria-labelledby={'profile-group-'+i}>
          <div className="profile-group-heading">
            <h3 id={'profile-group-'+i}>
              {g.name}
            </h3>
            <p>
              {g.hint} {g.name==='Task criteria'&&'These targets follow the situation and any personal standard. Your task edits are reset when switching situations or presets.'}
            </p>
          </div>
          <div className="profile-grid">
            {fields.map(f => {
              const id='profile-'+f.id,error=errors[f.id],value=profile[f.id],different=changed.some(c => c.id===f.id);
              let slider=0; try { const q=parseProfileNumber(value); slider=Number(q.numerator)/Number(q.denominator); } catch {/* Keep invalid exact text visible. */ }
              return <div className={'profile-field'+(different? ' is-changed':'')} key={f.id}>
                <div className="profile-field-title">
                  <label htmlFor={id}>
                    {f.label}
                  </label>
                  {different&&<span className="profile-edit-dot" aria-label="Changed" />}
                </div>
                <div className="profile-input-row">
                  {f.kind==='b'? <select id={id} value={value} aria-describedby={id+'-help'} onChange={e => set(f.id,e.target.value)}>
                    <option value="0">Off</option>
                    <option value="1">On</option>
                  </select>:<input id={id} type="text" inputMode={f.kind==='q'? 'decimal':'numeric'} value={value} autoComplete="off" aria-invalid={!!error} aria-describedby={id+'-help'+(error? ' '+id+'-error':'')} onChange={e => set(f.id,e.target.value)} />}
                  <button className="text-button" disabled={!different} aria-label={'Reset '+f.label} onClick={() => set(f.id,f.default)}>Reset</button>
                </div>
                {f.max&&f.max!==f.min&&f.kind!=='b'&&<input className="profile-range" type="range" min={f.min} max={f.max} step={f.kind==='q'? 'any':'1'} value={Number.isFinite(slider)? slider:0} disabled={!!error} aria-label={f.label+' slider'} onChange={e => set(f.id,e.target.value)} />}
                <p id={id+'-help'} className="field-hint">
                  {f.hint}
                </p>
                <small className="profile-default">{isTaskField(f.id)?'Starting value':'Reference'} · {f.kind==='b'? (f.default==='1'? 'On':'Off'):f.default}{f.kind==='q'? ' · decimals or exact fractions':''}
                </small>
                {error&&<p id={id+'-error'} className="field-error" role="alert">
                  {error}
                </p>}
              </div>;
            })}
          </div>
        </section>:null;
})}
      {!visible.length&&!showStarting&&<p className="profile-empty">No settings match. Try another term or turn off “Only changed”.</p>}
      <details className="profile-coverage">
        <summary>Where are knowledge, personality and other inputs?</summary>
        {profileCoverage.map(c =>
          <div key={c.label}>
            <h4>
              {c.label} <span>
                {c.status}
              </span>
            </h4>
            <p>
              {c.detail}
            </p>
          </div>)}
      </details>
    </div>
    <footer className="profile-footer">
      <span>Draft changes only. Close this profile, then choose Run draft.</span>
      <button className="primary" onClick={close}>Done editing</button>
    </footer>
  </dialog>;
}
