/** M545 final Family12.12 package5: M406's undertaking exclusions on final0.186. Generated (gen545) from
 * assembledUndertakingExclusions.test.ts: the exact M406 fixture (rules0.181) passes through receiveFinalFormation;
 * every assertion unchanged; evidence to M545; prefix identity406 -> final545. */
import {receiveFinalFormation} from './fixtures/assembledFormationFinal';
import {correspondSameFormation} from './fixtures/sameFormationCorrespondence';
import {UNDERTAKING_RULES} from '../assembled/model';
import {it,expect,afterEach} from 'vitest';
import {fixture as positive,start} from './fixtures/assembledUndertakingMeaning';
import {crossContextCases} from './crossContextIdentityFixtures';
import {rec,f,uint,items,key,decode,enc,list,text,signed,q,C,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {IDENTITY_CONTEXT,ELIGIBILITY,EXPERIMENT,CHANNELS,qualificationChannels,qualificationParts,identityJournal} from '../assembled/identityEligibility';
import {formationPath,formationValue} from '../assembled/formation';
import {selfPath,selfBelief} from '../assembled/selfBelief';
import {restoreAuthoritativeState} from '../substrate/state';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const file='docs/planning/ASSEMBLED_CHARACTER_M545_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
const tag=(v:CanonicalValue,t:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&key(v.items[0])===key(text(t));
const cases=['trivial','partial','pressured','withheld','absentMeaning','unaccepted']as const;
function exclusionFixture(name:typeof cases[number]){
 const b=positive(0),frames=crossContextCases()[name],at=[3n,5n,7n,9n,11n];
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')],i=at.indexOf((a[0]as {value:bigint}).value);if(key(a[2])===key(IDENTITY_CONTEXT)&&i>=0){const source=frames[i],p=[...items(a[3],'list')];p[1]=list([text(ELIGIBILITY),q(i===4?0:source.significance,4),q(source.pressure,4),false]);p[2]=b.contexts[{Custody:0,Disclosure:1,Appointment:2}[source.context]];p[3]=source.meaningAvailable;p[4]=source.accepted;p[5]=source.contrary;a[3]=source.admitted?list(p):list([text(EXPERIMENT),list(p),list([false,true])]);}return list(a);});
 return {...b,exclusion:name,d:{...b.d,orderedInputs:enc(list(rows))}};
}
export function fixture(name:typeof cases[number]){return receiveFinalFormation(exclusionFixture(name),UNDERTAKING_RULES);}
let active:Awaited<ReturnType<typeof start>>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,...(active?{state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null}:{})});}active=undefined;});
for(const name of cases)it('final545 '+name,async()=>{
 const b=fixture(name),x=await start(b);active=x;const rows:unknown[]=[];
 const expected={trivial:'Insignificant',partial:'Insignificant',pressured:'Constrained',withheld:'ExperimentWithheld',absentMeaning:'NoEligibleChannel',unaccepted:'NoEligibleChannel'}[name];
 for(let n=0;n<64;n++){if(!await x.r.settleNextInstant())break;expect(n).toBeLessThan(63);const snap=x.r.snapshot(),state=restoreAuthoritativeState(decode(snap.state)),out=items(decode(snap.outputs),'list'),formed=formationValue(state.read(formationPath(C)).value,1000000n);
 expect(formed.entries).toHaveLength(0);expect(formed.P.numerator).toBe(0n);for(const holder of [C,...b.holders]){const v=selfBelief(state.read(selfPath(C,holder)).value,C,1000000n,holder);expect(v.history).toHaveLength(0);expect(v.mean).toBeUndefined();}
 const commitmentJournals=state.entries().filter(e=>e.path.rootStateTypeId===415n&&e.path.fieldId===2n).flatMap(e=>identityJournal(e.value)).filter(v=>key(qualificationParts(v,1000000n).channel)===key({kind:'typedIdentifier',namespaceId:1041n,payload:text('CommitmentFidelity')}));expect(commitmentJournals).toHaveLength(0);
 let status:string|undefined;
 if([3n,5n,7n,9n,11n].includes(snap.clock)){const decision=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n).at(-1)!;expect(uint(f(rec(f(rec(decision,409n),4n),419n),1n))).toBe(3n);const live=out.filter(v=>tag(v,'assembled-body-appraisal/0.1')).at(-1)!;for(const task of [b.task,b.other])expect(items(items(live,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task))).toBe(true);
 const bundle=out.filter(v=>tag(v,CHANNELS)).at(-1)!,qual=qualificationParts(bundle,1000000n),r=items(qualificationChannels(bundle)[0],'list');expect(qual.at.value).toBe(snap.clock);expect(qual.accepted).toBe(false);status=(r[3]as {value:string}).value;expect(status).toBe(snap.clock===11n?'Insignificant':expected);
 }
 rows.push({at:String(snap.clock),status:status??null,zeroDisposition:true,unknownSelfAndObservers:true});
 }
 const snap=x.r.snapshot();expect(snap.clock).toBe(101n);expect(x.r.diagnostic()).toBeUndefined();expect(rows).toHaveLength(22);put(name,{pass:true,source:'crossContextIdentityFixtures/'+name,seed:0,expectedAcquisitionStatus:expected,rows,input:pack(b.d.orderedInputs),state:pack(snap.state),outputs:pack(snap.outputs),trace:pack(snap.trace),terminalSha256:hash(x.r.save())});
},560000);
it('final545 layout',()=>{for(const name of cases){const x=fixture(name);expect(x.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');expect(x.s.registry).toEqual(exclusionFixture(name).s.registry);expect(x.exclusion).toBe(name);}});
/* correspondence545: all six accepted M406 records by the shared same-version reader (M406 already ran final formation
 * at0.181); retained failure- records listed; candidate header final0.186. */
it('correspondence545 final exclusions against accepted M406',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),acc='docs/planning/ASSEMBLED_CHARACTER_M406_EVIDENCE.json',old=JSON.parse(readFileSync(acc,'utf8')),header=['candidate','production'];
 const retained=Object.keys(w).filter(k=>k.startsWith('failure-')),names=Object.keys(old).filter(k=>!k.startsWith('failure-'));
 expect(Object.keys(w).filter(k=>!header.includes(k)&&!retained.includes(k)&&k!=='correspondence545').sort()).toEqual([...names].sort());
 const r=correspondSameFormation(old,w,names,'m406');
 console.info('M545 correspondence',r.records,r.blocksByteExact,r.saves.length,r.traceRows,r.terminalSaveHashDiffersStateExact.length);
 expect(w.correspondence545).toBeUndefined();w.candidate='0.186';w.production='063bdd72';
 w.correspondence545={accepted:acc,historicalFailedExcluded:Object.keys(old).filter(k=>k.startsWith('failure-')),...r,retainedFailures:retained,classification:'Every accepted M406 record has the same name and every value equal; state, outputs, input and every other block byte-exact; each trace by the same-version reader (accepted M406 already ran final formation0.181); a terminal save hash differs only with the same record state byte-exact; candidate header final0.186.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
