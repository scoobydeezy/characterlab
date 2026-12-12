import {assignmentFor,changeSituation,effectiveProfile} from './tasks';
import {StartingSettings} from './StartingSettings';
import {changedProfile,needsSuccessor} from './profile';
import {profiles,profileFor,selectProfile,situations,FULL_IMPLEMENTATION,PROFILE_IMPLEMENTATION,type Setup,validateSetup} from './setup';
export function Editor({draft,onChange,pending,onOpenProfile}:{draft:Setup;onChange:(s:Setup)=>void;pending:boolean;onOpenProfile:()=>void}){
 const errors=validateSetup(draft), assignment=assignmentFor(draft), profile=effectiveProfile(draft);
 return <div className="editor">
  <div className="editor-heading"><p className="section-label">Character setup</p><span className={'draft-badge '+(pending?'pending':'')}>{pending?'Unrun changes':'Draft'}</span></div>
  <div className="selection-fields">
   <label htmlFor="implementation">Implementation</label><select id="implementation" value={draft.implementation} onChange={e=>onChange({...draft,implementation:e.target.value as Setup['implementation']})}>
    <option value={PROFILE_IMPLEMENTATION}>Full character · configurable 0.187</option><option value={FULL_IMPLEMENTATION}>Full character · accepted 0.186</option><option value="optimized" disabled>Optimized character · not built yet</option>
   </select>
   <label htmlFor="character-preset">Character preset</label><select id="character-preset" value={profileFor(draft)?.id??'custom'} onChange={e=>onChange(selectProfile(draft,e.target.value))}>
    <option value="custom" disabled>Custom character</option>{[false,true].map(legacy=><optgroup key={String(legacy)} label={legacy?'Earlier comparison starters':'Character profiles'}>{profiles.filter(p=>!!p.legacy===legacy).map(p=><option key={p.id} value={p.id} disabled={draft.implementation===FULL_IMPLEMENTATION&&needsSuccessor(p.settings.profile)}>{p.label}{draft.implementation===FULL_IMPLEMENTATION&&needsSuccessor(p.settings.profile)?' · requires configurable':''}</option>)}</optgroup>)}
   </select><p className="field-hint">Presets set the editable profile, starting conditions and preparation history. Situation and implementation stay selected.</p><p className="field-hint">{profileFor(draft)?.description??'Your edited characteristics and preparation history.'}</p>{profileFor(draft)?.recommended&&<p className="field-hint">Try: {situations.find(s=>s.id===profileFor(draft)?.recommended)?.label}.</p>}
   <label htmlFor="situation">Situation</label><select id="situation" value={draft.situation} onChange={e=>onChange(changeSituation(draft,e.target.value as Setup['situation']))}>
    {situations.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
   </select>
   <p className="field-hint">{situations.find(s=>s.id===draft.situation)?.description}</p>
  </div>
  <section className="task-preview" aria-label="Situation tasks">
   <h3>Tasks</h3>
   <p>{assignment.description}</p>
   {assignment.goals.map((goal,i)=>{
    const task=i?'taskB':'taskA', action=i?'second':'first', gain=profile[action+'Gain'], delay=profile[action+'Delay'];
    return <div className="task-objective" key={goal.name}>
     <strong>{goal.name}</strong>
     <span>{goal.action}</span>
     <small>Target {profile[task+'Minimum']}–{profile[task+'Maximum']} · Starts {profile[task+'From']} · Due {profile[task+'Deadline']}</small>
     <small>Importance {i?draft.importanceB:draft.importanceA}{gain!=='0'&&gain!=='0/1'?' · +'+gain+' reserve '+(delay==='0'?'on success':'after '+delay+' instant'+(delay==='1'?'':'s')):''}</small>
    </div>;
   })}
   <p>Targets use the same 0–10 forecast scale. Edit them under Task criteria in the profile.</p>
   {draft.taskEdits&&<p>Custom task settings apply here. Switching situations restores the next situation’s defaults.</p>}
  </section>
  <button id="open-character-profile" className="secondary profile-open" onClick={onOpenProfile}>Open character profile <span>{changedProfile(draft.profile).length+Object.keys(draft.taskEdits??{}).length} edits</span></button>
  {errors.profile&&<p className="field-error" role="alert">{errors.profile}</p>}
  <details className="profile-details"><summary>Edit character settings</summary>
  <StartingSettings draft={draft} onChange={onChange}/>
  </details>
  <p className="draft-help">Changing this draft never changes a running or recorded history. Run it when you’re ready.</p>
 </div>;
}
