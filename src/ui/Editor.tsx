import {changedProfile} from './profile';
import {fields,profiles,profileFor,selectProfile,situations,FULL_IMPLEMENTATION,PROFILE_IMPLEMENTATION,reserveMaximum,type Setup,validateSetup} from './setup';
export function Editor({draft,onChange,pending,onOpenProfile}:{draft:Setup;onChange:(s:Setup)=>void;pending:boolean;onOpenProfile:()=>void}){
 const errors=validateSetup(draft);
 return <div className="editor">
  <div className="editor-heading"><p className="section-label">Character setup</p><span className={'draft-badge '+(pending?'pending':'')}>{pending?'Unrun changes':'Draft'}</span></div>
  <div className="selection-fields">
   <label htmlFor="implementation">Implementation</label><select id="implementation" value={draft.implementation} onChange={e=>onChange({...draft,implementation:e.target.value as Setup['implementation']})}>
    <option value={PROFILE_IMPLEMENTATION}>Full character · configurable 0.187</option><option value={FULL_IMPLEMENTATION}>Full character · accepted 0.186</option><option value="optimized" disabled>Optimized character · not built yet</option>
   </select>
   <label htmlFor="character-preset">Character preset</label><select id="character-preset" value={profileFor(draft)?.id??'custom'} onChange={e=>onChange(selectProfile(draft,e.target.value))}>
    <option value="custom" disabled>Custom character</option>{profiles.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
   </select><p className="field-hint">{profileFor(draft)?.description??'Your edited characteristics and preparation history.'}</p>
   <label htmlFor="situation">Situation</label><select id="situation" value={draft.situation} onChange={e=>onChange({...draft,situation:e.target.value as Setup['situation']})}>
    {situations.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
   </select><p className="field-hint">{situations.find(s=>s.id===draft.situation)?.description}</p>
  </div>
  <button id="open-character-profile" className="secondary profile-open" onClick={onOpenProfile}>Open character profile <span>{changedProfile(draft.profile).length} edits</span></button>
  {errors.profile&&<p className="field-error" role="alert">{errors.profile}</p>}
  <details className="profile-details"><summary>Edit character settings</summary>
  <label htmlFor="experience">Preparation history</label><select id="experience" value={draft.history} onChange={e=>onChange({...draft,history:e.target.value as Setup['history']})}>
   <option value="history">Participate in cooperation</option><option value="witness">Observe cooperation</option><option value="breach">Cooperation followed by breach</option>
  </select>
  <p className="preparation-note">Starts without learned person knowledge. Visible encounters at instants 1–2 build its own experience; reports at 1–3 build its person estimate. Presets change declared capacities, priorities and experience, not all personality dimensions.</p>
  <div className="control-fields">{fields.map(field=>{
   const error=errors[field.key],id='setup-'+field.key;
   return <div className="control-field" key={field.key}>
    <div className="control-label"><label htmlFor={id}>{field.label}</label><input id={id} className="numeric" type="text" inputMode={field.key==='workspace'?'numeric':'decimal'} autoComplete="off" value={draft[field.key]} aria-invalid={!!error} aria-describedby={id+'-hint'+(error?' '+id+'-error':'')} onChange={e=>onChange({...draft,[field.key]:e.target.value})}/></div>
    <input type="range" min="0" max={field.key==='reserve'?reserveMaximum(draft):field.max} step={field.key==='workspace'?'1':'any'} value={error?0:Number(draft[field.key])} aria-label={field.label+' slider'} aria-valuetext={error?'Invalid numeric entry':draft[field.key]} aria-describedby={id+'-hint'} onChange={e=>onChange({...draft,[field.key]:e.target.value})}/>
    <p id={id+'-hint'} className="field-hint">{field.hint}</p>
    {error&&<p id={id+'-error'} className="field-error" role="alert">{error}</p>}
   </div>;
  })}</div>
  <label className="report-toggle"><input type="checkbox" checked={draft.reportsVisible} onChange={e=>onChange({...draft,reportsVisible:e.target.checked})}/><span><strong>Observe the familiar person</strong><small>Allow person observations at instants 1–3. When off, neither the reports nor these encounters become known.</small></span></label>
  </details>
  <p className="draft-help">Changing this draft never changes a running or recorded history. Run it when you’re ready.</p>
 </div>;
}
