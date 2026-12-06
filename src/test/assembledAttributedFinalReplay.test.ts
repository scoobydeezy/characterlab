/** M456: final0.186 replay of accepted M391 and the attributed-fixture part of M392.
 * Assertions are unchanged; only receiver, evidence path, version label and names differ;
 * the0.172 predecessor whole save is read from M455 instead of re-simulated. */
import {it,expect,afterEach,vi} from 'vitest';
import {fixture,start,rec,f,uint,items,key,decode,enc,list,text,C,q,cachedMemory,type Case,type CanonicalValue} from './fixtures/assembledAttributedFinal';
import {PERSON_INFERENCE_KNOWLEDGE as P,PERSON_SOURCE,controlledTargetKnowledge,validatePersonSources} from '../assembled/personInference';
import {FROZEN,SIGNAL,PROBE,RECEIVED,COMM_SOURCE,knowledgePath,communicationClaim,history} from '../assembled/communication';
import {restorePreparedCharacterRun,createCharacterRun,prepareCharacterModel} from '../assembled/character';
import {record,signed,unsigned as u,typedIdentifier as id} from '../substrate/canonicalEncoding';
import {attributedStatus,knowledgeRelevance} from '../assembled/personInference';
import {emptyKnowledge,learn,attribution,relevance,targetStatus} from '../campaign3/attributedMath';
import {HOLDERS} from '../campaign3/attributedModel';
import {attributedRecord as ar} from '../campaign3/attributedCodecs';
import {correspondEvidence} from './fixtures/finalSaveCorrespondence';
import {simInstant} from '../substrate/time';
import {sid} from '../assembled/skill';
import * as traceProducer from '../substrate/trace';
import {restoreAuthoritativeState,AuthoritativeState} from '../substrate/state';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Evidence compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M456_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const follow=file;
const put=(k:string,v:unknown,target=file)=>{const e=existsSync(target)?JSON.parse(readFileSync(target,'utf8')):{candidate:'0.186',plan:'eb517eda'};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(target,JSON.stringify(e,null,2)+'\n');};
const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:X|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const e=existsSync(follow)?JSON.parse(readFileSync(follow,'utf8')):{};put('failure-'+Object.keys(e).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),trace:pack(active.r.snapshot().trace)},follow);}active=undefined;});
for(const name of ['main','changed']as Case[])it('person456 primary '+name,async()=>{
 const b=fixture(name),x=await start(b);active=x;let save2:Uint8Array|undefined;
 for(let i=0;i<40;i++){if(!await x.r.settleNextInstant())break;expect(i).toBeLessThan(39);if(x.r.snapshot().clock===2n)save2=x.r.save();}
 const out=items(decode(x.r.snapshot().outputs),'list'),native=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1').slice(1);
 expect(native).toHaveLength(3);for(const a of native)for(const task of [b.task,b.other])expect(items(items(a,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task)),'live communication appraisal').toBe(true);
 const reasons=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===408n).slice(1);expect(reasons).toHaveLength(3);for(const r of reasons)expect(items(f(rec(r,408n),3n),'list').length,'actual reasons must be live').toBeGreaterThan(0);
 const expressions=out.filter(v=>tag(v)===FROZEN).map(v=>items(v,'list')),signals=out.filter(v=>tag(v)===SIGNAL).map(v=>items(v,'list')),motives=out.filter(v=>tag(v)===P+'/relevance').map(v=>items(v,'list'));
 expect(expressions.length,'actual ordinary communication intent required').toBe(3);expect(motives.length).toBe(4);
 const comm=items(items(decode(b.s.registry),'list')[18],'list'),actions=expressions.map(v=>key(v[3])===key(comm[1])?'explain':'defer');
 expect(actions).toEqual(name==='main'?['defer','defer','explain']:['explain','explain','explain']);
 const own=restoreAuthoritativeState(decode(x.r.snapshot().state)).read(knowledgePath(C));expect(communicationClaim(own.value)).toEqual(list([true]));
 expect(x.r.diagnostic()).toBeUndefined();expect(save2).toBeDefined();
 put(name+'-cued',{pass:true,actions,registry:pack(b.s.registry),inputs:pack(b.d.orderedInputs),initial:pack(b.d.initialState),expressions:pack(enc(list(expressions.map(list)))),signals:pack(enc(list(signals.map(list)))),save2:pack(save2!),terminal:pack(x.r.save())});
},560000);

const unpack=(v:any):Uint8Array=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const normalizedTrace=(v:CanonicalValue)=>{const t=rec(v,160n);return record(t.schema,new Map([...t.fields].map(([n,v])=>[n,n===2n||n===3n?text('identity-only'):v])));};
function focalView(x:X){
 const state=restoreAuthoritativeState(decode(x.r.snapshot().state)),out=items(decode(x.r.snapshot().outputs),'list'),ts=items(decode(x.r.snapshot().trace),'list').map(v=>rec(v,160n));
 const visibleState=new AuthoritativeState(state.entries().filter(e=>e.path.rootStateTypeId!==1072n||e.path.selectors[0]?.kind==='mapKey'&&key(e.path.selectors[0].key)===key(C)));
 const visibleOutputs=out.filter(v=>![PROBE,SIGNAL,RECEIVED].includes(tag(v)??''));
 const visibleTrace=ts.filter(t=>{const e=rec(f(t,4n),130n),event=f(e,5n),phase=uint(f(e,3n)),seam=f(t,5n);
 return ![PERSON_SOURCE,COMM_SOURCE].some(v=>key(v)===key(event))&&!(key(seam)===key(sid(1036,'seam/assembled-communication'))&&[40n,110n,120n,140n].includes(phase));});
 return enc(list([visibleState.canonicalValue(),list(visibleOutputs),list(visibleTrace.map(normalizedTrace))]));
}
for(const name of ['unknown','ignorance','ownUnknown','ownFalse','failed','denied','hiddenTruth','hiddenTarget','changedFailed','targetAbsent','deniedOwnChange','noNewReport','unknownHiddenTruth','unknownHiddenTarget']as Case[])it('person456 control '+name,async()=>{
 const b=fixture(name),x=await start(b);active=x;
 for(let i=0;i<40;i++){if(!await x.r.settleNextInstant())break;expect(i).toBeLessThan(39);}
 const out=items(decode(x.r.snapshot().outputs),'list'),expressions=out.filter(v=>tag(v)===FROZEN).map(v=>items(v,'list')),comm=items(items(decode(b.s.registry),'list')[18],'list'),actions=expressions.map(v=>key(v[3])===key(comm[1])?'explain':'defer');
 const native=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1').slice(1);expect(native).toHaveLength(3);for(const a of native)for(const task of[b.task,b.other])expect(items(items(a,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task)),'live appraisal').toBe(true);
 const reasons=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===408n).slice(1);expect(reasons).toHaveLength(3);for(const r of reasons)expect(items(f(rec(r,408n),3n),'list').length,'live reasons').toBeGreaterThan(0);
 expect(expressions).toHaveLength(3);
 const expected=name.startsWith('unknown')?undefined:['ignorance','changedFailed'].includes(name)?['explain','explain','explain']:['ownUnknown','deniedOwnChange','noNewReport'].includes(name)?['defer','defer','defer']:name==='ownFalse'?['explain','explain','defer']:['defer','defer','explain'];
 if(expected)expect(actions).toEqual(expected);
 for(const [i,e]of expressions.entries())expect(e[4]).toEqual(list(actions[i]==='explain'?[name!=='ownFalse']:[]));
 const state=restoreAuthoritativeState(decode(x.r.snapshot().state)),own=state.read(knowledgePath(C)).value,recipient=items(comm[2],'list')[0],received=history(state.read(knowledgePath(recipient)).value);
 expect(communicationClaim(own)).toEqual(list(['ownUnknown','deniedOwnChange'].includes(name)?[]:[name!=='ownFalse']));
 if(['failed','denied','changedFailed','ownUnknown','deniedOwnChange','noNewReport'].includes(name))expect(received).toHaveLength(0);
 const d={target:b.target,tasks:[],rich:{destination:1n,speaker:b.speaker},knowledge:{proposition:b.proposition,topic:comm[3],recipient}},sources=items(decode(b.d.orderedInputs),'list').filter(v=>key(items(v,'list')[2])===key(PERSON_SOURCE)).map(v=>{const a=items(v,'list');return {dueAt:simInstant((a[0]as {value:bigint}).value),payload:a[3]};});
 const target=controlledTargetKnowledge(sources,d,5n,received),ts=items(decode(x.r.snapshot().trace),'list').map(v=>rec(v,160n));
 expect(x.r.diagnostic()).toBeUndefined();
 put(name,{pass:true,actions,own:pack(enc(own??list([]))),target:pack(enc(target)),focal:pack(focalView(x)),terminal:pack(x.r.save()),draws:ts.flatMap(t=>items(f(t,14n),'list')).length},name.startsWith('unknownHidden')?follow:file);
},560000);
it('person456 privacy and probability',async()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),base=e.failed.focal.sha256;
 for(const n of ['denied','hiddenTruth','hiddenTarget','targetAbsent'])expect(e[n].focal.sha256,n+' entire later focal view').toBe(base);
 expect(e.ownUnknown.focal.sha256).toBe(e.deniedOwnChange.focal.sha256);
 expect(e.failed.own.sha256).toBe(e.changedFailed.own.sha256);expect(e.failed.target.sha256).toBe(e.changedFailed.target.sha256);expect(e.failed.actions).not.toEqual(e.changedFailed.actions);
 expect(uint(items(decode(unpack(e.failed.target)),'list')[3])).toBe(2n);
 const rows=(name:string)=>items(f(rec(decode(unpack(e[name].terminal)),132n),12n),'list'),motives=(name:string)=>rows(name).filter(v=>tag(v)===P+'/relevance').slice(1).map(v=>items(f(rec(items(v,'list')[4],394n),3n),'list').length);
 expect(motives('unknown')).toEqual([2,2,2]);expect(motives('ignorance')).toEqual([1,1,1]);
 // Exact existing production arbitration on the actual captured reasons, never reconstructed inputs.
 const probs=(name:string)=>rows(name).filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n).slice(1).map(v=>{const variant=rec(f(rec(v,409n),4n),419n);expect(uint(f(variant,1n))).toBe(3n);const data=rec(f(variant,2n),420n);return list(items(f(data,2n),'list').map(v=>{const row=rec(v,421n),candidate=f(row,1n),action=f(rec(candidate,395n),2n),prob=uint(f(data,8n))===1n?q(key(candidate)===key(f(data,1n))?1:0,1):f(row,2n);return list([action,prob]);}).sort((a,b)=>key(a).localeCompare(key(b))));});
 expect(key(list(probs('unknown')))).not.toBe(key(list(probs('ignorance'))));
 put('privacy',{pass:true,wholeLaterFocalView:true,fixedActualTargetAndOwnKnowledge:true,unknownVersusIgnoranceActualDistributions:true,unknownDraws:e.unknown.draws});
});
it('person456 persistence rollback and predecessor',async()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),a=await start(fixture('main'));active=a;
 const before=a.r.snapshot();let hit=false;const original=traceProducer.traceRecordValue,spy=vi.spyOn(traceProducer,'traceRecordValue').mockImplementation(v=>{const r=original(v);if(v.seamVersion===P+'-candidate'&&v.statePatch.operations.some(o=>o.path.rootStateTypeId===1072n)){hit=true;throw Error('M456 own rollback');}return r;});
 try{await expect(a.r.settleNextInstant()).rejects.toThrow('M456 own rollback');expect(hit).toBe(true);for(const k of['state','outputs','trace']as const)expect(hash(a.r.snapshot()[k])).toBe(hash(before[k]));}finally{spy.mockRestore();}
 const b=await start(fixture('main'));active=b;while(b.r.snapshot().clock<2n)expect(await b.r.settleNextInstant()).toBe(true);const saved=b.r.save();expect(hash(saved)).toBe(e['main-cued'].save2.sha256);
 const restored=cachedMemory(await restorePreparedCharacterRun(b.m,{initialState:b.b.d.initialState,orderedInputs:b.b.d.orderedInputs,save:saved}));expect(hash(restored.save())).toBe(hash(saved));let n=0;
 for(let i=0;i<40;i++){const more=await b.r.settleNextInstant();expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(b.r.save()));if(!more)break;n++;expect(i).toBeLessThan(39);}
 expect(hash(b.r.save())).toBe(e['main-cued'].terminal.sha256);
 const initial=restoreAuthoritativeState(decode(b.b.d.initialState)),learned=restoreAuthoritativeState(decode(b.r.snapshot().state)).read(knowledgePath(C)).value!,forged=new AuthoritativeState([...initial.entries(),{path:knowledgePath(C),value:learned}]);await expect(createCharacterRun(b.m,{...b.b.d,initialState:enc(forged.canonicalValue())})).rejects.toThrow('initial communication knowledge must be absent');
 // The0.172 predecessor whole save is already corresponded on final0.186 by accepted M455; read, not re-simulated.
 const m455Bytes=readFileSync('docs/planning/ASSEMBLED_CHARACTER_M455_EVIDENCE.json'),m455=JSON.parse(m455Bytes),prior=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M390_EVIDENCE.json','utf8')).hearsay;
 const row=m455.correspondence.rows.find((r:any)=>r.path==='/hearsay/terminal');expect(row.old).toBe(prior.terminal.sha256);expect(row.current).toBe(m455.hearsay.terminal.sha256);expect(row.positiveFormation).toBeUndefined();
 put('persistence',{pass:true,rollbackAfterBothOwners:true,repeatAndRestoreEverySuccessor:n,forgedS0:true,prior0172WholeSave:'M455 /hearsay/terminal correspondence',m455Evidence:hash(m455Bytes),priorTerminal:prior.terminal.sha256,currentTerminal:row.current},follow);
},560000);

it('person456 contested privacy',()=>{
 const old=JSON.parse(readFileSync(file,'utf8')),now=JSON.parse(readFileSync(follow,'utf8'));
 expect(old.unknown.draws).toBeGreaterThan(0);
 for(const n of ['unknownHiddenTruth','unknownHiddenTarget']){expect(now[n].focal.sha256).toBe(old.unknown.focal.sha256);expect(now[n].draws).toBe(old.unknown.draws);}
 put('contestedPrivacy',{pass:true,wholeLaterFocalStateOutputsTrace:true,actualDraws:old.unknown.draws,fixedSeed:0,original:old.unknown.focal.sha256},follow);
});
it('person456 admission',async()=>{
 const b=fixture('main'),slots=[...items(decode(b.s.registry),'list')],decl=items(slots[64],'list'),row=[...items(items(decl[1],'list')[0],'list')];row[5]=sid(1000,'observer/assembled-communication/foreign');slots[64]=list([decl[0],list([list(row)])]);
 await expect(prepareCharacterModel({...b.s,registry:enc(list(slots))})).rejects.toThrow('person knowledge target recipient');
 const source=items(decode(b.d.orderedInputs),'list').find(v=>key(items(v,'list')[2])===key(PERSON_SOURCE))!,comm=items(items(decode(b.s.registry),'list')[18],'list'),d={target:b.target,tasks:[],rich:{destination:1n,speaker:b.speaker},knowledge:{proposition:b.proposition,topic:comm[3],recipient:items(comm[2],'list')[0]}};
 expect(()=>validatePersonSources(Array.from({length:17},(_,i)=>({dueAt:simInstant(BigInt(i+1)),payload:items(source,'list')[3]})),d)).toThrow('own knowledge capacity16');
 put('admission',{pass:true,foreignRecipient:true,ownObservationCapacity16:true},follow);
});
it('person456 exact attributed correspondence',()=>{
 let n=0;
 for(let length=0;length<=4;length++)for(let code=0;code<4**length;code++)for(const own of [undefined,false,true]){
  let old=emptyKnowledge(),digits=code;const rows:CanonicalValue[]=[];
  for(let i=0;i<length;i++){const status=digits%4;digits=Math.floor(digits/4);
   old=learn(old,ar(1133,[id(1172,u(i+1)),HOLDERS[0],signed(i+1),list(own===undefined?[]:[own]),list(status?[u(status)]:[]),u(1)]),0,1);
   rows.push(list([list([text('sample'),u(i+1),u(0),u(0),u(i+1),...Array.from({length:10},()=>list([])),list(status?[u(status)]:[]),u(i+1)]),list([])]));
  }
  const status=attributedStatus(rows),a=attribution(old,1);expect(status).toBe(a);
  const got=knowledgeRelevance(length?own:undefined,status).map(v=>Number(v.numerator/v.denominator));expect(got).toEqual(relevance(old,a,1));n++;
 }
 let target=emptyKnowledge(1);target=learn(target,ar(1133,[id(1172,u(1)),HOLDERS[1],signed(1),list([false]),list([]),u(1)]),1,1);expect(targetStatus(target)).toBe(2);
 let competing=emptyKnowledge();for(const [i,status]of [3,3,2].entries())competing=learn(competing,ar(1133,[id(1172,u(i+1)),HOLDERS[0],signed(i+1),list([true]),list([u(status)]),u(1)]),0,1);
 expect([attribution(competing,1),attribution(competing,2),attribution(competing,3)]).toEqual([2,3,0]);
 expect(n).toBe(1023);put('finite',{pass:true,vectors:n,law:'ATTRIBUTED_PUBLIC_CONTRACT0.1 LatestReport pressure1',targetFalseObservationStatus:2,latestMajorityNoModel:[2,3,0],unknownDistinctFromIgnorance:true});
});
it('correspondence456 final attributed saves against accepted M391/M392',()=>{
 const oldFiles=['docs/planning/ASSEMBLED_CHARACTER_M391_EVIDENCE.json','docs/planning/ASSEMBLED_CHARACTER_M392_EVIDENCE.json'],oldBytes=oldFiles.map(p=>readFileSync(p));
 const old=Object.assign({},...oldBytes.map(b=>JSON.parse(b))),now=JSON.parse(readFileSync(file,'utf8'));
 expect(Object.keys(now).filter(k=>k.startsWith('failure-'))).toEqual([]);
 const classify=(p:string)=>/\/(save2|terminal)$/.test(p)?'save' as const:/^\/[A-Za-z-]+\/(registry|inputs|initial|expressions|signals|own|target)$/.test(p)?'exact' as const:/^\/[A-Za-z]+\/focal$/.test(p)?'within' as const:undefined;
 const c=correspondEvidence(old,now,classify);
 now.correspondence={prior:[391,392],priorEvidence:Object.fromEntries(oldFiles.map((p,i)=>[p,hash(oldBytes[i])])),candidate:'0.186',...c};
 writeFileSync(file,JSON.stringify(now,null,2)+'\n');console.info('M456 correspondence',c.rows.length,c.rows.reduce((n:number,r:any)=>n+r.traceRows,0),c.exact.length,c.within.length,c.rows.filter((r:any)=>r.positiveFormation).map((r:any)=>r.path));
},300000);
