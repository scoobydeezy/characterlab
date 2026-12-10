import {it,expect,afterEach} from 'vitest';
import {fixture,start,rec,f,uint,items,key,decode,enc,list,text,C,cachedMemory,type Mode,type CanonicalValue} from './fixtures/assembledPersonObserversCurrent';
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
import {deflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M392_OBSERVERS.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const put=(k:string,v:unknown)=>{const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');};
const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:X|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(e).filter(k=>k.startsWith('failure-')).length,{name:task.name,errors:task.result.errors,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),trace:pack(active.r.snapshot().trace)});}active=undefined;});
const fraction=(v:{numerator:bigint;denominator:bigint}|undefined)=>v?v.numerator+'/'+v.denominator:'unknown';
for(const name of ['main','denied','false','duplicate','missing','silent','swapped','both','reverse','hidden']as Mode[])it('person392 observers '+name,async()=>{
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
it('person392 observers whole views',()=>{
 const e=JSON.parse(readFileSync(file,'utf8'));
 for(let i=0;i<2;i++){expect(e.hidden.views[i].sha256).toBe(e.main.views[i].sha256);expect(e.reverse.views[i].sha256).toBe(e.main.views[i].sha256);}
 for(const name of ['denied','false']){expect(e[name].views[1].sha256).toBe(e.main.views[1].sha256);expect(e[name].views[0].sha256).not.toBe(e.main.views[0].sha256);}
 expect(e.main.means).toEqual([{at:'2',values:['0/1','0/1']},{at:'3',values:['1/2','0/1']},{at:'5',values:['2/3','0/1']},{at:'6',values:['2/3','0/1']}]);expect(e.main.continuationSuccessors).toBeGreaterThan(0);
 put('privacy',{pass:true,wholeLaterObserverViews:true,hiddenActualCommitment:true,nonrecipientIsolation:true,reversedOrder:true,originalM149MeanSequence:true});
});
