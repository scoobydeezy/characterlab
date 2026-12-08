/** M532: final Family12.7 (all eight clauses) receipt review on final0.186.
 * Finite review of the M447, M448 and M525–M531 final replay receipts only: no simulation. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Archived evidence.
import {gunzipSync} from 'node:zlib';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const plan='c7d3c888';
const logPath=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_CHECKS.txt';
const load=(name:string)=>{const p='docs/planning/'+name,a='evidence-archives/'+name+'.gz';
 const raw:Uint8Array=existsSync(p)?readFileSync(p):gunzipSync(readFileSync(a));if(existsSync(a))expect(hash(gunzipSync(readFileSync(a))),name+' archive').toBe(hash(raw));
 return {name,raw,d:JSON.parse(new TextDecoder().decode(raw))};};
const FILES:Record<number,string[]>={447:['EVIDENCE'],448:['EVIDENCE'],525:['EVIDENCE'],526:['BENEFIT','ROLLBACK','CORRESPONDENCE'],527:['EVIDENCE'],528:['EVIDENCE'],529:['EVIDENCE'],530:['EVIDENCE'],531:['EVIDENCE']};
const file=(n:number,part:string)=>'ASSEMBLED_CHARACTER_M'+n+'_'+part+'.json';
// Named passing tests per package: exact count and the gates that must be among them.
const EXPECT:Record<number,{count:number;required:RegExp[]}>={
 447:{count:4,required:[/^family447 performance monitoring switches actual route$/,/^family447 acquired habit/,/^family447 rumination interruption/,/^family447 workspace capacity/]},
 448:{count:6,required:[/^schedule448 final first nine$/,/^schedule448 final last nine$/,/^schedule448 continuation rollback/,/^schedule448 full correspondence and privacy$/,/^schedule448 admission/,/^schedule448 preserved early/]},
 525:{count:29,required:[/^final525 benefit344 original 26$/,/^final525 benefit344 complete semantic carry$/,/^correspondence525 /]},
 526:{count:7,required:[/^final526 benefit345 first actual loop/,/^final526 benefit345 pending-delivery/,/^final526 benefit345 admission/,/^final526 benefit345 zero later/,/^final526 benefit345 all reached choice phases/,/^final526 benefit345 preserved source/,/^correspondence526 /]},
 527:{count:18,required:[/^final527 temporal346 admission/,/^final527 temporal346 saved-cohortA/,/^final527 temporal346 current source/,/^correspondence527 /]},
 528:{count:17,required:[/^final528 temporal347 complete correspondence/,/^final528 temporal347 main repeat/,/^final528 temporal347 correction continuation/,/^final528 temporal347 classified findings/,/^final528 temporal347 current source/,/^correspondence528 /]},
 529:{count:11,required:[/^final529 postpone348 admission/,/^final529 postpone348 repeat continuation/,/^final529 postpone348 hidden reminder/,/^final529 postpone348 current source/,/^correspondence529 /]},
 530:{count:19,required:[/^final530 postpone349 retained current/,/^final530 postpone349 complete correspondence/,/^final530 postpone349 classified findings/,/^final530 postpone349 current source/,/^correspondence530 /]},
 531:{count:3,required:[/^final531 privacy350 physically matched/,/^final531 privacy350 classify embodied/,/^correspondence531 /]},
};
const testName=(l:string)=>l.replace(/^\s*[✓×]\s+/,'').replace(/^.*?> /,'').replace(/\s+\d+ms$/,'').trim();
it('acceptance532 final Family12.7 receipt review',()=>{
 const integrity:any[]=[];
 for(const n of [447,448,525,526,527,528,529,530,531]){const p=logPath(n);expect(existsSync(p),p).toBe(true);const log:string=readFileSync(p,'utf8'),lines:string[]=log.split('\n'),exits=[...log.matchAll(/^EXIT (-?\d+);/gm)].map(m=>Number(m[1]));
  expect(exits.at(-1),'M'+n+' last logged command').toBe(0);
  const named=(mark:string):Set<string>=>new Set<string>(lines.filter((l:string)=>new RegExp('^\\s*'+mark+' ').test(l)&&!/\(\d+ tests?/.test(l)).map(testName));
  const passed=named('✓'),failed=named('×');
  expect(passed.size,'M'+n+' named passing tests').toBe(EXPECT[n].count);
  for(const r of EXPECT[n].required)expect([...passed].some(t=>r.test(t)),'M'+n+' '+r).toBe(true);
  for(const t of failed)expect(passed.has(t),'M'+n+' failed test later passes: '+t).toBe(true);
  integrity.push({milestone:'M'+n,tests:passed.size,laterPassedAfterFailure:[...failed],commands:exits.length,retainedFailures:exits.filter(v=>v!==0).length,log:hash(new TextEncoder().encode(log)),
   evidence:FILES[n].map(part=>{const e=load(file(n,part));return {file:e.name,bytes:e.raw.length,sha256:hash(e.raw)};})});}
 // M525–M531 correspondence with accepted M344–M350 (0.167).
 const c=(n:number,part='EVIDENCE')=>load(file(n,part)).d['correspondence'+n];
 const shape=(x:any)=>({parts:(x.parts??[]).length,saves:x.saves.length,registries:(x.registries??[]).length,exact:x.exact.length,rows:x.traceRows,strict:x.strict.length,order:x.descriptionOrder.length,retained:(x.retainedFailures??[]).length});
 const corr={M525:shape(c(525)),M526:shape(c(526,'BENEFIT')),M527:shape(c(527)),M528:shape(c(528)),M529:shape(c(529)),M530:shape(c(530)),M531:shape(c(531))};
 expect(corr).toEqual({
  M525:{parts:0,saves:26,registries:0,exact:130,rows:4581,strict:0,order:0,retained:0},
  M526:{parts:7,saves:7,registries:0,exact:6,rows:1722,strict:0,order:0,retained:1},
  M527:{parts:0,saves:14,registries:14,exact:17,rows:6700,strict:0,order:0,retained:0},
  M528:{parts:0,saves:14,registries:11,exact:11,rows:5786,strict:0,order:0,retained:2},
  M529:{parts:0,saves:9,registries:6,exact:14,rows:3985,strict:0,order:0,retained:0},
  M530:{parts:0,saves:14,registries:14,exact:28,rows:7165,strict:0,order:0,retained:0},
  M531:{parts:0,saves:1,registries:0,exact:2,rows:523,strict:0,order:0,retained:0}});
 expect(c(525).finalOnly).toEqual({finalFormationReports:52});expect(c(525).within).toEqual(['terminal-differences']);
 expect(c(526,'BENEFIT').compactOutputHashes).toEqual(['main-1-received','immediateLarge-1-received','unknown-1-received']);
 expect(c(526,'BENEFIT').receipts).toEqual({ROLLBACK:'equal except identity hashes',CORRESPONDENCE:'equal except identity hashes'});
 const accepted=[525,527,528,529,530,531].map(n=>c(n).accepted);
 expect(accepted).toEqual(['M344','M346','M347','M348','M349','M350'].map(m=>'docs/planning/ASSEMBLED_CHARACTER_'+m+'_EVIDENCE.json'));
 expect(c(526,'BENEFIT').accepted).toBe('docs/planning/ASSEMBLED_CHARACTER_M345_BENEFIT.json');
 const clauses={
  '12.7-1 wanting without acting now':'M529–M531 (M348–M350: live accessible feasible work, positive grounds and actual postponement; matched privacy)',
  '12.7-2 retaining future intention':'M448 (M342 18 original intention histories); M528 (M347 later pursuit of the retained long goal)',
  '12.7-3 multiple strategies for one goal':'M447 (M341 monitoring); M448 (M342 recalled route A/B and receiving)',
  '12.7-4 abandon strategy, retain goal':'M447 (M341 actual A/A/B after repeated failures with the goal retained)',
  '12.7-5 procrastination':'M529–M531 (M348–M350 all20 originals, later work, original controls and matched privacy)',
  '12.7-6 delayed gratification':'M525/M526 (M344/M345 all26 originals, wait/delivery/receipt, controls and rollback)',
  '12.7-7 forgetting intention':'M448 (M342 loss/access/cue/route/receipt controls, exact continuation and rollback)',
  '12.7-8 conflicting independent goals':'M527/M528 (M346/M347 all25 originals, independent receiving and retirement, continuation and rollback)'};
 const failures=integrity.reduce((n:number,r:any)=>n+r.retainedFailures,0);
 const out={candidate:'0.186',plan,integrity,correspondence:corr,clauses,retainedFailures:failures};
 console.info('M532 REVIEW',JSON.stringify({packages:integrity.length,tests:integrity.reduce((n:number,r:any)=>n+r.tests,0),failures}));
 const target='docs/planning/ASSEMBLED_CHARACTER_M532_EVIDENCE.json';expect(existsSync(target)).toBe(false);writeFileSync(target,JSON.stringify(out,null,2)+'\n');
});
