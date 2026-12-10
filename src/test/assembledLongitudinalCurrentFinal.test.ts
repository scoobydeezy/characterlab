/** M559 final Family12.15: M419's longitudinal current carry on final0.186. Generated (gen559) from
 * assembledLongitudinalCurrent.test.ts: the fixture (rules0.185) passes through receiveFinalFormation; every
 * assertion unchanged; prefix longitudinal419 -> final559; evidence to M559. */
import {receiveFinalFormation} from './fixtures/assembledFormationFinal';
import {correspondSameFormation} from './fixtures/sameFormationCorrespondence';
import {DISTINCT_STANDING_RULES} from '../assembled/model';
import {it,expect,afterEach,vi} from 'vitest';
import {fixture as currentFixture,start,cachedMemory,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,target,type CanonicalValue} from './fixtures/assembledLongitudinalCurrent';
import {AuthoritativeState,restoreAuthoritativeState} from '../substrate/state';
import {skillPath,skillValue,disusedSkill,SKILL_ACTUAL} from '../assembled/skill';
import {formationPath,formationValue} from '../assembled/formation';
import {relationshipPath,relationshipFold} from '../assembled/relationship';
import {identityJournal} from '../assembled/identityEligibility';
import {restorePreparedCharacterRun} from '../assembled/character';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hashing.
import {createHash} from 'node:crypto';
const fixture=(...a:Parameters<typeof currentFixture>)=>receiveFinalFormation(currentFixture(...a),DISTINCT_STANDING_RULES);
const file='docs/planning/ASSEMBLED_CHARACTER_M559_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
import * as codecs from '../assembled/codecs';
let rejected:Uint8Array|undefined;
const originalValidate=codecs.validateCharacterRecordRoles;
vi.spyOn(codecs,'validateCharacterRecordRoles').mockImplementation((...args:Parameters<typeof originalValidate>)=>{try{return originalValidate(...args);}catch(e){rejected=args[1];throw e;}});
const safeSave=(x:X)=>{try{return pack(x.r.save());}catch{return null;}};
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:X|undefined;
const outputs=(x:X)=>items(decode(x.r.snapshot().outputs),'list');
const reports=(x:X,tag:string)=>outputs(x).filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&key(v.items[0])===key(text(tag))).map(v=>items(v,'list'));
const frac=(v:{numerator:bigint;denominator:bigint})=>v.numerator+'/'+v.denominator;
const actuals=(x:X)=>{const ts=new Map(items(decode(x.r.snapshot().trace),'list').map(v=>{const e=rec(f(rec(v,160n),4n),130n);return [String(uint(f(e,1n))),(f(e,2n)as {value:bigint}).value];}));return reports(x,SKILL_ACTUAL).map(a=>({at:ts.get(String(uint(a[1])))!,a}));};
const state=(x:X)=>restoreAuthoritativeState(decode(x.r.snapshot().state));
const slice=(x:X,roots:bigint[])=>hash(enc(new AuthoritativeState(state(x).entries().filter(e=>roots.includes(e.path.rootStateTypeId))).canonicalValue()));
function measure(x:X){
 const s=state(x),v=s.read(skillPath(C,x.b.procedure)).value,k=disusedSkill(v,x.b.procedure,x.r.snapshot().clock,1000000n),p=formationValue(s.read(formationPath(C)).value,1000000n),rel=relationshipFold(s.read(relationshipPath(C,target)).value);
 return {at:String(x.r.snapshot().clock),P:frac(p.P),qualifications:s.entries().filter(e=>e.path.rootStateTypeId===415n&&e.path.fieldId===2n).flatMap(e=>identityJournal(e.value)).length,K:frac(k.K),anchorK:frac(k.anchorK),count:String(k.count),anchorAt:String(k.anchorAt),relationships:String(rel.count),comfort:rel.comfort,episodes:s.entries().filter(e=>e.path.rootStateTypeId===346n).length,bio:slice(x,[415n,1503n]),rel:slice(x,[848n])};
}
const evidence=(x:X)=>({registry:pack(x.b.s.registry),initial:pack(x.b.d.initialState),inputs:pack(x.b.d.orderedInputs),state:pack(x.r.snapshot().state),outputs:pack(x.r.snapshot().outputs),trace:pack(x.r.snapshot().trace),terminal:safeSave(x)});
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,rejected:rejected?pack(rejected):null,...evidence(active),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null});}active=undefined;rejected=undefined;});
for(const hidden of [false,true])it('final559 current '+hidden,async()=>{
 const x=await start(fixture(hidden));active=x;const points:ReturnType<typeof measure>[]=[];
 for(let n=0;n<96;n++){const more=await x.r.settleNextInstant();if(!more)break;expect(n).toBeLessThan(95);if([4n,9n,30n,36n].includes(x.r.snapshot().clock))points.push(measure(x));}
 put(hidden?'hiddenDiagnostic':'primaryDiagnostic',{points,actual:actuals(x).map(({a,at})=>({at:String(at),engaged:a[6],success:a[7]}))});
 expect(x.r.snapshot().clock).toBe(101n);expect(points).toHaveLength(4);expect(points[0].qualifications).toBeGreaterThan(0);expect(points[1].count).toBe('1');expect(points[1].relationships).toBe('2');
 expect(points[1].episodes).toBeGreaterThan(0);expect(points[2].bio).toBe(points[1].bio);expect(points[2].rel).toBe(points[1].rel);expect(points[3].bio).toBe(points[1].bio);expect(points[3].rel).toBe(points[1].rel);expect(points[3].count).toBe('2');
 const actual=actuals(x);for(const at of [30n,32n,34n,36n]){const a=actual.find(v=>v.at===at)?.a!;expect(a,'actual skill consumer at'+at).toBeDefined();expect(a[6]).toBe(true);expect(a[7]).toBe(false);}
 if(hidden){const e=JSON.parse(readFileSync(file,'utf8'));expect(hash(x.r.snapshot().state)).toBe(e.primary.state.sha256);}
 put(hidden?'hidden':'primary',{pass:true,points,...evidence(x),currentDisuseChangesOriginalLateSuccess:true});
},560000);
it('final559 continuation',async()=>{
 const x=await start(fixture());active=x;let restored:typeof x.r|undefined,count=0;
 for(let n=0;n<96;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));count++;}if(!more)break;expect(n).toBeLessThan(95);if(x.r.snapshot().clock===9n)restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));}
 expect(count).toBeGreaterThan(5);const e=JSON.parse(readFileSync(file,'utf8'));expect(hash(x.r.save())).toBe(e.primary.terminal.sha256);put('continuation',{pass:true,count,from:9,terminal:101});
},560000);
it('final559 layout',()=>{for(const hidden of [false,true]){const x=fixture(hidden),o=currentFixture(hidden);expect(o.s.rulesVersion).toBe(DISTINCT_STANDING_RULES);expect(x.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');expect(x.s.registry).toEqual(o.s.registry);expect(x.d).toEqual(o.d);}});
/* correspondence559: every accepted M419 record (historical failure- records excluded) by the shared same-version
 * reader (accepted runs already ran final formation at0.185); retained failure- records listed. */
it('correspondence559 final longitudinal current carry against accepted M419',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),acc='docs/planning/ASSEMBLED_CHARACTER_M419_EVIDENCE.json',old=JSON.parse(readFileSync(acc,'utf8')),header=['candidate','production'],name='correspondence559';
 const retained=Object.keys(w).filter(k=>k.startsWith('failure-')),names=Object.keys(old).filter(k=>!k.startsWith('failure-'));
 expect(Object.keys(w).filter(k=>!header.includes(k)&&!retained.includes(k)&&k!==name).sort()).toEqual([...names].sort());
 const r=correspondSameFormation(old,w,names,'m419');
 console.info('M559 correspondence',r.records,r.blocksByteExact,r.saves.length,r.traceRows,r.terminalSaveHashDiffersStateExact.length);
 expect(w[name]).toBeUndefined();w.candidate='0.186';w.production='063bdd72';
 w[name]={accepted:acc,historicalFailedExcluded:Object.keys(old).filter(k=>k.startsWith('failure-')),...r,retainedFailures:retained,classification:'Every accepted M419 record has the same name and every value equal; every non-trace block byte-exact; a terminal save or trace by the same-version reader (accepted runs already ran final formation0.185); a terminal save hash differs only with the same record state byte-exact; candidate header final0.186.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
