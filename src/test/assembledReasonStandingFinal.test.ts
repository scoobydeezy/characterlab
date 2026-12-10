/** M433: original rolling frame and current reference; no native operand injection. */
import {it,expect,vi} from 'vitest';
import {record} from '../substrate/canonicalEncoding';
import {prepareCharacterModel,createCharacterRun,restoreCharacterRun} from '../assembled/character';
import {RandomRunOracle} from '../substrate/random';
import {finalFormationSignals,FINAL_FORMATION_VERSION} from '../assembled/formation';
import {qualificationParts} from '../assembled/identityEligibility';
import {compileDescribedReasons} from '../assembled/reasons';
import {ROUNDING_SPAN} from '../assembled/standingRounding';
import {receiveRoles} from './fixtures/assembledAttentionRolesFinal';
import {fixture,enumerate,learned,standing,withoutStanding,rec,f,uint,items,key,decode,list,set,text,q,readQ,ZERO,bytes,through,r,definition} from './fixtures/assembledStandingRounding';
import {capture,standingProbe} from './fixtures/assembledReasonReference';
import {state} from './fixtures/assembledAffectReceiving';
import {formationStatePath} from './fixtures/assembledStandingSources';
import {fixture as valueFixture} from './fixtures/assembledValueProvenance';
import {original} from './assembledReasonReplay.test';
import {analyzeOriginal,frac} from './fixtures/assembledReasonKeys';
type Run=Awaited<ReturnType<typeof createCharacterRun>>;
async function create(b=fixture(),at=12n){const current=receiveRoles(b),run=await createCharacterRun(await prepareCharacterModel(current.s),current.d);await through(run,at);return {b:current,run};}
function exact(a:Run,b:Run){const x=a.snapshot(),y=b.snapshot();expect([x.clock,x.status]).toEqual([y.clock,y.status]);for(const k of ['state','outputs','trace'] as const)bytes(x[k],y[k]);bytes(a.save(),b.save());bytes(a.runIdentity(),b.runIdentity());}
async function finish(run:Run){for(let n=0;n<32;n++){if(!await run.settleNextInstant()){expect(run.snapshot().clock).toBe(101n);expect(run.diagnostic()).toBeUndefined();return;}}throw Error('M433 full calendar cap');}
function removeStanding(p:ReturnType<typeof capture>,s:{registry:Uint8Array}){
 const raw=record(p.raw.schema,new Map([...p.raw.fields].map(([n,v])=>[n,n===3n?withoutStanding(p.raw):n===6n?list(items(v,'list').filter(x=>uint(f(rec(f(rec(items(x,'list')[2],402n),1n),401n),3n))!==3n)):v])));
 const ns=compileDescribedReasons(raw,definition(s),3,'SourceCoverage',true,true).nuclei;
 for(const n of [1n,2n,4n,5n,7n])expect(f(rec(raw,403n),n)).toEqual(f(p.raw,n));
 return {raw,ns,context:r(408,[f(p.context,1n),raw,list(ns)])};
}
function earned(x:Awaited<ReturnType<typeof create>>){
 const p=capture(x.run,x.b.s,12n),l=learned(x.run);expect(l.journal).toHaveLength(1);expect(l.formation.entries).toHaveLength(1);expect(l.formation.P.compare(ZERO)).toBeGreaterThan(0);
 const qual=qualificationParts(l.journal[0]);expect(qual.accepted).toBe(true);expect(qual.at.value).toBe(10n);expect(items(l.formation.entries[0],'list')[0]).toEqual(qual.id);expect(l.history).toEqual(r(414,[list([qual.numeric])]));
 const traces=items(decode(x.run.snapshot().trace),'list').map(v=>rec(v,160n)),t=traces.find(t=>key(f(t,6n))===key(text(FINAL_FORMATION_VERSION+'+time-domain/0.1-candidate'))&&key(f(rec(f(t,4n),130n),2n))===key({kind:'signed',value:12n}))!;
 expect(t,'actual final formation trace12').toBeDefined();const input=items(f(t,12n),'list'),out=items(f(t,13n),'list'),prior=state(x.run).read(formationStatePath).value;expect(input[1]).toEqual(prior);
 const expected=finalFormationSignals(input[0],prior,true,1000000n,true);expect(key(list(out))).toBe(key(list([expected.output,expected.report])));expect(standing(p.raw)).toHaveLength(2);expect(key(set(standing(expected.output)))).toBe(key(set(standing(p.raw))));
 for(const s of standing(p.raw)){const basis=rec(f(rec(s,402n),3n),400n),v=f(basis,1n);if(typeof v==='boolean'||v.kind!=='map')throw Error('standing basis');expect(v.entries).toHaveLength(1);expect(f(rec(v.entries[0][0],399n),3n)).toEqual(qual.id);}
 return {p,l};
}
it('M433 standing: earned matched modifier strictly changes live exact probabilities',async()=>{
 const x=await create(),{p,l}=earned(x),absent=removeStanding(p,x.b.s);
 expect(p.ns).toHaveLength(2);expect(absent.ns).toHaveLength(2);expect(uint(f(p.data,8n))).not.toBe(1n);
 for(let i=0;i<2;i++){const n=rec(p.ns[i],407n),z=rec(absent.ns[i],407n);expect(f(n,1n)).toEqual(f(z,1n));const a=rec(f(n,2n),406n),b=rec(f(z,2n),406n);for(const j of [1n,3n,5n])expect(f(a,j)).toEqual(f(b,j));expect(readQ(f(a,1n)).compare(ZERO)).toBeGreaterThan(0);expect(uint(f(n,10n))).toBeGreaterThan(0n);}
 const weak=p.ns.map(v=>rec(v,407n)).find(n=>readQ(f(rec(f(n,2n),406n),2n)).compare(ZERO)>0)!;expect(weak).toBeDefined();expect(f(rec(f(weak,2n),406n),1n)).toEqual(q(1,3));expect(readQ(f(rec(f(weak,2n),406n),1n)).compare(readQ(q(37,100)))).toBeLessThan(0);
 const withStanding=await enumerate(p,x.b.s),without=await enumerate(p,x.b.s,absent.context);
 for(const v of items(f(p.data,2n),'list'))expect(withStanding.sum.get(key(f(rec(v,421n),1n)))).toEqual(readQ(f(rec(v,421n),2n)));
 for(const n0 of p.ns){const n=rec(n0,407n),action=key(f(rec(f(n,1n),404n),1n)),strength=readQ(f(rec(f(n,2n),406n),2n));expect(withStanding.sum.get(action)!.compare(without.sum.get(action)!)).toBe(strength.compare(ZERO));}
 const zero=record(p.raw.schema,new Map([...p.raw.fields].map(([n,v])=>[n,n===3n?set(items(v,'set').filter(v=>uint(f(rec(f(rec(v,402n),1n),401n),3n))!==1n)):n===6n?list(items(v,'list').filter(v=>uint(f(rec(f(rec(items(v,'list')[2],402n),1n),401n),3n))!==1n)):v])));
 expect(compileDescribedReasons(zero,definition(x.b.s),3,'SourceCoverage',true,true).nuclei).toHaveLength(0);
 const frozen=x.run.save(),alt=original(p.raw,x.b.s,5,true);expect(alt.rows.length).toBeGreaterThan(2);expect(alt.groups.flat()).toHaveLength(alt.rows.length);
 const alternative=analyzeOriginal(p.raw,x.b.s,alt.ns);expect(alternative).not.toEqual(p.probabilities.map(readQ));bytes(frozen,x.run.save());
 console.info('M433 STANDING PASS '+JSON.stringify({formation:frac(l.formation.P),withStanding:[...withStanding.sum.values()].map(frac),withoutStanding:[...without.sum.values()].map(frac),enumerated:withStanding.cases+without.cases,alternative:alternative.map(frac),allSources:alt.rows.length,alternativeNuclei:alt.ns.length,actualNuclei:p.ns.length,zeroBaseExcluded:true,positiveWeakBase:'1/3 < 37/100'}));
 await finish(x.run);
},500000);
it('M433 controls: pressure and hidden truth preserve acquired-standing boundary',async()=>{
 const a=await create(),h=await create(fixture(true,false,true)),p=await create(fixture(true,true)),pa=capture(a.run,a.b.s,12n),ph=capture(h.run,h.b.s,12n),pp=capture(p.run,p.b.s,12n);
 bytes(a.run.snapshot().state,h.run.snapshot().state);expect(pa.raw).toEqual(ph.raw);expect(pa.data).toEqual(ph.data);expect(learned(p.run).formation.entries).toHaveLength(0);expect(standing(pp.raw)).toHaveLength(0);
 for(const x of [a,h,p])await finish(x.run);console.info('M433 CONTROLS PASS hidden exact; pressure excludes qualification/standing; full101');
},500000);
it('M433 fourth competitor: complete original M95 standing input under current reference',async()=>{
 const x=await create(standingProbe()),{p}=earned(x),saved=x.run.save(),a=original(p.raw,x.b.s,1,true),alt=original(p.raw,x.b.s,5,true);
 expect(a.rows).toHaveLength(7);expect(a.groups.map(g=>g.length).sort()).toEqual([2,5]);expect(alt.rows).toEqual(a.rows);
 const ap=analyzeOriginal(p.raw,x.b.s,a.ns),bp=analyzeOriginal(p.raw,x.b.s,alt.ns);
 expect(key(set(alt.ns))).not.toBe(key(set(a.ns)));expect(bp).not.toEqual(p.probabilities.map(readQ));bytes(saved,x.run.save());
 console.info('M433 IDENTITY PASS '+JSON.stringify({sources:a.rows.length,groupSizes:a.groups.map(g=>g.length),native:p.probabilities.map(readQ).map(frac),originalInteger:ap.map(frac),separateIdentity:bp.map(frac),nuclei:[p.ns.length,a.ns.length,alt.ns.length],classification:'adopted zero activation and fractional standing, old threshold controls retained'}));await finish(x.run);
},500000);
it.each([['Value',10n],['standing',11n]] as const)('M433 continuation %s: exact full recovery and reached standing rollback',async(label,at)=>{
 const source=label==='Value'?valueFixture():fixture();{
  const a=await create(source,at),b=await create(source,at),restored=await restoreCharacterRun(a.b.s,{initialState:a.b.d.initialState,orderedInputs:a.b.d.orderedInputs,save:a.run.save()});exact(a.run,b.run);exact(a.run,restored);
  for(let i=0;;i++){expect(i).toBeLessThan(32);const more=await a.run.settleNextInstant();for(const peer of [b.run,restored]){expect(await peer.settleNextInstant()).toBe(more);exact(a.run,peer);}if(!more)break;}expect(a.run.snapshot().clock).toBe(101n);
  if(at===11n){const fault=await create(source,at),before=fault.run.snapshot(),save=fault.run.save(),original=RandomRunOracle.prototype.drawBounded;let hit=false;
   const spy=vi.spyOn(RandomRunOracle.prototype,'drawBounded').mockImplementation(async function(this:RandomRunOracle,address,span){const d=await original.call(this,address,span);if(span===ROUNDING_SPAN){hit=true;throw Error('M433 after rounding');}return d;});
   try{await expect(fault.run.settleNextInstant()).rejects.toThrow('M433 after rounding');expect(hit).toBe(true);}finally{spy.mockRestore();}
   const after=fault.run.snapshot();for(const k of ['state','outputs','trace'] as const)bytes(before[k],after[k]);const {state:bs,outputs:bo,trace:bt,...br}=before,{state:as,outputs:ao,trace:atc,...ar}=after;expect({...ar,status:br.status}).toEqual(br);
   const recovered=await restoreCharacterRun(a.b.s,{initialState:a.b.d.initialState,orderedInputs:a.b.d.orderedInputs,save});await finish(recovered);exact(a.run,recovered);
  }console.info('M433 CONTINUATION PASS '+at+' every boundary through101 exact'+(at===11n?'; reached rounding rollback/recovery':''));
 }
},500000);
