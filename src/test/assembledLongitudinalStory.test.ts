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
import {readQ} from '../campaign2/cognitiveMath';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error compression.
import {deflateRawSync} from 'node:zlib';
// @ts-expect-error hashing.
import {createHash} from 'node:crypto';
const file='docs/planning/ASSEMBLED_CHARACTER_M420_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const read=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{},put=(k:string,v:unknown)=>{const j=read();expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');},append=(k:string,v:unknown)=>put(k+'-'+Object.keys(read()).filter(n=>n.startsWith(k+'-')).length,v);
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:X|undefined;
const frac=(v:{numerator:bigint;denominator:bigint})=>v.numerator+'/'+v.denominator;
const state=(x:X)=>restoreAuthoritativeState(decode(x.r.snapshot().state));
const slice=(x:X,roots:bigint[])=>hash(enc(new AuthoritativeState(state(x).entries().filter(e=>roots.includes(e.path.rootStateTypeId))).canonicalValue()));
const outputs=(x:X)=>items(decode(x.r.snapshot().outputs),'list');
const tag=(v:CanonicalValue,t:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&key(v.items[0])===key(text(t));
function measure(x:X){
 const s=state(x),k=disusedSkill(s.read(skillPath(C,x.b.procedure)).value,x.b.procedure,x.r.snapshot().clock,1000000n),formed=formationValue(s.read(formationPath(C)).value,1000000n),h=habitJournal(s.read(habitPath(C)).value,1000000n,'observed'),reward=rewardValue(s.read(rewardPath(C)).value,1000000n,'observed');
 return {at:String(x.r.snapshot().clock),P:frac(formed.P),qualifications:s.entries().filter(e=>e.path.rootStateTypeId===415n&&e.path.fieldId===2n).flatMap(e=>identityJournal(e.value)).length,K:frac(k.K),count:String(k.count),relationships:String(relationshipFold(s.read(relationshipPath(C,target)).value).count),bio:slice(x,[415n,1503n]),rel:slice(x,[848n]),history:h.length,strength:frac(cueStrength(h,true,1,1000000n,'observed')),mean:reward?.mean===undefined?null:String(reward.mean),episodes:s.entries().filter(e=>e.path.rootStateTypeId===346n&&e.path.fieldId===1n).map(e=>key(e.path.selectors[0].kind==='mapKey'?e.path.selectors[0].key:list([]))),appearance:s.entries().filter(e=>isAppearancePath(e.path)).length,summaries:s.entries().filter(e=>isSummaryPath(e.path)).map(e=>{const a=summaryValue(e.value);return {category:String(uint(a[1])),no:String(uint(a[2])),yes:String(uint(a[3])),sources:items(a[4],'list').map(key)};})};
}
function actuals(x:X){const ts=new Map(items(decode(x.r.snapshot().trace),'list').map(v=>{const e=rec(f(rec(v,160n),4n),130n);return [String(uint(f(e,1n))),(f(e,2n)as {value:bigint}).value];}));return outputs(x).filter(v=>tag(v,SKILL_ACTUAL)).map(v=>{const a=items(v,'list');return {at:String(ts.get(String(uint(a[1])))),engaged:a[6],success:a[7]};});}
function probe(x:X){
 const out=outputs(x),ds=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n&&key(f(v,2n))===key(signed(46)));expect(ds,'live final decision').toHaveLength(1);
 const d=rec(ds[0],409n),status=rec(f(d,4n),419n),context=rec(f(d,3n),408n),raw=rec(f(context,2n),403n),options=rec(f(raw,2n),398n),motivation=rec(f(options,2n),394n),m=items(f(motivation,3n),'list').find(v=>key(f(rec(v,393n),1n))===key(x.b.taskB)),appraisals=rec(f(motivation,2n),388n),appraisal=items(f(appraisals,3n),'list').find(v=>key(f(rec(v,387n),1n))===key(x.b.taskB));
 expect(m,'live B motive').toBeDefined();expect(readQ(f(rec(m!,393n),2n)).numerator).toBeGreaterThan(0n);expect(appraisal,'live B appraisal').toBeDefined();expect(uint(f(rec(f(rec(appraisal!,387n),2n),386n),1n))).toBe(2n);
 expect(items(f(context,3n),'list').length,'live compiled reasons').toBeGreaterThan(0);expect(uint(f(status,1n))).toBe(3n);
 const choice=rec(f(status,2n),420n),probabilities=items(f(choice,2n),'list').map(v=>({action:key(f(rec(f(rec(v,421n),1n),395n),2n)),probability:frac(readQ(f(rec(v,421n),2n)))})),slots=items(decode(x.b.s.registry),'list'),action=items(slots[16],'list')[1],h=out.filter(v=>tag(v,HABIT_OPTIONS)).map(v=>items(v,'list')).find(a=>uint(a[1])===46n)!;
 expect(h,'live habit receiving').toBeDefined();
 return {motive:frac(readQ(f(rec(m!,393n),2n))),probabilities,p:probabilities.find(v=>v.action===key(action))?.probability??'0/1',choice:key(f(rec(f(choice,1n),395n),2n)),offered:items(h[6],'list').length,strength:frac(readQ(h[3])),admitted:h[5],raw:hash(enc(raw))};
}
const save=(x:X)=>{try{return pack(x.r.save());}catch{return null;}};
const evidence=(x:X)=>({registry:pack(x.b.s.registry),initial:pack(x.b.d.initialState),inputs:pack(x.b.d.orderedInputs),state:pack(x.r.snapshot().state),outputs:pack(x.r.snapshot().outputs),trace:pack(x.r.snapshot().trace),terminal:save(x)});
afterEach(({task})=>{if(task.result?.state==='fail'&&active)append('failure',{test:task.name,errors:task.result.errors,...evidence(active),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null});active=undefined;});
for(const mode of ['primary','denied','hidden'] as const)it('longitudinal420 '+mode,async()=>{
 const x=await start(fixture(mode));active=x;const points:ReturnType<typeof measure>[]=[];
 for(let n=0;n<128;n++){const more=await x.r.settleNextInstant();if(!more)break;expect(n).toBeLessThan(127);if([4n,9n,30n,36n,38n,39n,40n,42n,44n,46n].includes(x.r.snapshot().clock))points.push(measure(x));}
 const actual=actuals(x),recollection=outputs(x).filter(v=>tag(v,RECOLLECTION)).map(v=>{const a=items(v,'list');return {at:String((a[1]as {value:bigint}).value),status:String(uint(a[2])),sources:items(a[6],'list').length};});
 append('diagnostic-'+mode,{points,actual,recollection});expect(x.r.snapshot().clock).toBe(101n);
 const at=(n:number)=>points.find(v=>v.at===String(n))!;expect(at(4).qualifications).toBeGreaterThan(0);expect(at(9).relationships).toBe('2');
 for(const n of [30,36,38,40,42,44,46]){expect(at(n).bio).toBe(at(9).bio);expect(at(n).rel).toBe(at(9).rel);}
 expect(at(9).episodes.some(k=>!at(30).episodes.includes(k)),'actual episodic loss').toBe(true);
 for(const [n,k]of [[36,'1/8'],[38,'3/16'],[40,'5/16'],[42,'7/16'],[44,'9/16']] as const)expect(at(n).K).toBe(k);
 expect(actual.find(v=>v.at==='36')).toMatchObject({engaged:true,success:false});expect(actual.find(v=>v.at==='44')).toMatchObject({engaged:true,success:true});
 expect(at(9).summaries.some(s=>Number(s.yes)>=2)).toBe(true);expect(at(39).summaries).toEqual(at(9).summaries);expect(recollection.find(v=>v.at==='39')).toMatchObject({status:'3',sources:2});
 const p=probe(x);append('probe-'+mode,p);
 if(mode==='denied'){expect(at(44).history).toBe(0);expect(p.offered).toBe(0);expect(p.p).not.toBe(read().primary.probe.p);}
 else{expect(at(44).history).toBeGreaterThan(2);expect(new Set(points.filter(p=>p.mean!==null).map(p=>p.mean)).size).toBeGreaterThan(1);expect(p.offered).toBeGreaterThan(0);expect(p.p).not.toBe('0/1');}
 if(mode==='hidden')expect(hash(x.r.snapshot().state)).toBe(read().primary.state.sha256);
 put(mode,{pass:true,points,actual,recollection,probe:p,...evidence(x)});
},560000);
it('longitudinal420 continuation',async()=>{
 const x=await start(fixture());active=x;let restored:typeof x.r|undefined,count=0;
 for(let n=0;n<128;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));count++;}if(!more)break;expect(n).toBeLessThan(127);if(x.r.snapshot().clock===39n)restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));}
 expect(count).toBeGreaterThan(4);expect(hash(x.r.save())).toBe(read().primary.terminal.sha256);put('continuation',{pass:true,from:39,count,terminal:101});
},560000);
