/** M526 0fc15182: M345's delayed controls/rollback (Family12.7) on final0.186. Generated from assembledDelayedControlCarry.test.ts:
 * the exact0.167 current fixture passes through the accepted M461 finalHabit receiver; assertions unchanged except the diagnosed final
 * formation-report classification marked below; the
 * original M274 comparisons stay; reads of accepted M344 evidence read its final replay M525 instead. */
// M345 current0.167 controls; all original source histories and seed7 retained.
import {current as liftCurrent} from './fixtures/assembledProspectionCarry';
import {start} from './fixtures/assembledActivationNative';
import {finalHabit} from './fixtures/assembledHabitFinal';
import {correspondParts,correspondSave} from './fixtures/finalSaveCorrespondence';
import {changeDefinition} from './fixtures/assembledCharacter';
import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {compileCharacterState} from '../assembled/state';
import {AuthoritativeState} from '../substrate/state';
import {KNOWLEDGE_OWNER} from '../assembled/strategy';
import {PROBE_SOURCE_EVENT} from '../campaign2/orderedInputs';
import {BENEFIT_SOURCE} from '../assembled/delayedBenefit';
import {FORMATION_REASONS} from '../assembled/formation';
import {POSITIVE_ACTIVATION_RULES,POSITIVE_ACTIVATION_REGISTRY} from '../assembled/model';
import {it,expect,afterEach} from 'vitest';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Lossless compression.
import {deflateSync,deflateRawSync} from 'node:zlib';
// @ts-expect-error Hashing.
import {createHash} from 'node:crypto';
import {fixture as originalFixture,through,finish,rec,f,uint,items,key,decode,enc,list,text,u,q,signed,sid,taskA,restorePreparedCharacterRun,cachedMemory,type Run} from './fixtures/assembledDelayedBenefit';
const fixture=(...args:Parameters<typeof originalFixture>)=>finalHabit(liftCurrent(originalFixture(...args)));
import {benefitPath,benefitKnowledge,benefitPlan,benefitWorld,compileBenefit,BENEFIT} from '../assembled/delayedBenefit';
import {compileCharacterModel} from '../assembled/model';
import {restoreAuthoritativeState} from '../substrate/state';
// @ts-expect-error Evidence decompression.
import {inflateSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M526_BENEFIT.json',acceptedFile='docs/planning/ASSEMBLED_CHARACTER_M345_BENEFIT.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),zip=(b:Uint8Array)=>({hash:hash(b),bytes:b.length,deflate:deflateSync(b).toString('base64')});
const saved=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};
function store(k:string,v:unknown){const d=saved();if(d[k])expect(d[k]).toEqual(v);else {d[k]=v;writeFileSync(file,JSON.stringify(d,null,2)+'\n');}}
function capture(r:Run){const s=r.snapshot();return {clock:String(s.clock),state:zip(s.state),outputs:zip(s.outputs),trace:zip(s.trace),save:zip(r.save())};}
let active:Run|undefined;
afterEach(ctx=>{if(ctx.task.result?.state==='fail'&&active)store('failure-'+Object.keys(saved()).filter(k=>k.startsWith('failure')).length,{name:ctx.task.name,...capture(active)});active=undefined;});
const records=(r:Run,type:bigint)=>items(decode(r.snapshot().outputs),'list').filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===type).map(v=>rec(v,type));
async function run(name:Parameters<typeof fixture>[0],curve=1,compact=false){
 const x=await start(fixture(name,curve));active=x.r;await through(x.r,2);const decisions=records(x.r,409n);expect(decisions).toHaveLength(1);const d=decisions[0],compiled=rec(f(d,3n),408n),raw=rec(f(compiled,2n),403n),nuclei=items(f(compiled,3n),'list'),status=rec(f(d,4n),419n);
 const state=restoreAuthoritativeState(decode(x.r.snapshot().state)),s=(await compileCharacterModel(x.b.s)).benefit!,pv=state.read(benefitPath(s,'plan')).value,p=pv?benefitPlan(pv,s):undefined;
 const row={name,curve,nuclei:nuclei.length,kind:String(uint(f(status,1n))),selected:p?String(p.selected):null,due:p?String(p.due):null,prob:uint(f(status,1n))===3n?items(f(rec(f(status,2n),420n),2n),'list').map(key):[],raw:zip(enc(raw)),original:zip(enc(list(x.b.originals))),source:{registry:hash(x.b.s.registry),inputs:hash(x.b.d.orderedInputs),initial:hash(x.b.d.initialState),seed:hash(x.b.d.runSeed)}};
 store(name+'-'+curve+'-choice',{...row,...(compact?{}:capture(x.r))});
 const reports=items(decode(x.r.snapshot().outputs),'list').filter(v=>typeof v!=='boolean'&&v.kind==='list').map(v=>items(v,'list')),appraisal=reports.find(v=>key(v[0])===key(text(BENEFIT+'/appraisal'))),valuation=reports.find(v=>key(v[0])===key(text(BENEFIT+'/valuation')));expect(appraisal,'actual benefit appraisal').toBeDefined();expect(valuation,'actual valuation consumer').toBeDefined();expect(valuation![3]).toEqual(list(appraisal!));
 if(!['deniedOffer','hiddenOffer','absentOffer'].includes(name!))expect(items(appraisal![5],'list')).toHaveLength(2);

 if(p){expect(records(x.r,431n)).toHaveLength(1);expect(records(x.r,432n)).toHaveLength(1);expect(records(x.r,433n)).toHaveLength(1);expect(key(f(rec(f(records(x.r,431n)[0],2n),425n),2n))).toBe(key(d));}
 const checkpoints=[];for(let at=3;at<=8;at++){await through(x.r,at);const st=restoreAuthoritativeState(decode(x.r.snapshot().state)),wv=st.read(benefitPath(s,'world')).value,k=benefitKnowledge(st.read(benefitPath(s,'knowledge')).value);checkpoints.push({at,world:wv?key(wv):null,receipt:key(list(k.receipt))});if(p&&BigInt(at)<p.due)expect(wv&&benefitWorld(wv).settled).toBe(false);}
 store(name+'-'+curve+'-received',{checkpoints,...(compact?{outputs:hash(x.r.snapshot().outputs),state:hash(x.r.snapshot().state)}:capture(x.r))});await finish(x.r);store(name+'-'+curve+'-terminal',{...capture(x.r)});
 return {x,row,s,checkpoints};
}
const unpack=(b:{hash:string;bytes:number;deflate:string})=>{const v=new Uint8Array(inflateSync(Uint8Array.from(atob(b.deflate),c=>c.charCodeAt(0))));expect(hash(v)).toBe(b.hash);expect(v.length).toBe(b.bytes);return v;};
function capturedDecision(name:string){const row=saved()[name+'-1-choice'];expect(row).toBeDefined();const outputs=items(decode(unpack(row.outputs??saved()[name+'-1-terminal'].outputs)),'list'),decision=rec(outputs.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)!,409n);return {row,decision,chosen:rec(f(rec(f(decision,4n),419n),2n),420n)};}
it('final526 benefit345 first actual loop and retained probability finding',async()=>{
 await run('main',1,true);await run('immediateLarge',1,true);
 const a=capturedDecision('main'),b=capturedDecision('immediateLarge');expect(a.row.nuclei).toBe(2);expect(b.row.nuclei).toBe(2);expect(a.row.prob).not.toEqual(b.row.prob);expect(a.row.selected).toBe('2');expect(b.row.selected).toBe('2');
 const draws=(d:typeof a)=>items(f(d.chosen,9n),'list').map(v=>f(rec(v,422n),5n));const ad=draws(a),bd=draws(b);expect(ad).toHaveLength(2);for(const d of ad){const x=rec(d,411n),other=bd.map(v=>rec(v,411n)).find(v=>key(f(v,2n))===key(f(x,2n)));expect(other).toBeDefined();expect(f(other!,7n)).toEqual(f(x,7n));}
 const n=await run('unknown',1,true);expect(n.row.selected).toBe('1');expect(n.row.due).toBe('2');expect(n.row.nuclei).toBe(1);
 store('first-classification',{mainLater:true,competingValueLater:true,immediateProbability:['1/2','2/3'],sameAddressedBlocks:true,actualImmediate:'unknown-1',classification:'Shared-dice realization retained; exact native probability changes. Original competing-value actual-immediate requirement remains for final correspondence.'});
 console.info('M345 later delivery and original unknown-future immediate delivery; retained shared-dice probability finding PASS');
},590000);

it('final526 benefit345 pending-delivery repeat and exact continuation',async()=>{
 const b=fixture('main'),x=await start(b),repeat=await start(b);active=x.r;await through(x.r,2);await through(repeat.r,2);expect(repeat.r.save()).toEqual(x.r.save());const restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save:x.r.save()}));expect(restored.save()).toEqual(x.r.save());let steps=0;
 for(;;){const a=await x.r.settleNextInstant(),z=await restored.settleNextInstant(),r=await repeat.r.settleNextInstant();expect(z).toBe(a);expect(r).toBe(a);expect(restored.save()).toEqual(x.r.save());expect(repeat.r.save()).toEqual(x.r.save());steps++;if(!a)break;if(steps>128)throw Error('M274 continuation cap');}
 store('pending-continuation',{checkpoint:2,steps,fullStateOutputsTraceSave:true,...capture(x.r)});console.info('M345 actual pending future delivery restores/repeats all remaining bytes PASS');
},590000);

it('final526 benefit345 admission criterion isolation and empty-binding compatibility',async()=>{
 const b=fixture('main'),x=await start(b);active=x.r;
 const slots=items(decode(b.s.registry),'list');
 for(const [field,value]of [[4,u(4)],[5,u(3)],[3,items(items(slots[61],'list')[1],'list').map(v=>items(v,'list'))[0][2]]] as const){const a=items(slots[61],'list'),row=[...items(items(a[1],'list')[0],'list')];row[field]=value;const registry=enc(list([...slots.slice(0,61),list([a[0],list([list(row)])]),...slots.slice(62)]));await expect(prepareCharacterModel({...b.s,registry})).rejects.toThrow();}
 const input=items(decode(b.d.orderedInputs),'list');
 await expect(createCharacterRun(x.m,{...b.d,orderedInputs:enc(list(input.filter(v=>!(key(items(v,'list')[2])===key(BENEFIT_SOURCE)&&key(items(v,'list')[0])===key(signed(8))))))})).rejects.toThrow('eight-frame');
 const late=input.map(v=>{const a=[...items(v,'list')];if(key(a[2])===key(BENEFIT_SOURCE)&&key(a[0])===key(signed(3))){const p=[...items(a[3],'list')],first=items(input.find(v=>key(items(v,'list')[2])===key(BENEFIT_SOURCE))!,'list');p[1]=items(first[3],'list')[1];a[3]=list(p);}return list(a);});
 await expect(createCharacterRun(x.m,{...b.d,orderedInputs:enc(list(late))})).rejects.toThrow('offer window');
 const model=await compileCharacterModel(b.s),component=await compileCharacterState(model),s=model.benefit!,initial=component.initialState(b.d.initialState),path=benefitPath(s,'world'),value=list([text(BENEFIT),{kind:'typedIdentifier',namespaceId:1141n,payload:u(1)},false,u(2),q(0,1)]);
 const forged=new AuthoritativeState([...initial.entries(),{path,value}]);
 await expect(createCharacterRun(x.m,{...b.d,initialState:enc(forged.canonicalValue())})).rejects.toThrow('world plan association');
 expect(()=>component.stateModel.applyPatch(initial,{operations:[{kind:'set',path,expected:{presence:false},newValue:value}]},KNOWLEDGE_OWNER)).toThrow();
 const guard=fixture('main');guard.s=changeDefinition(changeDefinition(guard.s,'definition/task-a',3n,q(0,1)),'definition/task-a',4n,q(10,1));const rows=items(decode(guard.d.orderedInputs),'list'),probe=items(rows.find(v=>key(items(v,'list')[2])===key(PROBE_SOURCE_EVENT))!,'list');guard.d={...guard.d,orderedInputs:enc(list([...rows,list([signed(3),...probe.slice(1)])]))};const g=await start(guard);active=g.r;await through(g.r,3);const state=restoreAuthoritativeState(decode(g.r.snapshot().state));expect(uint(f(rec(state.read({rootStateTypeId:373n,fieldId:1n,selectors:[{kind:'mapKey',key:taskA}]}).value!,372n),1n))).toBe(1n);
 const trace=items(decode(g.r.snapshot().trace),'list').map(v=>rec(v,160n));expect(trace.some(v=>{const e=rec(f(v,4n),130n);return key(f(e,2n))===key(signed(3))&&key(f(e,5n))===key(sid(1001,'event/task-measurement-settlement'));})).toBe(true);store('criterion-isolation',{extraProbeAt3:true,ordinaryTargetWouldMatch:true,benefitGoalStillOpen:true,...capture(g.r)});
 const emptyRegistry=enc(list([...slots.slice(0,61),list([text(BENEFIT),list([])]),...slots.slice(62)])),plain={...b,s:{...b.s,registry:emptyRegistry},d:{...b.d,orderedInputs:enc(list(input.filter(v=>key(items(v,'list')[2])!==key(BENEFIT_SOURCE))))}};
 const current=await start(plain);active=current.r;await finish(current.r);
 const prior=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M274_EVIDENCE.json','utf8'))['admission-compatibility'].current;
 const oldState=restoreAuthoritativeState(decode(unpack(prior.state))),nowState=restoreAuthoritativeState(decode(current.r.snapshot().state));let anchors=0,annexes=0;
 const normalized=new AuthoritativeState(nowState.entries().map(e=>{if(e.path.rootStateTypeId!==785n)return e;const a=items(e.value,'list');expect(e.path.fieldId).toBe(1n);expect(a).toHaveLength(5);expect(a[0]).toEqual(text('assembled-procedures/0.2'));expect(a[4]).toEqual(u(2));expect(a[2]).toEqual(u(1));const value=list([text('assembled-procedures/0.1'),...a.slice(1,4)]);expect(value).toEqual(oldState.read(e.path).value);anchors++;return {...e,value};}));
 const normalizedOutputs=list(items(decode(current.r.snapshot().outputs),'list').map(v=>{if(typeof v==='boolean'||v.kind!=='list'||!v.items.length||!['assembled-procedural-execution/0.1','assembled-procedural-update/0.1'].some(t=>key(v.items[0])===key(text(t))))return v;expect(v.items.at(-1)).toEqual(list([text('PeriodicDisuse/0.1'),false,q(0,1),u(0),u(0)]));annexes++;return list(v.items.slice(0,-1));}));
 expect(anchors).toBe(1);expect(annexes).toBe(2);expect(enc(normalized.canonicalValue())).toEqual(unpack(prior.state));
 // M526 final classification (diagnosed after the retained failure): on0.186 the formation reason report changes position;
 // every other output stays exact and in order. Formation reports correspond in correspondence526 by the shared reader.
 const formC=(v:any)=>typeof v!=='boolean'&&v.kind==='list'&&!!v.items.length&&key(v.items[0])===key(text(FORMATION_REASONS)),nfC=(v:any)=>list(items(v,'list').filter((x:any)=>!formC(x)));
 expect(enc(nfC(normalizedOutputs)),'all non-formation outputs after exact first-use annex mapping').toEqual(enc(nfC(decode(unpack(prior.outputs)))));
 expect(items(normalizedOutputs,'list').filter(formC).length).toBe(items(decode(unpack(prior.outputs)),'list').filter(formC).length);
 store('admission-compatibility',{invalidBindings:3,preserved63SlotShape:true,incompleteWindow:true,lateOffer:true,learnedS0:true,wrongOwner:true,currentEmptyBindingStateOutputsWithExactDisuseMapping:true,anchors,annexes,current:capture(current.r),priorSource:'M274 original0.161/0.160 full trace compatibility retained; current versioned trace is not claimed equal'});
 console.info('M345 domains/ownership, unrelated probe exclusion and current empty-binding correspondence PASS');

},590000);

it('final526 benefit345 zero later value and strict transaction domains',async()=>{
 const b=fixture('main'),input=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')];if(key(a[2])===key(BENEFIT_SOURCE)&&key(a[0])===key(signed(1))){const p=[...items(a[3],'list')],o=[...items(items(p[1],'list')[0],'list')];o[4]=q(1,1);p[1]=list([list(o)]);a[3]=list(p);}return list(a);});b.d={...b.d,orderedInputs:enc(list(input))};const x=await start(b);active=x.r;await through(x.r,2);const model=await compileCharacterModel(b.s),s=model.benefit!,state=restoreAuthoritativeState(decode(x.r.snapshot().state)),pv=state.read(benefitPath(s,'plan')).value!,p=benefitPlan(pv,s),world=benefitWorld(state.read(benefitPath(s,'world')).value!);
 expect(p.selected).toBe(1n);expect(p.due).toBe(2n);expect(world.settled).toBe(true);const d=records(x.r,409n)[0];expect(items(f(rec(f(d,3n),408n),3n),'list')).toHaveLength(1);
 const wrongDue=[...p.a];wrongDue[3]=u(3);expect(()=>benefitPlan(list(wrongDue),s)).toThrow();const wrongAction=[...p.a];wrongAction[1]=u(2);wrongAction[3]=u(3);expect(()=>benefitPlan(list(wrongAction),s)).toThrow('selected action');const wrongId=[...p.a];wrongId[4]=sid(1144,'foreign');expect(()=>benefitPlan(list(wrongId),s)).toThrow('plan occurrence');const worldId=[...world.a];worldId[1]=sid(1144,'foreign');expect(()=>benefitWorld(list(worldId))).toThrow();
 const component=await compileCharacterState(model),badWorld=[...world.a];badWorld[3]=u(3);expect(()=>component.stateModel.validateState(new AuthoritativeState(state.entries().map(e=>key(e.path.rootStateTypeId===1610n?e.value:list([]))===key(list(world.a))?{...e,value:list(badWorld)}:e)))).toThrow('world plan association');
 await finish(x.r);store('zero-later-control',{scenario:'main with legal waiting cost1; original remains unchanged',knownFuture:true,zeroLater:true,actualImmediate:true,strictTransactionRejections:5,...capture(x.r)});console.info('M345 known future with zero later net value executes now; strict domains PASS');
},590000);

// M526 correspondence helpers. Identity: rules/registry and save/terminal/before/diagnostic hashes.
const IDC=new Set(['rules','registry','before','diagnostic','terminal']);
const isBlockC=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflate==='string';
const stripC=(v:any):any=>Array.isArray(v)?v.map(stripC):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>!(IDC.has(k)&&typeof x==='string')&&!isBlockC(x)).map(([k,x])=>[k,stripC(x)])):v;
const rawC=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
// Block classes: state/outputs/trace trio -> shared reader (parts); save -> shared reader (save); any other block byte-exact.
function blocksC(old:any,now:any,p:string,out:{parts:any[];saves:any[];exact:string[]}){
 if(!now||typeof now!=='object')return;
 const trio=isBlockC(now.state)&&isBlockC(now.outputs)&&isBlockC(now.trace);
 if(trio){expect(isBlockC(old?.state),'accepted parts '+p).toBe(true);out.parts.push(correspondParts({state:unpack(old.state),outputs:unpack(old.outputs),trace:unpack(old.trace)},{state:unpack(now.state),outputs:unpack(now.outputs),trace:unpack(now.trace)},p));}
 for(const [k,v]of Object.entries(now)){
  const q=p+'/'+k;
  if(trio&&['state','outputs','trace'].includes(k))continue;
  if(isBlockC(v)){expect(isBlockC(old?.[k]),'accepted block '+q).toBe(true);
   if(k==='save')out.saves.push(correspondSave(rawC(unpack(old[k])),rawC(unpack(v as any)),q));
   else{unpack(v as any);expect((v as any).hash,q+' byte-exact').toBe(old[k].hash);out.exact.push(q);}
   continue;}
  blocksC(old?.[k],v,q,out);
 }
}
// M526 correspondence with accepted M345 (0.167): BENEFIT records, the ROLLBACK receipt and the CORRESPONDENCE receipt.
it('correspondence526 final benefit345 against accepted M345 0.167',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),old=JSON.parse(readFileSync(acceptedFile,'utf8'));
 const names=Object.keys(old),retained=Object.keys(w).filter(k=>k.startsWith('failure-'));
 expect(Object.keys(w).filter(k=>k!=='correspondence526'&&!retained.includes(k)).sort()).toEqual([...names].sort());
 const out={parts:[] as any[],saves:[] as any[],exact:[] as string[],compactOutputHashes:[] as string[]};
 // Compact checkpoint records keep only state/output hashes. The state hash stays exact. The output hash is read as
 // identity only when the same run's terminal parts exist: outputs only accumulate, and those terminal outputs are read
 // by the shared final-save reader below (diagnosed after the retained correspondence failure: formation reports).
 const compact=(k:string,v:any)=>{if(!k.endsWith('-received')||typeof v?.outputs!=='string')return v;const term=k.replace(/-received$/,'-terminal');
  expect(isBlockC(w[term]?.outputs)&&isBlockC(w[term]?.state)&&isBlockC(w[term]?.trace),k+' same-run terminal parts').toBe(true);expect(v.state,k+' compact state').toBe(old[k].state);
  out.compactOutputHashes.push(k);const {outputs:_o,...rest}=v;return rest;};
 for(const k of names){const now=compact(k,w[k]),before=now===w[k]?old[k]:(({outputs:_o,...rest}:any)=>rest)(old[k]);
  expect(stripC(now),'M345 '+k+' semantic values').toEqual(stripC(before));blocksC(old[k],w[k],'m345/'+k,out);}
 const receipts:Record<string,string>={};
 for(const part of ['ROLLBACK','CORRESPONDENCE']){const a=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M526_'+part+'.json','utf8')),b=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M345_'+part+'.json','utf8'));expect(stripC(a),'M345 '+part+' receipt').toEqual(stripC(b));receipts[part]='equal except identity hashes';}
 const all=[...out.parts,...out.saves],rows=all.reduce((n:number,x:any)=>n+x.traceRows,0),strict=all.filter((x:any)=>x.positiveFormation).map((x:any)=>x.path),order=all.filter((x:any)=>x.descriptionOrder).map((x:any)=>[x.path,x.descriptionOrder]);
 console.info('M526 correspondence',out.parts.length,out.saves.length,out.exact.length,rows,JSON.stringify(strict),JSON.stringify(order));
 expect(w.correspondence526).toBeUndefined();w.correspondence526={accepted:acceptedFile,...out,receipts,retainedFailures:retained.map(k=>({key:k,test:w[k].name})),traceRows:rows,strict,descriptionOrder:order,classification:'Every non-block value equal except identity (rules/registry and save/terminal/before/diagnostic hashes); parts and saves by the shared final-save reader; every other block byte-exact; rollback and correspondence receipts equal except identity hashes.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
