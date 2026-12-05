/** M454: final0.186 replay of accepted M389 (disposition and current intention to native appraisal).
 * Assertions are M389's unchanged; only receiver, evidence path, version label and names differ. */
import {personEstimates} from '../assembled/personInference';
import {personstateRecord as r} from '../campaign3/personstateCodecs';
import {estimates as original} from '../campaign3/personstateMath';
import {HOLDERS,PROPOSITION} from '../campaign3/personstateModel';
import {typedIdentifier as tid,record} from '../substrate/canonicalEncoding';
import * as traceProducer from '../substrate/trace';
import {it,expect,afterEach,vi} from 'vitest';
import {fixture,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type Case,type CanonicalValue} from './fixtures/assembledPersonFinal';
import {PERSON_INFERENCE as P,PERSON_SOURCE,personInferencePath,personInferenceHistory} from '../assembled/personInference';
import {restorePreparedCharacterRun,createCharacterRun} from '../assembled/character';
import {restoreAuthoritativeState,AuthoritativeState} from '../substrate/state';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless evidence.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M454_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const put=(k:string,v:unknown)=>{const old=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',plan:'6f00b525'};expect(old[k]).toBeUndefined();old[k]=v;writeFileSync(file,JSON.stringify(old,null,2)+'\n');};
const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:X|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const old=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(old).filter(k=>k.startsWith('failure-')).length,{test:task.name,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,snapshot:pack(active.r.snapshot().outputs),state:pack(active.r.snapshot().state),trace:pack(active.r.snapshot().trace)});}active=undefined;vi.restoreAllMocks();});
function estimates(x:X){
 const outputs=items(decode(x.r.snapshot().outputs),'list'),combined=outputs.filter(v=>tag(v)==='assembled-social-people/0.1/appraisal');
 return combined.map(v=>{const factor=items(v,'list').find(x=>tag(x)===P+'/factor')!;return items(items(factor,'list')[6],'list');});
}
for(const name of ['split','mixed','denied','failed','missing','hiddenTrue','hiddenFalse'] as Case[])it('person454 '+name,async()=>{
 const x=await start(fixture(name));active=x;let save2:Uint8Array|undefined;const snapshots:unknown[]=[];
 for(let i=0;i<32;i++){const more=await x.r.settleNextInstant();if(!more)break;expect(i).toBeLessThan(31);const at=x.r.snapshot().clock;if(at===2n)save2=x.r.save();snapshots.push({at:String(at),save:hash(x.r.save())});}
 const joint=items(decode(x.r.snapshot().outputs),'list').filter(v=>tag(v)==='assembled-body-appraisal/0.1');
 const actual=items(items(joint[2],'list')[4],'list').find(v=>key(items(v,'list')[0])===key(x.b.task));
 if(name==='split'||name==='mixed')expect(actual&&items(actual,'list').length,'actual compared task appraisal must be live').toBe(5);
 const a=estimates(x);expect(a).toHaveLength(4);const third=a.find(v=>uint(v[1])===3n)!;expect(third).toBeDefined();
 expect(third[5]).toEqual(list(name==='missing'?[]:[{kind:'rational',numerator:0n,denominator:1n}]));
 if(name==='split'){expect(third[4]).toEqual(list([{kind:'rational',numerator:1n,denominator:1n}]));expect(items(items(third[6],'list')[0],'list')[3]).toEqual(list([{kind:'rational',numerator:1n,denominator:1n}]));}
 if(name==='mixed')expect(third[4]).toEqual(list([{kind:'rational',numerator:1n,denominator:2n}]));
 if(['denied','failed','hiddenTrue','hiddenFalse'].includes(name))expect(third[4]).toEqual(list([]));
 expect(a[3][5]).toEqual(list([]));
 const state=restoreAuthoritativeState(decode(x.r.snapshot().state)),path=personInferencePath(C,x.b.target);expect(state.read(path).presence).toBe(true);
 const history=personInferenceHistory(state.read(path).value,C,{target:x.b.target,tasks:[]},1000000n);expect(history).toHaveLength(4);
 expect(x.r.diagnostic()).toBeUndefined();expect(save2).toBeDefined();
 const traceRows=items(decode(x.r.snapshot().trace),'list').map(t=>rec(t,160n));const draws=traceRows.flatMap(t=>items(f(t,14n),'list'));if(name.startsWith('hidden'))expect(draws).toHaveLength(0);
 const safeTraces=traceRows.filter(t=>key(f(rec(f(t,4n),130n),5n))!==key(PERSON_SOURCE)).map(t=>record(t.schema,new Map([...t.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):v]))));
 const safe=enc(list([state.canonicalValue(),list(outputsWithoutSource(x)),list(safeTraces)]));
 put(name+'-live',{candidate:'0.186',registry:pack(x.b.s.registry),inputs:pack(x.b.d.orderedInputs),initial:pack(x.b.d.initialState),appraisals:pack(enc(list(a.map(list)))),save2:pack(save2!),terminal:pack(x.r.save()),safe:pack(safe),snapshots});
},560000);
function outputsWithoutSource(x:X){return items(decode(x.r.snapshot().outputs),'list');}
it('person454 continuation',async()=>{
 const x=await start(fixture('split'));active=x;while(x.r.snapshot().clock<2n)expect(await x.r.settleNextInstant()).toBe(true);
 const saved=x.r.save(),peer=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:saved}));expect(hash(peer.save())).toBe(hash(saved));let successors=0;
 for(let i=0;i<32;i++){const more=await x.r.settleNextInstant();expect(await peer.settleNextInstant()).toBe(more);expect(hash(peer.save())).toBe(hash(x.r.save()));if(!more)break;successors++;}
 expect(successors).toBeGreaterThan(1);put('continuation',{pass:true,successors,save:pack(saved),terminal:pack(x.r.save())});
},560000);
it('person454 privacy',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),unpack=(v:any)=>decode(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));
 const views=['hiddenTrue-live','hiddenFalse-live'].map(n=>{const old=items(unpack(e[n].safe),'list'),save=rec(unpack(e[n].terminal),132n),all=items(f(save,11n),'list').map(t=>rec(t,160n));expect(all.flatMap(t=>items(f(t,14n),'list'))).toHaveLength(0);
 const relevant=all.filter(t=>key(f(rec(f(t,4n),130n),5n))!==key(PERSON_SOURCE));expect(all.length-relevant.length).toBe(4);
 return enc(list([old[0],old[1],list(relevant.map(t=>record(t.schema,new Map([...t.fields].map(([k,v])=>[k,k===2n||k===3n?text('identity-only'):v])))))]));});
 expect(hash(views[0])).toBe(hash(views[1]));put('privacy',{pass:true,wholeStateOutputsAndAllPostSourceTraces:true,sourceEventTypeField:5,actualDraws:0,views:views.map(pack),originalWrongField4ProjectionRetained:true});
});
const fraction=(v:{numerator:bigint;denominator:bigint}|undefined)=>v?v.numerator+'/'+v.denominator:null;
it('person454 finite split correspondence',()=>{
 let n=0;
 for(let length=0;length<=5;length++)for(let bits=0;bits<2**length;bits++)for(const cue of [undefined,false,true]){
  const booleans=Array.from({length},(_,i)=>!!(bits&(1<<i)));
  const observations=booleans.map((v,i)=>r(1164,[tid(1173,u(i+1)),HOLDERS[1],signed(i+1),list([v])]));
  const knowledge=r(1151,[list(observations),list([r(1163,[tid(1173,u(30)),HOLDERS[1],signed(6),list(cue===undefined?[]:[cue])])]),HOLDERS[0],PROPOSITION]);
  const rows=booleans.map(v=>list([list([text('sample'),u(0),C,C,u(0),list([v]),list([])]),list([])])),current=list([text('sample'),u(0),C,C,u(6),list([]),list(cue===undefined?[]:[cue])]);
  const got=personEstimates(rows,current),expected=original(knowledge,1);
  expect(fraction(got.disposition)).toBe(fraction(expected.disposition));expect(fraction(got.intention)).toBe(fraction(expected.current));n++;
 }
 expect(n).toBe(189);put('finite',{pass:true,vectors:n,contract:'personstate-public/0.2-candidate Split',unknownDistinct:true});
});
it('person454 rollback and forged state',async()=>{
 const x=await start(fixture('split')),save=x.r.save(),before=x.r.snapshot();let hit=false;
 const original=traceProducer.traceRecordValue,spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{const out=original(v);if(v.seamVersion===P+'-candidate'&&v.statePatch.operations.length){hit=true;throw Error('M454 after owned person patch');}return out;});
 try{await expect(x.r.settleNextInstant()).rejects.toThrow('M454 after owned person patch');expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(x.r.snapshot()[k])).toBe(hash(before[k]));expect(()=>x.r.save()).toThrow();}finally{spy.mockRestore();}
 const peer=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save}));while(await peer.settleNextInstant());
 const expected=JSON.parse(readFileSync(file,'utf8'))['split-live'];
 expect(hash(peer.save())).toBe(expected.terminal.sha256);
 const learned=restoreAuthoritativeState(decode(peer.snapshot().state)).read(personInferencePath(C,x.b.target)).value!;
 const initial=restoreAuthoritativeState(decode(x.b.d.initialState)),forged=new AuthoritativeState([...initial.entries(),{path:personInferencePath(C,x.b.target),value:learned}]);
 await expect(createCharacterRun(x.m,{...x.b.d,initialState:enc(forged.canonicalValue())})).rejects.toThrow('initial person belief must be absent');
 put('rollback',{pass:true,save:pack(save),wholeStateOutputTraceUnchanged:true,forgedS0Rejected:true,terminal:pack(peer.save())});
},560000);
it('person454 receiving proof',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),unpack=(v:any)=>decode(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)))),b=fixture('split');
 const probe=(name:string)=>{const s=rec(unpack(e[name+'-live'].terminal),132n),o=items(f(s,12n),'list'),a=o.filter(v=>tag(v)==='assembled-body-appraisal/0.1')[2];return {s,rows:items(items(a,'list')[4],'list')};};
 const row=(name:string,task:CanonicalValue)=>items(probe(name).rows.find(v=>key(items(v,'list')[0])===key(task))!,'list');
 expect(row('split',b.task).slice(3)).toEqual([q(11,120),q(11,120)]);
 expect(row('split',b.other).slice(3)).toEqual([q(0,1),q(0,1)]);
 expect(row('mixed',b.other).slice(3)).toEqual([q(77,240),q(77,240)]);
 expect(row('missing',b.task)).toEqual([b.task,text('Unavailable')]);
 for(const name of ['denied','failed'])expect(row(name,b.other)).toEqual([b.other,text('Unavailable')]);
 const s=probe('split').s,traces=items(f(s,11n),'list').map(t=>rec(t,160n)).filter(t=>{const ev=rec(f(t,4n),130n);return key(f(ev,2n))===key(signed(3))&&uint(f(ev,3n))===50n;});
 expect(traces.some(t=>items(f(t,11n),'list').some(v=>{const p=rec(f(rec(v,147n),2n),140n);return uint(f(p,1n))===810n&&uint(f(p,2n))===2n;}))).toBe(true);
 const p=items(unpack(e['split-live'].appraisals),'list').map(v=>items(v,'list'))[2],current=items(p[8],'list')[1];
 expect(traces.some(t=>items(f(t,9n),'list').some(v=>key(v)===key(current)))).toBe(true);
 put('receiving',{pass:true,currentIntentAppraisal:'11/120',mixedDispositionAppraisal:'77/240',allTrueDispositionAppraisal:'0/1',unknownUnavailable:true,ownedReadAndObservationSupport:true,finalChoiceClaim:false});
});
it('correspondence454 final person saves against accepted M389/0.171',()=>{
 const oldFiles=['docs/planning/ASSEMBLED_CHARACTER_M389_EVIDENCE.json','docs/planning/ASSEMBLED_CHARACTER_M389_CONTROLS.json'],oldBytes=oldFiles.map(p=>readFileSync(p));
 const old=Object.assign({},...oldBytes.map(b=>JSON.parse(b))),now=JSON.parse(readFileSync(file,'utf8'));
 expect(Object.keys(now).filter(k=>k.startsWith('failure-'))).toEqual([]);
 const classify=(p:string)=>/\/(save2|terminal|save)$/.test(p)?'save' as const:/-live\/(registry|inputs|initial|appraisals)$/.test(p)?'exact' as const:/(-live\/safe|\/privacy\/views\/\d+)$/.test(p)?'within' as const:undefined;
 const c=correspondEvidence(old,now,classify);
 now.correspondence={prior:389,priorEvidence:Object.fromEntries(oldFiles.map((p,i)=>[p,hash(oldBytes[i])])),candidate:'0.186',...c};
 writeFileSync(file,JSON.stringify(now,null,2)+'\n');console.info('M454 correspondence',c.rows.length,c.rows.reduce((n:number,r:any)=>n+r.traceRows,0),c.exact.length,c.within.length,c.rows.filter((r:any)=>r.positiveFormation).map((r:any)=>r.path));
},300000);
