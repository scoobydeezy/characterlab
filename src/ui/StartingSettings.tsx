import {fields,reserveMaximum,type Setup,validateSetup} from './setup';
export function StartingSettings({draft,onChange,prefix='setup'}:{draft:Setup;onChange:(s:Setup)=>void;prefix?:string}){
 const errors=validateSetup(draft);
 return <div><div className="selection-fields"><label htmlFor={prefix+"-experience"}>Preparation history</label><select id={prefix+"-experience"} value={draft.history} onChange={e=>onChange({...draft,history:e.target.value as Setup['history']})}>
   <option value="history">Participate in cooperation</option><option value="witness">Observe cooperation</option><option value="breach">Cooperation followed by breach</option>
  </select></div>
  <p className="preparation-note">Starts without learned person knowledge. Visible encounters at instants 1–2 build its own experience; reports at 1–3 build its person estimate. Presets change declared capacities, priorities and experience, not all personality dimensions.</p>
  <div className="control-fields">{fields.map(field=>{
   const error=errors[field.key],id=prefix+'-'+field.key;
   return <div className="control-field" key={field.key}>
    <div className="control-label"><label htmlFor={id}>{field.label}</label><input id={id} className="numeric" type="text" inputMode={field.key==='workspace'?'numeric':'decimal'} autoComplete="off" value={draft[field.key]} aria-invalid={!!error} aria-describedby={id+'-hint'+(error?' '+id+'-error':'')} onChange={e=>onChange({...draft,[field.key]:e.target.value})}/></div>
    <input type="range" min="0" max={field.key==='reserve'?reserveMaximum(draft):field.max} step={field.key==='workspace'?'1':'any'} value={error?0:Number(draft[field.key])} aria-label={field.label+' slider'} aria-valuetext={error?'Invalid numeric entry':draft[field.key]} aria-describedby={id+'-hint'} onChange={e=>onChange({...draft,[field.key]:e.target.value})}/>
    <p id={id+'-hint'} className="field-hint">{field.hint}</p>
    {error&&<p id={id+'-error'} className="field-error" role="alert">{error}</p>}
   </div>;
  })}</div>
  <label className="report-toggle"><input type="checkbox" checked={draft.reportsVisible} onChange={e=>onChange({...draft,reportsVisible:e.target.checked})}/><span><strong>Observe the familiar person</strong><small>Allow person observations at instants 1–3. When off, neither the reports nor these encounters become known.</small></span></label>
</div>;
}
