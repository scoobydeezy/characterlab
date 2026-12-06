/** M457: final0.186 replay of accepted M392 observers (M149 SOCIAL witness on shared state) and the
 * opposite-goal consumer. Assertions unchanged; only receivers, evidence path and names differ. */
import {it,expect,afterEach} from 'vitest';
import {fixture,start,rec,f,uint,items,key,decode,enc,list,text,C,cachedMemory,type Mode,type CanonicalValue} from './fixtures/assembledPersonObserversFinal';
import {fixture as goalFixture} from './fixtures/assembledPersonRichFinal';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
import {personPath,personMean,personHistory} from '../assembled/social';
import {personInferencePath} from '../assembled/personInference';
import {SW,SW_SOURCE,SW_PROBE,socialObserverView} from '../assembled/socialWitness';
import {restorePreparedCharacterRun} from '../assembled/character';
import {restoreAuthoritativeState} from '../substrate/state';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error evidence compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M457_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const put=(k:string,v:unknown)=>{const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',plan:'ac075288'};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:X|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(e).filter(k=>k.startsWith('failure-')).length,{name:task.name,errors:task.result.errors,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),trace:pack(active.r.snapshot().trace)});}active=undefined;});
const fraction=(v:{numerator:bigint;denominator:bigint}|undefined)=>v?v.numerator+'/'+v.denominator:'unknown';
for(const name of ['main','denied','false','duplicate','missing','silent','swapped','both','reverse','hidden']as Mode[])it('person457 observers '+name,async()=>{
 const x=await start(fixture(name));active=x;let restored:typeof x.r|undefined;let continued=0;const means:unknown[]=[];
 for(let n=0;n<48;n++){
  const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));continued++;}
  if(!more)break;expect(n).toBeLessThan(47);
  const t=x.r.snapshot().clock,state=restoreAuthoritativeState(decode(x.r.snapshot().state));
  if([2n,3n,5n,6n].includes(t))means.push({at:String(t),values:x.b.witness.observers.map(o=>fraction(personMean(state.read(personPath(o.holder,o.target)).value)))});
  if(name==='main'&&t===3n){restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));expect(hash(restored.save())).toBe(hash(x.r.save()));}
 }
 const snap=x.r.snapshot(),state=restoreAuthoritativeState(decode(snap.state)),out=items(decode(snap.outputs),'list'),truth=out.filter(v=>tag(v)===SW+'/truth').map(v=>items(v,'list'));
 expect(truth).toHaveLength(4);expect(truth.every(v=>v[3]===(name!=='hidden')),'actual private commitment precondition').toBe(true);
 const result=x.b.witness.observers.map(o=>fraction(personMean(state.read(personPath(o.holder,o.target)).value))),expected=['missing','silent'].includes(name)?['unknown','unknown']:name==='duplicate'?['1/2','0/1']:['false','denied'].includes(name)?['0/1','0/1']:name==='swapped'?['0/1','2/3']:name==='both'?['2/3','2/3']:['2/3','0/1'];
 expect(result).toEqual(expected);
 const probes=out.filter(v=>tag(v)===SW_PROBE);expect(probes).toHaveLength(8);
 const inference=state.read(personInferencePath(C,x.b.target));expect(inference.presence).toBe(true);
 const trace=items(decode(snap.trace),'list').map(v=>rec(v,160n)),witness=trace.filter(t=>key(f(t,6n))===key(text(SW)));
 expect(witness).toHaveLength(24);
 for(const t of witness){const phase=uint(f(rec(f(t,4n),130n),3n)),reads=items(f(t,11n),'list');for(const r of reads){const p=rec(f(rec(r,147n),2n),140n);expect(uint(f(p,1n))).toBe(phase===110n?373n:810n);}}
 expect(trace.some(t=>items(f(t,17n),'list').length&&key(f(t,6n))===key(text('assembled-person-inference/0.3-candidate')))).toBe(true);
 expect(x.r.diagnostic()).toBeUndefined();
 const views=x.b.witness.observers.map((_,i)=>pack(enc(socialObserverView(out,x.b.witness,i))));
 put(name,{pass:true,means,result,views,actualTruth:truth.map(v=>v[3]),samePersonOwnerFields:[1,2],continuationSuccessors:continued,terminal:pack(x.r.save())});
},560000);
it('person457 observers whole views',()=>{
 const e=JSON.parse(readFileSync(file,'utf8'));
 for(let i=0;i<2;i++){expect(e.hidden.views[i].sha256).toBe(e.main.views[i].sha256);expect(e.reverse.views[i].sha256).toBe(e.main.views[i].sha256);}
 for(const name of ['denied','false']){expect(e[name].views[1].sha256).toBe(e.main.views[1].sha256);expect(e[name].views[0].sha256).not.toBe(e.main.views[0].sha256);}
 expect(e.main.means).toEqual([{at:'2',values:['0/1','0/1']},{at:'3',values:['1/2','0/1']},{at:'5',values:['2/3','0/1']},{at:'6',values:['2/3','0/1']}]);expect(e.main.continuationSuccessors).toBeGreaterThan(0);
 put('privacy',{pass:true,wholeLaterObserverViews:true,hiddenActualCommitment:true,nonrecipientIsolation:true,reversedOrder:true,originalM149MeanSequence:true});
});
const rational=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='rational'?v.numerator+'/'+v.denominator:'not rational';
it('person457 opposite goal consumer',async()=>{
 const b=goalFixture('goal'),slots=[...items(decode(b.s.registry),'list')],decl=items(slots[64],'list'),binding=[...items(items(decl[1],'list')[0],'list')];binding[1]=list(items(binding[1],'list').map(v=>{const a=[...items(v,'list')];if(key(a[0])===key(b.task))a[2]=true;return list(a);}));slots[64]=list([decl[0],list([list(binding)])]);
 const x=await start({...b,s:{...b.s,registry:enc(list(slots))}});active=x as any;
 for(let i=0;i<40;i++){if(!await x.r.settleNextInstant())break;expect(i).toBeLessThan(39);}
 const out=items(decode(x.r.snapshot().outputs),'list'),joint=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1'),rows=joint.slice(2).map(v=>items(items(v,'list')[4],'list').map(v=>items(v,'list')).find(v=>key(v[0])===key(b.task))!);
 expect(rows).toHaveLength(2);for(const r of rows)expect(r,'live opposite-goal appraisal').toHaveLength(5);
 expect(rows.map(v=>rational(v[3]))).toEqual(['11/480','11/1200']);for(const r of rows)expect(r[4]).toEqual(r[3]);
 const prior=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M390_EVIDENCE.json','utf8')).goal,oldSafe=decode(inflateRawSync(Uint8Array.from(atob(prior.safe.deflateBase64),c=>c.charCodeAt(0)))),oldState=restoreAuthoritativeState(items(oldSafe,'list')[0]),state=restoreAuthoritativeState(decode(x.r.snapshot().state));
 expect(state.read(personInferencePath(C,b.target)).value).toEqual(oldState.read(personInferencePath(C,b.target)).value);
 expect(x.r.diagnostic()).toBeUndefined();put('goal',{pass:true,from:'0.172 desired=false',to:'0.186 desired=true',sameAdmittedEvidenceAndBeliefs:true,priorCoordinates:['11/160','33/400'],coordinates:rows.map(v=>rational(v[3])),terminal:pack(x.r.save())});
},560000);
it('correspondence457 final observers and goal against accepted M392/0.173; original cases exact',()=>{
 const names=['OBSERVERS','GOAL','ORIGINAL'],oldFiles=names.map(n=>'docs/planning/ASSEMBLED_CHARACTER_M392_'+n+'.json'),oldBytes=oldFiles.map(p=>readFileSync(p)),[o,g,orig]=oldBytes.map(b=>JSON.parse(b));
 const old={...o,goal:g,...Object.fromEntries(Object.entries(orig).map(([k,v])=>['original/'+k,v]))},now=JSON.parse(readFileSync(file,'utf8'));
 expect(Object.keys(now).filter(k=>k.startsWith('failure-'))).toEqual([]);
 const originals=Object.keys(orig);expect(originals).toHaveLength(72);expect(Object.keys(now).filter(k=>k.startsWith('original/')).sort()).toEqual(originals.map(k=>'original/'+k).sort());
 for(const k of originals)expect(JSON.stringify(now['original/'+k]),'original program '+k).toBe(JSON.stringify(orig[k]));
 const classify=(p:string)=>/^\/[A-Za-z]+\/terminal$/.test(p)?'save' as const:/^\/[A-Za-z]+\/views\/[01]$/.test(p)||p.startsWith('/original/')?'exact' as const:undefined;
 const c=correspondEvidence(old,now,classify);
 now.correspondence={prior:392,priorEvidence:Object.fromEntries(oldFiles.map((p,i)=>[p,createHash('sha256').update(oldBytes[i]).digest('hex')])),candidate:'0.186',originalProgramsJsonExact:originals.length,...c,exact:c.exact.filter(p=>!p.startsWith('/original/')),originalBlocksExact:c.exact.filter(p=>p.startsWith('/original/')).length};
 writeFileSync(file,JSON.stringify(now,null,2)+'\n');console.info('M457 correspondence',c.rows.length,c.rows.reduce((n:number,r:any)=>n+r.traceRows,0),c.exact.length,c.within.length,c.rows.filter((r:any)=>r.positiveFormation).map((r:any)=>r.path));
},300000);
