/** M554: final Family12.12 (all eight clauses) receipt review on final0.186.
 * Finite review of the M541–M553 final replay receipts only: no simulation. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Archived evidence.
import {gunzipSync} from 'node:zlib';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const plan='af2577cd';
const logPath=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_CHECKS.txt';
const load=(name:string)=>{const p='docs/planning/'+name,a='evidence-archives/'+name+'.gz';
 const raw:Uint8Array=existsSync(p)?readFileSync(p):gunzipSync(readFileSync(a));if(existsSync(a))expect(hash(gunzipSync(readFileSync(a))),name+' archive').toBe(hash(raw));
 return {name,raw,d:JSON.parse(new TextDecoder().decode(raw))};};
const PACKAGES=[541,542,543,544,545,546,547,548,549,550,551,552,553];
// Named passing tests per package: exact count and the gates that must be among them (diag550/ctl551 are the logged
// temporary controls of the M550 diagnosis).
const EXPECT:Record<number,{count:number;required:RegExp[]}>={
 541:{count:20,required:[/^final541 cohort [0-7] (full|partial)$/,/^final541 belief cause gate$/,/^final541 actual raw regression$/,/^correspondence541 /]},
 542:{count:12,required:[/^final542observer native (main|private|hidden|correct|blind0|blind2)$/,/^final542observer isolation and correction gate$/,/^final542observer preservation$/,/^final542observer zero formation carry$/,/^final542observer mixed standing preservation$/,/^correspondence542 /]},
 543:{count:6,required:[/^final543 history [0-3]$/,/^correspondence543 /]},
 544:{count:6,required:[/^final543 history [4-7]$/,/^final543 persistence and reversal gate$/,/^correspondence544 /]},
 545:{count:8,required:[/^final545 (trivial|partial|pressured|withheld|absentMeaning|unaccepted)$/,/^correspondence545 /]},
 546:{count:6,required:[/^final546 (attendance|attendanceDenied|hidden)$/,/^final546 captured privacy and execution gate$/,/^correspondence546 /]},
 547:{count:10,required:[/^final547 (hidden|failedDelivery|deniedExecution|correctDisplay|noPrivateEvidence|noRecipients|otherRecipient)$/,/^final547 captured privacy and execution gate$/,/^correspondence547 /]},
 548:{count:6,required:[/^final548 native [0-3]$/,/^correspondence548 /]},
 549:{count:7,required:[/^final548 native [4-7]$/,/^final548 captured causal and probability gate$/,/^final548 exact repeat$/,/^correspondence549 /]},
 550:{count:13,required:[/^final550 native (instruction0|main0|main6|correction0)$/,/^final550 predecessor fractional control$/,/^final550 composed self and cost motives$/,/^final550 captured probability and qualification$/,/^final550 authenticated cost basis gate$/,/^final550 distinct motive ownership$/,/^final550 final support and null disposition$/,/^final550 repeat rollback and no-declaration carry$/,/^diag550 /]},
 551:{count:2,required:[/^ctl551 /,/^correspondence550 /]},
 552:{count:9,required:[/^final552 native main[1-57]$/,/^final552 captured probability and qualification$/,/^final552 final support and null disposition$/,/^correspondence552 /]},
 553:{count:11,required:[/^final553 native (withheld0|noPenalty0|falseZero0|hiddenPower0|explicitHigh0|failedLater0|otherDemander0|noDemand0|withheldLater0)$/,/^final553 original controls and privacy$/,/^correspondence553 /]},
};
// Every required pattern must be matched by as many named tests as its alternatives/ranges imply.
const MULTIPLICITY=(r:RegExp)=>{let n=1;
 for(const m of r.source.matchAll(/\[([^\]]+)\]/g)){let k=0;for(const p of m[1].matchAll(/(\w)(?:-(\w))?/g))k+=p[2]?p[2].charCodeAt(0)-p[1].charCodeAt(0)+1:1;n*=k;}
 for(const m of r.source.matchAll(/\(([^()]*\|[^()]*)\)/g))n*=m[1].split('|').length;return n;};
const testName=(l:string)=>l.replace(/^\s*[✓×]\s+/,'').replace(/^.*?> /,'').replace(/\s+\d+ms$/,'').trim();
const passedIn=(n:number)=>new Set<string>(readFileSync(logPath(n),'utf8').split('\n').filter((l:string)=>/^\s*✓ /.test(l)&&!/\(\d+ tests?/.test(l)).map(testName));
const ACCEPTED:Record<number,string>={541:'M402',542:'M402_OBSERVER',543:'M403',544:'M403',545:'M406',546:'M409',547:'M408',548:'M410',549:'M410',550:'M413',552:'M414',553:'M415'};
it('acceptance554 final Family12.12 receipt review',()=>{
 const integrity:any[]=[],corr:Record<string,unknown>={};
 for(const n of PACKAGES){const p=logPath(n);expect(existsSync(p),p).toBe(true);const log:string=readFileSync(p,'utf8'),lines:string[]=log.split('\n'),exits=[...log.matchAll(/^EXIT (-?\d+);/gm)].map(m=>Number(m[1]));
  expect(exits.at(-1),'M'+n+' last logged command').toBe(0);
  const named=(mark:string):Set<string>=>new Set<string>(lines.filter(l=>new RegExp('^\\s*'+mark+' ').test(l)&&!/\(\d+ tests?/.test(l)).map(testName));
  const passed=named('✓'),failed=named('×');
  expect(passed.size,'M'+n+' named passing tests').toBe(EXPECT[n].count);
  for(const r of EXPECT[n].required){const hits=[...passed].filter(t=>r.test(t)).length,want=MULTIPLICITY(r);expect(hits,'M'+n+' '+r).toBe(want);}
  for(const t of failed)expect(passed.has(t)||(n===550&&passedIn(551).has(t)),'M'+n+' failed test later passes (M550 -> its successor M551 only): '+t).toBe(true);
  integrity.push({milestone:'M'+n,accepted:ACCEPTED[n]??'M413 (correspondence550)',tests:passed.size,laterPassedAfterFailure:[...failed],commands:exits.length,retainedFailures:exits.filter(v=>v!==0).length,log:hash(new TextEncoder().encode(log))});}
 // M552: the reboot-interrupted command is noted and its set-aside main4 record equals the rerun's.
 const n552=readFileSync(logPath(552),'utf8');expect(n552).toContain('stopped by an owner-requested reboot');expect(n552).toContain("rerun's main4 record (canonical JSON sha256 667cb7f1183034d9) is identical to the set-aside interrupted record");
 for(const n of [541,542,543,544,545,546,547,548,549,550,552,553]){
  const e=load('ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json'),c=e.d['correspondence'+n];expect(e.d.candidate,'M'+n+' candidate header').toBe('0.186');
  expect(c.accepted).toBe('docs/planning/ASSEMBLED_CHARACTER_'+ACCEPTED[n]+'_EVIDENCE.json');
  corr['M'+n]={records:c.records,blocks:c.blocksByteExact,saves:(c.saves??[]).length,rows:c.traceRows??0,terminal:c.terminalSaveHashDiffersStateExact.length,historicalExcluded:(c.historicalFailedExcluded??[]).length,retained:c.retainedFailures.length,...(c.instructionOrder?{instructionOrder:[c.instructionOrder.reportExchanges.length,c.instructionOrder.selfBeliefRows.length]}:{}),...(c.domainGateEqualsM409?{domainGateEqualsM409:true}:{})};
  for(const s of c.saves??[])expect(s.sameFormationVersion??(n===542),'M'+n+' same-version reader '+s.path).toBe(true);
  const at=integrity.find(r=>r.milestone==='M'+n);at.evidence={file:e.name,bytes:e.raw.length,sha256:hash(e.raw)};}
 expect(corr).toEqual({
  M541:{records:18,blocks:160,saves:0,rows:0,terminal:16,historicalExcluded:0,retained:0},
  M542:{records:10,blocks:254,saves:1,rows:467,terminal:5,historicalExcluded:1,retained:0},
  M543:{records:4,blocks:168,saves:1,rows:920,terminal:3,historicalExcluded:0,retained:0},
  M544:{records:5,blocks:168,saves:0,rows:0,terminal:4,historicalExcluded:0,retained:0},
  M545:{records:6,blocks:18,saves:6,rows:5136,terminal:6,historicalExcluded:0,retained:0},
  M546:{records:4,blocks:273,saves:3,rows:2583,terminal:3,historicalExcluded:3,retained:0},
  M547:{records:7,blocks:637,saves:7,rows:5975,terminal:7,historicalExcluded:4,retained:0,domainGateEqualsM409:true},
  M548:{records:4,blocks:452,saves:5,rows:4293,terminal:3,historicalExcluded:0,retained:0},
  M549:{records:6,blocks:468,saves:4,rows:3431,terminal:4,historicalExcluded:0,retained:0},
  M550:{records:11,blocks:204,saves:6,rows:4667,terminal:4,historicalExcluded:0,retained:2,instructionOrder:[6,4]},
  M552:{records:8,blocks:313,saves:6,rows:5130,terminal:6,historicalExcluded:0,retained:0},
  M553:{records:10,blocks:367,saves:9,rows:7466,terminal:9,historicalExcluded:0,retained:0}});
 expect(integrity.map(r=>r.retainedFailures)).toEqual([0,2,0,0,0,0,0,0,0,1,1,0,0]);
 const clauses={
  '12.12-1 repeated meaningful cross-context expression':'M546/M547 (M409/M408 live cross-context domains; all-final domain gate) and M548/M549 (M410 undertaking meaning, causal and probability gate over eight seeds)',
  '12.12-2 trivial repetition creates no identity':'M545 (M406 trivial, partial, pressured, withheld, absentMeaning, unaccepted: formation empty, P zero, beliefs unknown)',
  '12.12-3 coerced action is not voluntary evidence':'M550–M553 (M413–M415 enacted refusal cost: repair, full cohort, nine original controls and privacy)',
  '12.12-4 belief persists despite one contrary act':'M543/M544 (M403 eight histories; persistence gate)',
  '12.12-5 self-concept affects later motivation':'M541 (M402 cohort and belief cause gate) and M550 (composed self and cost motives)',
  '12.12-6 observer belief differs from self-concept':'M542 (M402 observer native cases, isolation and correction gate)',
  '12.12-7 long-run dispositional adaptation':'M543/M544 (M403 histories to101) and M548/M549 (M410 eight seeds)',
  '12.12-8 reversal and recovery after biography changes':'M544 (M403 reversal gate over all eight seeds)'};
 const failures=integrity.reduce((n:number,r:any)=>n+r.retainedFailures,0);
 const out={candidate:'0.186',plan,integrity,correspondence:corr,clauses,retainedFailures:failures,m552Interruption:'noted; set-aside main4 equal to rerun'};
 console.info('M554 REVIEW',JSON.stringify({packages:integrity.length,tests:integrity.reduce((n:number,r:any)=>n+r.tests,0),failures}));
 const target='docs/planning/ASSEMBLED_CHARACTER_M554_EVIDENCE.json';expect(existsSync(target)).toBe(false);writeFileSync(target,JSON.stringify(out,null,2)+'\n');
});
