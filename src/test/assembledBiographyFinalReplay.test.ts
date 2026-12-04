/** M435: complete original19-opportunity source, separated verification phases. */
import {it,expect} from 'vitest';
import recorded from '../../docs/planning/ASSEMBLED_CHARACTER_M110_RECEIPTS.json';
import {start,frame,put,currentEvidence,equal,restored,observed,formation,times,learning,actualDraws,snapshotView,createTraceReader,live,refold,standing,rec,f,uint,items,key,list,readQ,ZERO,bytes,qualificationParts,fraction,Q,enumerate,type SavedFrame,type CanonicalValue} from './fixtures/assembledBiographyFinal';
import {alternatives,action,appendFormation,formationValue} from './fixtures/assembledBiographyAlternatives';

it('M435 native: uninterrupted full calendar preserves lossless continuation reference',async()=>{
 const {b,run}=await start(),frames:SavedFrame[]=[];let exhausted=false;
 for(let i=0;i<64;i++){const more=await run.settleNextInstant();if(run.snapshot().clock>=18n)frames.push(frame(run,more));if(!more){exhausted=true;break;}}
 expect(exhausted).toBe(true);expect(run.snapshot().clock).toBe(101n);expect(run.diagnostic()).toBeUndefined();
 const {signature}=await import('./fixtures/assembledBiographyFinal');put({source:signature(b),frames});
 expect(frames.map(v=>v.clock+(v.more?'':':exhausted'))).toEqual([...Array.from({length:30},(_,i)=>String(18+i)),'60','101','101:exhausted']);
 console.info('M435 NATIVE PASS full uninterrupted history101; save18 and every later actual boundary retained losslessly');
},500000);

it('M435 history: all qualifications, frozen meanings, source reads and contradictory biography',async()=>{
 const {b,e}=currentEvidence(),last=e.frames.at(-1)!,run=observed(last),view=snapshotView(run.snapshot(),createTraceReader()),l=refold(run);
 expect(l.journal).toHaveLength(16);let prior:CanonicalValue|undefined,previous=ZERO;
 const rows:{at:string;chosen:string;contribution:string;P:string;authorship:string}[]=[],differences:{at:string;field:string;old:unknown;current:unknown}[]=[];
 for(const [index,at] of times.entries()){
  const p=live(run,at,view),old=recorded.arms['6'].rows[index],entry=l.journal.find(v=>qualificationParts(v).at.value===at);formation(p,prior);
  expect(readQ(items(p.report,'list')[1])).toEqual(previous);expect(items(p.report,'list')[2]).toBe(true);
  const authorship=readQ(f(p.data,7n));let contribution='None';
  if(learning(index+1)){expect(entry).toBeDefined();const q=qualificationParts(entry!);expect(q.accepted).toBe(true);expect(q.resolution).toEqual(p.d);expect(authorship.compare(Q.of(1n,2n))).toBeGreaterThanOrEqual(0);expect(readQ(q.contribution).equals(ZERO)).toBe(false);prior=appendFormation(prior,q.id,at,readQ(q.contribution),0).value;contribution=fraction(readQ(q.contribution));}else expect(entry).toBeUndefined();
  previous=formationValue(prior).P;const draws=actualDraws(run,at,6,view.trace),current={i:index+1,at:String(at),chosen:action(f(p.data,1n)),contribution,before:fraction(readQ(items(p.report,'list')[1])),after:fraction(previous),authorship:fraction(authorship),probabilities:p.probabilities.map(v=>fraction(readQ(v)))};
  for(const field of ['i','at','chosen','contribution','before','after','authorship','probabilities'] as const)if(JSON.stringify(current[field])!==JSON.stringify(old[field]))differences.push({at:String(at),field,old:old[field],current:current[field]});
  expect(draws.map(({local,...d})=>d)).toEqual(old.draws.map(({local,...d})=>d));rows.push({at:String(at),chosen:current.chosen,contribution,P:current.after,authorship:current.authorship});
 }
 expect(formationValue(prior)).toEqual(l.formation);
 const q=(s:string)=>{const [n,d]=s.split('/').map(BigInt);return Q.of(n,d);};
 expect(rows.slice(0,2).map(r=>r.chosen)).toEqual(['A','A']);expect([rows[2],rows[3],rows[5]].map(r=>r.chosen)).toEqual(['B','B','B']);
 const positive=q(rows[1].P),single=q(rows[2].P),reverse=q(rows[5].P);expect(positive.compare(ZERO)).toBe(1);expect(single.compare(ZERO)).toBe(1);expect(single.compare(positive)).toBe(-1);expect(reverse.compare(ZERO)).toBe(-1);
 for(const i of [2,3,5])expect(q(rows[i].contribution).compare(ZERO)).toBe(-1);expect(q(rows[4].P)).toEqual(q(rows[3].P));
 console.info('M435 HISTORY OBSERVED '+JSON.stringify({rows,qualifications:l.journal.length,differences}));
 expect(differences,'every old-receipt delta requires explicit causal classification').toHaveLength(0);
 console.info('M435 HISTORY PASS19 decisions/16 actual qualifications; full D3 refold; one contrary weakens, sustained contrary reverses; effective draws preserved');
},500000);

it('M435 alternatives: all six comparisons on three actual full-history checkpoints',async()=>{
 const {b,e}=currentEvidence(),frozen:CanonicalValue[]=[],reports:unknown[]=[];let authored:unknown,priorJournal:CanonicalValue|undefined;
 for(const at of [18n,44n,46n]){
  const v=e.frames.find(v=>v.clock===String(at))!;expect(v).toBeDefined();const run=observed(v),p=live(run,at,snapshotView(run.snapshot(),createTraceReader())),l=refold(run),save=run.save();formation(p,l.value);
  expect(l.journal).toHaveLength(at===18n?4:16);
  for(const [i,x]of frozen.entries())expect(qualificationParts(l.journal[i]).expression).toEqual(x);for(let i=frozen.length;i<l.journal.length;i++)frozen.push(qualificationParts(l.journal[i]).expression);
  if(at===44n)priorJournal=list(l.journal);if(at===46n)expect(list(l.journal)).toEqual(priorJournal);
  const variants=alternatives(run,p,b.s,at,46n),outcomes:{law:string;mode:string;probabilities:string[][];resolved:string[][];cases:number}[]=[];
  for(const v of variants){const exact=await enumerate(p,b.s,v.context),analytical=new Map(v.analytical.probabilities.map(x=>[key(x.key),x.probability]));
   if(v.analytical.mode==='Auto')expect([...exact.sum]).toEqual([[key(v.analytical.ranked[0].key),Q.of(1n)]]);else expect(exact.sum).toEqual(analytical);
   outcomes.push({law:v.law,mode:v.analytical.mode,probabilities:v.analytical.probabilities.map(x=>[action(x.key),fraction(x.probability)]),resolved:[...exact.sum].map(([k,p])=>[k,fraction(p)]),cases:exact.cases});
  }
  const get=(law:string)=>variants.find(v=>v.law===law)!,out=(law:string)=>outcomes.find(v=>v.law===law)!;
  expect(key(get('Earned').context)).toBe(key(p.context));expect(key(get('Refold').context)).toBe(key(p.context));expect(get('Refold').display).toEqual(get('Earned').display);
  for(const x of get('Earned').analytical.probabilities){const actual=items(f(p.data,2n),'list').find(v=>key(f(rec(v,421n),1n))===key(x.key))!;expect(x.probability).toEqual(readQ(f(rec(actual,421n),2n)));}
  expect(get('DisplayOnly').context).toEqual(get('HistoryOnly').context);expect(get('DisplayOnly').display).not.toEqual(get('HistoryOnly').display);
  for(const v of variants)expect(v.history).toEqual(list(l.journal));for(const law of ['DisplayOnly','HistoryOnly'])expect(out(law).probabilities.map(x=>x[1])).toEqual(['1/2','1/2']);
  if(authored)expect(out('AuthoredTrait').probabilities).toEqual(authored);else authored=out('AuthoredTrait').probabilities;expect(out('AuthoredTrait').probabilities).not.toEqual(out('Earned').probabilities);
  if(at===46n)expect(out('RecomputedHistory').probabilities).not.toEqual(out('Earned').probabilities);else expect(key(get('RecomputedHistory').context)).toBe(key(p.context));
  bytes(save,run.save());reports.push({at:String(at),P:fraction(l.formation.P),outcomes});console.info('M435 ALTERNATIVES '+JSON.stringify(reports.at(-1)));
 }
 const end=observed(e.frames.at(-1)!),l=refold(end);for(const [i,x]of frozen.entries())expect(qualificationParts(l.journal[i]).expression).toEqual(x);
 console.info('M435 ALTERNATIVES PASS18 comparisons; exact weighted arbitration; all16 frozen expressions retained through101');
},500000);

it('M435 continuation: restore18 equals uninterrupted reference at every boundary',async()=>{
 const {b,e}=currentEvidence();expect(e.frames[0].clock).toBe('18');const run=await restored(b,e.frames[0]);
 for(const v of e.frames.slice(1)){expect(await run.settleNextInstant()).toBe(v.more);equal(run,v);console.info('M435 EXACT '+v.clock+(v.more?'':':exhausted'));}
 expect(run.snapshot().clock).toBe(101n);expect(e.frames.at(-1)!.more).toBe(false);console.info('M435 CONTINUATION PASS exact actual state/output/trace/save/identity at all original boundaries');
},500000);
