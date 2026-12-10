/** M547 final Family12.12 package7: M408's seven domain cases on final0.186 and the M409 domain gate over final
 * records only. Generated (gen547) from assembledUndertakingDomains.test.ts with continuation pinned false (the M408
 * branch): fixtures (rules0.181) through receiveFinalFormation; every assertion unchanged; evidence to M547; prefix
 * identity408 -> final547; the gate reads the merged M547 and committed M546 records (plumbing only). */
import {receiveFinalFormation} from './fixtures/assembledFormationFinal';
import {correspondSameFormation} from './fixtures/sameFormationCorrespondence';
import {UNDERTAKING_RULES} from '../assembled/model';
import {it,expect,afterEach} from 'vitest';
import {fixture as positive,start} from './fixtures/assembledUndertakingMeaning';
import {fixture as ordinary} from './fixtures/assembledOrdinaryAppointment';
import {crossContextCases} from './crossContextIdentityFixtures';
import {rec,f,uint,items,key,decode,enc,list,text,signed,q,C,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {IDENTITY_CONTEXT,ELIGIBILITY,EXPERIMENT,CHANNELS,qualificationChannels,qualificationParts,identityJournal} from '../assembled/identityEligibility';
import {formationPath,formationValue} from '../assembled/formation';
import {selfPath,selfBelief} from '../assembled/selfBelief';
import {restoreAuthoritativeState} from '../substrate/state';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const continuation=false as boolean;
const prefix='final547';
const file='docs/planning/ASSEMBLED_CHARACTER_M547_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
const tag=(v:CanonicalValue,t:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&key(v.items[0])===key(text(t));

import {domainCases} from './crossContextDomainsFixtures';
import {SOCIAL_SOURCE,personPath,personHistory} from '../assembled/social';
import {COMM_SOURCE,FROZEN,SIGNAL,knowledgePath,history,communicationClaim} from '../assembled/communication';
import {itemPath} from '../assembled/itemWorld';
import {PRIORITY_DISPLAY,PRIORITY_MOTIVE} from '../assembled/priority';
import {DISPLAY,STRATEGY} from '../assembled/strategy';
import {sid} from '../assembled/skill';
import {PROTOCOL_PERMISSION,PROTOCOL_PERMISSION_SOURCE} from '../assembled/protocolPermission';
import {set} from '../substrate/canonicalEncoding';
import {u} from './fixtures/assembledAttributedKnowledge';
const cases=['hidden','failedDelivery','deniedExecution','correctDisplay','noPrivateEvidence','noRecipients','otherRecipient','attendance','attendanceDenied']as const;
function domainFixture(name:typeof cases[number]){
 const b=continuation&&name.startsWith('attendance')?ordinary():positive(),source=name.startsWith('attendance')||name==='correctDisplay'?domainCases().main:domainCases()[name],data=source.sources[0],rows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')],at=(a[0]as {value:bigint}).value;
 if(key(a[2])===key(SOCIAL_SOURCE)){const p=[...items(a[3],'list')],k=[...items(p[1],'list')];k[1]=data.truth;if(!(continuation&&name==='hidden')){k[3]=u(name==='correctDisplay'?3:4);k[5]=data.speakerAccess;}p[1]=list(k);a[3]=list(p);}
 if(continuation&&name.startsWith('attendance')&&at===11n&&key(a[2])===key(PRIORITY_DISPLAY)){const p=items(a[3],'list');a[3]=list([p[0],list([...items(p[1],'list').filter(v=>key(items(v,'list')[0])!==key(b.third)),list([b.third,list([]),true,list([q(1,1)]),true])])]);}
 if(key(a[2])===key(COMM_SOURCE)&&!(continuation&&name==='hidden')){const p=[...items(a[3],'list')];p[1]=data.transport;p[2]=data.accessA;p[3]=data.accessB;a[3]=list(p);}

 return list(a);});
 expect(rows.some(v=>key(items(v,'list')[2])===key(SOCIAL_SOURCE))).toBe(true);
 for(const at of name==='deniedExecution'?[1,2,3,5,7,9,11]:name.startsWith('attendance')?[11]:[])rows.push(list([signed(at),u(100),PROTOCOL_PERMISSION_SOURCE,list([text(PROTOCOL_PERMISSION),C,set(b.actions.map(action=>list([action,name==='attendance'])))]),list([])]));
 if(name.startsWith('attendance')){const reportAt=continuation?10:11,receipt=list([text(STRATEGY),list([b.task,b.other].flatMap(task=>[0,1].map(route=>list([task,u(route),u(3+route),false,u(reportAt),u(20),true]))))]);const i=rows.findIndex(v=>(items(v,'list')[0]as {value:bigint}).value===BigInt(reportAt)&&key(items(v,'list')[2])===key(DISPLAY));if(i>=0){const a=[...items(rows[i],'list')],old=items(a[3],'list');a[3]=list([old[0],list([...items(old[1],'list').filter(v=>![b.task,b.other].some(t=>key(t)===key(items(v,'list')[0]))),...items(items(receipt,'list')[1],'list')])]);rows[i]=list(a);}else rows.push(list([signed(reportAt),u(30),DISPLAY,receipt,list([])]));}
 return {...b,domainCase:name,d:{...b.d,orderedInputs:enc(list(rows))}};
}
function fixture(name:typeof cases[number]){return receiveFinalFormation(domainFixture(name),UNDERTAKING_RULES);}
const unpack=(v:{deflateBase64:string})=>decode(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));
let active:Awaited<ReturnType<typeof start>>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,...(active?{input:pack(active.b.d.orderedInputs),trace:pack(active.r.snapshot().trace),state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null}:{})});}active=undefined;});
for(const name of (continuation?cases.filter(n=>n.startsWith('attendance')||n==='hidden'):cases))it(prefix+' '+name,async()=>{
 const b=fixture(name);if(continuation&&name==='hidden'){const original=items(decode(positive().d.orderedInputs),'list'),changed=items(decode(b.d.orderedInputs),'list');expect(changed).toHaveLength(original.length);for(let i=0;i<original.length;i++){const expected=[...items(original[i],'list')];if(key(expected[2])===key(SOCIAL_SOURCE)){const p=[...items(expected[3],'list')],social=[...items(p[1],'list')];social[1]=false;p[1]=list(social);expected[3]=list(p);}expect(key(changed[i])).toBe(key(list(expected)));}}const x=await start(b);active=x;const rows:unknown[]=[];
 for(let n=0;n<64;n++){if(!await x.r.settleNextInstant())break;expect(n).toBeLessThan(63);const snap=x.r.snapshot(),state=restoreAuthoritativeState(decode(snap.state)),out=items(decode(snap.outputs),'list'),decision=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n).at(-1);
 if([3n,5n,7n,9n,11n].includes(snap.clock)){expect(uint(f(rec(f(rec(decision!,409n),4n),419n),1n))).toBe(3n);const live=out.filter(v=>tag(v,'assembled-body-appraisal/0.1')).at(-1)!,tasks=name.startsWith('attendance')&&snap.clock===11n?[b.third]:[b.task,b.other];for(const task of tasks)expect(items(items(live,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task))).toBe(true);}
 if(continuation&&name.startsWith('attendance')&&snap.clock===11n){const motive=out.filter(v=>tag(v,PRIORITY_MOTIVE)).at(-1)!;const operand=items(items(items(motive,'list')[2],'list').find(v=>key(items(v,'list')[0])===key(b.third))!,'list');expect(key(operand[3])).toBe(key(q(1,1)));const finalMotive=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===394n).at(-1)!;expect(items(f(rec(finalMotive,394n),3n),'list').some(v=>key(f(rec(v,393n),1n))===key(b.third)&&key(f(rec(v,393n),2n))===key(q(1,1)))).toBe(true);const reasons=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===408n).at(-1)!;expect(items(f(rec(reasons,408n),3n),'list').length).toBeGreaterThan(0);const report=out.filter(v=>tag(v,'assembled-strategy-evaluation/0.1')).at(-1)!;expect(report).toBeDefined();for(const task of [b.task,b.other]){const row=items(items(items(report,'list')[3],'list').find(v=>key(items(v,'list')[0])===key(task))!,'list');expect(uint(row[1])).toBe(2n);for(const availability of items(row[2],'list'))expect(key(items(availability,'list')[0])).toBe(key(text('KnownUnavailable')));}}
 const parcel=state.read(itemPath(b.parcel)).value!,carrier=state.read(itemPath(b.carrier)).value!,own=(()=>{const h=personHistory(state.read(personPath(C,b.target)).value);return h.length?items(h.at(-1)!,'list')[6]:list([]);})(),received=b.holders.map(h=>history(state.read(knowledgePath(h)).value));
 if(name==='deniedExecution')for(const location of [parcel,carrier])expect(key(location)).toBe(key(b.origin));
 if(['failedDelivery','deniedExecution','noRecipients','noPrivateEvidence'].includes(name))for(const h of received)expect(h).toHaveLength(0);
 if(name==='otherRecipient')expect(received[0]).toHaveLength(0);else expect(received[1]).toHaveLength(0);
 if(name==='correctDisplay')expect(key(own)).toBe(key(list([true])));if(name==='noPrivateEvidence')expect(key(own)).toBe(key(list([])));
 rows.push({at:String(snap.clock),decision:decision?pack(enc(decision)):null,parcel:pack(enc(parcel)),carrier:pack(enc(carrier)),own:pack(enc(own)),recipientCounts:received.map(h=>h.length)});
 }
 const snap=x.r.snapshot(),state=restoreAuthoritativeState(decode(snap.state)),out=items(decode(snap.outputs),'list'),claims=out.filter(v=>tag(v,FROZEN)).map(v=>items(v,'list'));
 for(const c of claims){const sample=items(c[4],'list');if(sample.length&&!(continuation&&name==='hidden'))expect(sample).toEqual([name==='correctDisplay']);if(name==='noPrivateEvidence')expect(sample).toHaveLength(0);}
 if(name==='otherRecipient')expect(history(state.read(knowledgePath(b.holders[1])).value).length).toBeGreaterThan(0);
 if(name.startsWith('attendance')){const row=rows.find(v=>(v as {at:string}).at==='11')as {decision:{deflateBase64:string}},decision=rec(f(rec(f(rec(unpack(row.decision),409n),4n),419n),2n),420n);expect(key(f(rec(f(decision,1n),395n),2n))).toBe(key(sid(1027,'definition/undertaking-attend')));expect(key(state.read(itemPath(b.carrier)).value!)).toBe(key(name==='attendance'?b.meeting:b.origin));}
 expect(snap.clock).toBe(101n);expect(rows).toHaveLength(22);expect(x.r.diagnostic()).toBeUndefined();put(name,{pass:true,seed:0,source:name.startsWith('attendance')?'ordinary plan availability execution control':'crossContextDomainsFixtures/'+name,rows,input:pack(b.d.orderedInputs),state:pack(snap.state),outputs:pack(snap.outputs),trace:pack(snap.trace),terminalSha256:hash(x.r.save())});
},560000);
it(prefix+' captured privacy and execution gate',()=>{
 const all={...JSON.parse(readFileSync(file,'utf8')),...JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M546_EVIDENCE.json','utf8'))},base=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M404_EVIDENCE.json','utf8')).seed0,b=positive();for(const name of cases)expect(all[name].pass).toBe(true);
 expect(all.hidden.state.sha256).toBe(base.state.sha256);expect(key(list(items(unpack(all.hidden.outputs),'list').filter(v=>tag(v,FROZEN))))).toBe(key(list(items(unpack(base.outputs),'list').filter(v=>tag(v,FROZEN)))));for(const row of all.hidden.rows)expect(row.decision?.sha256).toBe(base.rows.find((r:{at:string})=>r.at===row.at).decision?.sha256);
 const a=all.attendance,z=all.attendanceDenied;for(const row of a.rows.filter((r:{at:string})=>BigInt(r.at)<=11n))expect(row.decision?.sha256).toBe(z.rows.find((r:{at:string})=>r.at===row.at).decision?.sha256);
 for(const name of cases){const e=all[name],out=items(unpack(e.outputs),'list'),state=restoreAuthoritativeState(unpack(e.state)),signals=out.filter(v=>tag(v,SIGNAL)).map(v=>items(v,'list')),expressions=out.filter(v=>tag(v,FROZEN)).map(v=>items(v,'list'));
 for(const s of signals){const ex=expressions.find(x=>key(x[1])===key(s[1]))!;expect(key(s[2])).toBe(key(ex[2]));if(s[5]===true){expect(s[4]).toBe(true);expect(key(s[6])).toBe(key(ex[4]));}if(['failedDelivery','deniedExecution','noPrivateEvidence'].includes(name))expect(s[5]).toBe(false);}
 for(const holder of b.holders)for(const observation of history(state.read(knowledgePath(holder)).value)){const o=items(observation,'list'),signal=signals.find(s=>key(s[1])===key(o[2]))!;expect(signal[5]).toBe(true);expect(key(o[1])).toBe(key(holder));expect(key(o[3])).toBe(key(signal[6]));}
 }
 put('domainGate',{pass:true,hiddenTruthPreservesStateAndChoices:true,attendanceSameDecisionDifferentPhysicalOutcome:true,claimsBindActualExpressionAndReceivedEvidence:true,sourceScope:'controlled normal perception; autonomous partners deferred'});
});
const legacy=['hidden','failedDelivery','deniedExecution','correctDisplay','noPrivateEvidence','noRecipients','otherRecipient']as const;
it('final547 layout',()=>{for(const name of legacy){const x=fixture(name);expect(x.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');expect(x.s.registry).toEqual(domainFixture(name).s.registry);expect(x.domainCase).toBe(name);}});
/* correspondence547: M408's seven accepted records (historical failure- records excluded) by the shared same-version
 * reader; the all-final domainGate equals M409's accepted domainGate; candidate header final0.186. */
it('correspondence547 final domain cases against accepted M408 and gate against M409',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),acc='docs/planning/ASSEMBLED_CHARACTER_M408_EVIDENCE.json',old=JSON.parse(readFileSync(acc,'utf8')),header=['candidate','production'];
 const retained=Object.keys(w).filter(k=>k.startsWith('failure-')),names=Object.keys(old).filter(k=>!k.startsWith('failure-'));
 expect([...names].sort()).toEqual([...legacy].sort());
 expect(Object.keys(w).filter(k=>!header.includes(k)&&!retained.includes(k)&&k!=='correspondence547').sort()).toEqual([...names,'domainGate'].sort());
 const r=correspondSameFormation(old,w,names,'m408'),gate=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M409_EVIDENCE.json','utf8')).domainGate;
 expect(w.domainGate).toEqual(gate);
 console.info('M547 correspondence',r.records,r.blocksByteExact,r.saves.length,r.traceRows,r.terminalSaveHashDiffersStateExact.length);
 expect(w.correspondence547).toBeUndefined();w.candidate='0.186';w.production='063bdd72';
 w.correspondence547={accepted:acc,historicalFailedExcluded:Object.keys(old).filter(k=>k.startsWith('failure-')),...r,domainGateEqualsM409:true,retainedFailures:retained,classification:'Every accepted M408 record has the same name and every value equal; every non-trace block byte-exact; each trace by the same-version reader (accepted M408 already ran final formation0.181); a terminal save hash differs only with the same record state byte-exact; the domain gate over final M546/M547 records equals M409 domainGate; candidate header final0.186.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
