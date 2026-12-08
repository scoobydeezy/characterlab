/** M525 8cd8dc2f: M344's delayed benefit gates (all26 originals) (Family12.7) on final0.186. Generated from assembledDelayedCurrentCarry.test.ts: the exact0.167
 * current fixture passes through the accepted M461 finalHabit receiver; assertions unchanged except the diagnosed
 * final formation-report classification marked below; the original prior
 * comparisons stay; correspondence525 compares every record with accepted M344. */
// M344 original26; seed7, nonsocial goal/body30/cap100/rate10, zero body delivery.
import {current} from './fixtures/assembledProspectionCarry';
import {start as nativeStart} from './fixtures/assembledActivationNative';
import {finalHabit} from './fixtures/assembledHabitFinal';
import {correspondSave} from './fixtures/finalSaveCorrespondence';
async function start<T extends Parameters<typeof nativeStart>[0]>(base:T){return nativeStart(finalHabit(current(base)));}
import {it,expect,afterEach,vi} from 'vitest';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Hashing.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless evidence.
import {deflateSync,inflateSync,deflateRawSync} from 'node:zlib';
import {fixture as base,through,finish,rec,f,uint,items,key,decode,enc,list,text,u,q,signed,sid,taskA,restorePreparedCharacterRun,cachedMemory,type Run,type CanonicalValue} from './fixtures/assembledDelayedBenefit';
import {BENEFIT,BENEFIT_SOURCE,benefitPath,benefitPlan,benefitKnowledge,benefitWorld} from '../assembled/delayedBenefit';
import {compileCharacterModel} from '../assembled/model';
import {AuthoritativeState,restoreAuthoritativeState} from '../substrate/state';
import {decodeDelayed} from '../campaign3/delayedCodecs';
import {FORMATION_REASONS} from '../assembled/formation';
import {dataRecord as oldrec,dataText,dataIdentity} from '../campaign2/canonicalData';
import {createCharacterRun} from '../assembled/character';
import {DeterministicScheduler} from '../substrate/scheduler';
type Name=Parameters<typeof base>[0];
const file='docs/planning/ASSEMBLED_CHARACTER_M525_EVIDENCE.json',acceptedFile='docs/planning/ASSEMBLED_CHARACTER_M344_EVIDENCE.json',plan=JSON.parse(readFileSync('docs/planning/DELAYED_PUBLIC_PLAN_REV1.json','utf8')) as {runs:{name:Name;law:number;orderedInputs:string}[];artifacts:{path:string;sha256:string}[]};
const oldViews=new Map(JSON.parse(readFileSync('docs/planning/DELAYED_PUBLIC_VIEWS_REV1.json','utf8')).views as [string,{outputs:string}][]);
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),zip=(b:Uint8Array)=>({hash:hash(b),bytes:b.length,deflate:deflateSync(b).toString('base64')}),hex=(s:string)=>Uint8Array.from(s.match(/../g)!.map(v=>parseInt(v,16))),saved=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};
function put(k:string,v:unknown){const d=saved();if(d[k])expect(d[k]).toEqual(v);else{d[k]=v;writeFileSync(file,JSON.stringify(d,null,2)+'\n');}}
function scenario(name:Name,law=1){const b=base(name,law),rows=items(decode(b.d.orderedInputs),'list'),context=rows.map(v=>items(v,'list')).filter(a=>key(a[0])===key(signed(2))&&key(a[2])!==key(BENEFIT_SOURCE));expect(context.length).toBeGreaterThan(0);b.d={...b.d,orderedInputs:enc(list([...rows,...context.map(a=>list([signed(8),...a.slice(1)]))]))};return b;}
const records=(v:CanonicalValue,type:bigint)=>items(v,'list').filter(x=>typeof x!=='boolean'&&x.kind==='record'&&x.schema.typeId===type).map(x=>oldrec(x,type));
const tags=(r:Run,tag:string)=>items(decode(r.snapshot().outputs),'list').filter(v=>typeof v!=='boolean'&&v.kind==='list'&&key(v.items[0])===key(text(tag))).map(v=>items(v,'list'));
let active:Run|undefined;
afterEach(ctx=>{if(ctx.task.result?.state==='fail'&&active)put('failure-'+Object.keys(saved()).filter(k=>k.startsWith('failure')).length,{test:ctx.task.name,save:active.snapshot().status==='Active'?zip(active.save()):undefined,state:zip(active.snapshot().state),outputs:zip(active.snapshot().outputs),trace:zip(active.snapshot().trace)});active=undefined;vi.restoreAllMocks();});
async function qualify(index:number){
 const original=plan.runs[index],b=scenario(original.name,original.law);expect(enc(list(b.originals))).toEqual(hex(original.orderedInputs));const x=await start(b);active=x.r;put('mapping-'+index,x.b.mapping);
 const model=await compileCharacterModel(x.b.s),s=model.benefit!,prefixes=[x.r.save()];
 for(let at=1;at<=8;at++){await through(x.r,at);prefixes.push(x.r.save());}
 const app2=tags(x.r,BENEFIT+'/appraisal').find(a=>uint(a[1])===2n)!,app8=tags(x.r,BENEFIT+'/appraisal').find(a=>uint(a[1])===8n)!;expect(app2).toBeDefined();expect(app8).toBeDefined();
 const observed=restoreAuthoritativeState(decode(x.r.snapshot().state)),k=benefitKnowledge(observed.read(benefitPath(s,'knowledge')).value),pv=observed.read(benefitPath(s,'plan')).value,p=pv?benefitPlan(pv,s):undefined,wv=observed.read(benefitPath(s,'world')).value,w=wv?benefitWorld(wv):undefined;
 expect(app8[4]).toEqual(list(k.receipt));const outputs=decode(x.r.snapshot().outputs),d=records(outputs,409n).find(d=>key(f(d,2n))===key(signed(2)))!,compiled=rec(f(d,3n),408n),raw=rec(f(compiled,2n),403n),status=rec(f(d,4n),419n);
 const oldOutputs=decodeDelayed(hex(oldViews.get(original.law+'/'+original.name)!.outputs)),oldApp=records(oldOutputs,1386n).find(a=>key(f(a,2n))===key(signed(2)))!,oldDecision=records(oldOutputs,1390n).find(a=>key(f(a,2n))===key(signed(2)))!,oldAction=dataText(dataIdentity(f(oldrec(f(oldDecision,7n),395n),2n)).payload).split('/').at(-1)!;
 const nativeValues=items(app2[5],'list');expect(nativeValues.length?nativeValues:[q(0,1),q(0,1)]).toEqual([f(oldApp,5n),f(oldApp,6n)]);
 const oldLearn=records(oldOutputs,1400n).at(-1)!,oldKnowledge=oldrec(f(oldLearn,3n),1384n),oldOffers=items(f(oldKnowledge,1n),'list'),oldReceipts=items(f(oldKnowledge,2n),'list');
 expect(!!k.offer.length).toBe(!!oldOffers.length);expect(!!k.receipt.length).toBe(!!oldReceipts.length);
 if(k.offer.length)expect(k.offer[0]).toEqual(list([...oldrec(f(oldrec(oldOffers[0],1382n),4n),1380n).fields.values()]));
 const currentAction=p?(p.selected===1n?'now':'later'):'wait';
 if(currentAction===oldAction&&k.receipt.length){const receipt=oldrec(oldReceipts[0],1383n);expect(k.receipt[3]).toEqual(f(receipt,5n));expect(uint(k.receipt[1])).toBe((f(receipt,3n) as {value:bigint}).value);}
 if(p){expect(w?.settled).toBe(true);expect(w!.at).toBe(p.due);expect(records(outputs,431n)).toHaveLength(1);expect(records(outputs,432n)).toHaveLength(1);expect(records(outputs,433n)).toHaveLength(1);}
 const appTrace=records(decode(x.r.snapshot().trace),160n).find(t=>{const e=rec(f(t,4n),130n);return key(f(e,2n))===key(signed(8))&&key(f(e,5n))===key(sid(1001,'event/task-appraisal'))&&key(f(t,5n))===key(sid(1036,'seam/assembled-delayed-benefit'));})!;
 expect(appTrace,'actual later appraisal consumer').toBeDefined();const assessmentRows=items(f(rec(items(f(appTrace,13n),'list')[0],384n),3n),'list'),assessment=rec(f(rec(assessmentRows.find(v=>key(f(rec(v,383n),1n))===key(taskA))!,383n),2n),382n);
 expect(uint(f(assessment,1n))===1n).toBe(!k.receipt.length);
 const suffix:Uint8Array[]=[];for(let n=0;n<128;n++){if(!await x.r.settleNextInstant())break;suffix.push(x.r.save());if(n===127)throw Error('M275 terminal cap');}const terminal=x.r.save();
 const prefixHashes=prefixes.map(hash);
 // Original M275234 prefix checks remain preserved. Current checkpoint8 crosses
 // every remaining native instant; every current terminal also restores exactly.
 const continued=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:prefixes[8]}));
 expect(continued.save()).toEqual(prefixes[8]);
 for(const next of suffix){expect(await continued.settleNextInstant()).toBe(true);expect(continued.save()).toEqual(next);}
 expect(await continued.settleNextInstant()).toBe(false);expect(continued.save()).toEqual(terminal);
 const final=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:terminal}));expect(final.save()).toEqual(terminal);expect(await final.settleNextInstant()).toBe(false);
 const nativeChoice=uint(f(status,1n))===3n?rec(f(status,2n),420n):undefined;
 put(original.law+'/'+original.name,{index,law:original.law,name:original.name,originalSource:hash(hex(original.orderedInputs)),nativeInputs:zip(b.d.orderedInputs),registry:hash(x.b.s.registry),parameters:hash(b.s.parameters),seed:hash(b.d.runSeed),initial:hash(b.d.initialState),originalValues:[key(f(oldApp,5n)),key(f(oldApp,6n))],currentValues:nativeValues.map(key),originalChoice:oldAction,currentChoice:currentAction,originalProbability:key(f(oldDecision,4n)),currentProbability:nativeChoice?key(f(nativeChoice,2n)):null,originalNuclei:zip(enc(f(oldrec(f(oldDecision,3n),1389n),3n))),currentNuclei:zip(enc(f(compiled,3n))),raw:zip(enc(raw)),laterAppraisal:zip(enc(list([list(app8),assessment]))),receipt:key(list(k.receipt)),originalReceipt:oldReceipts.length?key(f(oldrec(oldReceipts[0],1383n),5n)):null,plan:pv?key(pv):null,delivery:wv?key(wv):null,prefixHashes,nativeSuffix:suffix.map(hash),terminal:zip(terminal),prefixes:9,currentCheckpointRestores:1,retainedOriginalPrefixChecks:9,nativeTerminalRestores:1,choiceDisposition:currentAction===oldAction?'Sampled option agrees; source/ground values agree.':'Different sampled option under shared reference receiving/address grammar; retain original and native nuclei/probabilities, no cross-model shared-dice claim.'});
 console.info('M344',index+1,original.law,original.name,'checkpoint8/terminal',oldAction,'->',currentAction);
}
for(let index=0;index<26;index++)it('final525 benefit344 original '+String(index+1).padStart(2,'0'),()=>qualify(index),590000);

it('final525 benefit344 complete semantic carry',()=>{
 const current=saved(),path='docs/planning/ASSEMBLED_CHARACTER_M275_EVIDENCE.json',bytes=readFileSync(path),prior=JSON.parse(bytes.toString()),rows=[];
 const unpack=(v:{hash:string;bytes:number;deflate:string})=>{const b=new Uint8Array(inflateSync(Uint8Array.from(atob(v.deflate),c=>c.charCodeAt(0))));expect(hash(b)).toBe(v.hash);expect(b.length).toBe(v.bytes);return b;};
 for(const run of plan.runs){
  const k=run.law+'/'+run.name,a=current[k],b=prior[k];expect(a,k+' current').toBeDefined();expect(b,k+' preserved').toBeDefined();
  for(const field of ['originalSource','initial','parameters','seed','originalValues','currentValues','currentChoice','currentProbability','receipt','plan','delivery'])expect(a[field],k+'/'+field).toEqual(b[field]);
  for(const field of ['nativeInputs','raw','currentNuclei','laterAppraisal'])expect(unpack(a[field]),k+'/'+field).toEqual(unpack(b[field]));
  const sa=rec(decode(unpack(a.terminal)),132n),sb=rec(decode(unpack(b.terminal)),132n);
  const state=restoreAuthoritativeState(f(sa,5n)),oldState=restoreAuthoritativeState(f(sb,5n));
  let anchors=0,annexes=0;
  const mappedState=new AuthoritativeState(state.entries().map(e=>{
   if(e.path.rootStateTypeId!==785n)return e;
   expect(e.path.fieldId).toBe(1n);const v=items(e.value,'list'),old=oldState.read(e.path);expect(old.presence).toBe(true);
   expect(v).toHaveLength(5);expect(v[0]).toEqual(text('assembled-procedures/0.2'));expect(v[4]).toEqual(u(2));expect(v[2]).toEqual(u(1));
   const mapped=list([text('assembled-procedures/0.1'),...v.slice(1,4)]);expect(mapped).toEqual(old.value);anchors++;return {...e,value:mapped};
  }));
  const mappedOutputs=list(items(f(sa,12n),'list').map(v=>{
   if(typeof v==='boolean'||v.kind!=='list'||!v.items.length||!['assembled-procedural-execution/0.1','assembled-procedural-update/0.1'].some(t=>key(v.items[0])===key(text(t))))return v;
   expect(v.items.at(-1)).toEqual(list([text('PeriodicDisuse/0.1'),false,q(0,1),u(0),u(0)]));annexes++;return list(v.items.slice(0,-1));
  }));
  const attempts=records(f(sa,12n),433n);expect(attempts).toHaveLength(a.plan?1:0);
  if(attempts.length){const d=rec(f(rec(f(rec(f(rec(f(attempts[0],2n),432n),2n),431n),2n),425n),2n),409n);expect(f(d,2n)).toEqual(signed(2));}
  expect(anchors).toBe(a.plan?1:0);expect(annexes).toBe(a.plan?2:0);
  expect(enc(mappedState.canonicalValue()),k+' all state after exact disuse mapping').toEqual(enc(f(sb,5n)));
  // M525 final classification (diagnosed after the retained failure): on0.186 the two formation reason reports per run
  // change position and content; every other output stays exact and in order. Formation reports correspond in correspondence525.
  const formC=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&!!v.items.length&&key(v.items[0])===key(text(FORMATION_REASONS));
  const nfC=(v:CanonicalValue)=>list(items(v,'list').filter(x=>!formC(x)));
  expect(enc(nfC(mappedOutputs)),k+' all non-formation outputs after exact first-use annex mapping').toEqual(enc(nfC(f(sb,12n))));
  const formationReports=items(mappedOutputs,'list').filter(formC).length;expect(formationReports).toBe(items(f(sb,12n),'list').filter(formC).length);
  expect(a.prefixHashes).toHaveLength(9);expect(a.currentCheckpointRestores).toBe(1);expect(a.nativeTerminalRestores).toBe(1);
  rows.push({key:k,originalSource:a.originalSource,allOtherStateOutputs:true,disuseAnchors:anchors,firstUseAnnexes:annexes,actualReceiving:true,checkpoint8:true,terminalRestore:true,finalFormationReports:formationReports});
 }
 put('current-correspondence',{prior:path,priorHash:hash(bytes),rules:'0.167-candidate',rows,retainedOriginalPrefixes:234,currentLaterCheckpointAndTerminalRestores:52,scope:'Exact original inputs/operands and all receiving projections; all other state/output bytes equal; exact adopted first-practice anchor and disuse annexes classified. Versioned traces/save identities differ; no cross-model sampled probability claim.'});
});

it('final525 benefit344 diagnose terminal difference',()=>{
 const current=saved(),prior=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M275_EVIDENCE.json','utf8')),rows=[];
 const unpack=(v:{deflate:string})=>new Uint8Array(inflateSync(Uint8Array.from(atob(v.deflate),c=>c.charCodeAt(0))));
 const label=(v:CanonicalValue|undefined)=>v===undefined?'missing':typeof v==='boolean'?String(v):v.kind==='record'?'record/'+String(v.schema.typeId):v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:v.kind;
 for(const run of plan.runs){
  const k=run.law+'/'+run.name,a=rec(decode(unpack(current[k].terminal)),132n),b=rec(decode(unpack(prior[k].terminal)),132n);
  const x=restoreAuthoritativeState(f(a,5n)).entries(),y=restoreAuthoritativeState(f(b,5n)).entries(),path=(v:typeof x[number])=>JSON.stringify(v.path,(_k,v)=>typeof v==='bigint'?String(v):v);
  const stateChanges=[...new Set([...x,...y].map(path))].flatMap(p=>{const u=x.find(e=>path(e)===p),v=y.find(e=>path(e)===p);return u&&v&&key(u.value)===key(v.value)?[]:[{path:p,current:u?key(u.value):null,prior:v?key(v.value):null}];});
  const xo=items(f(a,12n),'list'),yo=items(f(b,12n),'list'),outputChanges=Array.from({length:Math.max(xo.length,yo.length)},(_,i)=>i).flatMap(i=>xo[i]&&yo[i]&&key(xo[i])===key(yo[i])?[]:[{index:i,label:label(xo[i]),oldLabel:label(yo[i]),current:xo[i]?key(xo[i]):null,prior:yo[i]?key(yo[i]):null}]);
  rows.push({case:k,stateChanges,outputChanges});console.info(k,'state',stateChanges.map(r=>JSON.parse(r.path).rootStateTypeId+'/'+JSON.parse(r.path).fieldId),'outputs',outputChanges.map(r=>r.label));
 }
 put('terminal-differences',{rows});
});

// M525 correspondence helpers. Identity: rules, registry, prefixHashes, nativeSuffix and string save/checkpoint hashes.
const IDC=new Set(['rules','registry','prefixHashes','nativeSuffix','save']),idKeyC=(k:string,x:unknown)=>IDC.has(k)||k==='checkpoint'&&typeof x==='string';
const isBlockC=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflate==='string';
const stripC=(v:any):any=>Array.isArray(v)?v.map(stripC):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!idKeyC(k,x)&&!isBlockC(x)).map(([k,x])=>[k,stripC(x)])):v;
const unzC=(b:any)=>{const x=new Uint8Array(inflateSync(Uint8Array.from(atob(b.deflate),c=>c.charCodeAt(0))));expect(x.length).toBe(b.bytes);expect(hash(x)).toBe(b.hash);return x;};
const rawC=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const SAVEC=new Set(['terminal']);
// Block classes: a save (terminal) -> shared final-save reader; any other block must be
// byte-exact with its accepted block (an absent accepted block fails).
function blocksC(old:any,now:any,p:string,out:{saves:any[];exact:string[]}){
 if(!now||typeof now!=='object')return;
 for(const [k,v]of Object.entries(now)){
  const q=p+'/'+k;
  if(isBlockC(v)){expect(isBlockC(old?.[k]),'accepted block '+q).toBe(true);
   if(SAVEC.has(k))out.saves.push(correspondSave(rawC(unzC(old[k])),rawC(unzC(v)),q));
   else{unzC(v);expect((v as any).hash,q+' byte-exact').toBe(old[k].hash);out.exact.push(q);}
   continue;}
  blocksC(old?.[k],v,q,out);
 }
}

// M525 correspondence with accepted M344 (0.167). The accepted '_review' record is package
// metadata written at closure, not by these tests. The accepted file is checked against its manifest hash.
it('correspondence525 final benefit344 against accepted M344 0.167',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),bytes=readFileSync(acceptedFile),old=JSON.parse(bytes.toString());
 const manifest=JSON.parse(readFileSync('evidence-archives/manifest.json','utf8')),entry=manifest.files.find((e:any)=>e.path===acceptedFile);
 expect(entry,'accepted manifest entry').toBeDefined();expect(hash(bytes),'accepted manifest hash').toBe(entry.sha256);
 const names=Object.keys(old).filter(k=>!['_review'].includes(k));
 expect(Object.keys(w).filter(k=>k!=='correspondence525').sort()).toEqual([...names].sort());
 const out={saves:[] as any[],exact:[] as string[],finalOnly:{} as Record<string,number>,within:[] as string[]};
 const FINALONLY=new Set(["finalFormationReports"]),WITHIN:Record<string,string[]>={"terminal-differences": ["case", "stateChanges"]};
 const dropF=(v:any,p:string):any=>Array.isArray(v)?v.map((x,i)=>dropF(x,p+'/'+i)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>{if(!FINALONLY.has(k))return true;out.finalOnly[k]=(out.finalOnly[k]??0)+(typeof x==='number'?x:1);return false;}).map(([k,x])=>[k,dropF(x,p+'/'+k)])):v;
 for(const k of names){
  if(WITHIN[k]){const pick=(r:any)=>Object.fromEntries(WITHIN[k].map(f=>[f,r[f]]));expect(w[k].rows.map(pick),k+' within-version diagnosis '+WITHIN[k].join('/')).toEqual(old[k].rows.map(pick));out.within.push(k);continue;}
  expect(stripC(dropF(w[k],k)),'M344 '+k+' semantic values').toEqual(stripC(old[k]));blocksC(old[k],w[k],'m344/'+k,out);}
 const rows=out.saves.reduce((n:number,x:any)=>n+x.traceRows,0),strict=out.saves.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=out.saves.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M525 correspondence',out.saves.length,out.exact.length,rows,JSON.stringify(strict),JSON.stringify(order));
 expect(w.correspondence525).toBeUndefined();w.correspondence525={accepted:acceptedFile,acceptedSha256:hash(bytes),...out,traceRows:rows,strict,descriptionOrder:order,classification:'Every non-block value equal except identity (rules, registry, prefixHashes, nativeSuffix, save hashes); saves by the shared final-save reader; every other block byte-exact.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
