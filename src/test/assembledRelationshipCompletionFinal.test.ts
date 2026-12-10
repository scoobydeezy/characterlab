/** M488: M151 C-REL witness on final0.186 through the M423 finalCandidate receiver (fixtures/assembledRelationshipFinal.ts).
 * Generated from assembledRelationshipCompletion(Controls).test.ts; assertions unchanged; evidence records added. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
import {ExactRational as Q} from '../substrate/exactMath';
import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {restoreAuthoritativeState} from '../substrate/state';
import {personPath,personMean} from '../assembled/social';
import {relationshipPath,relationshipHistory,relationshipFold,REL_APPRAISAL} from '../assembled/relationship';
import {fixture,rec,f,uint,items,key,decode,list,text,signed,q,outputs,C,target,type Mode,type CanonicalValue} from './fixtures/assembledRelationshipFinal';
import {capture,through} from './assembledMultiReceipts.test';
import {restoreCharacterRun} from '../assembled/character';
import {compileCharacterModel} from '../assembled/model';
import {compileCharacterState} from '../assembled/state';
import {AuthoritativeState} from '../substrate/state';
import {PERSON_OWNER} from '../assembled/social';
import * as relationship from '../assembled/relationship';
import {compileRelationshipModel,relationshipRecipe} from '../campaign3/relationshipModel';
import {vi} from 'vitest';
import {enc,bytes,exact,u} from './fixtures/assembledRelationshipFinal';
import {correspondence,alternatives} from './fixtures/assembledRelationshipComparison';
const file='docs/planning/ASSEMBLED_CHARACTER_M488_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const put=(k:string,v:unknown)=>{const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',production:'063bdd726b',plan:'a3c4569e'};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
const prob=(p:{analytical:{mode:string;probabilities:{probability:{numerator:bigint;denominator:bigint}}[]}})=>({mode:p.analytical.mode,probabilities:p.analytical.probabilities.map(v=>v.probability.numerator+'/'+v.probability.denominator)});
const identity=(b:ReturnType<typeof fixture>)=>({registry:hash(b.s.registry),priorRegistry:hash(b.prior.s.registry),initial:hash(b.d.initialState),priorInitial:hash(b.prior.d.initialState),inputs:hash(b.d.orderedInputs),priorInputs:hash(b.prior.d.orderedInputs),receiving:b.receiving});
export async function start(mode:Mode='history'){const b=fixture(mode),m=await prepareCharacterModel(b.s),r=await createCharacterRun(m,b.d);return {b,m,r};}
export const state=(x:Awaited<ReturnType<typeof start>>)=>restoreAuthoritativeState(decode(x.r.snapshot().state));
export const history=(x:Awaited<ReturnType<typeof start>>)=>state(x).read(relationshipPath(C,target)).value;
export function reports(x:Awaited<ReturnType<typeof start>>){return items(decode(x.r.snapshot().outputs),'list').filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&key(v.items[0])===key(text('assembled-relationship-people/0.1/appraisal'))).flatMap(v=>items(v,'list').slice(1).map(v=>items(v,'list'))).filter(v=>key(v[2])===key(target));}
export const at=(x:Awaited<ReturnType<typeof start>>,n:number)=>reports(x).find(v=>key(v[1])===key(signed(n)))!;
export const effective=(p:ReturnType<typeof capture>)=>p.analytical.mode==='Auto'?p.analytical.probabilities.map(v=>key(v.key)===key(f(p.data,1n))?q(1,1):q(0,1)):p.probabilities;
it('final primary151: own history with exactly matched person belief changes the live decision; rupture/explanation/repair/absence retain their distinctions',async()=>{
 const a=await start(),b=await start('witness');for(const x of[a,b])await through(x.r,4n);
 expect(state(b).read(personPath(C,target))).toEqual(state(a).read(personPath(C,target)));expect(personMean(state(a).read(personPath(C,target)).value)).toEqual(Q.of(2n,3n));
 expect(at(a,4).slice(4,9)).toEqual([{kind:'unsigned',value:2n},false,true,true,false]);expect(at(b,4)[4]).toEqual({kind:'unsigned',value:0n});
 const yes=capture(a.r,a.b,4n),no=capture(b.r,b.b,4n);expect(effective(yes)).not.toEqual(effective(no));
 console.info('M151 matched4',yes.analytical.probabilities.map(p=>p.probability.numerator+'/'+p.probability.denominator),no.analytical.probabilities.map(p=>p.probability.numerator+'/'+p.probability.denominator),'modes',yes.analytical.mode,no.analytical.mode);
 await through(a.r,7n);expect(at(a,7)[5]).toBe(true);expect(personMean(state(a).read(personPath(C,target)).value)).toEqual(Q.of(3n,4n));expect(relationshipHistory(history(a))).toHaveLength(3);capture(a.r,a.b,7n);
 await through(a.r,9n);expect(relationshipFold(history(a))).toEqual({count:3n,rupture:false,comfort:true});expect(at(a,9)[5]).toBe(false);capture(a.r,a.b,9n);
 await through(a.r,11n);expect(at(a,11).slice(4,9)).toEqual([{kind:'unsigned',value:3n},false,true,false,true]);expect(relationshipHistory(history(a))).toHaveLength(4);
 const d=outputs(a.r.snapshot().outputs,409n).find(v=>key(f(v,2n))===key(signed(11)))!;expect(uint(f(rec(f(d,4n),419n),1n))).toBe(3n);
 put('primary',{pass:true,identity:identity(a.b),witnessIdentity:identity(b.b),matched4:{history:prob(yes),witness:prob(no)},terminal:hash(a.r.save())});
 console.info('M151 PRIMARY PASS exact person2/3 with own history2 vs0; effective response differs; explanation3/4 does not repair breach; later cooperation clears; absence preserves4 receipts and selects alternative');
},590000);

it('final comparison151: native owned receipts preserve original fold, cache/refold equivalence and person-only failure',async()=>{
 const x=await start(),old=await compileRelationshipModel(relationshipRecipe({law:2}));await through(x.r,9n);
 for(const instant of[4,7,9]){const report=at(x,instant),h=items(report[3],'list').length?report[3]:undefined,c=correspondence(h,old.settings),p=capture(x.r,x.b,BigInt(instant)),a=alternatives(p.raw,report,c.cached,x.b.s);
  expect(a.stored.nuclei).toEqual(p.ns);expect(a.stored.analysis).toEqual(p.analytical);
  expect(a.personOnly.analysis.probabilities).not.toEqual(p.analytical.probabilities);
  if(instant===9){expect(f(c.sticky,2n)).toBe(true);expect(c.cached.rupture).toBe(false);}
 }
 const ts=outputs(x.r.snapshot().trace,160n),owned=ts.flatMap(t=>items(f(t,11n),'list').map(v=>rec(v,147n))).filter(r=>uint(f(rec(f(r,2n),140n),1n))===848n);expect(owned.length).toBeGreaterThan(0);
 const component=await compileCharacterState(await compileCharacterModel(x.b.s)),h=history(x)!,path=relationship.relationshipPath(C,target),initial=component.initialState(x.b.d.initialState);
 expect(()=>component.stateModel.applyPatch(initial,{operations:[{kind:'set',path,expected:{presence:false},newValue:h}]},PERSON_OWNER)).toThrow();
 expect(()=>component.stateModel.read(state(x),relationship.relationshipPath(target,C))).toThrow('foreign path');
 expect(()=>component.stateModel.applyPatch(state(x),{operations:[{kind:'set',path,expected:{presence:true,value:h},newValue:h}]},relationship.REL_OWNER)).toThrow('history rewrite');
 await expect(createCharacterRun(x.m,{...x.b.d,initialState:enc(new AuthoritativeState([...initial.entries(),{path,value:h}]).canonicalValue())})).rejects.toThrow('initial');
 put('comparison',{pass:true,probes:[4,7,9].map(i=>({at:i,...prob(capture(x.r,x.b,BigInt(i)))})),terminal:hash(x.r.save())});
 console.info('M151 COMPARISON PASS actual history -> original LatestInteraction fold; cached/refold same native nuclei/probability; person-only fails all3 probes; StickyRupture retained; authority/foreign/S0 rejected');
},590000);
it('final boundary151: hidden kind, denied participation, explanation and contact controls retain distinct causes',async()=>{
 const base=await start(),hidden=await start('hidden'),denied=await start('denied'),negative=await start('negativeExplanation'),contact=await start('contact');
 for(const x of[base,hidden,denied,negative,contact])await through(x.r,11n);
 bytes(base.r.snapshot().state,hidden.r.snapshot().state);for(const instant of[4,7,9])expect(capture(hidden.r,hidden.b,BigInt(instant)).data).toEqual(capture(base.r,base.b,BigInt(instant)).data);
 expect(history(denied)).toBeUndefined();expect(personMean(state(denied).read(personPath(C,target)).value)).toEqual(personMean(state(base).read(personPath(C,target)).value));
 expect(at(negative,7)[5]).toBe(true);expect(at(base,7)[5]).toBe(true);expect(personMean(state(negative).read(personPath(C,target)).value)).toEqual(Q.of(1n,2n));expect(personMean(state(base).read(personPath(C,target)).value)).toEqual(Q.of(3n,4n));
 expect(history(contact)).toEqual(history(base));expect(at(contact,11)[7]).toBe(true);expect(at(contact,11)[8]).toBe(false);expect(at(base,11)[7]).toBe(false);expect(at(base,11)[8]).toBe(true);
 put('boundary',{pass:true,modes:['history','hidden','denied','negativeExplanation','contact'],identities:Object.fromEntries([['hidden',hidden],['denied',denied],['negativeExplanation',negative],['contact',contact]].map(([k,x])=>[k as string,identity((x as typeof base).b)])),terminal:Object.fromEntries([['history',base],['hidden',hidden],['denied',denied],['negativeExplanation',negative],['contact',contact]].map(([k,x])=>[k as string,hash((x as typeof base).r.save())]))});
 console.info('M151 BOUNDARY PASS hidden full state/native decisions exact; denied history absent/person equal; explanation changes belief not rupture; contact-only changes feasibility/missing signal');
},590000);
it('final persistence151: exact repeat and acquired/ruptured saves continue with every owned history through101',async()=>{
 const x=await start(),repeat=await createCharacterRun(x.m,x.b.d);for(let n=0;x.r.snapshot().clock<2n;n++){expect(n).toBeLessThan(96);expect(await x.r.settleNextInstant()).toBe(true);expect(await repeat.settleNextInstant()).toBe(true);exact(x.r,repeat);}
 const early=await restoreCharacterRun(x.b.s,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()});exact(x.r,early);
 for(let n=0;x.r.snapshot().clock<7n;n++){expect(n).toBeLessThan(96);expect(await x.r.settleNextInstant()).toBe(true);for(const r of[repeat,early]){expect(await r.settleNextInstant()).toBe(true);exact(x.r,r);}}
 const late=await restoreCharacterRun(x.b.s,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()});exact(x.r,late);let done=false;
 for(let n=0;n<96;n++){const more=await x.r.settleNextInstant();for(const r of[repeat,early,late]){expect(await r.settleNextInstant()).toBe(more);exact(x.r,r);}if(!more){done=true;break;}}
 expect(done).toBe(true);expect(x.r.snapshot().clock).toBe(101n);expect(relationship.relationshipHistory(history(x))).toHaveLength(4);
 put('persistence',{pass:true,clock:String(x.r.snapshot().clock),terminal:hash(x.r.save())});
 console.info('M151 PERSISTENCE PASS repeat/save2/save7; full state/output/trace/save through101; own history retained');
},590000);
it('final rollback151: failed receipt adoption leaves the whole prior instant and history unchanged',async()=>{
 const x=await start();await through(x.r,4n);const before=x.r.snapshot(),original=relationship.appendRelationship;let reached=false;
 const spy=vi.spyOn(relationship,'appendRelationship').mockImplementation((...args)=>{const value=original(...args);reached=true;throw Error('M151 after relationship append');});
 try{await expect(x.r.settleNextInstant()).rejects.toThrow('M151 after relationship append');}finally{spy.mockRestore();}
 expect(reached).toBe(true);expect({...x.r.snapshot(),status:before.status}).toEqual(before);expect(relationship.relationshipHistory(history(x))).toHaveLength(2);
 put('rollback',{pass:true,clock:String(x.r.snapshot().clock)});
 console.info('M151 ROLLBACK PASS full instant5, earlier owned cooperation retained');
},590000);
