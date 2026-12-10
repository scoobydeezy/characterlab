import {fields,presetName,type Setup,validateSetup} from './setup';
export function Editor({draft,onChange,pending}:{draft:Setup;onChange:(s:Setup)=>void;pending:boolean}){
 const errors=validateSetup(draft);
 return <div className="editor">
  <div className="editor-heading"><p className="section-label">Character setup</p><span className={'draft-badge '+(pending?'pending':'')}>{pending?'Unrun changes':'Draft'}</span></div>
  <fieldset className="presets"><legend>Experience preset</legend>
   {(['history','witness'] as const).map(history=><label className={'preset '+(draft.history===history?'selected':'')} key={history}>
    <input type="radio" name="experience" value={history} checked={draft.history===history} onChange={()=>onChange({...draft,history})}/>
    <span><strong>{presetName({...draft,history})}</strong><small>{history==='history'?'Take part in two cooperative encounters.':'Watch the same encounters without taking part.'}</small></span>
   </label>)}
  </fieldset>
  <p className="preparation-note">Both start without learned person knowledge. Visible encounters build experience at instants 1 and 2.</p>
  <div className="control-fields">{fields.map(field=>{
   const error=errors[field.key],id='setup-'+field.key;
   return <div className="control-field" key={field.key}>
    <div className="control-label"><label htmlFor={id}>{field.label}</label><input id={id} className="numeric" type="text" inputMode={field.key==='workspace'?'numeric':'decimal'} autoComplete="off" value={draft[field.key]} aria-invalid={!!error} aria-describedby={id+'-hint'+(error?' '+id+'-error':'')} onChange={e=>onChange({...draft,[field.key]:e.target.value})}/></div>
    <input type="range" min="0" max={field.max} step={field.key==='workspace'?'1':'any'} value={error?0:Number(draft[field.key])} aria-label={field.label+' slider'} aria-valuetext={error?'Invalid numeric entry':draft[field.key]} aria-describedby={id+'-hint'} onChange={e=>onChange({...draft,[field.key]:e.target.value})}/>
    <p id={id+'-hint'} className="field-hint">{field.hint}</p>
    {error&&<p id={id+'-error'} className="field-error" role="alert">{error}</p>}
   </div>;
  })}</div>
  <label className="report-toggle"><input type="checkbox" checked={draft.reportsVisible} onChange={e=>onChange({...draft,reportsVisible:e.target.checked})}/><span><strong>Observe the familiar person</strong><small>Allow person observations at instants 1–3. When off, neither the reports nor these encounters become known.</small></span></label>
  <p className="draft-help">Changing this draft never changes a running or recorded history. Run it when you’re ready.</p>
 </div>;
}
