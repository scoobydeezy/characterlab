/** M562: final Family12.15 (all twelve clauses) receipt review on final0.186.
 * Finite review of the M559–M561 final replay receipts only: no simulation. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Archived evidence.
import {gunzipSync} from 'node:zlib';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const plan='7bfc5a6b';
const logPath=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_CHECKS.txt';
const load=(name:string)=>{const p='docs/planning/'+name,a='evidence-archives/'+name+'.gz';
 const raw:Uint8Array=existsSync(p)?readFileSync(p):gunzipSync(readFileSync(a));if(existsSync(a))expect(hash(gunzipSync(readFileSync(a))),name+' archive').toBe(hash(raw));
 return {name,raw,d:JSON.parse(new TextDecoder().decode(raw))};};
const PACKAGES=[559,560,561];
// Named (file-prefixed) passing tests per package: exact count and the gates that must be among them. Standing coexistence
// and the five longitudinal public suites (M559) log unprefixed names and are reviewed by their command's summary lines.
const EXPECT:Record<number,{count:number;required:RegExp[]}>={
 559:{count:5,required:[/^final559 layout$/,/^final559 current (false|true)$/,/^final559 continuation$/,/^correspondence559 /]},
 560:{count:8,required:[/^final560 primary$/,/^final560 capacity binding$/,/^final560 captured primary proof$/,/^capacity420 (admits|rejects|preserves unit|preserves every)/,/^correspondence560 /]},
 561:{count:4,required:[/^final560 (denied|hidden)$/,/^final560 continuation$/,/^correspondence561 /]},
};
const MULTIPLICITY=(r:RegExp)=>{let n=1;
 for(const m of r.source.matchAll(/\[([^\]]+)\]/g)){let k=0;for(const p of m[1].matchAll(/(\w)(?:-(\w))?/g))k+=p[2]?p[2].charCodeAt(0)-p[1].charCodeAt(0)+1:1;n*=k;}
 for(const m of r.source.matchAll(/\(([^()]*\|[^()]*)\)/g))n*=m[1].split('|').length;return n;};
const testName=(l:string)=>l.replace(/^\s*[✓×]\s+/,'').replace(/^.*?> /,'').replace(/\s+\d+ms$/,'').trim();
const command=(log:string,start:string)=>{const c=log.split('\nCOMMAND ').filter((x:string)=>x.startsWith(start));expect(c,'command '+start).toHaveLength(1);expect(c[0]).toMatch(/^EXIT 0;/m);return c[0] as string;};
it('acceptance562 final Family12.15 receipt review',()=>{
 const integrity:any[]=[],corr:Record<string,unknown>={};
 for(const n of PACKAGES){const p=logPath(n);expect(existsSync(p),p).toBe(true);const log:string=readFileSync(p,'utf8'),lines:string[]=log.split('\n'),exits=[...log.matchAll(/^EXIT (-?\d+);/gm)].map(m=>Number(m[1]));
  expect(exits.at(-1),'M'+n+' last logged command').toBe(0);
  const named=(mark:string):Set<string>=>new Set<string>(lines.filter(l=>new RegExp('^\\s*'+mark+' src/test/.* > ').test(l)).map(testName));
  const passed=named('✓'),failed=named('×');
  expect(passed.size,'M'+n+' named passing tests').toBe(EXPECT[n].count);
  for(const r of EXPECT[n].required){const hits=[...passed].filter(t=>r.test(t)).length,want=MULTIPLICITY(r);expect(hits,'M'+n+' '+r).toBe(want);}
  for(const t of failed)expect(passed.has(t),'M'+n+' failed test later passes: '+t).toBe(true);
  expect(lines.filter(l=>/^\s*× /.test(l)&&!/ src\/test\/.* > /.test(l)),'M'+n+' unprefixed failures').toEqual([]);
  integrity.push({milestone:'M'+n,tests:passed.size,laterPassedAfterFailure:[...failed],commands:exits.length,retainedFailures:exits.filter(v=>v!==0).length,log:hash(new TextEncoder().encode(log))});}
 // M559: standing coexistence and the five longitudinal public suites, each in one passing command.
 const m559=readFileSync(logPath(559),'utf8');
 const coexist=command(m559,'npx vitest run src/test/assembledStandingCoexistence.test.ts');expect(coexist).toMatch(/^\s+Tests {2}1 passed \(1\)$/m);
 const pub=command(m559,'npx vitest run src/test/longitudinalPublic.test.ts src/test/longitudinalRoutine.test.ts src/test/longitudinalGoal.test.ts src/test/longitudinalGoalHorizon.test.ts src/test/longitudinalPersonalLoss.test.ts');
 expect(pub).toMatch(/^\s+Test Files {2}5 passed \(5\)$/m);expect(pub).toMatch(/^\s+Tests {2}36 passed \(36\)$/m);
 integrity[0].unprefixed={standingCoexistence:1,longitudinalPublicSuites:{files:5,tests:36}};
 const ev=(n:number)=>{const e=load('ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json');expect(e.d.candidate,'M'+n+' candidate header').toBe('0.186');expect(e.d.production).toBe('063bdd72');integrity.find(r=>r.milestone==='M'+n).evidence={file:e.name,bytes:e.raw.length,sha256:hash(e.raw)};return e.d;};
 const c559=ev(559).correspondence559;expect(c559.accepted).toBe('docs/planning/ASSEMBLED_CHARACTER_M419_EVIDENCE.json');
 for(const s of c559.saves)expect(s.sameFormationVersion,'M559 same-version reader '+s.path).toBe(true);
 corr.M559={records:c559.records,blocks:c559.blocksByteExact,saves:c559.saves.length,rows:c559.traceRows,terminal:c559.terminalSaveHashDiffersStateExact.length,historicalExcluded:c559.historicalFailedExcluded.length,retained:c559.retainedFailures.length};
 const c560=ev(560).correspondence560;expect(c560.accepted).toBe('docs/planning/ASSEMBLED_CHARACTER_M420_EVIDENCE.json');expect(c560.capturedPrimaryEqual).toBe(true);expect(c560.capacityBindingEqual).toBe(true);
 corr.M560={primaryBlocksEqualFailure4:c560.primaryBlocksEqualFailure4.length,primaryValues:c560.primaryValuesEqual.length,draws:c560.draws,historicalExcluded:c560.historicalExcluded.length,retained:c560.retainedFailures.length};
 const c561=ev(561).correspondence561;expect(c561.accepted).toBe('docs/planning/ASSEMBLED_CHARACTER_M421_EVIDENCE.json');
 corr.M561={records:c561.records,blocks:c561.blocksByteExact,values:c561.valuesExact,historicalExcluded:c561.historicalFailedExcluded.length,retained:c561.retainedFailures.length};
 expect(corr).toEqual({
  M559:{records:5,blocks:10,saves:4,rows:2736,terminal:0,historicalExcluded:1,retained:0},
  M560:{primaryBlocksEqualFailure4:7,primaryValues:5,draws:2,historicalExcluded:7,retained:0},
  M561:{records:7,blocks:14,values:1266,historicalExcluded:0,retained:0}});
 expect(integrity.map(r=>r.retainedFailures)).toEqual([1,0,0]);
 const clauses={
  '12.15-1 development':'M560 (M420 native primary: event-time formation qualifies at4) and M559 (M419 current carry qualifications)',
  '12.15-2 routines':'M560 (native primary and captured proof: acquired cue access offers the learned route at46, p=7/9) and M559 (routine public suite)',
  '12.15-3 memories':'M560 (native primary: real episode loss, retained detail39 and summary recall43) and M559 (public suite)',
  '12.15-4 relationships':'M559 (M419 two encounters; REL byte-stable through episodic expiry) and M560 (REL stable9–46)',
  '12.15-5 skill':'M560 (native primary K1/8..9/16, actual36 fails and44 succeeds; adaptation capacity) and M559 (current disuse)',
  '12.15-6 goals':'M560 (native primary: A quiet, B live at46; own motive0) and M559 (goal and goal horizon public suites)',
  '12.15-7 identity':'M559 (current carry: qualified expression, BIO stable; standing coexistence) and M561 (denied keeps P equal to the primary)',
  '12.15-8 habits':'M561 (denied: no receipts and no route offer) against M560 (primary receipts and offer)',
  '12.15-9 changing expectations':'M560 (native primary: earned reward estimate changes) and M561 (denied: no estimate before the probe)',
  '12.15-10 consolidation':'M560 (native primary: one summary, reconstructed43 from both sources)',
  '12.15-11 loss':'M560 (native primary: episodic loss, interference and disuse; BIO/REL kept) and M559 (personal loss public suite)',
  '12.15-12 adaptation':'M560 (native primary: practice restores execution at44) and M561 (denied p contrast, hidden state identity, continuation from39)'};
 const failures=integrity.reduce((n:number,r:any)=>n+r.retainedFailures,0);
 const out={candidate:'0.186',plan,integrity,correspondence:corr,clauses,retainedFailures:failures};
 console.info('M562 REVIEW',JSON.stringify({packages:integrity.length,tests:integrity.reduce((n:number,r:any)=>n+r.tests,0),unprefixed:37,failures}));
 const target='docs/planning/ASSEMBLED_CHARACTER_M562_EVIDENCE.json';expect(existsSync(target)).toBe(false);writeFileSync(target,JSON.stringify(out,null,2)+'\n');
});
