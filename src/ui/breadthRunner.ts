import {prepareCharacterModel,createCharacterRun,characterModelIdentity,type CharacterModelSource} from '../assembled/character';
import {decodeCognitive as decode} from '../assembled/codecs';
import {dataItems as items,dataField as rawField,dataKey as key} from '../campaign2/canonicalData';
import {readQ} from '../campaign2/cognitiveMath';
import {restoreAuthoritativeState} from '../substrate/state';
import {projectMetrics} from './metrics';
import type {CanonicalValue as V} from '../substrate/canonicalEncoding';
import type {BreadthManifest,BreadthCase,BreadthResult,BreadthBaseline,Sample,Arm} from './breadthTypes';
/** Validate the installed pair shape while narrowing JSON arrays to two-arm tuples. */
export function readBreadthManifest(value:{format:string;sourceRevision:string;cases:(Omit<BreadthCase,'arms'>&{arms:Arm[]})[];blobs:Record<string,string>}):BreadthManifest{
 if(value.format!=='characterlab-breadth/1'||value.cases.length!==15||new Set(value.cases.map(c=>c.id)).size!==15)throw Error('Unsupported breadth manifest.');
 const cases:BreadthCase[]=value.cases.map(c=>{if(c.arms.length!==2||!Number.isInteger(c.endpoint)||c.endpoint<1||c.endpoint>100)throw Error('Invalid comparison pair.');return {...c,arms:[c.arms[0],c.arms[1]]};});
 return {...value,format:'characterlab-breadth/1',cases};
}
export const digest=async(b:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(b).buffer)),v=>v.toString(16).padStart(2,'0')).join('');
export const manifestHash=(m:BreadthManifest)=>digest(new TextEncoder().encode(JSON.stringify(m)));
export async function loadBreadthArm(m:BreadthManifest,c:BreadthCase,arm:number){
 if(m.format!=='characterlab-breadth/1'||!m.cases.includes(c)||![0,1].includes(arm)||!Number.isInteger(c.endpoint)||c.endpoint<1||c.endpoint>100)throw Error('Invalid breadth selection.');
 const a=c.arms[arm],bytes=async(id:string)=>{if(!/^[a-f0-9]{64}$/.test(id)||!m.blobs[id])throw Error('Missing source bytes.');const b=Uint8Array.from(atob(m.blobs[id]),x=>x.charCodeAt(0));if(await digest(b)!==id)throw Error('Source integrity check failed.');return b;};
 const source={...a.source,content:await bytes(a.source.content),registry:await bytes(a.source.registry),parameters:await bytes(a.source.parameters)} as CharacterModelSource;
 const input={initialState:await bytes(a.input.initialState),orderedInputs:await bytes(a.input.orderedInputs),runSeed:await bytes(a.input.runSeed)};
 return {source,input};
}
const field=(v:V,id:bigint)=>{if(typeof v==='boolean'||v.kind!=='record')throw Error('Expected record');return rawField(v,id);};
const fraction=(v:V)=>{const q=readQ(v);return q.numerator+'/'+q.denominator;};
const number=(v:V)=>{if(typeof v==='boolean'||!('value'in v))throw Error('Expected numeric value');return Number(v.value);};
function name(v:V):string{if(typeof v==='boolean')return String(v);if(v.kind==='typedIdentifier')return name(v.payload);if(v.kind==='text')return v.value.replace(/^definition\//,'').replace(/-/g,' ');return key(v);}
/** Diagnostics retain exact canonical values in fingerprints; this preview is explicitly abbreviated. */
function preview(v:V,depth=0):string{if(typeof v==='boolean')return String(v);if(v.kind==='text')return v.value;if(v.kind==='typedIdentifier')return name(v);if(v.kind==='rational')return fraction(v);if(v.kind==='signed'||v.kind==='unsigned')return String(v.value);if(v.kind==='bytes')return '[bytes]';if(depth>2)return '…';if(v.kind==='list'||v.kind==='set')return '['+v.items.slice(0,10).map(x=>preview(x,depth+1)).join(', ')+(v.items.length>10?', …':'')+']';return '['+v.kind+']';}
export function breadthReadouts(snapshot:{state:Uint8Array;outputs:Uint8Array;clock:bigint},history:Uint8Array,source:CharacterModelSource){
 const state=restoreAuthoritativeState(decode(snapshot.state)),entries=state.entries(),body=entries.find(e=>e.path.rootStateTypeId===455n&&e.path.fieldId===1n),selector=body?.path.selectors[0];
 const readings:{label:string;value:string}[]=[];
 if(selector?.kind==='mapKey')readings.push(...projectMetrics(state,{source,bindings:{holder:selector.key}},snapshot.clock,snapshot.outputs).map(x=>({label:x.label,value:x.value})));
 readings.push({label:'Retained episodic records',value:String(entries.filter(e=>e.path.rootStateTypeId===346n&&e.path.fieldId===1n).length)});
 const out=items(decode(snapshot.outputs),'list'),decisions=items(items(decode(history),'list')[1],'list'),last=decisions.at(-1);
 readings.push({label:'Recorded choices',value:String(decisions.length)});
 if(last){const row=items(last,'list'),expression=items(row[3],'list');readings.push({label:'Latest choice',value:name(field(expression[1],2n))+' @ '+number(row[1])});for(const p of items(expression[4],'list')){const a=items(p,'list');readings.push({label:'Latest probability · '+name(field(a[0],2n)),value:fraction(a[1])});}readings.push({label:'Reasons for latest choice',value:String(items(expression[2],'list').length)});}
 else readings.push({label:'Latest choice',value:'Unavailable — no recorded choice'});
 for(const v of decisions){const row=items(v,'list'),e=items(row[3],'list');readings.push({label:'Choice history @ '+number(row[1]),value:name(field(e[1],2n))+'; '+items(e[4],'list').map(p=>{const a=items(p,'list');return name(field(a[0],2n))+' '+fraction(a[1]);}).join(', ')});}
 let requested=0,completed=0,receipts=0;const signals=new Map<string,{name:string;count:number;last:string}>();
 for(const v of out){if(typeof v==='boolean')continue;let tag='';if(v.kind==='list'&&typeof v.items[0]!=='boolean'&&v.items[0]?.kind==='text')tag=v.items[0].value;
 if(v.kind==='record'&&v.schema.typeId===433n){tag='physical-execution';receipts++;completed+=number(field(v,3n));const attempt=field(v,2n),plan=field(attempt,2n);requested+=number(field(plan,3n));}
 if(tag){const old=signals.get(tag);signals.set(tag,{name:tag,count:(old?.count??0)+1,last:preview(v).slice(0,1200)});}}
 // Some joined reports (attachment, relationship lenses) are nested in their consumer output.
 const nested=(v:V,depth:number)=>{if(typeof v==='boolean'||depth>5)return;if(v.kind==='list'){const first=v.items[0];if(depth>0&&typeof first!=='boolean'&&first?.kind==='text'&&first.value.startsWith('assembled-')){const tag=first.value,old=signals.get(tag);signals.set(tag,{name:tag,count:(old?.count??0)+1,last:preview(v).slice(0,1200)});}for(const x of v.items)nested(x,depth+1);}};
 for(const v of out)nested(v,0);
 const optional=(v:V):string=>typeof v!=='boolean'&&v.kind==='rational'?fraction(v):typeof v!=='boolean'&&v.kind==='list'?v.items.length?optional(v.items[0]):'Unknown':preview(v);
 const semantic=new Map<string,string>();
 const inspect=(v:V,depth=0)=>{if(typeof v==='boolean'||v.kind!=='list'||depth>5)return;const a=v.items,tag=typeof a[0]!=='boolean'&&a[0]?.kind==='text'?a[0].value:'';
 if(tag==='assembled-affect-memory/0.1/recall'){semantic.set('Recall gain @ '+number(a[1]),optional(a[3]));semantic.set('Recollections presented @ '+number(a[1]),String(items(a[5],'list').length));}
 if(tag==='assembled-reappraisal/0.2/appraisal'){semantic.set('Threat appraisal status @ '+number(a[1]),preview(a[5]));semantic.set('Threat appraisal coordinates @ '+number(a[1]),items(a[6],'list').map(optional).join(', ')||'Unavailable');semantic.set('Learned condition estimates @ '+number(a[1]),items(a[2],'list').map(optional).join(', '));}
 if(tag==='assembled-control-view/0.1'){semantic.set('Habit restraint @ '+number(a[1]),a[9]===true?'Held':'Not held');semantic.set('Spare control capacity @ '+number(a[1]),String(number(a[8])));}
 if(tag==='assembled-work-maintenance/0.1'&&a.length===10){semantic.set('Work cards selected @ '+number(a[1]),items(a[4],'list').map(number).join(', ')||'None');}
 if(tag==='assembled-self-belief/0.1/appraisal'){semantic.set('Self-belief estimate',optional(a[4]));semantic.set('Self-belief evidence records',String(number(a[5])));semantic.set('Self-appraisal adversity',optional(a[6]));}
 if(/^assembled-person-inference\/[^/]+\/appraisal$/.test(tag)){semantic.set('Inferred disposition',optional(a[4]));semantic.set('Inferred current intention',optional(a[5]));}
 if(tag==='assembled-attachment/0.1/appraisal'){semantic.set('Qualifying attachment episodes',String(number(a[1])));semantic.set('Attachment bond',optional(a[2]));semantic.set('Appraised missing support',optional(a[3]));}
 for(const x of a)inspect(x,depth+1);};for(const v of out)inspect(v);
 for(const [label,value]of semantic)readings.push({label,value});
 readings.push({label:'Execution receipts',value:String(receipts)},{label:'Requested physical units',value:receipts?String(requested):'Unavailable — no execution receipt'},{label:'Completed physical units',value:receipts?String(completed):'Unavailable — no execution receipt'});
 return {readings,signals:[...signals.values()]};
}
export async function runBreadthArm(m:BreadthManifest,c:BreadthCase,arm:number,onProgress?:(at:number)=>void){
 const started=performance.now(),{source,input}=await loadBreadthArm(m,c,arm),model=await prepareCharacterModel(source),run=await createCharacterRun(model,input),checkpoints:Sample[]=[];
 for(let n=0;run.snapshot().clock<BigInt(c.endpoint);n++){
  if(n>=96||performance.now()-started>540000)throw Error('Declared suite run limit reached.');
  if(!await run.settleNextInstant())throw Error('Queue stopped before the declared endpoint.');
  if(run.diagnostic())throw Error('Simulation diagnostic at instant '+run.snapshot().clock);
  const snapshot=run.snapshot();if(snapshot.clock>BigInt(c.endpoint))throw Error('Declared endpoint is not a settled instant.');
  const values=await Promise.all([snapshot.state,snapshot.outputs,snapshot.trace,run.decisionHistory()].map(digest));
  checkpoints.push({at:Number(snapshot.clock),state:values[0],outputs:values[1],trace:values[2],decisions:values[3]});onProgress?.(Number(snapshot.clock));
 }
 const observations=breadthReadouts(run.snapshot(),run.decisionHistory(),source);
 for(const watched of c.watch)if(!observations.signals.some(s=>s.name.includes(watched)&&s.count>0))throw Error('Required observation channel is unavailable: '+watched);
 const result:BreadthResult={caseId:c.id,arm,label:c.arms[arm].label,model:await digest(characterModelIdentity(model)),run:await digest(run.runIdentity()),checkpoints,save:await digest(run.save()),...observations,elapsedMs:performance.now()-started};
 return {result,run,source,input,model};
}
/** Same model/schema only. An optimized successor with new identities needs a separately declared semantic comparison. */
export function compareBreadth(result:BreadthResult,baseline:BreadthBaseline){
 const old=baseline.results.find(r=>r.caseId===result.caseId&&r.arm===result.arm);if(!old)return 'No recorded reference';
 if(old.model!==result.model)return 'Model identity differs — semantic review required';
 for(let i=0;i<Math.max(old.checkpoints.length,result.checkpoints.length);i++)if(JSON.stringify(old.checkpoints[i])!==JSON.stringify(result.checkpoints[i]))return 'Changed at instant '+(result.checkpoints[i]?.at??old.checkpoints[i]?.at);
 return old.save===result.save?'Exact reference match':'Checkpoint differs';
}
