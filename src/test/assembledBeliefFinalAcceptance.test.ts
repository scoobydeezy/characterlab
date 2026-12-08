/** M524: final Family12.4 (all nine clauses) receipt review on final0.186.
 * Finite review of the M439 and M521–M523 final replay receipts only: no simulation. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Archived evidence.
import {gunzipSync} from 'node:zlib';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const plan='4263a056';
const logPath=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_CHECKS.txt';
const load=(name:string,archive:string)=>{const p='docs/planning/'+name,a='evidence-archives/'+archive;
 const raw:Uint8Array=existsSync(p)?readFileSync(p):gunzipSync(readFileSync(a));if(existsSync(a))expect(hash(gunzipSync(readFileSync(a))),name+' archive').toBe(hash(raw));
 return {name,raw,d:JSON.parse(new TextDecoder().decode(raw))};};
const evidence=(n:number,part:string)=>{const name='ASSEMBLED_CHARACTER_M'+n+'_'+part+'_EVIDENCE.json';
 return n===439?load(name,'assembled-character-m439-confidence-evidence.json.gz'):load(name,name+'.gz');};
const NAMED:Record<number,string[]>={
 439:['confidence439 primary: native confidence stays separate from truth and correction','confidence439 boundaries: accurate uncertainty, denied and unknown','confidence439 repeat and continuation','confidence439 hidden world invariance','confidence439 old version and formula boundaries'],
 521:['final521 causal337 primary: actual failure explanation changes delivered behavior','final521 causal337 boundaries: unknown, success, current evidence and recipient gates','final521 causal337 privacy repeat and continuation','final521 causal337 admission and old topic','correspondence521 final causal337 against accepted M337 0.167'],
 522:['final522 expectation338 primary repeated errors reach actual reports','final522 expectation338 boundaries missing engagement denial and other action','final522 expectation338 privacy and exact continuation','correspondence522 final expectation338 against accepted M338 0.167'],
 523:['final523 control339 primary current learned efficacy reaches actual reasons','final523 control339 unknown and failed execution remain distinct','final523 control339 preserved original composition correspondence','final523 control339 hidden truth and exact continuation','correspondence523 final control339 against accepted M339 0.167'],
};
const PART:Record<number,string>={439:'CONFIDENCE',521:'CAUSAL',522:'EXPECTATION',523:'CONTROL'};
const passed=(log:string,name:string)=>log.split('\n').some((l:string)=>/^\s*✓ /.test(l)&&(l.includes('> '+name)||l.trim().slice(2).startsWith(name)));
it('acceptance524 final Family12.4 receipt review',()=>{
 const integrity:any[]=[];
 for(const n of [439,521,522,523]){const p=logPath(n);expect(existsSync(p),p).toBe(true);const log=readFileSync(p,'utf8'),exits=[...log.matchAll(/^EXIT (-?\d+);/gm)].map(m=>Number(m[1]));
  expect(exits.at(-1),'M'+n+' last logged command').toBe(0);
  for(const name of NAMED[n])expect(passed(log,name),'M'+n+' '+name).toBe(true);
  const e=evidence(n,PART[n]);
  integrity.push({milestone:'M'+n,tests:NAMED[n].length,commands:exits.length,retainedFailures:exits.filter(v=>v!==0).length,log:hash(new TextEncoder().encode(log)),evidence:[{file:e.name,bytes:e.raw.length,sha256:hash(e.raw)}]});}
 // 12.4-1/2/3: M439 confidence and correction on final0.186 (M336 gates; exact M253 projections).
 const conf=evidence(439,'CONFIDENCE').d;
 for(const k of ['primary','accurate','denied','unknown','no-opportunity','continuation','hidden-world','old155-preserved','formula'])expect(conf[k],k).toBeDefined();
 expect(conf['hidden-world'].wholeStateOutputsHiddenInvariant).toBe(true);expect(conf.continuation.exactRepeatRestore).toBe(true);
 expect(conf.formula).toMatchObject({prefixes:17,nonBinaryExcluded:true,duplicateRejected:true,unknownAbsent:true});
 expect(conf['old155-preserved'].oldShapeRetained).toBe(true);
 // 12.4-4..9: M521–M523 correspondence with accepted M337/M338/M339.
 const causal=evidence(521,'CAUSAL').d,expectation=evidence(522,'EXPECTATION').d,control=evidence(523,'CONTROL').d;
 const c=(x:any)=>({parts:x.parts.length,rows:x.traceRows,strict:x.strict.length,order:x.descriptionOrder.length});
 const corr={causal:c(causal.correspondence521),expectation:c(expectation.correspondence522),control:c(control.correspondence523)};
 expect(corr).toEqual({causal:{parts:11,rows:4121,strict:0,order:0},expectation:{parts:9,rows:5362,strict:0,order:0},control:{parts:7,rows:1178,strict:0,order:0}});
 expect([causal.correspondence521.accepted,expectation.correspondence522.accepted,control.correspondence523.accepted]).toEqual(['M337_CAUSAL','M338_EXPECTATION','M339_CONTROL'].map(s=>'docs/planning/ASSEMBLED_CHARACTER_'+s+'_EVIDENCE.json'));
 const clauses={
  '12.4-1 uncertain but approximately correct belief':'M439 (M336 accurate report: mean0/confidence1/2; unknown absent, not zero)',
  '12.4-2 confidently wrong belief':'M439 (M336 eight misleading claims: mean1/confidence8/9 reaching actual appraisal and execution)',
  '12.4-3 contradictory evidence':'M439 (M336 later contradiction: 8/17 with17/18; denied/no-opportunity retain 8/9; 17 formula prefixes)',
  '12.4-4 hidden cause':'M521 (M337 hidden obstruction changes actual Blocked/Applied while safe reports, expression and recipient knowledge stay equal)',
  '12.4-5 mistaken attribution':'M521 (M337 explanation1/10 from available evidence, delivered at6; unknown cause and not-failure give none)',
  '12.4-6 repeated prediction error':'M522 (M338 errors1,1/2,1/4 give expectations1/2,3/4,7/8; report7/8 differs from1)',
  '12.4-7 learning specific action-outcome contingency':'M522 (M338 separate A/B histories; B-only outcomes leave A at7/8)',
  '12.4-8 reduced perceived controllability':'M523 (M339 learned control1->0: U0->119/200, situation reason0->3, probability25/72->7/9; unknown Unavailable)',
  '12.4-9 evidence later correcting prior attribution':'M521 (M337 later evidence corrects1/10 to9/10, delivered at8; recipient holds both; denied keeps1/10)'};
 const failures=integrity.reduce((n:number,r:any)=>n+r.retainedFailures,0);
 const out={candidate:'0.186',plan,integrity,correspondence:corr,clauses,retainedFailures:failures};
 console.info('M524 REVIEW',JSON.stringify({packages:integrity.length,tests:integrity.reduce((n:number,r:any)=>n+r.tests,0),failures}));
 const file='docs/planning/ASSEMBLED_CHARACTER_M524_EVIDENCE.json';expect(existsSync(file)).toBe(false);writeFileSync(file,JSON.stringify(out,null,2)+'\n');
});
