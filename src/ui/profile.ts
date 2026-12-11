import {LEARNING_PROFILE} from '../assembled/formation';
import image from './scenario.json';
import {REGULATORY_PROFILE,regulatoryValue} from '../assembled/regulatoryProfile';
import {MEMORY_PROFILE} from '../assembled/affectMemory';
import {decodeCognitive as decode,receivingRecord as rec} from '../assembled/codecs';
import {dataItems as items,dataField as f,dataKey as key} from '../campaign2/canonicalData';
import {canonicalEncode as enc,list,set,record,text,rational,unsigned,signed,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {AuthoritativeState,restoreAuthoritativeState} from '../substrate/state';
import {ExactRational as Q} from '../substrate/exactMath';

export type Profile=Readonly<Record<string,string>>;
type Binding={learning:number;value:string}|{extended:'stress'|'reward'|'memory';index:number;value:string}|{slot:number;path:number[]}|{initial:number;index:number}|{practice:number}|{action:string;index:number}|{definition:string;type:number;field:number;nested?:{type:number;field:number}};
type Field={id:string;label:string;group:string;hint:string;kind:'q'|'u'|'i'|'b';min:string;max?:string;positive?:boolean;binding:Binding;default:string};
export const profileGroups=[
 {name:'Body & needs',hint:'Fuel reserve, depletion and interoception. These are abstract simulation units, not medical measurements.'},
 {name:'Stress & reward',hint:'Regulatory levels and response magnitudes. Use the reward/exposure situation to inspect response, satiation and recovery.'},
 {name:'Sleep & physical readiness',hint:'Starting condition and physiological kinetics. The exhaustion, rest, work and reward situations supply readiness observations.'},
 {name:'Attention & memory',hint:'Selection, retention and retrieval limits. Lower capacity can leave real evidence unavailable; it does not create replacement beliefs.'},
 {name:'Appraisal & reasons',hint:'Weights and pressure used by existing appraisal and evidence-based reason paths. A source must be observed before its weight can matter.'},
 {name:'Development & motivation',hint:'Development and practice settings apply to the situation’s practice events. Acquired skill and personality still come from actual experience.'},
 {name:'Action effects',hint:'Physical effects assigned to declared actions in this situation, not general personality traits. Reserve gained is not regulatory satiation gain.'},
 {name:'Task criteria',hint:'Scenario goals and their active windows. Editing these changes what counts as satisfying a task, not what the character already knows.'}
] as const;
export const profileCoverage=[
 {label:'Regulatory satiation and response sensitivity',status:'Configurable',detail:'Reward and stress have response gain, threshold and carried satiation gain/recovery. Tolerance and sensitization remain with their existing adaptation owner; these are different mechanisms.'},
 {label:'Strength, pain, healing and separate hydration',status:'Additional model support needed',detail:'The North Star names broader physiological capabilities. The current composed model exposes fuel reserve, motor competence, stress, reward and sleep inputs; it has no general strength, pain, healing or separate hydration profile field.'},
 {label:'Knowledge, skill, habits, values, identity and relationships',status:'Built through experience',detail:'These require permitted observations, practice and biography. The public starting-state contract rejects fabricated learned records. Use preparation histories and scenarios; richer biography authoring remains to be exposed.'},
 {label:'Warmth, agency, stability, sociability, openness, discipline and attunement',status:'Not accepted as independent trait sliders',detail:'The architecture treats these inherited personality dimensions as hypotheses. This editor exposes actual causes and conditions, rather than assigning those labels to unrelated numeric settings.'},
 {label:'Materials, items, skills, actions and social evidence',status:'Structured situation inputs',detail:'Definitions, affordances, evidence quality, reports, permissions, opportunities and world events also affect behavior. They belong to structured world/scenario authoring; this profile includes the present task criteria and action effects only.'},
 {label:'Alternative laws and fixed decision calibration',status:'Reference policy retained',detail:'Retention laws and dice policy retain the reference equations. Association and retrieval coefficients are configurable. Model-law experiments need their own versioned comparison; changing a profile does not qualify a new law.'}
];
const b64=(v:string)=>Uint8Array.from(atob(v),c=>c.charCodeAt(0));
const originalSlots=items(decode(b64(image.source.registry)),'list');
const originalState=restoreAuthoritativeState(decode(b64(image.input.initialState)));
const originalInputs=items(decode(b64(image.input.orderedInputs)),'list');
const scalar=(v:V)=>{if(typeof v==='boolean')return v?'1':'0';if(v.kind==='rational')return format(Q.of(v.numerator,v.denominator));if(v.kind==='unsigned'||v.kind==='signed')return String(v.value);throw Error('Expected profile scalar');};
export function parseProfileNumber(value:string):Q{
 if(typeof value!=='string')throw Error('Enter a number.');
 const text=value.trim(),fraction=/^([+-]?\d+)\/(\d+)$/.exec(text);
 if(fraction){if(BigInt(fraction[2])===0n)throw Error('Denominator must be positive.');return Q.of(BigInt(fraction[1]),BigInt(fraction[2]));}
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text))throw Error('Enter a decimal or exact fraction.');
 const negative=text.startsWith('-'),[whole,tail='']=text.replace(/^[+-]/,'').split('.');
 return Q.of((negative?-1n:1n)*BigInt((whole||'0')+tail),10n**BigInt(tail.length));
}
function format(q:Q){
 if(q.denominator===1n)return String(q.numerator);
 let scale=1n,places=0;while(scale%q.denominator!==0n&&places<18){scale*=10n;places++;}
 if(scale%q.denominator!==0n)return q.numerator+'/'+q.denominator;
 const n=q.numerator*scale/q.denominator,negative=n<0n,raw=String(negative?-n:n).padStart(places+1,'0');
 return (negative?'-':'')+raw.slice(0,-places)+'.'+raw.slice(-places).replace(/0+$/,'');
}
const identity=(v:V,name:string)=>typeof v!=='boolean'&&v.kind==='typedIdentifier'&&typeof v.payload!=='boolean'&&v.payload.kind==='text'&&v.payload.value===name;
function at(v:V,path:number[]):V{for(const i of path)v=items(v,typeof v!=='boolean'&&v.kind==='set'?'set':'list')[i];return v;}
function original(binding:Binding):V{
 if('learning'in binding){const q=parseProfileNumber(binding.value);return binding.learning===4?unsigned(q.numerator):rational(q.numerator,q.denominator);}
 if('extended'in binding){const q=parseProfileNumber(binding.value);return binding.extended==='memory'&&binding.index!==4?rational(q.numerator,q.denominator):unsigned(q.numerator);}
 if('slot'in binding)return at(originalSlots[binding.slot],binding.path);
 if('initial'in binding)return items(originalState.entries().find(e=>e.path.rootStateTypeId===455n&&e.path.fieldId===BigInt(binding.initial))!.value,'list')[binding.index];
 if('practice'in binding){const row=originalInputs.map(v=>items(v,'list')).find(a=>identity(a[2],'event/assembled-practice-setting'))!;return items(row[3],'list')[binding.practice];}
 if('action'in binding)return items(items(items(originalSlots[10],'list')[2],'set').find(v=>identity(items(v,'list')[0],binding.action))!,'list')[binding.index];
 const row=items(originalSlots[0],'set').find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n&&identity(f(v,1n),binding.definition))!;
 const value=f(rec(f(rec(row,171n),4n),BigInt(binding.type)),BigInt(binding.field));return binding.nested?f(rec(value,BigInt(binding.nested.type)),BigInt(binding.nested.field)):value;
}
const fields:Field[]=[];
function add(id:string,label:string,group:string,hint:string,binding:Binding,kind:Field['kind']='u',min='0',max?:string,positive=false){fields.push({id,label,group,hint,binding,kind,min,max,positive,default:scalar(original(binding))});}
const slot=(slot:number,...path:number[]):Binding=>({slot,path});
const bio='Body & needs',reg='Stress & reward',sleep='Sleep & physical readiness',memory='Attention & memory',development='Development & motivation',effects='Action effects',tasks='Task criteria';
add('capacity','Reserve capacity',bio,'Maximum physical reserve. Must contain starting reserve, goal interval, threshold and action gains.',slot(6,1),'q','0',undefined,true);
add('drain','Reserve depletion per instant',bio,'Analytical reserve drain between events; zero means no passive depletion.',slot(6,2),'q');
add('band','Interoceptive band width',bio,'Evidence granularity in reserve units. Must divide reserve capacity exactly.',slot(6,3),'q','0',undefined,true);
add('needThreshold','Deficit pressure threshold',bio,'Reserve below this threshold can produce need pressure from selected bodily evidence.',slot(6,4),'q','0',undefined,true);
add('bias','Interoceptive calibration bias',bio,'Signed thousandths of capacity added to the sensed level, clamped to the physical range.',slot(6,7),'i','-1000','1000');
add('bodyAttention','Bodily attention slots',bio,'0 withholds the body sample from attention; 1 permits selection.',slot(7,1),'u','0','1');
add('stressBaseline','Stress baseline',reg,'Regulatory target on the 0–1000 lattice.',slot(54,2),'u','0','1000');
add('stressDecay','Stress recovery rate',reg,'Fraction per instant in thousandths toward baseline, not a medical stress score.',slot(54,3),'u','0','1000');
add('initialStress','Starting stress level',reg,'Physical starting level at instant zero; does not author a belief or emotion.',{initial:2,index:2},'u','0','1000');
add('rewardBaseline','Reward baseline',reg,'Regulatory target; starting reward is required to equal this baseline.',slot(57,3),'u','0','1000');
add('rewardDecay','Reward recovery rate',reg,'Fraction per instant in thousandths toward baseline.',slot(57,4),'u','0','1000');
add('rewardDose','Reward response magnitude',reg,'Pulse from the declared rewarding action when the reward pathway is exercised.',slot(57,5),'u','0','1000');
add('rewardResolution','Reward sensing resolution',reg,'Positive divisor of 1000; larger bands give coarser evidence.',slot(57,6),'u','1','1000');
for(const [id,label,index,hint,min]of [
 ['sleepAccumulation','Sleep debt accumulation',2,'Debt added per elapsed instant.','0'],
 ['sleepRecovery','Sleep recovery amount',3,'Debt removed by an admitted asleep event.','0'],
 ['nightDrive','Night drive',4,'Circadian contribution to sensed sleep pressure.','0'],
 ['readinessThreshold','Readiness threshold',5,'Minimum sensed capacity needed by the sleep control gate.','0'],
 ['sleepResolution','Sleep sensing resolution',6,'Width of the sleep evidence quantization band.','1'],
 ['clearance','Intoxicant clearance',8,'Physical burden removed per elapsed instant. Starting burden remains zero.','0'],
 ['motorCompetence','Motor competence',9,'Physical challenge threshold, separate from learned skill or confidence.','0']
]as const)add(id,label,sleep,hint,slot(55,index),'u',min,'1000');
add('initialSleepDebt','Starting sleep debt',sleep,'Physical debt at instant zero.',{initial:3,index:2},'u','0','1000');
add('circadianPhase','Starting circadian phase',sleep,'Initial phase on a 24-position cycle.',{initial:3,index:3},'u','0','23');
add('initialArousal','Starting arousal',sleep,'Physical arousal level used by readiness sensing.',{initial:3,index:5},'u','0','1000');
add('diagnosticMemory','Diagnostic episode capacity',memory,'Retained diagnostic episodes; later pressure schedules, if any, remain scenario inputs.',slot(8,1),'u','0','1024');
add('bodyMemory','Body / social episode capacity',memory,'Retention budget. The current affect-memory composition additionally limits this to 32.',slot(8,2),'u','0','1024');
add('eventMemory','Event episode capacity',memory,'Retention budget for event, position and related episodic records.',slot(8,5),'u','0','1024');
add('recallDelay','Body recall delay',memory,'Scheduled delay in instants; later cues remain part of the scenario.',slot(8,3),'u','1','100');
add('recallSlots','Body retrieval slots',memory,'How many surviving eligible body episodes a cue can retrieve.',slot(9,1),'u','0','32');
add('encodingSlots','Event attention slots',memory,'Selected event units available to ordinary encoding.',slot(30,1),'u','0','2');
add('associationNodes','Association node capacity',memory,'Learned graph capacity; zero does not replace lost memory with authored knowledge.',slot(29,2,4),'u','0','30');
add('associationEdges','Association edge capacity',memory,'Must not exceed nodes × (nodes − 1).',slot(29,2,5),'u','0','870');
add('developmentPhase','Developmental phase',development,'0–4 experimental developmental stages, not years. Applies at practice settings throughout this run.',{practice:1},'u','0','4');
add('impairment','Execution impairment',development,'Condition supplied at practice/execution settings; distinct from retained competence.',{practice:2},'q','0','1');
add('difficulty','Practice challenge',development,'Scenario challenge, not the character’s belief about its ability.',{practice:3},'q','0','1');
add('concernGain','Task concern gain',development,'Gain on the inherited task-concern path; not general Affect or an emotion slider.',{definition:'definition/task-concern',type:385,field:1},'q','0','1');
add('motivePressure','Task motive pressure',development,'Positive task-motive calibration. This does not manufacture evidence for an unknown task.',{definition:'definition/task-motive',type:392,field:1},'q','0','1',true);
for(const [id,name,label]of [['first','definition/protocol-contact-one','Make 1 contact'],['second','definition/protocol-contact-two','Make 2 contacts'],['water','definition/configurable-water','Water action']]as const){
 add(id+'Gain',label+' · reserve gained',effects,'Physical reserve delivered by successful execution, before tolerance/saturation. Not regulatory satiation.',{action:name,index:1},'q');
 add(id+'Delay',label+' · delivery delay',effects,'Delay before the physical reserve effect arrives, in instants.',{action:name,index:2},'u','0','4');
}
add('reserveGoalLow','Reserve goal lower bound',tasks,'Desired reserve interval used by maintenance-goal appraisal.',slot(32,1,0),'q');
add('reserveGoalHigh','Reserve goal upper bound',tasks,'Must be at least the lower bound and at most reserve capacity.',slot(32,1,1),'q');
for(const [id,name,label]of [['taskA','definition/task-a','First task'],['taskB','definition/task-b','Second task']]as const){
 for(const [suffix,field,kind,min,max,hint]of [['Minimum',3,'q','0','10','Lower target bound on the declared task measurement.'],['Maximum',4,'q','0','10','Upper target bound; must be at least the lower bound.'],['From',5,'i','0','1000000','Activation instant; changing this may move the choice beyond the page’s pause.'],['Deadline',6,'i','0','1000000','Deadline must follow activation.']]as const)
 add(id+suffix,label+' · '+suffix.toLowerCase(),tasks,hint,{definition:name,type:370,field},kind,min,max);
}
for(const channel of ['stress','reward']as const)for(const [index,suffix,label,value,hint]of [
 [0,'Gain','response gain','1000','Multiplier in thousandths: 1000 is the reference response, 0 suppresses it.'],
 [1,'Threshold','response threshold','0','Dose below this threshold produces no level response.'],
 [2,'SatiationGain','satiation gain','0','Satiation accumulated from a dose, in thousandths. Zero preserves the old assembled response; 500 is the standalone reward example.'],
 [3,'SatiationRecovery','satiation recovery','100','Satiation removed per elapsed instant. Starting satiation is always zero.']
]as const)add(channel+suffix,(channel==='stress'?'Stress':'Reward')+' '+label,reg,hint,{extended:channel,index,value},'u','0','1000');
add('associationGain','Association acquisition rate',memory,'Exact coactivation gain eta; zero prevents new associations.',slot(29,2,2),'q');
add('associationDecay','Association decay rate',memory,'Elapsed hyperbolic decay lambda; zero retains strength.',slot(29,2,3),'q');
for(const [index,id,label,value,hint]of [
 [0,'retrievalSpread','Association spread','0.5','Beta: from zero up to, but not including, one.'],
 [1,'presentationDecay','Presentation decay','1','Rate at which past presentations lose accessibility.'],
 [2,'retrievalBase','Presentation weight','1','Weight assigned to accessibility from remembered presentations.'],
 [3,'retrievalAffect','Affect / cue retrieval weight','1','Multiplier of the existing derived affect/cue contribution; not an authored emotion.'],
 [4,'retrievalExponent','Recency exponent','1','Power of the existing recency curve, from 1 to 16.']
]as const)add(id,label,memory,hint,{extended:'memory',index,value},index===4?'u':'q',index===4?'1':'0',index===4?'16':undefined);
add('executionPermitted','Allow physical execution',effects,'Allow chosen actions to produce physical consequences. Control enables this; disabling it provides an explicit execution control.',{definition:'definition/protocol-execution',type:434,field:1},'b','0','1');
add('outcomesPermitted','Observe action outcomes',effects,'Permit the ordinary outcome observation channel. This grants evidence, not authored belief.',{definition:'definition/protocol-observation',type:451,field:4},'b','0','1');
add('bodyPermitted','Allow body observations',bio,'Permission to admit evidence from bodily samples.',slot(6,5),'b','0','1');
add('bodyAvailable','Body channel available',bio,'Whether the physical body observation channel supplies a sample.',slot(6,6),'b','0','1');
add('stressEnabled','Appraisal-driven stress',reg,'Allow actual appraised threat to produce a delayed physiological stress impulse.',slot(54,1),'b','0','1');
add('sleepGate','Sleep control gate',sleep,'Allow sensed readiness to participate in control. A live sleep observation is required.',slot(55,7),'b','0','1');
add('standingEnabled','Use learned standing in reasons',development,'Permit formed standing to contribute through its existing reason path.',{definition:'definition/task-reason-source',type:436,field:1},'b','0','1');
for(const [index,id,label,value,hint]of [
 [0,'practiceRate','Practice learning rate','1/8','Base gain from an eligible practice, multiplied by the developmental curve (4 at stage 0, 1 at stage 4).'],
 [1,'expectationRate','Expectation learning rate','1/8','Weight of later permitted performance reports, multiplied by development. Maximum 1/4 keeps every stage’s update in range.'],
 [2,'formationRate','Disposition formation rate','1/4','Rate at which eligible owned choices form standing, multiplied by development. This does not assign a personality directly.'],
 [3,'interferenceLoss','Skill interference loss','1/4','Competence lost on an admitted interference event before any new practice.'],
 [4,'disuseInterval','Skill decay interval','4','Instants between periodic losses from disuse.'],
 [5,'disuseRetention','Skill retained per interval','1/2','Fraction retained at each decay interval: 1 preserves skill, 0 loses it at the first interval.']
]as const)add(id,label,development,hint,{learning:index,value},index===4?'u':'q',index===4?'1':'0',index===4?'1000000':index===1?'0.25':'1');
add('toleranceCeiling','Tolerance ceiling',reg,'Capacity of the existing exposure-specific tolerance state; not an initial tolerance value.',{definition:'leaf/tolerance',type:290,field:1,nested:{type:291,field:2}},'u','1','1000000');
add('exposureCeiling','Accumulated exposure ceiling',reg,'Capacity of the existing accumulated-load state. Its update rules and history remain unchanged.',{definition:'load/fixture-load',type:287,field:2,nested:{type:288,field:2}},'u','1','1000000');
add('threatSeverity','Threat severity',tasks,'Declared severity of the scenario’s threat; still requires observed likelihood and a live goal.',slot(28,5),'q','0','1');
items(items(originalSlots[45],'list')[1],'list').forEach((_,i)=>add('evidenceWeight'+i,'Evidence reason '+(i+1)+' weight','Appraisal & reasons','Signed gain for this declared evidence source. A weight changes behavior only when its declared evidence source supplies a live reason.',slot(45,1,i,3),'q','-1','1'));
export const profileFields:readonly Field[]=fields;
export const successorFields=fields.filter(f=>'extended'in f.binding||'learning'in f.binding||['associationGain','associationDecay'].includes(f.id));
export const needsSuccessor=(p:Profile)=>successorFields.some(f=>!parseProfileNumber(p[f.id]).equals(parseProfileNumber(f.default)));
export const defaultProfile:Profile=Object.freeze(Object.fromEntries(fields.map(f=>[f.id,f.default])));
export function profileErrors(p:Profile,reserve?:string):Record<string,string>{
 const errors:Record<string,string>={},values=new Map<string,Q>();
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length!==fields.length||Object.keys(p).some(k=>!fields.some(f=>f.id===k)))return {profile:'The profile has missing or unknown settings.'};
 for(const field of fields)try{
  const q=parseProfileNumber(p[field.id]),lo=parseProfileNumber(field.min),hi=field.max?parseProfileNumber(field.max):undefined;
  if(q.compare(lo)<0||field.positive&&q.compare(lo)===0||hi&&q.compare(hi)>0)throw Error('Use '+(field.positive?'more than ':'at least ')+field.min+(field.max?' and at most '+field.max:'')+'.');
  if(field.kind!=='q'&&q.denominator!==1n)throw Error('Enter a whole number.');
  values.set(field.id,q);
 }catch(e){errors[field.id]=e instanceof Error?e.message:String(e);}
 const n=(id:string)=>values.get(id),one=Q.of(1n);
 if(n('retrievalSpread')&&n('retrievalSpread')!.compare(one)>=0)errors.retrievalSpread='Spread must be less than 1.';
 function atMost(a:string,b:string,message:string){if(n(a)&&n(b)&&n(a)!.compare(n(b)!)>0)errors[a]=message;}
 for(const id of ['band','needThreshold','firstGain','secondGain','waterGain','reserveGoalHigh'])atMost(id,'capacity','Must not exceed reserve capacity.');
 atMost('reserveGoalLow','reserveGoalHigh','Lower goal bound must not exceed upper bound.');
 if(n('capacity')&&n('band')&&n('capacity')!.divide(n('band')!).denominator!==1n)errors.band='Band width must divide capacity exactly.';
 if(n('bodyMemory')&&n('bodyMemory')!.compare(Q.of(32n))>0)errors.bodyMemory='This affect-memory composition permits at most 32 body/social episodes.';
 if(n('associationNodes')&&n('associationEdges')&&n('associationEdges')!.compare(n('associationNodes')!.multiply(n('associationNodes')!.subtract(one)))>0)errors.associationEdges='Use at most nodes × (nodes − 1) edges.';
 if(n('rewardResolution')&&1000n%n('rewardResolution')!.numerator!==0n)errors.rewardResolution='Resolution must divide 1000 exactly.';
 for(const id of ['taskA','taskB']){
  atMost(id+'Minimum',id+'Maximum','Task minimum must not exceed maximum.');
  if(n(id+'From')&&n(id+'Deadline')&&n(id+'From')!.compare(n(id+'Deadline')!)>=0)errors[id+'Deadline']='Deadline must follow activation.';
 }
 if(reserve!==undefined&&n('capacity'))try{if(parseProfileNumber(reserve).compare(n('capacity')!)>0)errors.capacity='Capacity must contain the starting reserve.';}catch{/* Quick editor reports malformed reserve. */}
 return errors;
}
export function freezeProfile(p:Profile):Profile{const errors=profileErrors(p);if(Object.keys(errors).length)throw Error(Object.values(errors).join(' '));return Object.freeze({...p});}
export const sameProfile=(a:Profile,b:Profile)=>fields.every(f=>a[f.id]===b[f.id]);
export const changedProfile=(p:Profile)=>fields.filter(f=>{try{return !parseProfileNumber(p[f.id]).equals(parseProfileNumber(f.default));}catch{return true;}});
const replace=(v:V,path:number[],next:V):V=>{
 if(!path.length)return next;
 const kind=typeof v!=='boolean'&&v.kind==='set'?'set':'list',a=[...items(v,kind)],i=path[0];
 if(i>=a.length)throw Error('Profile binding missing');a[i]=replace(a[i],path.slice(1),next);return kind==='set'?set(a):list(a);
};
function fieldReplace(v:V,type:number,field:number,next:V):V{const r=rec(v,BigInt(type));if(!r.fields.has(BigInt(field)))throw Error('Profile field missing');return record(r.schema,new Map([...r.fields].map(([k,x])=>[k,k===BigInt(field)?next:x])));}
export function applyProfile(source:{registry:Uint8Array;rulesVersion:string;registrySchemaVersion:string},input:{initialState:Uint8Array;orderedInputs:Uint8Array},p:Profile,configurable=false){
 const slots=[...items(decode(source.registry),'list')],entries=restoreAuthoritativeState(decode(input.initialState)).entries().map(e=>({...e})),inputs=[...items(decode(input.orderedInputs),'list')];
 for(const field of fields){
  if('extended'in field.binding||'learning'in field.binding)continue;
  const q=parseProfileNumber(p[field.id]);if(q.equals(parseProfileNumber(field.default)))continue;
  const value=field.kind==='b'?q.numerator!==0n:field.kind==='q'?rational(q.numerator,q.denominator):field.kind==='i'?signed(q.numerator):unsigned(q.numerator),b=field.binding;
  if('slot'in b)slots[b.slot]=replace(slots[b.slot],b.path,value);
  else if('initial'in b){const e=entries.find(e=>e.path.rootStateTypeId===455n&&e.path.fieldId===BigInt(b.initial))!;e.value=replace(e.value,[b.index],value);}
  else if('practice'in b){for(let i=0;i<inputs.length;i++){const a=[...items(inputs[i],'list')];if(identity(a[2],'event/assembled-practice-setting')){a[3]=replace(a[3],[b.practice],value);inputs[i]=list(a);}}}
  else if('action'in b){const a=[...items(slots[10],'list')];a[2]=set(items(a[2],'set').map(row=>identity(items(row,'list')[0],b.action)?replace(row,[b.index],value):row));slots[10]=list(a);}
  else if('definition'in b)slots[0]=set(items(slots[0],'set').map(row=>typeof row!=='boolean'&&row.kind==='record'&&row.schema.typeId===171n&&identity(f(row,1n),b.definition)?fieldReplace(row,171,4,fieldReplace(f(row,4n),b.type,b.field,b.nested?fieldReplace(f(rec(f(row,4n),BigInt(b.type)),BigInt(b.field)),b.nested.type,b.nested.field,value):value)):row));
 }
 // Public S0 requires reward to start at its declared baseline.
 const reward=entries.find(e=>e.path.rootStateTypeId===455n&&e.path.fieldId===4n)!;
 reward.value=replace(reward.value,[2],unsigned(parseProfileNumber(p.rewardBaseline).numerator));
 if(configurable){
  source.rulesVersion='rules/assembled-character/0.187-candidate';source.registrySchemaVersion='assembled-character-registry/0.187-candidate';
  for(const [channel,index,field]of [['stress',54,2],['reward',57,4]]as const){
   slots[index]=list([text(REGULATORY_PROFILE),slots[index],list(['Gain','Threshold','SatiationGain','SatiationRecovery'].map(suffix=>unsigned(parseProfileNumber(p[channel+suffix]).numerator)))]);
   const e=entries.find(e=>e.path.rootStateTypeId===455n&&e.path.fieldId===BigInt(field))!;e.value=regulatoryValue(e.value,0);
  }
  slots[24]=list([text(LEARNING_PROFILE),slots[24],list(['practiceRate','expectationRate','formationRate','interferenceLoss','disuseInterval','disuseRetention'].map((id,i)=>{const q=parseProfileNumber(p[id]);return i===4?unsigned(q.numerator):rational(q.numerator,q.denominator);}))]);
  slots[29]=list([text(MEMORY_PROFILE),slots[29],list(['retrievalSpread','presentationDecay','retrievalBase','retrievalAffect','retrievalExponent'].map((id,i)=>{const q=parseProfileNumber(p[id]);return i===4?unsigned(q.numerator):rational(q.numerator,q.denominator);}))]);
 }
 source.registry=enc(list(slots));input.initialState=enc(new AuthoritativeState(entries).canonicalValue());input.orderedInputs=enc(list(inputs));
}
