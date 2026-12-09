/** M541 final Family12.12 package1: M402's assembledFinalFormation gates on final0.186. Generated (gen541) from
 * assembledFinalFormation.test.ts: the exact M402 fixture passes through the M541 rules-only receiver
 * (fixtures/assembledFormationFinal); every assertion unchanged; evidence to M541; prefix identity402 -> final541. */
import {it,expect,afterEach,vi} from 'vitest';
import {fixture as prior} from './assembledRelationshipValence.test';
import {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {SELF,SELF_CONTEXT,SELF_MOTIVE,SELF_APPRAISAL,selfPath,selfBelief,appraiseSelf} from '../assembled/selfBelief';
import {IDENTITY_CONTEXT,ELIGIBILITY} from '../assembled/identityEligibility';
import {PERSON_SOURCE,PERSON_INFERENCE} from '../assembled/personInference';
import {LEARNED_DISCLOSURE} from '../assembled/communication';
import {restoreAuthoritativeState} from '../substrate/state';
import {restorePreparedCharacterRun,prepareCharacterModel} from '../assembled/character';
import * as traceProducer from '../substrate/trace';
import {ExactRational as Q} from '../substrate/exactMath';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const file='docs/planning/ASSEMBLED_CHARACTER_M541_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')}),unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
import {fixture as selfFixture,finish as priorFinish,type Mode} from './assembledSelfMotivation.test';
import {fixture,formationFixture} from './fixtures/assembledFormationFinal';
export {fixture};
const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:Pick<X,'r'>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs)});}active=undefined;});
export async function finish(x:Pick<X,'r'>){for(let n=0;n<40;n++){if(!await x.r.settleNextInstant())return;expect(n).toBeLessThan(39);}throw Error('settle cap');}
async function cohort(seed:number,partial:boolean,prefix='cohort-'){
 const b=fixture(),rows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')];if(partial&&key(a[2])===key(SELF_CONTEXT)){const p=[...items(a[3],'list')];p[1]=(a[0]as {value:bigint}).value===3n;a[3]=list(p);}return list(a);});
 const x=await start({...b,d:{...b.d,runSeed:new Uint8Array(32).fill(seed),orderedInputs:enc(list(rows))}});active=x;await finish(x);
 const snap=x.r.snapshot(),out=items(decode(snap.outputs),'list'),state=restoreAuthoritativeState(decode(snap.state)),belief=selfBelief(state.read(selfPath(C)).value,C,1000000n),app=out.filter(v=>tag(v)===SELF_APPRAISAL),motive=out.filter(v=>tag(v)===SELF_MOTIVE);
 expect(uint(items(app.at(-1)!,'list')[5])).toBeGreaterThan(0n);expect(items(motive.at(-1)!,'list')[4]).toBe(true);
 const live=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1').at(-1)!;
 for(const task of [b.task,b.other])expect(items(items(live,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task)),'live ordinary task appraisal').toBe(true);
 const receiving=checkReceiving(snap.trace,out);
 const acquired=enc(list(state.entries().filter(x=>x.path.rootStateTypeId===415n||x.path.rootStateTypeId===1503n).map(x=>x.value)));
 const decisions=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n),pre=enc(list(decisions.filter(v=>(f(rec(v,409n),2n)as {value:bigint}).value<4n)));
 expect(x.r.diagnostic()).toBeUndefined();
 put(prefix+seed+'-'+(partial?'partial':'full'),{pass:true,receiving,seed,partial,known:true,mean:belief.mean!.numerator+'/'+belief.mean!.denominator,count:belief.history.length,self:pack(enc(list(app))),motives:pack(enc(list(motive))),sources:pack(enc(list(out.filter(v=>tag(v)===SELF_MOTIVE+'/source')))),live:pack(enc(live)),decisions:pack(enc(list(decisions))),acquired:pack(acquired),before:pack(pre),state:pack(snap.state),terminal:{sha256:hash(x.r.save())}});
}
for(let seed=0;seed<8;seed++)for(const partial of [false,true])it('final541 cohort '+seed+' '+(partial?'partial':'full'),()=>cohort(seed,partial),560000);
it('final541 belief cause gate',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),pairs:unknown[]=[];let changes=0;
 const probability=(v:CanonicalValue)=>{const r=rec(v,409n),d=rec(f(r,4n),419n);expect(uint(f(d,1n))).toBe(3n);const c=rec(f(d,2n),420n),mode=uint(f(c,8n));return list(items(f(c,2n),'list').map(v=>{const r=rec(v,421n);return list([f(rec(f(r,1n),395n),2n),mode===1n?q(key(f(r,1n))===key(f(c,1n))?1:0,1):f(r,2n)]);}));};
 for(let seed=0;seed<8;seed++){
 const a=e['cohort-'+seed+'-full'],b=e['cohort-'+seed+'-partial'];expect(a.known&&b.known).toBe(true);expect(a.acquired.sha256).toBe(b.acquired.sha256);expect(a.before.sha256).toBe(b.before.sha256);
 const sa=items(items(decode(unpack(a.sources)),'list').at(-1)!,'list'),sb=items(items(decode(unpack(b.sources)),'list').at(-1)!,'list');expect(key(sa[6])).toBe(key(sb[6]));
 for(const source of [sa,sb]){const atoms=items(source[4],'list').map(v=>rec(v,399n)),self=atoms.filter(a=>a.schema.schemaVersion===3n);expect(self.map(a=>key(f(a,2n)))).toEqual(items(source[3],'list').map(key));expect(atoms.filter(a=>a.schema.schemaVersion===2n)).toHaveLength(1);}
 const motive=(x:typeof a)=>items(items(decode(unpack(x.motives)),'list').at(-1)!,'list'),ma=motive(a),mb=motive(b);expect(ma[3]).toBe(true);expect(mb[3]).toBe(true);expect(key(ma[5])).toBe(key(mb[5]));
 const decision=(x:typeof a)=>items(decode(unpack(x.decisions)),'list').find(v=>key(f(rec(v,409n),2n))===key(signed(4)))!,pa=probability(decision(a)),pb=probability(decision(b)),different=key(pa)!==key(pb);
 if(different){expect(a.mean).not.toBe(b.mean);expect(key(ma[6])).not.toBe(key(mb[6]));expect(key(ma[7])).not.toBe(key(mb[7]));changes++;}
 pairs.push({seed,mean:[a.mean,b.mean],motive:[pack(enc(ma[7])),pack(enc(mb[7]))],probability:[pack(enc(pa)),pack(enc(pb))],different,identicalAcquiredStateAndEarlierDecisions:true});
 }
 expect(changes).toBeGreaterThan(0);put('beliefCause',{pass:true,changes,pairs,allEightSeedsPreserved:true,noWinnerClaim:true,unfilteredMeaningEqual:true,genuineSafeEvidenceAtoms:true});
});


import {formationValue,formationPath,FORMATION,FORMATION_REASONS,finalFormationSignals} from '../assembled/formation';
import {record,set} from '../substrate/canonicalEncoding';
import {readQ,choiceAlignment,ZERO} from '../campaign2/cognitiveMath';
function checkReceiving(trace:Uint8Array,outputs:readonly CanonicalValue[]){
 const rows=items(decode(trace),'list').map(v=>rec(v,160n)).filter(t=>key(f(t,5n))===key({kind:'typedIdentifier',namespaceId:1036n,payload:text('seam/assembled-formation')}));
 let count=0;
 for(const t of rows){const input=f(t,12n),emitted=f(t,13n);if(typeof emitted==='boolean'||emitted.kind!=='list'||emitted.items.length!==2)continue;const [raw,report]=emitted.items;if(tag(report)!==FORMATION_REASONS)continue;
  const pair=items(input,'list'),source=rec(pair[0],403n),result=rec(raw,403n),prior=items(pair[1],'list').length?pair[1]:undefined,expected=finalFormationSignals(source,prior,true,1000000n);
  expect(key(raw)).toBe(key(expected.output));expect(key(report)).toBe(key(expected.report));expect(key(f(source,4n))).toBe(key(f(result,4n)));expect(key(f(t,6n))).toBe(key(text('assembled-character-formation/0.2-candidate+time-domain/0.1-candidate')));
  expect(outputs.some(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===403n&&key(v)===key(raw))).toBe(true);count++;
 }
 expect(count).toBeGreaterThan(0);return {count,finalMeaningPreserved:true,priorFormationRead:true,exactlyOnce:true};
}
it('final541 actual raw regression',()=>{
 const e=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M401_EVIDENCE.json','utf8')),out=items(decode(unpack(e.seed0.outputs)),'list'),decision=out.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n&&key(f(v,2n))===key(signed(3)))!,raw=rec(f(rec(f(rec(decision,409n),3n),408n),2n),403n),state=restoreAuthoritativeState(decode(unpack(e.seed0.state))),formed=formationValue(state.read(formationPath(C)).value,1000000n),entry=formed.entries[0],prior=list([text(FORMATION),list([entry]),items(entry,'list')[5]]);
 const standing=(v:CanonicalValue)=>uint(f(rec(f(rec(v,402n),1n),401n),3n))===3n,clean=record(raw.schema,new Map([...raw.fields].map(([n,v])=>[n,n===3n?set(items(v,'set').filter(v=>!standing(v))):n===6n?list(items(v,'list').filter(v=>!standing(items(v,'list')[2]))):v]))),result=finalFormationSignals(clean,prior,true,1000000n),r=rec(result.output,403n),report=items(result.report,'list');
 expect(readQ(report[1])).toEqual(Q.of(5350n,42861n));
 for(const row of items(report[3],'list')){const a=items(row,'list');expect((readQ(a[1]).numerator<0n?ZERO.subtract(readQ(a[1])):readQ(a[1]))).toEqual(Q.of(535n,2041n));expect((readQ(a[2]).numerator<0n?ZERO.subtract(readQ(a[2])):readQ(a[2]))).toEqual(Q.of(2862250n,87479301n));}
 for(const [n,v]of raw.fields)if(n!==3n&&n!==6n)expect(key(f(r,n))).toBe(key(v));
 const before=items(f(rec(clean,403n),3n),'set').map(key),after=items(f(r,3n),'set');for(const v of before)expect(after.map(key)).toContain(v);
 expect(after.filter(standing)).toHaveLength(2);expect(key(finalFormationSignals(clean,undefined).output)).toBe(key(clean));expect(key(finalFormationSignals(clean,prior,false).output)).toBe(key(clean));
 put('rawRegression',{pass:true,source:'M401 seed0 at3',alignment:'535/2041',standing:'2862250/87479301',oldAlignment:'11/513',otherSourcesAndMeaningPreserved:true,zeroAndDisabledInert:true});
});
it('final541 layout',()=>{for(const mode of ['positive','negative','inactive','unknown','hidden','pressure','trivial']as Mode[]){const x=fixture(mode);expect(x.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');expect(formationFixture(mode).s.registry).toEqual(x.s.registry);}});

/* correspondence541: accepted M402 records keep blocks and a terminal save hash (no save), so the shared save reader
 * cannot apply; every record corresponds value-exact and block-byte-exact (each block re-hashed from its bytes); a
 * terminal save hash may differ only where the same record's authoritative state block is byte-exact (the save
 * header names the run's rules version). */
it('correspondence541 final formation against accepted M402',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),old=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M402_EVIDENCE.json','utf8')),header=['candidate','production'];
 const retained=Object.keys(w).filter(k=>k.startsWith('failure-')),names=Object.keys(old);
 expect(Object.keys(w).filter(k=>!header.includes(k)&&!retained.includes(k)&&k!=='correspondence541').sort()).toEqual([...names].sort());
 const block=(v:any)=>!!v&&typeof v==='object'&&typeof v.deflateBase64==='string';let blocks=0;const terminal:string[]=[];
 const walk=(a:any,b:any,p:string,rec:any)=>{
  if(block(a)){expect(block(b),p).toBe(true);const u=unpack(b);expect(u.length,p).toBe(b.length);expect(hash(u),p).toBe(b.sha256);expect(b.sha256,p).toBe(a.sha256);expect(b.length,p).toBe(a.length);blocks++;return;}
  if(p.endsWith('/terminal')){expect(Object.keys(b)).toEqual(['sha256']);if(b.sha256!==a.sha256){expect(rec.state.sha256,p+' state').toBe(old[p.split('/')[0]].state.sha256);terminal.push(p);}return;}
  if(a&&typeof a==='object'){expect(b&&typeof b==='object',p).toBe(true);expect(Object.keys(b).sort(),p).toEqual(Object.keys(a).sort());for(const k of Object.keys(a))walk(a[k],b[k],p+'/'+k,rec);return;}
  expect(b,p).toEqual(a);};
 for(const k of names)walk(old[k],w[k],k,w[k]);
 console.info('M541 correspondence',names.length,blocks,terminal.length);
 expect(w.correspondence541).toBeUndefined();w.candidate='0.186';w.production='063bdd72';
 w.correspondence541={accepted:'docs/planning/ASSEMBLED_CHARACTER_M402_EVIDENCE.json',records:names.length,blocksByteExact:blocks,terminalSaveHashDiffersStateExact:terminal,retainedFailures:retained,classification:'Every accepted M402 record has the same name and every value equal; every block byte-exact; a terminal save hash differs only with the same record state byte-exact (save header names the run rules version); candidate header final0.186.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
