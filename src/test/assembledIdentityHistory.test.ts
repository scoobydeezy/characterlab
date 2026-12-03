import {it,expect,afterEach} from 'vitest';
import {fixture as prior} from './assembledObserverIdentity.test';
import {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {SELF_CONTEXT,SELF_MOTIVE,selfPath,selfBelief} from '../assembled/selfBelief';
import {IDENTITY_CONTEXT,ELIGIBILITY,identityJournal,qualificationParts} from '../assembled/identityEligibility';
import {formationPath,formationValue,appendFormation,FORMATION_REASONS} from '../assembled/formation';
import {restoreAuthoritativeState} from '../substrate/state';
import {restorePreparedCharacterRun} from '../assembled/character';
import {readQ,ZERO} from '../campaign2/cognitiveMath';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const file='docs/planning/ASSEMBLED_CHARACTER_M401_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')}),unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
const tag=(v:CanonicalValue,t:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&key(v.items[0])===key(text(t));
export function fixture(seed=0){
 const b=prior(),old=items(decode(b.d.orderedInputs),'list'),template=old.filter(v=>(items(v,'list')[0]as {value:bigint}).value===3n),rows=old.filter(v=>(items(v,'list')[0]as {value:bigint}).value<3n);
 for(let at=3;at<=8;at++)for(const v of template){const a=[...items(v,'list')];a[0]=signed(at);rows.push(list(a));}
 const prepared=rows.map(v=>{const a=[...items(v,'list')],at=(a[0]as {value:bigint}).value;if(key(a[2])===key(IDENTITY_CONTEXT))a[3]=list([text(ELIGIBILITY),q(at<8n?1:0,1),q(0,1),false]);if(key(a[2])===key(SELF_CONTEXT))a[3]=list([text(SELF_MOTIVE),true,signed(1),false,list(b.holders.map(h=>list([h,text('Actual'),signed(1)])))]);return list(a);});
 return {...b,d:{...b.d,runSeed:new Uint8Array(32).fill(seed),orderedInputs:enc(list(prepared))}};
}
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:Pick<X,'r'>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null});}active=undefined;});
for(let seed=0;seed<8;seed++)it('identity401 history '+seed,async()=>{
 const x=await start(fixture(seed));active=x;let previous:CanonicalValue[]=[],priorP=ZERO,priorMean:ReturnType<typeof selfBelief>['mean'];const rows:unknown[]=[];
 for(let n=0;n<40;n++){
  const more=await x.r.settleNextInstant();if(!more)break;expect(n).toBeLessThan(39);
  const snap=x.r.snapshot(),state=restoreAuthoritativeState(decode(snap.state)),formed=formationValue(state.read(formationPath(C)).value,1000000n),b=selfBelief(state.read(selfPath(C)).value,C,1000000n),out=items(decode(snap.outputs),'list'),journals=state.entries().filter(e=>e.path.rootStateTypeId===415n&&e.path.fieldId===2n).map(e=>identityJournal(e.value));
  const journal=journals.find(j=>j.length&&key(qualificationParts(j[0],1000000n).channel)===key({kind:'typedIdentifier',namespaceId:1041n,payload:text('CommitmentFidelity')}))??[];
  expect(journal.length).toBe(formed.entries.length);for(let i=0;i<previous.length;i++)expect(key(journal[i])).toBe(key(previous[i]));
  let fold:CanonicalValue|undefined;for(const [i,v]of journal.entries()){const qual=qualificationParts(v,1000000n),entry=items(formed.entries[i],'list');expect(qual.accepted).toBe(true);expect(key(qual.id)).toBe(key(entry[0]));expect(key(qual.contribution)).toBe(key(entry[2]));fold=appendFormation(fold,qual.id,qual.at.value,readQ(qual.contribution),Number(uint(entry[3])),1000000n).value;}
  expect(key(list(formationValue(fold,1000000n).entries))).toBe(key(list(formed.entries)));expect(formationValue(fold,1000000n).P).toEqual(formed.P);
  expect(b.history).toHaveLength(journal.length);expect(b.mean?.numerator===undefined?undefined:b.mean).toEqual(journal.length?readQ(q(journal.reduce((sum,v)=>sum+(readQ(qualificationParts(v,1000000n).contribution).numerator>0n?1:-1),0),journal.length)):undefined);
  const app=out.filter(v=>tag(v,'assembled-self-belief/0.1/appraisal')&&key(items(v,'list')[1])===key(C)).at(-1)!;expect(key(items(app,'list')[4])).toBe(key(priorMean?q(priorMean.numerator,priorMean.denominator):list([])));
  const report=out.filter(v=>tag(v,FORMATION_REASONS)).at(-1);if(report)expect(readQ(items(report,'list')[1])).toEqual(priorP);
  const decision=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n).at(-1)!;
  if(snap.clock>=2n){expect(uint(f(rec(f(rec(decision,409n),4n),419n),1n))).toBe(3n);const live=out.filter(v=>tag(v,'assembled-body-appraisal/0.1')).at(-1)!;for(const task of [x.b.task,x.b.other])expect(items(items(live,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task))).toBe(true);}
  rows.push({at:String(snap.clock),priorP:priorP.numerator+'/'+priorP.denominator,P:formed.P.numerator+'/'+formed.P.denominator,mean:b.mean?b.mean.numerator+'/'+b.mean.denominator:null,count:b.history.length,report:report?pack(enc(report)):null,decision:pack(enc(decision))});
  previous=journal;priorP=formed.P;priorMean=b.mean;
 }
 const snap=x.r.snapshot(),state=restoreAuthoritativeState(decode(snap.state)),b=selfBelief(state.read(selfPath(C)).value,C,1000000n);
 expect(snap.clock).toBe(8n);expect(b.history.length).toBeGreaterThan(0);expect(x.r.diagnostic()).toBeUndefined();
 put('seed'+seed,{pass:true,seed,rows,history:pack(enc(list(b.history))),journal:pack(enc(list(previous))),state:pack(snap.state),outputs:pack(snap.outputs),terminal:seed===0?pack(x.r.save()):{sha256:hash(x.r.save())}});
},560000);
it('identity401 persistence and reversal gate',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),persistence:unknown[]=[],reversals:unknown[]=[];
 for(let seed=0;seed<8;seed++){const run=e['seed'+seed];expect(run.pass).toBe(true);const h=items(decode(unpack(run.history)),'list');let sum=0;for(let i=0;i<h.length;i++){const p=Number((items(h[i],'list')[5]as {value:bigint}).value),next=sum+p;if(sum*p<0&&next*sum>0)persistence.push({seed,ticket:String(uint(items(h[i],'list')[4])),before:sum+'/'+i,after:next+'/'+(i+1),latest:p});sum=next;}
 let first=0;for(const row of run.rows){const value=Number(row.P.split('/')[0]);if(first&&value*first<0)reversals.push({seed,at:row.at,P:row.P});if(value&&!first)first=value;}
 }
 expect(persistence.length,'one contrary act retains established self-belief').toBeGreaterThan(0);expect(reversals.length,'later actual biography reverses disposition').toBeGreaterThan(0);
 put('historyGate',{pass:true,persistence,reversals,allEightFixedSeeds:true,actualPriorAppraisalAndFormationConsumption:true});
});
it('identity401 exact continuation',async()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),x=await start(fixture());active=x;let restored:typeof x.r|undefined,steps=0;
 for(let n=0;n<40;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));steps++;}if(!more)break;expect(n).toBeLessThan(39);if(x.r.snapshot().clock===3n)restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));}
 expect(hash(x.r.save())).toBe(e.seed0.terminal.sha256);expect(steps).toBeGreaterThan(0);put('preservation',{pass:true,repeat:true,steps});
},560000);
