/** M317 plan6c8ae49c. Unchanged M191 sources on0.167.
 * Only capture/legacy need version-aware readers; pure original utilities are reused.
 * Original comparison header and complete input bytes are preserved. */
import {expect} from 'vitest';
import * as prior from './assembledDecisionCurrent';
import {outputs} from './assembledAffectCarry';
import {promote} from './assembledSkillCarry';
import {GENERAL_HABIT_RULES,GENERAL_HABIT_REGISTRY} from '../../assembled/model';
import {AuthoritativeState,restoreAuthoritativeState,statePathValue} from '../../substrate/state';
import {prepareCharacterModel,createCharacterRun} from '../../assembled/character';
import {SHARED_AFFECT_APPRAISAL} from '../../assembled/reappraisal';
import {cognitiveRecord as sr} from '../../assembled/codecs';
import {cognitiveRecord as cr} from '../../campaign2/cognitiveCodecs';
import {dataText as txt} from '../../campaign2/canonicalData';
import {snap,through,signedValue,rec,decode,f,items,key,uint,list,set,text,u,signed,q,enc,sid,type Run,type CanonicalValue} from './assembledDecisionReference';
export * from './assembledDecisionReference';
export {outputs};
function receive(b:ReturnType<typeof prior.fixture>){
 const rows=items(decode(b.d.orderedInputs),'list');
 const header=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===116n;
 expect(rows.filter(header).length).toBeLessThanOrEqual(1);
 const events=rows.filter(v=>!header(v)),source={...b,d:{...b.d,orderedInputs:enc(list(events))}};
 const next=promote(source),before=restoreAuthoritativeState(decode(b.d.initialState)).entries(),after=restoreAuthoritativeState(decode(next.d.initialState)).entries();
 const pk=(e:typeof before[number])=>key(statePathValue(e.path));
 for(const e of before)expect(after.find(x=>pk(x)===pk(e))?.value).toEqual(e.value);
 const added=after.filter(e=>!before.some(x=>pk(x)===pk(e)));
 const physical=(e:typeof before[number])=>e.path.rootStateTypeId===455n&&[3n,4n].includes(e.path.fieldId)||e.path.rootStateTypeId===1600n&&e.path.fieldId===1n;
 for(const e of added.filter(e=>!physical(e))){
  expect([e.path.rootStateTypeId,e.path.fieldId]).toEqual([243n,2n]);
  const mapping=rec(e.value,229n);expect([key(sid(1017,'name/alias')),key(sid(1017,'name/visitor'))]).toContain(key(f(mapping,3n)));
 } // Donor symbol knowledge is discarded, never installed in this character.
 const initialState=enc(new AuthoritativeState([...before,...added.filter(physical)]).canonicalValue());
 const old=items(decode(b.s.registry),'list'),slots=items(decode(next.s.registry),'list');
 for(const i of[8,9,29,30,31,32,37,52,53])expect(slots[i]).toEqual(old[i]);
 expect(slots).toHaveLength(63);expect(GENERAL_HABIT_RULES).toBe('rules/assembled-character/0.167-candidate');
 expect(next.d.orderedInputs).toEqual(source.d.orderedInputs);
 return {...next,s:{...next.s,rulesVersion:GENERAL_HABIT_RULES,registrySchemaVersion:GENERAL_HABIT_REGISTRY},d:{...next.d,initialState,orderedInputs:b.d.orderedInputs}};
}
export const fixture=(...args:Parameters<typeof prior.fixture>)=>receive(prior.fixture(...args));
export const significant=(...args:Parameters<typeof prior.significant>)=>receive(prior.significant(...args));
export async function create(b=fixture(),at=10n){const run=await createCharacterRun(await prepareCharacterModel(b.s),b.d);await through(run,at);return {b,run};}
export function capture(run:Run){
 const d=outputs(snap(run).outputs,409n).find(v=>signedValue(f(v,2n))===10n)!;expect(d).toBeDefined();
 const status=rec(f(d,4n),419n);expect(uint(f(status,1n))).toBe(3n);
 const context=rec(f(d,3n),408n),raw=rec(f(context,2n),403n),data=rec(f(status,2n),420n),ns=items(f(context,3n),'list').map(v=>rec(v,407n));
 expect(ns).toHaveLength(2);
 const os=items(decode(snap(run).outputs),'list'),traces=outputs(snap(run).trace,160n);
 const appraisal=os.filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items[0]&&key(v.items[0])===key(text(SHARED_AFFECT_APPRAISAL))).map(v=>items(v,'list')).find(v=>uint(v[1])===10n);
 expect(appraisal).toBeDefined();expect(txt(appraisal![5])).toBe('Known');
 const receiving=traces.find(t=>{const out=f(t,13n);return key(f(t,5n))===key(sid(1036,'seam/assembled-reason-sources'))&&typeof out!=='boolean'&&out.kind==='record'&&out.schema.typeId===403n&&key(f(out,1n))===key(f(raw,1n));})!;
 expect(receiving).toBeDefined();const source=rec(f(receiving,13n),403n);
 expect(source.schema.schemaVersion).toBe(3n);expect(raw.schema.schemaVersion).toBe(4n);
 for(const n of[1n,2n,3n,4n,5n,6n])expect(f(raw,n)).toEqual(f(source,n));
 expect(f(raw,7n)).toEqual(list([]));
 const produced=traces.find(t=>key(f(t,13n))===key(raw));expect(produced).toBeDefined();
 expect(f(produced!,4n)).toEqual(f(receiving,4n));
 expect(receiving).toBeDefined();const input=items(f(receiving,12n),'list'),prior=rec(input[0],403n);
 expect(items(input[2],'list')[0]).toEqual(text('assembled-priority-motive/0.1'));
 const before=items(f(prior,3n),'set').map(v=>rec(v,402n));
 for(const v of items(f(raw,3n),'set')){const s=rec(v,402n),old=before.find(x=>key(f(x,1n))===key(f(s,1n)));expect(old).toBeDefined();expect(f(s,2n)).toEqual(f(old!,2n));if(uint(f(rec(f(s,1n),401n),3n))!==1n)expect(s).toEqual(old);}
 for(const n of ns){expect(n.schema.schemaVersion).toBe(3n);expect(f(n,4n)).toEqual(u(4));expect(f(rec(f(n,2n),406n),1n)).toEqual(q(3,8));expect(uint(f(n,10n))).toBe(0n);}
 const intent=outputs(snap(run).outputs,425n).find(v=>key(f(v,2n))===key(d))!;
 const expression=outputs(snap(run).outputs,426n).find(v=>key(f(v,2n))===key(intent))!;
 expect(intent).toBeDefined();expect(expression).toBeDefined();
 const execution=outputs(snap(run).outputs,433n).find(o=>{const attempt=rec(f(o,2n),432n),plan=rec(f(attempt,2n),431n);return key(f(plan,2n))===key(intent);});
 expect(execution,'actual decision->intent->execution').toBeDefined();
 const trace=traces.find(t=>key(f(t,13n))===key(d))!;expect(trace).toBeDefined();
 const ds=items(f(data,9n),'list').map(v=>rec(v,422n));
 for(const roll of ds){expect(items(f(roll,9n),'list')).toHaveLength(0);expect(f(roll,10n)).toEqual(f(roll,3n));}
 const transcript=ds.map(v=>f(v,5n)),tie=rec(f(data,10n),423n);if(uint(f(tie,1n))===2n)transcript.push(f(tie,3n));
 expect(items(f(trace,14n),'list')).toEqual(transcript);
 return {d,context,raw,data,ns,ds,intent,expression,execution,appraisal,transcript,receiving};
}
export function legacy(context:CanonicalValue){
 const c=rec(context,408n),raw=rec(f(c,2n),403n),nuclei=items(f(c,3n),'list').map(v=>rec(v,407n));
 if(items(f(raw,5n),'set').length)throw Error('M105 nonempty Values');
 if(raw.schema.schemaVersion===4n&&items(f(raw,7n),'list').length)throw Error('M317 nonempty Need');
 const descriptions=items(f(raw,6n),'list');
 for(const d of descriptions)if(key(items(d,'list')[0])!==key(text('primary')))throw Error('M105 nonprimary descriptor');
 expect(set(descriptions.map(d=>items(d,'list')[2]))).toEqual(f(raw,3n));
 const oldRaw=cr(403,[f(raw,1n),f(raw,2n),f(raw,3n),f(raw,4n)]);
 const oldNs=nuclei.map(n=>{
  const roles=rec(f(n,2n),406n);
  if(key(f(roles,5n))!==key(q(0,1))||key(f(n,8n))!==key(signed(0))||uint(f(n,10n))!==0n||key(f(n,9n))!==key(f(n,5n)))throw Error('M105 nonzero receiver extension');
  const oldRoles=cr(406,[f(roles,1n),f(roles,2n),f(roles,3n),f(roles,4n)]);
  return cr(407,[f(n,1n),oldRoles,...[3n,4n,5n,6n,7n].map(i=>f(n,i))]);
 });
 const image=cr(408,[f(c,1n),oldRaw,list(oldNs)]);
 const rebuiltRaw=sr(403,[...Array.from({length:4},(_,i)=>f(rec(oldRaw,403n),BigInt(i+1))),f(raw,5n),f(raw,6n),...(raw.schema.schemaVersion===4n?[f(raw,7n)]:[])],Number(raw.schema.schemaVersion));
 const rebuiltNs=oldNs.map((v,i)=>{const n=rec(v,407n),roles=rec(f(n,2n),406n),original=nuclei[i];return sr(407,[f(n,1n),sr(406,[...[1n,2n,3n,4n].map(k=>f(roles,k)),f(rec(f(original,2n),406n),5n)],2),...[3n,4n,5n,6n,7n].map(k=>f(n,k)),f(original,8n),f(original,9n),f(original,10n)],3);});
 expect(sr(408,[f(c,1n),rebuiltRaw,list(rebuiltNs)])).toEqual(context);
 return {image,oldNs};
}
