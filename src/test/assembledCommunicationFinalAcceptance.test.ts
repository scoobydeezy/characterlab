/** M558: final Family12.13 (all nine clauses) receipt review on final0.186.
 * Finite review of the M555–M557 final replay receipts only: no simulation. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Archived evidence.
import {gunzipSync} from 'node:zlib';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const plan='df3f235e';
const logPath=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_CHECKS.txt';
const load=(name:string)=>{const p='docs/planning/'+name,a='evidence-archives/'+name+'.gz';
 const raw:Uint8Array=existsSync(p)?readFileSync(p):gunzipSync(readFileSync(a));if(existsSync(a))expect(hash(gunzipSync(readFileSync(a))),name+' archive').toBe(hash(raw));
 return {name,raw,d:JSON.parse(new TextDecoder().decode(raw))};};
const PACKAGES=[555,556,557];
// Named (file-prefixed) passing tests per package: exact count and the gates that must be among them. The public suites
// (M556) log unprefixed names and are reviewed by their summary line.
const EXPECT:Record<number,{count:number;required:RegExp[]}>={
 555:{count:15,required:[/^final555 layout$/,/^final555 native contrary$/,/^final555 affect (reassurance|failed)$/,/^final555 review cue independent of topic$/,/^final555 ports and captured liveness$/,/^final555 control (honest|unknown|noContext|hidden|failed|denied)$/,/^final555 persistence and rollback$/,/^final555 old declaration carry$/,/^correspondence555 /]},
 556:{count:7,required:[/^final556 native correction (false|true)$/,/^final556 original (lying|interpretation|display)$/,/^correspondence556 final /,/^correspondence556 original /]},
 557:{count:12,required:[/^final557 layout$/,/^final557 purpose (truth|contrary|contested|disclose|withhold)$/,/^final557 display (positive|zero|disabled|denied)$/,/^final557 affect continuation$/,/^correspondence557 /]},
};
const MULTIPLICITY=(r:RegExp)=>{let n=1;
 for(const m of r.source.matchAll(/\[([^\]]+)\]/g)){let k=0;for(const p of m[1].matchAll(/(\w)(?:-(\w))?/g))k+=p[2]?p[2].charCodeAt(0)-p[1].charCodeAt(0)+1:1;n*=k;}
 for(const m of r.source.matchAll(/\(([^()]*\|[^()]*)\)/g))n*=m[1].split('|').length;return n;};
const testName=(l:string)=>l.replace(/^\s*[✓×]\s+/,'').replace(/^.*?> /,'').replace(/\s+\d+ms$/,'').trim();
const ACCEPTED:Record<string,string>={M555:'M416_EVIDENCE',M556:'M417_EVIDENCE',M556_ORIGINAL:'M417_ORIGINAL',M557:'M418_EVIDENCE'};
it('acceptance558 final Family12.13 receipt review',()=>{
 const integrity:any[]=[],corr:Record<string,unknown>={};
 for(const n of PACKAGES){const p=logPath(n);expect(existsSync(p),p).toBe(true);const log:string=readFileSync(p,'utf8'),lines:string[]=log.split('\n'),exits=[...log.matchAll(/^EXIT (-?\d+);/gm)].map(m=>Number(m[1]));
  expect(exits.at(-1),'M'+n+' last logged command').toBe(0);
  const named=(mark:string):Set<string>=>new Set<string>(lines.filter(l=>new RegExp('^\\s*'+mark+' src/test/.* > ').test(l)).map(testName));
  const passed=named('✓'),failed=named('×');
  expect(passed.size,'M'+n+' named passing tests').toBe(EXPECT[n].count);
  for(const r of EXPECT[n].required){const hits=[...passed].filter(t=>r.test(t)).length,want=MULTIPLICITY(r);expect(hits,'M'+n+' '+r).toBe(want);}
  for(const t of failed)expect(passed.has(t),'M'+n+' failed test later passes: '+t).toBe(true);
  const unprefixedFailed=lines.filter(l=>/^\s*× /.test(l)&&!/ src\/test\/.* > /.test(l));expect(unprefixedFailed,'M'+n+' unprefixed failures').toEqual([]);
  integrity.push({milestone:'M'+n,tests:passed.size,laterPassedAfterFailure:[...failed],commands:exits.length,retainedFailures:exits.filter(v=>v!==0).length,log:hash(new TextEncoder().encode(log))});}
 // M556: the four public suites pass every test in one logged command.
 const m556=readFileSync(logPath(556),'utf8'),pub=m556.split('\nCOMMAND ').find((c:string)=>c.startsWith('npx vitest run src/test/communicationPublic.test.ts src/test/lyingPublic.test.ts src/test/interpretationPublic.test.ts src/test/emotionalDisplayPublic.test.ts'));
 expect(pub,'M556 public suites command').toBeDefined();expect(pub).toMatch(/^\s+Test Files {2}4 passed \(4\)$/m);expect(pub).toMatch(/^\s+Tests {2}127 passed \(127\)$/m);expect(pub).toMatch(/^EXIT 0;/m);
 integrity.find(r=>r.milestone==='M556').publicSuites={files:4,tests:127};
 for(const [k,file,name] of [['M555','ASSEMBLED_CHARACTER_M555_EVIDENCE.json','correspondence555'],['M556','ASSEMBLED_CHARACTER_M556_EVIDENCE.json','correspondence556'],['M557','ASSEMBLED_CHARACTER_M557_EVIDENCE.json','correspondence557']]as const){
  const e=load(file),c=e.d[name];expect(e.d.candidate,k+' candidate header').toBe('0.186');expect(e.d.production).toBe('063bdd72');
  expect(c.accepted).toBe('docs/planning/ASSEMBLED_CHARACTER_'+ACCEPTED[k]+'.json');
  for(const s of c.saves)expect(s.sameFormationVersion,k+' same-version reader '+s.path).toBe(true);
  corr[k]={records:c.records,blocks:c.blocksByteExact,saves:c.saves.length,rows:c.traceRows,terminal:c.terminalSaveHashDiffersStateExact.length,historicalExcluded:c.historicalFailedExcluded.length,retained:c.retainedFailures.length};
  integrity.find(r=>r.milestone===k)[name]={file:e.name,bytes:e.raw.length,sha256:hash(e.raw)};}
 const o=load('ASSEMBLED_CHARACTER_M556_ORIGINAL.json'),oc=o.d.correspondence556original;
 expect(oc.accepted).toBe('docs/planning/ASSEMBLED_CHARACTER_'+ACCEPTED.M556_ORIGINAL+'.json');
 corr.M556_ORIGINAL={records:oc.records,blocks:oc.blocksExact};integrity.find(r=>r.milestone==='M556').correspondence556original={file:o.name,bytes:o.raw.length,sha256:hash(o.raw)};
 expect(corr).toEqual({
  M555:{records:15,blocks:26,saves:8,rows:2920,terminal:6,historicalExcluded:0,retained:0},
  M556:{records:4,blocks:14,saves:4,rows:1860,terminal:0,historicalExcluded:4,retained:0},
  M557:{records:14,blocks:57,saves:4,rows:1616,terminal:7,historicalExcluded:0,retained:0},
  M556_ORIGINAL:{records:3,blocks:677}});
 expect(integrity.map(r=>r.retainedFailures)).toEqual([0,0,0]);
 const clauses={
  '12.13-1 truthful disclosure':'M557 (M418 purpose truth and disclose: learned favorable consequence, live reasons, recipient receives true)',
  '12.13-2 concealment':'M557 (M418 purpose withhold: governed non-speaking action, no assertion, empty recipient histories)',
  '12.13-3 lying':'M557 (M418 purpose contrary and contested), M555 (M416 control unknown) and M556 (M417 original lying, known-false controls)',
  '12.13-4 failed attempted lie':'M555 (M416 affect failed and control failed: intent survives, no semantic evidence) and M556 (original intent-as-delivery alternatives)',
  '12.13-5 reassurance while distressed':'M555 (M416 affect reassurance: actual shared U, false reassuring statement)',
  '12.13-6 accidental leakage':'M555 (M416 review cue independent of topic) and M557 (M418 display positive, zero, disabled, denied)',
  '12.13-7 misunderstood explanation':'M555 (M416 native contrary conventions, control noContext) and M556 (M417 native correction, original interpretation)',
  '12.13-8 different observer evidence':'M555 (M416 separate semantic/cue access) and M557 (M418 display denied leaves the other cue intact)',
  '12.13-9 later belief without private access':'M556 (M417 native correction false/true: probes 0,1/2 -> 1/3,2/3; hidden source identical) and M555 (M416 ports and captured liveness, control hidden)'};
 const failures=integrity.reduce((n:number,r:any)=>n+r.retainedFailures,0);
 const out={candidate:'0.186',plan,integrity,correspondence:corr,clauses,retainedFailures:failures};
 console.info('M558 REVIEW',JSON.stringify({packages:integrity.length,tests:integrity.reduce((n:number,r:any)=>n+r.tests,0),publicTests:127,failures}));
 const target='docs/planning/ASSEMBLED_CHARACTER_M558_EVIDENCE.json';expect(existsSync(target)).toBe(false);writeFileSync(target,JSON.stringify(out,null,2)+'\n');
});
