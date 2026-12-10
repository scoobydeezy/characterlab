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
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const file='docs/planning/ASSEMBLED_CHARACTER_M407_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
const tag=(v:CanonicalValue,t:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&key(v.items[0])===key(text(t));
const cases=['opposite','oneContrary','noProbeMeaning','reversedProbe','sameContextProbe']as const;
export function fixture(name:typeof cases[number]){
 const b=positive(0),frames=crossContextCases()[name],at=[3n,5n,7n,9n,11n];
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')],i=at.indexOf((a[0]as {value:bigint}).value);if(key(a[2])===key(IDENTITY_CONTEXT)&&i>=0){const source=frames[i],p=[...items(a[3],'list')];p[1]=list([text(ELIGIBILITY),q(i===4?0:source.significance,4),q(source.pressure,4),false]);p[2]=b.contexts[{Custody:0,Disclosure:1,Appointment:2}[source.context]];p[3]=source.meaningAvailable;p[4]=source.accepted;p[5]=source.contrary;a[3]=source.admitted?list(p):list([text(EXPERIMENT),list(p),list([false,true])]);}return list(a);});
 return {...b,interpretation:name,d:{...b.d,orderedInputs:enc(list(rows))}};
}
let active:Awaited<ReturnType<typeof start>>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,...(active?{state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null}:{})});}active=undefined;});

import {appendFormation,FORMATION_REASONS,finalFormationSignals} from '../assembled/formation';
import {readQ,ZERO,ONE,qValue,convolve,expectation,absolute,readDistribution} from '../campaign2/cognitiveMath';
import {UNDERTAKING_MEANING,undertakingMeaning} from '../assembled/undertakingMeaning';
import {sid} from '../assembled/skill';
import {dataRecord as baseRec} from '../campaign2/canonicalData';
import {compileDescribedReasons} from '../assembled/reasons';
import {analyzeOptions} from '../assembled/configurationMath';
const unpack=(v:{deflateBase64:string})=>decode(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));
for(const name of cases)it('identity407 '+name,async()=>{
 const b=fixture(name),x=await start(b);active=x;const rows:unknown[]=[];let previous:CanonicalValue[]=[];
 for(let n=0;n<64;n++){if(!await x.r.settleNextInstant())break;expect(n).toBeLessThan(63);const snap=x.r.snapshot(),state=restoreAuthoritativeState(decode(snap.state)),out=items(decode(snap.outputs),'list'),formed=formationValue(state.read(formationPath(C)).value,1000000n);
 const journal=state.entries().filter(e=>e.path.rootStateTypeId===415n&&e.path.fieldId===2n).flatMap(e=>identityJournal(e.value)).filter(v=>key(qualificationParts(v,1000000n).channel)===key({kind:'typedIdentifier',namespaceId:1041n,payload:text('CommitmentFidelity')}));
 for(let i=0;i<previous.length;i++)expect(key(journal[i])).toBe(key(previous[i]));let fold:CanonicalValue|undefined;
 expect(journal).toHaveLength(formed.entries.length);for(const [i,v]of journal.entries()){const part=qualificationParts(v,1000000n),entry=items(formed.entries[i],'list');expect(part.accepted).toBe(true);expect(key(part.id)).toBe(key(entry[0]));expect(key(part.contribution)).toBe(key(entry[2]));fold=appendFormation(fold,part.id,part.at.value,readQ(part.contribution),Number(uint(entry[3])),1000000n).value;}expect(formationValue(fold,1000000n).P).toEqual(formed.P);previous=journal;
 const decision=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n).at(-1),formation=out.filter(v=>tag(v,FORMATION_REASONS)).at(-1);
 if([3n,5n,7n,9n,11n].includes(snap.clock)){expect(decision).toBeDefined();expect(uint(f(rec(f(rec(decision!,409n),4n),419n),1n))).toBe(3n);const live=out.filter(v=>tag(v,'assembled-body-appraisal/0.1')).at(-1)!;for(const task of [b.task,b.other])expect(items(items(live,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task))).toBe(true);}
 rows.push({at:String(snap.clock),P:formed.P.numerator+'/'+formed.P.denominator,count:formed.entries.length,decision:decision?pack(enc(decision)):null,formation:formation?pack(enc(formation)):null});
 }
 const snap=x.r.snapshot();expect(snap.clock).toBe(101n);expect(x.r.diagnostic()).toBeUndefined();expect(rows).toHaveLength(22);put(name,{pass:true,source:'crossContextIdentityFixtures/'+name,seed:0,rows,journal:pack(enc(list(previous))),input:pack(b.d.orderedInputs),state:pack(snap.state),outputs:pack(snap.outputs),trace:pack(snap.trace),terminalSha256:hash(x.r.save())});
},560000);
it('identity407 captured interpretation gate',()=>{
 const all=JSON.parse(readFileSync(file,'utf8')),base=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M404_EVIDENCE.json','utf8')).seed0,b=positive(),baseState=restoreAuthoritativeState(unpack(base.state)),baseJournal=baseState.entries().filter(e=>e.path.rootStateTypeId===415n&&e.path.fieldId===2n).flatMap(e=>identityJournal(e.value)).filter(v=>key(qualificationParts(v,1000000n).channel)===key({kind:'typedIdentifier',namespaceId:1041n,payload:text('CommitmentFidelity')}));
 const traces=(e:typeof base)=>items(unpack(e.trace),'list').map(v=>rec(v,160n)),at=(t:CanonicalValue)=>key(f(rec(f(rec(t,160n),4n),130n),2n)),probe=(e:typeof base)=>traces(e).find(t=>key(f(t,5n))===key(sid(1036,'seam/assembled-formation'))&&at(t)===key(signed(11))&&items(f(t,13n),'list').length===2)!;
 const ds=items(items(decode(b.s.registry),'list')[0],'set'),definition=(name:string)=>f(baseRec(ds.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n&&key(f(v,1n))===key(sid(1027,'definition/'+name)))!,171n),4n),dice=definition('task-reason-dice'),arb=baseRec(definition('task-arbitration'),440n);
 const analyze=(raw:CanonicalValue)=>{const nuclei=compileDescribedReasons(raw,dice,5,'SourceCoverage',true,true).nuclei,options=items(f(rec(f(rec(raw,403n),2n),398n),3n),'list').map(v=>f(rec(v,397n),1n)).map(candidate=>{let distribution=new Map([[0n,ONE]]),reasonMass=ZERO;for(const n of nuclei.filter(n=>key(f(rec(f(rec(n,407n),1n),404n),1n))===key(candidate))){const d=readDistribution(f(rec(n,407n),7n));distribution=convolve(distribution,d);reasonMass=reasonMass.add(absolute(expectation(d)));}return {key:candidate,distribution,reasonMass};});return analyzeOptions(options,readQ(f(arb,1n)),readQ(f(arb,2n)),5);};
 const bp=probe(base),bd=items(items(f(bp,13n),'list')[1],'list'),summaries:unknown[]=[];
 for(const name of cases){const e=all[name];expect(e.pass).toBe(true);const journal=items(unpack(e.journal),'list'),state=restoreAuthoritativeState(unpack(e.state)),pt=probe(e),pi=items(f(pt,12n),'list'),po=items(f(pt,13n),'list'),expected=finalFormationSignals(pi[0],pi[1],true,1000000n);expect(key(po[0])).toBe(key(expected.output));expect(key(po[1])).toBe(key(expected.report));
 for(const t of traces(e).filter(t=>key(f(t,5n))===key(sid(1036,'seam/assembled-undertaking-meaning')))){const input=items(f(t,12n),'list'),output=items(f(t,13n),'list'),want=undertakingMeaning(input[0],input[1],b.definitions);expect(key(output[0])).toBe(key(want.output));for(const [n,v]of rec(input[0],403n).fields)if(n!==4n)expect(key(f(rec(output[0],403n),n))).toBe(key(v));}
 const prior=formationValue(pi[1],1000000n),directions=items(items(po[1],'list')[3],'list');
 if(['noProbeMeaning','reversedProbe','sameContextProbe'].includes(name)){expect(key(list(journal))).toBe(key(list(baseJournal)));expect(key(state.read(formationPath(C)).value!)).toBe(key(baseState.read(formationPath(C)).value!));expect(prior.entries).toHaveLength(4);for(const row of e.rows.filter((r:{at:string})=>BigInt(r.at)<11n))expect(row.decision?.sha256).toBe(base.rows.find((r:{at:string})=>r.at===row.at).decision?.sha256);
 if(name==='noProbeMeaning')for(const d of directions){expect(readQ(items(d,'list')[1])).toEqual(ZERO);expect(readQ(items(d,'list')[2])).toEqual(ZERO);}
 if(name==='reversedProbe'){const bm=f(rec(items(f(bp,12n),'list')[0],403n),4n)as Extract<CanonicalValue,{kind:'map'}>,m=f(rec(pi[0],403n),4n)as Extract<CanonicalValue,{kind:'map'}>;for(const [candidate,value]of m.entries)expect(readQ(value).add(readQ(bm.entries.find(([k])=>key(k)===key(candidate))![1]))).toEqual(ONE);for(const d of directions){const a=items(d,'list'),attend=key(f(rec(a[0],395n),2n))===key(sid(1027,'definition/undertaking-attend')),alignment=attend?readQ(q(-2,3)):ZERO;expect(readQ(a[1])).toEqual(alignment);expect(readQ(a[2])).toEqual(prior.P.multiply(alignment));}}
 }else if(name==='oneContrary'){for(let i=0;i<3;i++)expect(key(journal[i])).toBe(key(baseJournal[i]));}else{expect(readQ(qualificationParts(journal[0],1000000n).contribution).add(readQ(qualificationParts(baseJournal[0],1000000n).contribution))).toEqual(ZERO);const pick=(v:CanonicalValue)=>f(rec(f(rec(f(rec(v,409n),4n),419n),2n),420n),1n);expect(key(pick(unpack(e.rows.find((r:{at:string})=>r.at==='3').decision)))).toBe(key(pick(unpack(base.rows.find((r:{at:string})=>r.at==='3').decision))));}
 const actual=rec(f(rec(f(rec(unpack(e.rows.find((r:{at:string})=>r.at==='11').decision),409n),4n),419n),2n),420n),withHistory=analyze(po[0]),withoutHistory=analyze(pi[0]),probability=(a:ReturnType<typeof analyze>)=>list(a.probabilities.map(v=>list([v.key,qValue(v.probability)])));
 expect(key(list(items(f(actual,2n),'list').map(v=>list([f(rec(v,421n),1n),f(rec(v,421n),2n)]))))).toBe(key(probability(withHistory)));
 if(name==='noProbeMeaning')expect(key(probability(withHistory))).toBe(key(probability(withoutHistory)));
 summaries.push({name,withHistory:pack(enc(probability(withHistory))),withoutHistory:pack(enc(probability(withoutHistory))),modes:[withHistory.mode,withoutHistory.mode],priorP:prior.P.numerator+'/'+prior.P.denominator,history:prior.entries.length,probeFormation:pack(enc(po[1])),probeDecision:e.rows.find((r:{at:string})=>r.at==='11').decision});
 }
 put('interpretationGate',{pass:true,comparisons:summaries,immutableEarlierQualifications:true,actualReceiving:true});
});
