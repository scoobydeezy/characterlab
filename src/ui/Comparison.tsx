import {runOptions} from './runOptions';
import {profileFields} from './profile';
import type {RunRecord} from './archive';
import {fields,experienceName,situationName,type Setup} from './setup';
import type {Frame,Ratio} from './view';
export function setupRows(a:Setup,b:Setup){
 return [{label:'Implementation',a:a.implementation,b:b.implementation},{label:'Situation',a:situationName(a),b:situationName(b)},...fields.map(f=>({label:f.label,a:a[f.key],b:b[f.key]})),
 {label:'Experience preset',a:experienceName(a),b:experienceName(b)},
 {label:'Observe familiar person',a:a.reportsVisible?'On':'Off',b:b.reportsVisible?'On':'Off'},...profileFields.map(f=>({label:f.group+' · '+f.label,a:a.profile[f.id],b:b.profile[f.id]}))];
}
function displayedStages(f:Frame):[string,unknown][]{
 return [
 ['Body and learning',f.metrics],
 ['Knowledge and experience',{estimate:f.estimate?.exact??null,reports:f.reports,cooperations:f.cooperations}],
 ['Observed events',f.events.map(e=>e.kind+':'+e.text).sort()],
 ['Workspace and appraisal',f.responses?.map(r=>({tasks:r.tasks,forecast:r.forecast,appraisals:r.appraisals,candidates:r.candidates}))],
 ['Reasons and probabilities',f.decisions.map(d=>({mode:d.mode,options:d.options.map(o=>[o.actionId,o.probability.exact]).sort(),reasons:d.reasons.map(r=>[r.taskId,r.actionId,r.role,r.strength.exact,r.evidence]).sort()}))],
 ['Sampled choice',f.decisions.map(d=>d.chosenId)],
 ['Execution',f.responses?.map(r=>r.execution)]
 ];
}
/** First mapped difference at a common clock, not first causal divergence. */
export function firstDivergence(a:RunRecord,b:RunRecord){
 for(const f of [...b.frames].sort((x,y)=>x.at-y.at)){const other=a.frames.find(x=>x.at===f.at);if(!other)continue;
  const x=displayedStages(other),y=displayedStages(f);
  for(let i=0;i<x.length;i++)if(JSON.stringify(x[i][1])!==JSON.stringify(y[i][1]))return {at:f.at,area:x[i][0]};
 }return undefined;
}
export const firstDifference=(a:RunRecord,b:RunRecord)=>firstDivergence(a,b)?.at;

type Row={key:string;label:string;a:string;b:string;delta?:string};
const delta=(a?:Ratio,b?:Ratio)=>{
 if(!a||!b)return undefined;
 const [an,ad]=a.exact.split('/').map(BigInt),[bn,bd]=b.exact.split('/').map(BigInt);
 let n=bn*ad-an*bd,d=ad*bd;let x=n<0n?-n:n,y=d;while(y){[x,y]=[y,x%y];}n/=x;d/=x;
 return (n>0n?'+':'')+n+'/'+d;
};
export function decisionRows(a?:Frame,b?:Frame):Row[]{
 // A common scenario checkpoint can align one decision per arm. Multiple
 // decisions would require a declared semantic correspondence, never list order.
 const da=a?.decisions.length===1?a.decisions[0]:undefined,db=b?.decisions.length===1?b.decisions[0]:undefined;
 if(!da&&!db)return [];
 const options=new Map([...(da?.options??[]),...(db?.options??[])].map(o=>[o.actionId,o.action]));
 const rows:Row[]=[{key:'choice',label:'Sampled choice',a:da?.chosen??'Not recorded',b:db?.chosen??'Not recorded'}];
 for(const [id,label]of options){
  const x=da?.options.find(o=>o.actionId===id)?.probability,y=db?.options.find(o=>o.actionId===id)?.probability;
  rows.push({key:'probability/'+id,label:label+' probability',a:x?.exact??'Unavailable',b:y?.exact??'Unavailable',delta:delta(x,y)});
 }
 const reasonKey=(r:NonNullable<typeof da>['reasons'][number])=>r.taskId+'/'+r.actionId+'/'+r.role;
 const reasons=new Map([...(da?.reasons??[]),...(db?.reasons??[])].map(r=>[reasonKey(r),r]));
 for(const [id,r]of reasons){
  const x=da?.reasons.find(r=>reasonKey(r)===id),y=db?.reasons.find(r=>reasonKey(r)===id);
  rows.push({key:'reason/'+id,label:r.task+' · '+r.action+' · '+r.role+' reason',a:x?.strength.exact??'Not recorded',b:y?.strength.exact??'Not recorded',delta:delta(x?.strength,y?.strength)});
 }
 return rows;
}
export function Comparison({a,b,at,view,onInstant}:{a:RunRecord;b:RunRecord;at:number;view:'history'|'knowledge';onInstant:(at:number)=>void}){
 const fa=a.frames.find(f=>f.at===at),fb=b.frames.find(f=>f.at===at),divergence=firstDivergence(a,b),first=divergence?.at,rows=decisionRows(fa,fb);
 const setup=[...setupRows(a.setup,b.setup),{label:'Seed',a:runOptions(a.setup,a.options).seed,b:runOptions(b.setup,b.options).seed},{label:'Checkpoint limit',a:String(runOptions(a.setup,a.options).steps),b:String(runOptions(b.setup,b.options).steps)}],changes=setup.filter(r=>r.a!==r.b);
 const knowledge:Row[]=[
 {key:'belief',label:'Familiar person estimate',a:fa?(fa.estimate?.exact??'Unknown'):'Unavailable',b:fb?(fb.estimate?.exact??'Unknown'):'Unavailable',delta:delta(fa?.estimate??undefined,fb?.estimate??undefined)},
 {key:'reports',label:'Admitted person observations',a:fa?String(fa.reports):'Unavailable',b:fb?String(fb.reports):'Unavailable'},
 {key:'owned',label:'Own cooperative encounters',a:fa?String(fa.cooperations):'Unavailable',b:fb?String(fb.cooperations):'Unavailable'}];
 return <section className="comparison" aria-label="Run comparison">
  <div className="comparison-heading"><div><p className="section-label">A / B · {view==='history'?'History':'Knowledge'}</p><h2>What changed?</h2></div><span className="pill">Instant {at}</span></div>
  <p className="small">A is pinned. B is the current recorded run. Draft edits affect neither.</p>
  <div className="comparison-summary"><strong>{changes.length?changes.length+' setup '+(changes.length===1?'change':'changes'):'Same recorded settings'}</strong>
   {first!==undefined?<button className="evidence-link" onClick={()=>onInstant(first)}>First displayed difference · {divergence?.area} · instant {first}</button>:<span>No displayed difference at common checkpoints.</span>}</div>
  <details className="compared-settings"><summary>Recorded settings for A and B</summary><div className="table-scroll"><table><caption>All recorded inputs</caption><thead><tr><th>Setting</th><th>A · pinned</th><th>B · current</th></tr></thead><tbody>{setup.map(r=><tr key={r.label} className={r.a!==r.b?'changed-row':''}><th>{r.label}</th><td>{r.a}</td><td>{r.b}</td></tr>)}</tbody></table></div></details>
  <div className="comparison-measures"><span>Recorded implementations shown above</span><span>Simulation A: {a.measurement?(a.measurement.settle/1000).toFixed(2)+' s':'Not measured'}</span><span>Simulation B: {b.measurement?(b.measurement.settle/1000).toFixed(2)+' s':'Not measured'}</span><span>Save bytes A / B: {saveBytes(a.save).toLocaleString()} / {saveBytes(b.save).toLocaleString()}</span></div>
  <p className="small">Single-run timings describe simulation settlement separately from preparation and display projection. Imported runs have no benchmark timing. This is not a speedup or memory-use qualification.</p>
  {a.setup.situation!==b.setup.situation&&<p className="notice">Different situations: compare responses in context. The declared person, tasks and actions share identities; supplied evidence and pause points can differ. Missing checkpoints stay unavailable.</p>}
  <p className="coupling-note"><strong>Shared dice: unavailable.</strong> The seeds are recorded above; their random draws have not been verified as paired. Read probability and reason differences directly; a different sampled choice alone does not isolate the effect of your edit.</p>
  {view==='history'&&<div className="comparison-histories">{[{label:'A · pinned',frame:fa},{label:'B · current',frame:fb}].map(({label,frame})=><section key={label}><h3>{label}</h3>{frame?<><p className="small">Observed at instant {frame.at}</p>{frame.events.length?<ul>{frame.events.map(e=><li key={e.kind+e.id}>{e.text}</li>)}</ul>:<p className="small">No new mapped person event.</p>}</>:<p>Checkpoint unavailable.</p>}</section>)}</div>}
  <CompareTable title={'Body and learning at instant '+at} rows={[...new Map([...(fa?.metrics??[]),...(fb?.metrics??[])].map(m=>[m.id,m])).values()].map(m=>({key:m.id,label:m.kind+' · '+m.label,a:metricDisplay(fa,m.id),b:metricDisplay(fb,m.id)}))}/>
  <CompareTable title={'Knowledge at instant '+at} rows={knowledge}/>
  {rows.length?<CompareTable title={'Decision and reason inputs at instant '+at} rows={rows}/>:<p className="small">No uniquely alignable decision is recorded at this checkpoint. Choose a checkpoint containing a decision (typically 4 or 7).</p>}
  <p className="small">Missing reasons stay “Not recorded”; unknown beliefs stay “Unknown.” Exact differences are B minus A, only where both quantities are available.</p>
  <p className="small comparison-integrity">{a.save===b.save?'Complete canonical saves match.':'Complete canonical saves differ.'} The first difference covers displayed fields at common checkpoints, not every internal cause. Display comparisons align the declared person, tasks and actions at common scenario instants. Dynamic events are shown separately, not paired by their IDs or order.</p>
 </section>;
}
function CompareTable({title,rows}:{title:string;rows:Row[]}){
 return <div className="table-scroll comparison-table"><table><caption>{title}</caption><thead><tr><th>Quantity</th><th>A · pinned</th><th>B · current</th><th>Difference</th></tr></thead><tbody>{rows.map(r=><tr key={r.key} className={r.a!==r.b?'changed-row':''}><th>{r.label}</th><td>{display(r,r.a)}</td><td>{display(r,r.b)}</td><td>{r.delta?display(r,r.delta,true):'—'}</td></tr>)}</tbody></table></div>;
}

function display(row:Row,value:string,difference=false){
 if(!row.key.startsWith('probability/')||!value.includes('/'))return value;
 const [n,d]=value.split('/').map(Number),amount=100*n/d;
 return <><strong>{difference&&amount>0?'+':''}{amount.toFixed(1)}{difference?' pp':'%'}</strong><small className="exact-comparison">{value}</small></>;
}

const saveBytes=(s:string)=>s.length/4*3-(s.endsWith('==')?2:s.endsWith('=')?1:0);

function metricDisplay(frame:Frame|undefined,id:string){const m=frame?.metrics?.find(x=>x.id===id);return m?m.value+(m.at!==frame!.at?' (stored at '+m.at+')':''):'Unavailable';}
