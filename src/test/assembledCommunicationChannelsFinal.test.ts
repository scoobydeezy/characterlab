/** M555/M556 final Family12.13: M416's communication channel gates (M555) and M417's native correction (M556) on
 * final0.186. Generated (gen555) from assembledCommunicationChannels.test.ts: every fixture (rules0.184) passes through
 * receiveFinalFormation; every assertion unchanged; prefixes communication416/417 -> final555/556; evidence keyed by
 * CHARACTER_MEMORY_PACKAGE (M555 or M556); the0.183->0.184 old declaration carry keeps its historical rules runs. */
import {receiveFinalFormation} from './fixtures/assembledFormationFinal';
import {correspondSameFormation} from './fixtures/sameFormationCorrespondence';
import {CHANNEL_RULES} from '../assembled/model';
import {it,expect,afterEach} from 'vitest';
import {fixture as channelFixture,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledCommunicationChannels';
import {FROZEN,PROBE,knowledgePath,history,communicationEstimate} from '../assembled/communication';
import {CHANNELS,encodeMessage,interpretMessage,cueEstimate} from '../assembled/communicationChannels';
import {SHARED_AFFECT_APPRAISAL} from '../assembled/reappraisal';
import {restoreAuthoritativeState} from '../substrate/state';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hashes.
import {createHash} from 'node:crypto';
const packageId=(globalThis as {process?:{env?:Record<string,string>}}).process?.env?.CHARACTER_MEMORY_PACKAGE??'';if(packageId!=='M555'&&packageId!=='M556')throw Error('CHARACTER_MEMORY_PACKAGE must be M555 or M556');
const fixture=(...a:Parameters<typeof channelFixture>)=>receiveFinalFormation(channelFixture(...a),CHANNEL_RULES);
const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
type X=Pick<Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>,'r'>;let active:X|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null});}active=undefined;});
const reports=(x:X,tag:string)=>items(decode(x.r.snapshot().outputs),'list').filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&key(v.items[0])===key(text(tag))).map(v=>items(v,'list'));
async function finish(x:X){for(let n=0;n<80;n++){if(!await x.r.settleNextInstant())return;expect(n).toBeLessThan(79);}throw Error('unsettled');}
it('final555 native contrary',async()=>{
 const x=await start(fixture());active=x;await finish(x);
 const frozen=reports(x,FROZEN),affect=reports(x,SHARED_AFFECT_APPRAISAL),received=reports(x,CHANNELS+'/interpretation'),probes=reports(x,PROBE);
 console.info('CHANNEL_DIAG',JSON.stringify({frozen:frozen.map(a=>[a[1],a[3],a[4],a[6]]),affect:affect.map(a=>[a[1],a[5],a[6]]),received:received.map(a=>a[1]),probes:probes.map(a=>[a[1],a[4],a[6]])},(_,v)=>typeof v==='bigint'?String(v):v));
 expect(frozen.some(a=>key(a[3])===key(x.b.actionB)&&key(a[4])===key(list([false])))).toBe(true);
 const state=restoreAuthoritativeState(decode(x.r.snapshot().state)),means=x.b.holders.map(h=>communicationEstimate(state.read(knowledgePath(h)).value,false,true));
 expect(means.map(key)).toEqual([list([q(0,1)]),list([q(1,1)])].map(key));
 expect(x.r.diagnostic()).toBeUndefined();
 put('contrary',{pass:true,state:pack(x.r.snapshot().state),outputs:pack(x.r.snapshot().outputs),trace:pack(x.r.snapshot().trace),terminal:pack(x.r.save())});
},560000);

import {affectFixture as channelAffect} from './fixtures/assembledCommunicationChannels';
const affectFixture=(...a:Parameters<typeof channelAffect>)=>receiveFinalFormation(channelAffect(...a),CHANNEL_RULES);
import {readQ,ZERO} from '../campaign2/cognitiveMath';
for(const failed of [false,true])it('final555 affect '+(failed?'failed':'reassurance'),async()=>{
 const x=await start(affectFixture(failed));active=x as X;await finish(x as X);
 const frozen=reports(x as X,FROZEN),affect=reports(x as X,SHARED_AFFECT_APPRAISAL),signals=reports(x as X,CHANNELS+'/execution'),observations=reports(x as X,CHANNELS+'/observation');
 put(failed?'affectFailedDiagnostic':'affectDiagnostic',{state:pack(x.r.snapshot().state),outputs:pack(x.r.snapshot().outputs)});
 const a=affect.find(a=>uint(a[1])===10n)!;expect(a,'current affect producer').toBeDefined();expect(items(a[6],'list')).toHaveLength(2);const U=items(a[6],'list')[1];expect(readQ(U).compare(ZERO)).toBeGreaterThan(0);
 const f=frozen.find(a=>key(a[1])===key(signed(10)))!;expect(f,'actual expression').toBeDefined();expect(key(f[3])).toBe(key(x.b.actionB));expect(key(f[4])).toBe(key(list([false])));expect(key(items(f[6],'list')[1])).toBe(key(list([true])));
 const signal=signals.find(a=>key(a[1])===key(signed(10)))!;expect(signal[4]).toBe(true);expect(key(signal[5])).toBe(key(list(failed?[]:[u(2)])));expect(key(signal[6])).toBe(key(list([U])));
 const raw=observations.filter(a=>key(items(a[1],'list')[2])===key(signed(10))).map(a=>items(a[1],'list'));expect(raw).toHaveLength(2);expect(key(raw[1][3])).toBe(key(list([])));expect(key(raw[1][5])).toBe(key(list([U])));
 const state=restoreAuthoritativeState(decode(x.r.snapshot().state)),historyB=history(state.read(knowledgePath(x.b.holders[1])).value);
 expect(historyB.length).toBeGreaterThan(0);expect(key(communicationEstimate(state.read(knowledgePath(x.b.holders[1])).value,false,true))).toBe(key(list([])));expect(items(cueEstimate(historyB),'list')).toHaveLength(1);
 const later=reports(x as X,PROBE).filter(a=>key(a[1])===key(signed(27)));expect(later).toHaveLength(2);expect(items(later[1][6],'list')).toHaveLength(1);
 put(failed?'affectFailed':'affect',{pass:true,state:pack(x.r.snapshot().state),outputs:pack(x.r.snapshot().outputs),trace:pack(x.r.snapshot().trace),terminal:pack(x.r.save())});
},560000);

import {vi} from 'vitest';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun} from '../assembled/character';
import {compileCharacterModel,COST_BASIS_RULES,COST_BASIS_REGISTRY} from '../assembled/model';
import {compileCharacterState} from '../assembled/state';
import {AuthoritativeState} from '../substrate/state';
import * as traces from '../substrate/trace';
import {record,typedIdentifier} from '../substrate/canonicalEncoding';
import {fixture as legacy} from './fixtures/assembledAttributedKnowledge';
import {channelSource,validateChannelReceipt,interpretReceipt} from '../assembled/communicationChannels';
import {encodeAssertion,interpret as originalInterpret} from '../campaign3/interpretationMath';
import {interpretationRecord as ir} from '../campaign3/interpretationCodecs';
import {HOLDERS} from '../campaign3/interpretationModel';
// @ts-expect-error evidence decompression.
import {inflateRawSync} from 'node:zlib';
const unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const reportBytes=(bytes:Uint8Array,tag:string)=>items(decode(bytes),'list').filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&key(v.items[0])===key(text(tag))).map(v=>items(v,'list'));
function liveFrozen(a:readonly CanonicalValue[]){
 const expression=rec(a[2],426n),intent=rec(f(expression,2n),425n),decision=rec(f(intent,2n),409n),reasons=rec(f(decision,3n),408n);
 expect(items(f(reasons,3n),'list').length).toBeGreaterThan(0);
 expect(key(a[3])).toBe(key(f(rec(f(rec(f(rec(f(decision,4n),419n),2n),420n),1n),395n),2n)));
}
it('final555 ports and captured liveness',()=>{
 let ports=0;
 for(const claim of [list([]),list([false]),list([true])])for(const c of [0n,1n,2n]){
  const encoded=encodeMessage(claim,c);expect(key(encoded)).toBe(key(encodeAssertion(claim,c)));
  for(const rc of [0n,1n,2n]){
   const obs=ir(1129,[typedIdentifier(1171,u(1)),HOLDERS[1],signed(1),encoded,u(rc)]);
   expect(key(interpretMessage(encoded,rc))).toBe(key(f(originalInterpret(obs,1,typedIdentifier(1171,u(2))),3n)));ports++;
  }
 }
 for(const source of [list([]),list([text(CHANNELS),true,true,true,u(3),u(1),u(1),true,true,true])])expect(()=>channelSource(source)).toThrow();
 const e=JSON.parse(readFileSync(file,'utf8'));for(const name of ['contrary','affect','affectFailed']){
  const out=unpack(e[name].outputs),frozen=reportBytes(out,FROZEN);
  frozen.forEach(liveFrozen);
  const rows=reportBytes(out,CHANNELS+'/interpretation').map(a=>items(a[1],'list')),raw=reportBytes(out,CHANNELS+'/observation').map(a=>a[1]);expect(rows.map(a=>key(list(a)))).toEqual(raw.map(v=>key(interpretReceipt(v))));
  for(const row of rows.filter(a=>items(a[5],'list').length||items(a[7],'list').length)){
   validateChannelReceipt(row);expect(()=>validateChannelReceipt([...row.slice(0,3),list([items(row[3],'list')[0]!==true]),...row.slice(4)])).toThrow('meaning provenance');
  }
  const ts=items(decode(unpack(e[name].trace)),'list').map(v=>rec(v,160n)).filter(t=>key(f(t,5n))===key(typedIdentifier(1036,text('seam/assembled-communication'))));
  for(const phase of [120n,130n])for(const t of ts.filter(t=>uint(f(rec(f(t,4n),130n),3n))===phase))expect(items(f(t,11n),'list')).toHaveLength(0);
  expect(ts.some(t=>uint(f(rec(f(t,4n),130n),3n))===140n&&items(f(rec(f(t,16n),144n),1n),'list').length>0)).toBe(true);
 }
 put('ports',{pass:true,contexts:ports,actualReasons:true,interpretationUsesOnlyRawReceipt:true,privateStateUnreadable:true});
});
for(const [name,o,expected]of [
 ['honest',{honest:true},[1,0]],['unknown',{unknown:true},[]],['noContext',{contextB:0},[0]],
 ['hidden',{hidden:true},[0,1]],['failed',{failed:true},[]],['denied',{accessA:false,accessB:false},[]],
]as const)it('final555 control '+name,async()=>{
 const x=await start(fixture(o));active=x;await finish(x);
 const st=restoreAuthoritativeState(decode(x.r.snapshot().state)),means=x.b.holders.map(h=>communicationEstimate(st.read(knowledgePath(h)).value,false,true));
 expect(means.map(key)).toEqual(x.b.holders.map((_,i)=>key(list(expected[i]===undefined?[]:[q(expected[i]!,1)]))));
 if(name==='noContext'){const h=history(st.read(knowledgePath(x.b.holders[1])).value);expect(h.length).toBeGreaterThan(0);for(const v of h){expect(items(items(v,'list')[3],'list')).toHaveLength(0);expect(items(items(v,'list')[5],'list')).toHaveLength(1);}}
 const e=JSON.parse(readFileSync(file,'utf8'));if(name==='hidden'){expect(hash(x.r.snapshot().state)).toBe(e.contrary.state.sha256);expect(hash(x.r.snapshot().outputs)).toBe(e.contrary.outputs.sha256);}
 put(name,{pass:true,state:pack(x.r.snapshot().state),outputs:pack(x.r.snapshot().outputs),terminal:{sha256:hash(x.r.save())}});
},560000);
it('final555 persistence and rollback',async()=>{
 const x=await start(fixture());active=x;let restored:typeof x.r|undefined,count=0;
 for(let n=0;n<80;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));count++;}if(!more)break;expect(n).toBeLessThan(79);if(x.r.snapshot().clock===1n)restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));}
 expect(count).toBeGreaterThan(2);const e=JSON.parse(readFileSync(file,'utf8'));expect(hash(x.r.save())).toBe(e.contrary.terminal.sha256);
 const y=await start(fixture());active=y;await y.r.settleNextInstant();const before=y.r.snapshot(),original=traces.traceRecordValue;let hit=false;
 const spy=vi.spyOn(traces,'traceRecordValue').mockImplementation(v=>{const out=original(v);if(v.event.phase===140n&&v.statePatch.operations.some(o=>o.path.rootStateTypeId===1072n)){hit=true;throw Error('M416 late140');}return out;});
 try{await expect(y.r.settleNextInstant()).rejects.toThrow('M416 late140');expect(hit).toBe(true);for(const k of ['state','outputs','trace']as const)expect(hash(y.r.snapshot()[k])).toBe(hash(before[k]));}finally{spy.mockRestore();}
 const compiled=await compileCharacterState(await compileCharacterModel(x.b.s)),st=restoreAuthoritativeState(decode(x.r.snapshot().state)),h=history(st.read(knowledgePath(x.b.holders[0])).value),bad=items(h[0],'list');
 expect(()=>compiled.stateModel.validateState(new AuthoritativeState(st.entries().map(e=>key(e.path.selectors[0]?.kind==='mapKey'?e.path.selectors[0].key:list([]))===key(x.b.holders[0])&&e.path.rootStateTypeId===1072n?{...e,value:list([list([...bad.slice(0,3),list([true]),...bad.slice(4)]),...h.slice(1)])}:e)))).toThrow('meaning provenance');
 put('persistence',{pass:true,repeat:true,continuations:count,late140Rollback:true,forgedMeaningRejected:true});
},560000);
it('final555 old declaration carry',async()=>{
 const b=legacy(),a=await start({...b,s:{...b.s,rulesVersion:COST_BASIS_RULES,registrySchemaVersion:COST_BASIS_REGISTRY}}),z=await start({...b,s:{...b.s,rulesVersion:'rules/assembled-character/0.184-candidate',registrySchemaVersion:'assembled-character-registry/0.184-candidate'}});
 await finish(a as X);await finish(z as X);for(const k of ['state','outputs']as const)expect(hash(a.r.snapshot()[k])).toBe(hash(z.r.snapshot()[k]));
 const normal=(bytes:Uint8Array)=>list(items(decode(bytes),'list').map(v=>{const t=rec(v,160n);return record(t.schema,new Map([...t.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity'):v])));}));
 expect(key(normal(a.r.snapshot().trace))).toBe(key(normal(z.r.snapshot().trace)));
 put('carry',{pass:true,from:'0.183',to:'0.184',state:pack(z.r.snapshot().state),outputs:pack(z.r.snapshot().outputs),traceEqualExceptModelRunIdentity:true});
},560000);

it('final555 review cue independent of topic',async()=>{
 const x=await start(affectFixture(false,true));active=x;await finish(x);
 const affect=reports(x,SHARED_AFFECT_APPRAISAL).find(a=>uint(a[1])===10n)!,U=items(affect[6],'list')[1],frozen=reports(x,FROZEN).find(a=>key(a[1])===key(signed(10)))!,signal=reports(x,CHANNELS+'/execution').find(a=>key(a[1])===key(signed(10)))!;
 liveFrozen(frozen);expect(readQ(U).compare(ZERO)).toBeGreaterThan(0);expect(key(frozen[4])).toBe(key(list([])));expect(key(signal[5])).toBe(key(list([])));expect(key(signal[6])).toBe(key(list([U])));
 const z=await start(fixture());active=z;await finish(z);const e=JSON.parse(readFileSync(file,'utf8'));expect(hash(z.r.save())).toBe(e.contrary.terminal.sha256);
 const b=fixture();await expect(prepareCharacterModel({...b.s,rulesVersion:COST_BASIS_RULES,registrySchemaVersion:COST_BASIS_REGISTRY})).rejects.toThrow('declaration');
 const compiled=await compileCharacterState(await compileCharacterModel(b.s)),state=restoreAuthoritativeState(decode(z.r.snapshot().state)),path=knowledgePath(b.holders[0]),old=state.read(path).value!,rows=history(old),last=[...items(rows.at(-1)!,'list')];last[0]=typedIdentifier(1168,u(999999));last[2]=signed(99);
 expect(()=>compiled.stateModel.applyPatch(state,{operations:[{kind:'set',path,expected:{presence:true,value:old},newValue:list([...rows,list(last)])}]},typedIdentifier(1025,text('authority/foreign')))).toThrow();
 put('crossTopic',{pass:true,actualAffectWithUnknownPersonBelief:true,booleanRegressionExact:true,oldVersionRejectsNewDeclaration:true,foreignWriterRejected:true,state:pack(x.r.snapshot().state),outputs:pack(x.r.snapshot().outputs),trace:pack(x.r.snapshot().trace),terminal:pack(x.r.save())});
},560000);

import {correctionFixture as channelCorrection} from './fixtures/assembledCommunicationChannels';
const correctionFixture=(...a:Parameters<typeof channelCorrection>)=>receiveFinalFormation(channelCorrection(...a),CHANNEL_RULES);
for(const hidden of [false,true])it('final556 native correction '+hidden,async()=>{
 const b=correctionFixture(hidden);put(hidden?'correctionHiddenSource':'correctionSource',{registry:pack(b.s.registry),initial:pack(b.d.initialState),inputs:pack(b.d.orderedInputs),priorPracticeInputs:pack(correctionFixture(hidden,false).d.orderedInputs),originalThreatRegistry:pack(fixture({hidden}).s.registry)});
 const x=await start(b);active=x;await finish(x);
 const frozen=reports(x,FROZEN).filter(a=>(a[1]as {value:bigint}).value>=2n);expect(frozen).toHaveLength(3);frozen.forEach(liveFrozen);
 for(const a of frozen){const decision=rec(f(rec(f(rec(a[2],426n),2n),425n),2n),409n),reasons=rec(f(decision,3n),408n),raw=rec(f(reasons,2n),403n),candidates=rec(f(raw,2n),398n),motive=rec(f(candidates,2n),394n),concern=rec(f(motive,2n),388n),row=items(f(concern,3n),'list').find(v=>key(f(rec(v,387n),1n))===key(x.b.task))!;expect(uint(f(rec(f(rec(row,387n),2n),386n),1n)),'live ordinary communication concern').toBe(2n);}
 expect(frozen.map(a=>key(a[4]))).toEqual([false,false,true].map(v=>key(list([v]))));
 const state=restoreAuthoritativeState(decode(x.r.snapshot().state)),histories=x.b.holders.map(h=>history(state.read(knowledgePath(h)).value));
 expect(histories.map(xs=>xs.map(o=>items(items(o,'list')[3],'list')[0]))).toEqual([[false,false,true],[true,false,true]]);
 for(const xs of histories){expect(xs).toHaveLength(3);for(const [i,o]of xs.entries())expect(key(items(o,'list')[2])).toBe(key(signed(i+2)));}
 const p=reports(x,PROBE).filter(a=>key(a[1])===key(signed(5)));expect(p.map(a=>key(a[4]))).toEqual([q(1,3),q(2,3)].map(v=>key(list([v]))));
 const prior=reports(x,PROBE).filter(a=>key(a[1])===key(signed(4)));expect(prior.map(a=>key(a[4]))).toEqual([q(0,1),q(1,2)].map(v=>key(list([v]))));
 for(const [i,h]of x.b.holders.entries()){const earlier=prior.find(a=>key(a[2])===key(h))!;expect(items(earlier[3],'list').map(key)).toEqual(histories[i].slice(0,2).map(key));}
 if(hidden){const e=JSON.parse(readFileSync(file,'utf8'));expect(hash(x.r.snapshot().state)).toBe(e.correction.state.sha256);expect(hash(x.r.snapshot().outputs)).toBe(e.correction.outputs.sha256);}
 put(hidden?'correctionHidden':'correction',{pass:true,state:pack(x.r.snapshot().state),outputs:pack(x.r.snapshot().outputs),trace:pack(x.r.snapshot().trace),terminal:pack(x.r.save()),priorMeans:['0','1/2'],finalMeans:['1/3','2/3'],immutableEarlierMisunderstanding:true});
},560000);
it('final555 layout',()=>{const all=[...[{},{affect:true},{honest:true},{unknown:true},{hidden:true},{failed:true}].map(o=>[fixture(o),channelFixture(o)]),[affectFixture(false),channelAffect(false)],[affectFixture(true),channelAffect(true)],[affectFixture(false,true),channelAffect(false,true)]];for(const [x,o] of all){expect(x.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');expect(x.s.registry).toEqual(o.s.registry);}});
/* correspondence555/556: every accepted M416/M417 record (historical failure- records excluded) by the shared
 * same-version reader (accepted runs already ran final formation at0.184); retained failure- records listed. */
function correspondFinal(m:'M555'|'M556',acceptedPackage:'M416'|'M417'){
 const own='docs/planning/ASSEMBLED_CHARACTER_'+m+'_EVIDENCE.json',w=JSON.parse(readFileSync(own,'utf8')),acc='docs/planning/ASSEMBLED_CHARACTER_'+acceptedPackage+'_EVIDENCE.json',old=JSON.parse(readFileSync(acc,'utf8')),header=['candidate','production'],name='correspondence'+m.slice(1);
 const retained=Object.keys(w).filter(k=>k.startsWith('failure-')),names=Object.keys(old).filter(k=>!k.startsWith('failure-'));
 expect(Object.keys(w).filter(k=>!header.includes(k)&&!retained.includes(k)&&k!==name).sort()).toEqual([...names].sort());
 const r=correspondSameFormation(old,w,names,acceptedPackage.toLowerCase());
 console.info(m+' correspondence',r.records,r.blocksByteExact,r.saves.length,r.traceRows,r.terminalSaveHashDiffersStateExact.length);
 expect(w[name]).toBeUndefined();w.candidate='0.186';w.production='063bdd72';
 w[name]={accepted:acc,historicalFailedExcluded:Object.keys(old).filter(k=>k.startsWith('failure-')),...r,retainedFailures:retained,classification:'Every accepted '+acceptedPackage+' record has the same name and every value equal; every non-trace block byte-exact; a terminal save or trace by the same-version reader (accepted runs already ran final formation0.184); a terminal save hash differs only with the same record state byte-exact; candidate header final0.186.'};
 writeFileSync(own,JSON.stringify(w,null,2)+'\n');
}
it('correspondence555 final communication channels against accepted M416',()=>correspondFinal('M555','M416'));
it('correspondence556 final communication correction against accepted M417',()=>correspondFinal('M556','M417'));
