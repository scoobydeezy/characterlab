import {it,expect} from 'vitest';
import {fixture as original,rec,f,uint,items,key,decode,enc,list,text,signed,bytes,outputs,C,target,type Mode,type CanonicalValue} from './fixtures/assembledLongitudinalCompletion';
import {promote,start} from './fixtures/assembledSkillCarry';
import {ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY} from '../assembled/model';
import {RELIEF} from '../assembled/relief';
import {PERSON_INFERENCE} from '../assembled/personInference';
import {AuthoritativeState,restoreAuthoritativeState,statePathValue} from '../substrate/state';
import {skillPath,disusedSkill} from '../assembled/skill';
import {relationshipPath,relationshipHistory,relationshipFold} from '../assembled/relationship';
import {compileRetentionDeclaration,retentionCapacities,RETENTION_PRESSURE} from '../assembled/retention';
import {EPISODIC_OWNER} from '../assembled/memory';
import {isSocialEpisodePath} from '../assembled/memory';
import {identityJournal} from '../assembled/identityEligibility';
import {randomDrawRecord} from '../assembled/codecs';
// @ts-expect-error Native evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const file='docs/planning/ASSEMBLED_CHARACTER_M436_LONG.json';
const read=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};
const put=(name:string,value:unknown)=>{const data=read();if(data[name])expect(data[name]).toEqual(value);else{data[name]=value;writeFileSync(file,JSON.stringify(data,null,2));}};
function fixture(mode:Mode,eventPressure=false){
 const b=promote(original(mode)),slots=[...items(decode(b.s.registry),'list')];expect(slots).toHaveLength(63);
 slots.push(list([text(RELIEF),list([])]),list([text(PERSON_INFERENCE),list([])]));
 if(eventPressure){const r=[...items(slots[8],'list')];expect(items(r[4],'list')).toHaveLength(0);expect(uint(r[5])).toBe(2n);r[4]=list([list([signed(10),r[1],r[2],{kind:'unsigned',value:0n}])]);slots[8]=list(r);}
 return {...b,s:{...b.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY,registry:enc(list(slots))}};
}
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;
function acquired(x:X){
 const s=restoreAuthoritativeState(decode(x.r.snapshot().state)),entries=s.entries(),rel=s.read(relationshipPath(C,target)).value,history=relationshipHistory(rel);
 const k=disusedSkill(s.read(skillPath(C,x.b.procedure)).value,x.b.procedure,x.r.snapshot().clock,1000000n);
 const bio=entries.filter(e=>[415n,1503n].includes(e.path.rootStateTypeId));
 const episodes=entries.filter(e=>isSocialEpisodePath(e.path)&&[8n,9n].some(t=>key(items(e.value,'list')[5])===key(signed(t))));
 const draws=outputs(x.r.snapshot().trace,160n).filter(t=>key(f(rec(f(t,4n),130n),2n))===key(signed(4))).flatMap(t=>items(f(t,14n),'list')).map(v=>{const r=randomDrawRecord(v);return key(list([f(r,2n),f(r,3n),f(r,4n)]));});
 const fold=relationshipFold(rel);
 return {bio:key(new AuthoritativeState(bio).canonicalValue()),qualifications:bio.filter(e=>e.path.rootStateTypeId===415n&&e.path.fieldId===2n).flatMap(e=>identityJournal(e.value)).length,
 skill:{K:k.K.numerator+'/'+k.K.denominator,count:String(k.count),anchorAt:String(k.anchorAt)},relPresent:rel!==undefined,rel:rel??list([]),history,fold,episodes,draws};
}
function report(v:ReturnType<typeof acquired>){return {bio:v.bio,qualifications:v.qualifications,skill:v.skill,relPresent:v.relPresent,rel:key(v.rel),history:v.history.map(x=>key(list(items(x,'list').slice(1)))),fold:{count:String(v.fold.count),rupture:v.fold.rupture,comfort:v.fold.comfort},episodes:v.episodes.map(e=>key(statePathValue(e.path))),draws:v.draws};}
for(const mode of ['main','bioOnly','skillOnly','relOnly','encodedEpisodes','encodedPressure'] as const)it('M436 LONG '+mode,async()=>{
 const x=await start(fixture(mode==='encodedPressure'?'encodedEpisodes':mode,mode==='encodedPressure'));let at9:ReturnType<typeof acquired>|undefined,at30:ReturnType<typeof acquired>|undefined,ended=false;const clocks:string[]=[];
 for(let n=0;n<96;n++){const more=await x.r.settleNextInstant(),clock=x.r.snapshot().clock;clocks.push(String(clock)+(more?'':':exhausted'));if(clock===9n)at9=acquired(x);if(clock===30n)at30=acquired(x);if(!more){ended=true;break;}}
 expect(ended).toBe(true);expect(x.r.snapshot().clock).toBe(101n);expect(x.r.diagnostic()).toBeUndefined();expect(at9).toBeDefined();expect(at30).toBeDefined();const a=at9!,b=at30!,r=report(a);
 put(mode+'-observed',{acquired:r,at30:report(b),clocks}); // Retain actual evidence before behavioral assertions.
 if(mode==='main'){
  expect(a.qualifications).toBe(1);expect(a.draws.length).toBeGreaterThan(0);expect(a.skill.K).toBe('1/2');expect(a.fold).toEqual({count:2n,rupture:false,comfort:true});
  expect(b.bio).toBe(a.bio);expect(key(b.rel)).toBe(key(a.rel));
  let compact={count:0n,rupture:false};for(const v of a.history){const kind=uint(items(v,'list')[6]);compact={count:compact.count+(kind===1n?1n:0n),rupture:kind===2n};}
  expect({...compact,comfort:compact.count>=2n&&!compact.rupture}).toEqual(a.fold);
  const overwritten=[a.bio,JSON.stringify(a.skill),key(a.rel)].reduce((_,v)=>v);expect(overwritten).toBe(key(a.rel));expect(overwritten).not.toBe(a.bio);expect(overwritten).not.toBe(JSON.stringify(a.skill));
 } else if(mode==='encodedEpisodes'||mode==='encodedPressure'){
  expect(a.episodes,'live actually encoded encounter episodes').toHaveLength(2);
  const projection=(v:ReturnType<typeof acquired>)=>{const retained=new Set(v.episodes.map(e=>key(items(e.value,'list')[5])));return relationshipFold(list([text('assembled-relationship/0.1'),list(v.history.filter(h=>retained.has(key(items(h,'list')[3]))))]));};
  expect(projection(a)).toEqual(a.fold);expect(b.bio).toBe(a.bio);expect(key(b.rel)).toBe(key(a.rel));expect(b.fold.comfort).toBe(true);
  if(mode==='encodedEpisodes'){expect(b.episodes.map(e=>key(statePathValue(e.path)))).toEqual(a.episodes.map(e=>key(statePathValue(e.path))));expect(projection(b)).toEqual(b.fold);}
  else{
   expect(b.episodes).toHaveLength(0);expect(projection(b)).toEqual({count:0n,rupture:false,comfort:false});
   const t=outputs(x.r.snapshot().trace,160n).find(t=>{const e=rec(f(t,4n),130n);return key(f(e,2n))===key(signed(10))&&key(f(e,5n))===key(RETENTION_PRESSURE);});
   expect(t,'actual owned pressure trace').toBeDefined();const audit=items(f(t!,13n),'list');expect(uint(audit.at(-1)!)).toBe(0n);
   const diffs=items(f(t!,17n),'list').map(v=>rec(v,148n));
   for(const episode of a.episodes){const d=diffs.find(d=>key(f(d,1n))===key(statePathValue(episode.path)));expect(d).toBeDefined();expect(f(d!,2n)).toBe(true);expect(f(d!,4n)).toBe(false);expect(key(f(d!,3n))).toBe(key(episode.value));expect(key(f(d!,6n))).toBe(key(EPISODIC_OWNER));}
   put('eventPressureTrace',{at:10,trace:key(t!),lostEpisodePaths:a.episodes.map(e=>key(statePathValue(e.path)))});
  }
 } else {
  const base=read()['main-observed'];expect(base).toBeDefined();
  if(mode==='bioOnly'){expect(r.bio).toBe(base.acquired.bio);expect(r.draws).toEqual(base.acquired.draws);}
  if(mode==='skillOnly')expect(r.skill).toEqual(base.acquired.skill);
  if(mode==='relOnly'){expect(r.fold).toEqual(base.acquired.fold);expect(r.history).toEqual(base.acquired.history);}
 }
 put(mode,{pass:true,terminal:101,checkpoints:clocks.length});
 console.info('M436 LONG PASS '+mode+' full101; actual acquisition and original comparison preserved');
},550000);

it('M436 LONG retention classification reads the preserved complete null',()=>{
 const b=fixture('encodedEpisodes'),slots=items(decode(b.s.registry),'list'),d=compileRetentionDeclaration(slots[8],true,true);
 expect(d.pressure).toEqual([]);expect(d.event).toBe(2);expect(d.body).toBe(2);expect(retentionCapacities(d,30n).event).toBe(2);
 const v=read()['encodedEpisodes-observed'];expect(v).toBeDefined();expect(v.acquired.episodes).toHaveLength(2);expect(v.at30.episodes).toEqual(v.acquired.episodes);expect(v.at30.bio).toBe(v.acquired.bio);expect(v.at30.rel).toBe(v.acquired.rel);expect(v.at30.fold.comfort).toBe(true);expect(v.clocks.at(-1)).toBe('101:exhausted');
 put('encodedEpisodes-classified',{pass:true,bodyCapacity:2,eventCapacity:2,bodyCannotEvictEvent:true,originalLost:false,currentRetained:true,terminal:101});
 const counter=fixture('encodedEpisodes',true),next=items(decode(counter.s.registry),'list'),r=items(next[8],'list'),prior=items(slots[8],'list');expect(next.filter((_,i)=>i!==8)).toEqual(slots.filter((_,i)=>i!==8));expect(r.filter((_,i)=>i!==4)).toEqual(prior.filter((_,i)=>i!==4));expect(counter.d).toEqual(b.d);expect(retentionCapacities(compileRetentionDeclaration(next[8],true,true),9n).event).toBe(2);expect(retentionCapacities(compileRetentionDeclaration(next[8],true,true),10n).event).toBe(0);
 console.info('M436 LONG CLASSIFIED PASS original body pressure cannot evict event memories under accepted kind budgets; counterpart changes only declared event capacity at10');
});
