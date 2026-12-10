/** M540: final Family12.14 (all eight clauses) receipt review on final0.186.
 * Finite review of the M533–M539 final replay receipts only: no simulation. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Archived evidence.
import {gunzipSync} from 'node:zlib';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const plan='bbcf6183';
const logPath=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_CHECKS.txt';
const load=(name:string)=>{const p='docs/planning/'+name,a='evidence-archives/'+name+'.gz';
 const raw:Uint8Array=existsSync(p)?readFileSync(p):gunzipSync(readFileSync(a));if(existsSync(a))expect(hash(gunzipSync(readFileSync(a))),name+' archive').toBe(hash(raw));
 return {name,raw,d:JSON.parse(new TextDecoder().decode(raw))};};
const PACKAGES=[533,534,535,536,537,538,539];
const ACCEPTED:Record<number,string>={533:'M356',534:'M357',535:'M358',536:'M359',537:'M360',538:'M361',539:'M362'};
// Named passing tests per package (gates plus correspondence): exact count and the gates that must be among them.
const EXPECT:Record<number,{count:number;required:RegExp[]}>={
 533:{count:4,required:[/^finalInterference admission and original-source inventory$/,/^finalInterference clear and blocked/,/^finalInterference hidden causes/,/^correspondence533 /]},
 534:{count:7,required:[/^finalInterference denied report/,/^finalInterference unobserved opportunity/,/^finalInterference contrary correction/,/^finalInterference successor receipts/,/^finalInterference primary terminal receipts/,/^finalInterference late correction rollback/,/^correspondence534 /]},
 535:{count:4,required:[/^finalScope native scope/,/^finalScope absent acquisition/,/^finalScope acquisition and witness/,/^correspondence535 /]},
 536:{count:6,required:[/^finalStakeholder correction connects/,/^finalStakeholder visibility and nonrecipient/,/^finalStakeholder exact continuation/,/^finalStakeholder admission ownership/,/^finalStakeholder captured receiving diagnosis$/,/^correspondence536 /]},
 537:{count:5,required:[/^finalRepeated admission allows/,/^finalRepeated repeated execution/,/^finalRepeated hidden repeated blockers/,/^finalRepeated repeated knowledge exact continuation/,/^correspondence537 /]},
 538:{count:4,required:[/^finalCompetence four real skill/,/^finalCompetence denied success/,/^finalCompetence current acquired-skill continuation/,/^correspondence538 /]},
 539:{count:6,required:[/^finalOpportunity lost opportunity/,/^finalOpportunity full continuation/,/^finalOpportunity admission privacy/,/^finalOpportunity opportunity loss blocks/,/^finalOpportunity opportunity transfer/,/^correspondence539 /]},
};
const testName=(l:string)=>l.replace(/^\s*[✓×]\s+/,'').replace(/^.*?> /,'').replace(/\s+\d+ms$/,'').trim();
it('acceptance540 final Family12.14 receipt review',()=>{
 const integrity:any[]=[],corr:Record<string,unknown>={};
 for(const n of PACKAGES){const p=logPath(n);expect(existsSync(p),p).toBe(true);const log:string=readFileSync(p,'utf8'),lines:string[]=log.split('\n'),exits=[...log.matchAll(/^EXIT (-?\d+);/gm)].map(m=>Number(m[1]));
  expect(exits.at(-1),'M'+n+' last logged command').toBe(0);
  const named=(mark:string):Set<string>=>new Set<string>(lines.filter(l=>new RegExp('^\\s*'+mark+' ').test(l)&&!/\(\d+ tests?/.test(l)).map(testName));
  const passed=named('✓'),failed=named('×');
  expect(passed.size,'M'+n+' named passing tests').toBe(EXPECT[n].count);
  for(const r of EXPECT[n].required)expect([...passed].some(t=>r.test(t)),'M'+n+' '+r).toBe(true);
  for(const t of failed)expect(passed.has(t),'M'+n+' failed test later passes: '+t).toBe(true);
  const e=load('ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json'),c=e.d['correspondence'+n];
  expect(e.d.candidate,'M'+n+' candidate header').toBe('0.186');
  expect(c.accepted).toBe('docs/planning/ASSEMBLED_CHARACTER_'+ACCEPTED[n]+'_EVIDENCE.json');
  expect(c.strict,'M'+n+' strict').toEqual([]);expect(c.descriptionOrder,'M'+n+' description order').toEqual([]);expect(c.retainedFailures,'M'+n+' failed records').toEqual([]);
  corr['M'+n]={saves:c.saves.length,parts:(c.parts??[]).length,rows:c.traceRows,historicalExcluded:c.historicalFailedExcluded??[],oldVersionExact:(c.oldVersionExact??[]).length,registryIdentity:(c.registryIdentity??[]).length};
  integrity.push({milestone:'M'+n,accepted:ACCEPTED[n],tests:passed.size,laterPassedAfterFailure:[...failed],commands:exits.length,retainedFailures:exits.filter(v=>v!==0).length,log:hash(new TextEncoder().encode(log)),evidence:{file:e.name,bytes:e.raw.length,sha256:hash(e.raw)}});}
 const failure359='currentStakeholder correction connects actual own observations to later causal knowledge-0-failed-87804d265099';
 expect(corr).toEqual({
  M533:{saves:8,parts:0,rows:2472,historicalExcluded:[],oldVersionExact:0,registryIdentity:0},
  M534:{saves:9,parts:0,rows:5553,historicalExcluded:[],oldVersionExact:0,registryIdentity:0},
  M535:{saves:7,parts:0,rows:4329,historicalExcluded:[],oldVersionExact:0,registryIdentity:0},
  M536:{saves:8,parts:1,rows:2673,historicalExcluded:[failure359],oldVersionExact:0,registryIdentity:0},
  M537:{saves:6,parts:1,rows:3667,historicalExcluded:[],oldVersionExact:0,registryIdentity:0},
  M538:{saves:7,parts:1,rows:4885,historicalExcluded:[],oldVersionExact:0,registryIdentity:0},
  M539:{saves:9,parts:1,rows:2766,historicalExcluded:['delay-admission-diagnosis'],oldVersionExact:2,registryIdentity:2}});
 expect(integrity.map(r=>r.retainedFailures)).toEqual([0,0,0,0,0,0,2]);
 const clauses={
  '12.14-1 chosen success':'M538 (M361 trained/free) and M539 (M362 available): actual competent chosen effects succeed and supply permitted outcomes',
  '12.14-2 incapacity':'M538 (M361 untrained/free fails under the same complete intent/expression/plan; skill, confidence and observed failure distinct)',
  '12.14-3 lost opportunity':'M539 (M362 source100 after frozen choice90 prevents execution110; delay2 keeps committed receipt12, never queues blocked10)',
  '12.14-4 external prevention':'M536–M538 (M359–M361 actual competent attempts physically blocked by a governed passive person; frozen intent remains)',
  '12.14-5 repeated interference':'M533–M535 (M356–M358 all13+2 histories) and M537 (M360 two actual attempts)',
  '12.14-6 witnessed cause':'M536 (M359 swapped/both/local actor evidence) and M535 (M358 joint witness/acquisition)',
  '12.14-7 outcome-only observer':'M536–M539 (M359–M362 failed outcomes without permitted causes stay Unknown; denied success/failure leave knowledge absent)',
  '12.14-8 later explanation':'M536 (M359 negative/new positive/duplicate reports) and M534 (M357 prospective correction) change later knowledge only'};
 const failures=integrity.reduce((n:number,r:any)=>n+r.retainedFailures,0);
 const out={candidate:'0.186',plan,integrity,correspondence:corr,clauses,retainedFailures:failures};
 console.info('M540 REVIEW',JSON.stringify({packages:integrity.length,tests:integrity.reduce((n:number,r:any)=>n+r.tests,0),failures}));
 const target='docs/planning/ASSEMBLED_CHARACTER_M540_EVIDENCE.json';expect(existsSync(target)).toBe(false);writeFileSync(target,JSON.stringify(out,null,2)+'\n');
});
