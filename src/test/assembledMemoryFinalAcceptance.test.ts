/** M506: final Family12.3 (all ten clauses) receipt review on final0.186.
 * Finite review of the M428 and M495–M505 final replay receipts only: no simulation. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const plan='2840bd82';
const logPath=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_CHECKS.txt';
// Original tests each final replay must show passing (vitest verbose lines) on0.186.
const NAMED:Record<number,string[]>={
 428:['M175 mapped MEMORY recency reinforcement K and causal counterfactuals','M175 encoding-time-only intervention and exact native reference-law tie','M175 retained evidence privacy and full-calendar exact persistence','connection175: early significant retained history changes actual later spatial appraisal'],
 495:['final174 familiarity: real loss leaves a familiar percept','final174 familiarity contrasts:','final174 reconstruction: original known truth','final174 reconstruction controls:','final174 sensory: same selected values','final174 sensory controls:','final174 privacy:','final174 continuation:','final174 rollback:'],
 496:['final176 primary affect changes learned retrieval and actual appraisal','final176 controls distinguish unknown denied and later evidence','final176 exact continuation privacy and post-publication rollback','continuation172: original-input save21','negative172: unsupported natural use is empty'],
};
const CASE_PACKAGES=[497,498,499,500,501,502,503,504,505];
it('acceptance506 final Family12.3 receipt review',()=>{
 const integrity:any[]=[];
 const readLog=(n:number)=>{const p=logPath(n);expect(existsSync(p),p).toBe(true);const log=readFileSync(p,'utf8'),exits=[...log.matchAll(/^EXIT (-?\d+);/gm)].map(m=>Number(m[1]));
  expect(exits.at(-1),'M'+n+' last logged command').toBe(0);return {log,exits};};
 for(const n of [428,495,496]){const {log,exits}=readLog(n);
  for(const name of NAMED[n])expect(log.split('\n').some((l:string)=>/^\s*✓ /.test(l)&&l.includes(name)),'M'+n+' '+name).toBe(true);
  expect(log.includes('0.186-candidate')||n===428,'M'+n+' candidate').toBe(true);
  integrity.push({milestone:'M'+n,kind:'original tests',tests:NAMED[n].length,commands:exits.length,retainedFailures:exits.filter(v=>v!==0).length,log:hash(new TextEncoder().encode(log))});}
 const seen=new Map<number,any>();
 for(const n of CASE_PACKAGES){const {log,exits}=readLog(n),p='docs/planning/ASSEMBLED_CHARACTER_M'+n+'_CASES.json',raw=readFileSync(p),d=JSON.parse(raw.toString('utf8'));
  expect([d.candidate,d.rules]).toEqual(['063bdd72','0.186-candidate']);
  const pass=d.attempts.filter((a:any)=>a.status==='PASS');
  for(const a of pass){expect(seen.has(a.index),'case '+a.index+' once').toBe(false);expect(a.packageId).toBe(n);expect(a.candidate).toBe('0.186-candidate');
   expect(a.accepted0167?.fields,'case '+a.index+' correspondence').toEqual(['spec','originalReceipt','historical','acquired','rehearsals','retained','current','selected','retainedButUnselectedEarly','access','finalReads']);
   expect(a.final.clock).toBe('5001');seen.set(a.index,a);}
  integrity.push({milestone:'M'+n,kind:'defining cases',cases:pass.map((a:any)=>a.index),failedAttempts:d.attempts.length-pass.length,bytes:raw.length,sha256:hash(raw),commands:exits.length,retainedFailures:exits.filter(v=>v!==0).length});}
 expect([...seen.keys()].sort((a,b)=>a-b)).toEqual(Array.from({length:68},(_,i)=>i));
 const all=[...seen.values()],laws:Record<string,number>={};for(const a of all)laws[a.spec.law]=(laws[a.spec.law]??0)+1;
 const significanceFirst=all.filter(a=>a.spec.law==='SignificanceFirst'),rehearsed=all.filter(a=>a.spec.rehearsals),unselected=all.filter(a=>a.retainedButUnselectedEarly);
 expect(laws).toEqual({SignificanceFirst:56,SharedProtection:4,UseOnly:4,AgeOnly:4});expect(rehearsed).toHaveLength(12);expect(unselected).toHaveLength(10);
 const clauses={
  '12.3-1 recent vivid recollection':'M495 (M174 sensory: Vivid vs Weak from permitted clarity)',
  '12.3-2 old but defining memory':'M497–M505: all68 M173 cases on final, each equal to its accepted0.167 receipt; M496 continuation172',
  '12.3-3 low-importance memory becomes fuzzy':'M495 (M174 sensory: actual three-to-one loss, Fragmentary)',
  '12.3-4 retrieval increases accessibility':'M428 (M175/M296: selected-only phase140 history, no-decay/all-reinforced controls)',
  '12.3-5 inaccessible but retained':'M497–M505 (10 retained-but-unselected cases), M428 (K0/1/2, workspace), M496 negative172',
  '12.3-6 familiar person/place without detail':'M495 (M174 familiarity)',
  '12.3-7 familiar but different':'M495 (M174 familiarity contrasts)',
  '12.3-8 recollection differs from truth':'M495 (M174 reconstruction and controls)',
  '12.3-9 affect-biased retrieval':'M496 (M176 primary/controls/exact)',
  '12.3-10 no double episode/summary credit':'M495 (M174 reconstruction: summary credited once per known source)'};
 const failures=integrity.reduce((n:number,r:any)=>n+r.retainedFailures,0);
 const out={candidate:'0.186',plan,integrity,laws,rehearsedCases:rehearsed.map(a=>a.index),retainedButUnselectedEarly:unselected.map(a=>a.index),clauses,
  memberCMEM:'C-MEM accepted final0.186 at M428 (EQUIVALENT); unchanged',retainedFailures:failures};
 console.info('M506 REVIEW',JSON.stringify({packages:integrity.length,cases:all.length,laws,failures}));
 const file='docs/planning/ASSEMBLED_CHARACTER_M506_EVIDENCE.json';expect(existsSync(file)).toBe(false);writeFileSync(file,JSON.stringify(out,null,2)+'\n');
});
