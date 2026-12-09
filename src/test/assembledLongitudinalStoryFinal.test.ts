/** M560/M561 final Family12.15: M420's primary, capacity binding and captured primary proof (M560) and M421's denied,
 * hidden and continuation (M561) on final0.186. Generated (gen560) from assembledLongitudinalStory.test.ts: the fixture is
 * native0.186; every assertion unchanged; prefix longitudinal420 -> final560; evidence keyed by CHARACTER_MEMORY_PACKAGE;
 * read() merges M560 then own; capacity binding and the captured proof read M420's historical records; the proof's
 * record is capturedPrimary. */
import {it,expect,afterEach} from 'vitest';
import {fixture,start,cachedMemory,rec,f,uint,items,key,decode,enc,list,text,signed,C,target,type Mode,type CanonicalValue} from './fixtures/assembledLongitudinalStory';
import {AuthoritativeState,restoreAuthoritativeState} from '../substrate/state';
import {disusedSkill,skillPath,SKILL_ACTUAL} from '../assembled/skill';
import {formationPath,formationValue} from '../assembled/formation';
import {identityJournal} from '../assembled/identityEligibility';
import {relationshipPath,relationshipFold} from '../assembled/relationship';
import {habitPath,rewardPath,habitJournal,rewardValue,cueStrength,HABIT_OPTIONS} from '../assembled/habit';
import {isSummaryPath,summaryValue,RECOLLECTION} from '../assembled/recollection';
import {isAppearancePath} from '../assembled/familiarity';
import {restorePreparedCharacterRun} from '../assembled/character';
import {actionRewardSubject} from '../assembled/actionReward';
import {compileTimedComparison} from '../assembled/timedComparison';
import {comparisonAddress} from '../assembled/comparison';
import {coupledRandomKeyValue} from '../substrate/random';
import {readQ} from '../campaign2/cognitiveMath';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence bytes.
import {Buffer} from 'node:buffer';
// @ts-expect-error hashing.
import {createHash} from 'node:crypto';
const packageId=(globalThis as {process?:{env?:Record<string,string>}}).process?.env?.CHARACTER_MEMORY_PACKAGE??'';if(packageId!=='M560'&&packageId!=='M561')throw Error('CHARACTER_MEMORY_PACKAGE must be M560 or M561');
const M560='docs/planning/ASSEMBLED_CHARACTER_M560_EVIDENCE.json',M420='docs/planning/ASSEMBLED_CHARACTER_M420_EVIDENCE.json',historical=()=>JSON.parse(readFileSync(M420,'utf8'));
const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const own=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{},read=()=>({...(existsSync(M560)?JSON.parse(readFileSync(M560,'utf8')):{}),...own()}),put=(k:string,v:unknown)=>{const j=own();expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');},append=(k:string,v:unknown)=>put(k+'-'+Object.keys(own()).filter(n=>n.startsWith(k+'-')).length,v);
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:X|undefined;
const frac=(v:{numerator:bigint;denominator:bigint})=>v.numerator+'/'+v.denominator;
const state=(x:X)=>restoreAuthoritativeState(decode(x.r.snapshot().state));
const slice=(x:X,roots:bigint[])=>hash(enc(new AuthoritativeState(state(x).entries().filter(e=>roots.includes(e.path.rootStateTypeId))).canonicalValue()));
const outputs=(x:X)=>items(decode(x.r.snapshot().outputs),'list');
const tag=(v:CanonicalValue,t:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&key(v.items[0])===key(text(t));
function measure(x:X){
 const s=state(x),k=disusedSkill(s.read(skillPath(C,x.b.procedure)).value,x.b.procedure,x.r.snapshot().clock,1000000n),formed=formationValue(s.read(formationPath(C)).value,1000000n),h=habitJournal(s.read(habitPath(actionRewardSubject(C,x.b.action))).value,1000000n,'observed'),reward=rewardValue(s.read(rewardPath(actionRewardSubject(C,x.b.action))).value,1000000n,'observed');
 return {at:String(x.r.snapshot().clock),P:frac(formed.P),qualifications:s.entries().filter(e=>e.path.rootStateTypeId===415n&&e.path.fieldId===2n).flatMap(e=>identityJournal(e.value)).length,K:frac(k.K),count:String(k.count),relationships:String(relationshipFold(s.read(relationshipPath(C,target)).value).count),bio:slice(x,[415n,1503n]),rel:slice(x,[848n]),history:h.length,strength:frac(cueStrength(h,true,1,1000000n,'observed')),mean:reward?.mean===undefined?null:String(reward.mean),episodes:s.entries().filter(e=>e.path.rootStateTypeId===346n&&e.path.fieldId===1n).map(e=>key(e.path.selectors[0].kind==='mapKey'?e.path.selectors[0].key:list([]))),appearance:s.entries().filter(e=>isAppearancePath(e.path)).length,summaries:s.entries().filter(e=>isSummaryPath(e.path)).map(e=>{const a=summaryValue(e.value);return {category:String(uint(a[1])),no:String(uint(a[2])),yes:String(uint(a[3])),sources:items(a[4],'list').map(key)};})};
}
function actuals(x:X){const ts=new Map(items(decode(x.r.snapshot().trace),'list').map(v=>{const e=rec(f(rec(v,160n),4n),130n);return [String(uint(f(e,1n))),(f(e,2n)as {value:bigint}).value];}));return outputs(x).filter(v=>tag(v,SKILL_ACTUAL)).map(v=>{const a=items(v,'list');return {at:String(ts.get(String(uint(a[1])))),engaged:a[6],success:a[7],procedure:key(a[10])};});}
function probeOutput(out:readonly CanonicalValue[],b:ReturnType<typeof fixture>){
 const ds=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n&&key(f(v,2n))===key(signed(46)));expect(ds,'live final decision').toHaveLength(1);
 const d=rec(ds[0],409n),status=rec(f(d,4n),419n),context=rec(f(d,3n),408n),raw=rec(f(context,2n),403n),options=rec(f(raw,2n),398n),motivation=rec(f(options,2n),394n),m=items(f(motivation,3n),'list').find(v=>key(f(rec(v,393n),1n))===key(b.taskB)),appraisals=rec(f(motivation,2n),388n),appraisal=items(f(appraisals,3n),'list').find(v=>key(f(rec(v,387n),1n))===key(b.taskB));
 expect(m,'live B motive').toBeDefined();expect(readQ(f(rec(m!,393n),2n)).numerator).toBeGreaterThan(0n);expect(appraisal,'live B appraisal').toBeDefined();expect(uint(f(rec(f(rec(appraisal!,387n),2n),386n),1n))).toBe(2n);
 expect(items(f(context,3n),'list').length,'live compiled reasons').toBeGreaterThan(0);expect(uint(f(status,1n))).toBe(3n);
 const choice=rec(f(status,2n),420n),probabilities=items(f(choice,2n),'list').map(v=>({action:key(f(rec(f(rec(v,421n),1n),395n),2n)),probability:frac(readQ(f(rec(v,421n),2n)))})),slots=items(decode(b.s.registry),'list'),action=items(slots[16],'list')[1],h=out.filter(v=>tag(v,'assembled-action-reward/candidates')).map(v=>items(v,'list')).find(a=>uint(a[1])===46n)!;
 expect(h,'live habit receiving').toBeDefined();expect(readQ(h[2]).numerator,'quiet own reward goal').toBe(0n);
 for(const offer of items(items(h[5],'list')[1],'list'))expect(key(items(offer,'list')[1])).toBe(key(b.taskB));
 return {motive:frac(readQ(f(rec(m!,393n),2n))),probabilities,p:probabilities.find(v=>v.action===key(action))?.probability??'0/1',choice:key(f(rec(f(choice,1n),395n),2n)),offered:items(items(h[5],'list')[1],'list').length,strength:frac(readQ(items(items(h[4],'list')[0],'list')[3])),ownMotive:frac(readQ(h[2])),raw:hash(enc(raw))};
}

function matchedDraws(traceBytes:Uint8Array,header:CanonicalValue){
 const schedule=compileTimedComparison(header,1000000n),draws: {at:string;key:string;span:string;result:string}[]=[];
 for(const value of items(decode(traceBytes),'list')){const t=rec(value,160n),event=rec(f(t,4n),130n),at=(f(event,2n)as {value:bigint}).value;
  for(const d of items(f(t,14n),'list').map(v=>{if(typeof v==='boolean'||v.kind!=='record'||v.schema.typeId!==411n||v.schema.schemaVersion!==2n)throw Error('requires actual411/2');return v;})){const address=comparisonAddress(f(d,1n)),expected=schedule.bind(at,address.causalRootId).resolve(address);expect(expected,'every actual draw has predeclared correspondence').toBeDefined();expect(key(f(d,2n))).toBe(key(coupledRandomKeyValue(expected!)));draws.push({at:String(at),key:key(f(d,2n)),span:String(uint(f(d,4n))),result:String(uint(f(d,3n)))});}
 }
 expect(draws.length).toBeGreaterThan(0);
 return draws;
}
const save=(x:X)=>{try{return pack(x.r.save());}catch{return null;}};
const evidence=(x:X)=>({registry:pack(x.b.s.registry),initial:pack(x.b.d.initialState),inputs:pack(x.b.d.orderedInputs),state:pack(x.r.snapshot().state),outputs:pack(x.r.snapshot().outputs),trace:pack(x.r.snapshot().trace),terminal:save(x)});
afterEach(({task})=>{if(task.result?.state==='fail'&&active)append('failure',{test:task.name,errors:task.result.errors,...evidence(active),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null});active=undefined;});
for(const mode of ['primary','denied','hidden'] as const)it('final560 '+mode,async()=>{
 const x=await start(fixture(mode));active=x;const points:ReturnType<typeof measure>[]=[];
 for(let n=0;n<128;n++){const more=await x.r.settleNextInstant();if(!more)break;expect(n).toBeLessThan(127);if([4n,9n,30n,36n,38n,39n,40n,42n,43n,44n,46n].includes(x.r.snapshot().clock))points.push(measure(x));}
 const actual=actuals(x),recollection=outputs(x).filter(v=>tag(v,RECOLLECTION)).map(v=>{const a=items(v,'list');return {at:String((a[1]as {value:bigint}).value),status:String(uint(a[2])),sources:items(a[6],'list').length};});
 append('diagnostic-'+mode,{points,actual,recollection});expect(x.r.snapshot().clock).toBe(101n);
 const at=(n:number)=>points.find(v=>v.at===String(n))!;expect(at(4).qualifications).toBeGreaterThan(0);expect(at(9).relationships).toBe('2');
 for(const n of [30,36,38,40,42,44,46]){expect(at(n).bio).toBe(at(9).bio);expect(at(n).rel).toBe(at(9).rel);}
 expect(at(9).episodes.some(k=>!at(30).episodes.includes(k)),'actual episodic loss').toBe(true);
 for(const [n,k]of [[36,'1/8'],[38,'3/16'],[40,'5/16'],[42,'7/16'],[44,'9/16']] as const)expect(at(n).K).toBe(k);
 expect(actual.find(v=>v.at==='36')).toMatchObject({engaged:true,success:false});expect(actual.find(v=>v.at==='44')).toMatchObject({engaged:true,success:true});
 expect(at(9).summaries.some(s=>Number(s.yes)>=2)).toBe(true);expect(at(39).summaries).toEqual(at(9).summaries);expect(at(43).summaries).toEqual(at(9).summaries);expect(recollection.find(v=>v.at==='39')).toMatchObject({status:'1'});expect(recollection.find(v=>v.at==='43')).toMatchObject({status:'3',sources:2});
 const p=probeOutput(outputs(x),x.b);append('probe-'+mode,p);
 const draws=matchedDraws(x.r.snapshot().trace,x.b.header);
 if(mode==='denied'){
 const primary=read().primary;expect(at(4).P).toBe(primary.points.find((v:{at:string})=>v.at==='4').P);expect(actual.filter(v=>v.at!=='46')).toEqual(primary.actual.filter((v:{at:string})=>v.at!=='46'));
 const common=draws.filter(d=>primary.draws.some((p:typeof d)=>p.key===d.key&&p.span===d.span));expect(common.length).toBeGreaterThan(0);for(const d of common)expect(d.result).toBe(primary.draws.find((p:typeof d)=>p.key===d.key&&p.span===d.span).result);
 expect(at(44).history).toBe(0);expect(p.offered).toBe(0);expect(p.p).not.toBe(read().primary.probe.p);}
 else{expect(at(44).history).toBeGreaterThan(2);expect(new Set(points.filter(p=>p.mean!==null).map(p=>p.mean)).size).toBeGreaterThan(1);expect(p.offered).toBeGreaterThan(0);expect(p.p).not.toBe('0/1');}
 if(mode==='hidden')expect(hash(x.r.snapshot().state)).toBe(read().primary.state.sha256);
 put(mode,{pass:true,points,actual,recollection,probe:p,draws,...evidence(x)});
},560000);
it('final560 continuation',async()=>{
 const x=await start(fixture());active=x;let restored:typeof x.r|undefined,count=0;
 for(let n=0;n<128;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));count++;}if(!more)break;expect(n).toBeLessThan(127);if(x.r.snapshot().clock===39n)restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));}
 expect(count).toBeGreaterThan(4);expect(hash(x.r.save())).toBe(read().primary.terminal.sha256);put('continuation',{pass:true,from:39,count,terminal:101});
},560000);

it('final560 capacity binding',async()=>{
 const {compileCharacterModel,DISTINCT_STANDING_RULES,DISTINCT_STANDING_REGISTRY}=await import('../assembled/model');
 const {compileCharacterState}=await import('../assembled/state');
 // @ts-expect-error evidence decompression.
 const {inflateRawSync}=await import('node:zlib');
 // @ts-expect-error evidence bytes.
 const {Buffer}=await import('node:buffer');
 const b=fixture(),model=await compileCharacterModel(b.s),component=await compileCharacterState(model),domains=component.prior.base.domains;
 const failed=historical()['failure-1'],snapshot=restoreAuthoritativeState(decode(inflateRawSync(Buffer.from(failed.state.deflateBase64,'base64'))));
 for(const field of [1n,4n]){
  const path=snapshot.entries().find(e=>e.path.rootStateTypeId===302n&&e.path.fieldId===field)!.path;
  expect(()=>domains.validateMagnitude(path,32n,44n)).not.toThrow();
  expect(()=>domains.validateMagnitude(path,33n,44n)).toThrow('magnitude lies outside');
 }
 await expect(compileCharacterModel({...b.s,rulesVersion:DISTINCT_STANDING_RULES,registrySchemaVersion:DISTINCT_STANDING_REGISTRY})).rejects.toThrow('undeclared topology change');
 put('capacityBinding',{pass:true,accepted:32,rejected:33,oldVersionRejects:true});
},120000);

it('final560 captured primary proof',()=>{
 // Completed native run; recheck only the failed post-run dice reader.
 const j=historical(),a=j['failure-4'],diagnostic=j['diagnostic-primary-1'],b=fixture();
 expect(a.errors[0].message).toBe('requires 411/1');
 const unpack=(p:{sha256:string;length:number;deflateBase64:string})=>{
  const bytes=inflateRawSync(Buffer.from(p.deflateBase64,'base64'));
  expect(bytes.length).toBe(p.length);expect(hash(bytes)).toBe(p.sha256);return bytes;
 };
 expect(hash(b.s.registry)).toBe(a.registry.sha256);expect(hash(b.d.orderedInputs)).toBe(a.inputs.sha256);expect(hash(b.d.initialState)).toBe(a.initial.sha256);
 const save=rec(decode(unpack(a.terminal)),132n);
 expect(f(save,4n)).toEqual(signed(101));expect(items(f(save,7n),'list')).toHaveLength(0);
 expect(hash(enc(f(save,5n)))).toBe(a.state.sha256);
 expect(hash(enc(f(save,11n)))).toBe(a.trace.sha256);expect(hash(enc(f(save,12n)))).toBe(a.outputs.sha256);
 const p=probeOutput(items(decode(unpack(a.outputs)),'list'),b),draws=matchedDraws(unpack(a.trace),b.header);
 expect(p.offered).toBe(1);expect(p.p).toBe('7/9');expect(p.ownMotive).toBe('0/1');
 const at=(n:number)=>diagnostic.points.find((v:{at:string})=>v.at===String(n))!;
 expect(at(4).qualifications).toBeGreaterThan(0);expect(at(9).relationships).toBe('2');
 for(const n of [30,36,38,40,42,44,46]){expect(at(n).bio).toBe(at(9).bio);expect(at(n).rel).toBe(at(9).rel);}
 expect(at(9).episodes.some((k:string)=>!at(30).episodes.includes(k))).toBe(true);
 for(const [n,k]of [[36,'1/8'],[38,'3/16'],[40,'5/16'],[42,'7/16'],[44,'9/16']] as const)expect(at(n).K).toBe(k);
 expect(diagnostic.actual.find((v:{at:string})=>v.at==='36')).toMatchObject({engaged:true,success:false});
 expect(diagnostic.actual.find((v:{at:string})=>v.at==='44')).toMatchObject({engaged:true,success:true});
 expect(at(9).summaries.some((s:{yes:string})=>Number(s.yes)>=2)).toBe(true);expect(at(39).summaries).toEqual(at(9).summaries);expect(at(43).summaries).toEqual(at(9).summaries);
 expect(diagnostic.recollection.find((v:{at:string})=>v.at==='39')).toMatchObject({status:'1'});
 expect(diagnostic.recollection.find((v:{at:string})=>v.at==='43')).toMatchObject({status:'3',sources:2});
 expect(at(44).history).toBeGreaterThan(2);expect(new Set(diagnostic.points.filter((p:{mean:string|null})=>p.mean!==null).map((p:{mean:string})=>p.mean)).size).toBeGreaterThan(1);
 put('capturedPrimary',{pass:true,executedEvidence:'failure-4',readerCorrectionOnly:true,...diagnostic,probe:p,draws,state:{sha256:a.state.sha256,length:a.state.length},terminal:{sha256:a.terminal.sha256,length:a.terminal.length}});
});
/* correspondence560: same rules and production as accepted M420, so the final native primary equals M420's executed
 * failure-4 run block for block and its captured primary values exactly; the captured proof, capacity binding and the
 * completed run's diagnostic/probe equal M420's; M420's earlier (pre-repair) runs are excluded and listed. */
it('correspondence560 final primary and capacity against accepted M420',()=>{
 expect(packageId).toBe('M560');const w=own(),old=historical(),a=old['failure-4'],n=w.primary,header=['candidate','production'],name='correspondence560';
 const retained=Object.keys(w).filter(k=>k.startsWith('failure-'));
 expect(Object.keys(w).filter(k=>!header.includes(k)&&!retained.includes(k)&&k!==name).sort()).toEqual(['capacityBinding','capturedPrimary','diagnostic-primary-0','primary','probe-primary-0']);
 const blocks=['registry','initial','inputs','state','outputs','trace','terminal'];
 for(const k of blocks){expect(n[k].sha256,k).toBe(a[k].sha256);expect(n[k].length,k).toBe(a[k].length);}
 expect(n.state).toMatchObject(old.primary.state);expect(n.terminal).toMatchObject(old.primary.terminal);
 const values=['points','actual','recollection','probe','draws'];for(const k of values)expect(n[k],k).toEqual(old.primary[k]);
 expect(w.capturedPrimary).toEqual(old.primary);expect(w.capacityBinding).toEqual(old.capacityBinding);
 expect(w['diagnostic-primary-0']).toEqual(old['diagnostic-primary-1']);expect(w['probe-primary-0']).toEqual(old['probe-primary-1']);
 const excluded=Object.keys(old).filter(k=>k.startsWith('failure-')||k==='diagnostic-primary-0'||k==='probe-primary-0');
 console.info('M560 correspondence',blocks.length,values.length,n.draws.length,excluded.length);
 expect(w[name]).toBeUndefined();w.candidate='0.186';w.production='063bdd72';
 w[name]={accepted:M420,primaryBlocksEqualFailure4:blocks,primaryValuesEqual:values,draws:n.draws.length,capturedPrimaryEqual:true,capacityBindingEqual:true,completedRunDiagnosticEqual:'diagnostic-primary-1/probe-primary-1',historicalExcluded:excluded,retainedFailures:retained,classification:'Same rules and production as accepted M420: the final native primary equals the executed failure-4 run block for block (registry, initial, inputs, state, outputs, trace, terminal) and the captured primary values exactly; capturedPrimary, capacityBinding and the completed run diagnostic/probe equal; candidate header final0.186.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
