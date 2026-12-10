/** M563: condition-9 survey. Maps every pinned baseline entry to its final0.186 evidence without simulation:
 * final (cited post-M422 package, result present), conditional (trigger retained), or open (named). */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const FINAL_FROM=422;// M422 completed the final foundation and frozen-control gate on063bdd72/0.186.
const planning='docs/planning/',result=(m:number)=>planning+'ASSEMBLED_CHARACTER_M'+m+'_RESULT.md';
const register:string=readFileSync(planning+'ASSEMBLED_CHARACTER_RECONCILIATION.md','utf8'),rows:string[]=register.split('\n').filter((l:string)=>l.startsWith('| '));
const cells=(l:string)=>l.split(' | ').map(c=>c.replace(/^\| /,'').replace(/ \|$/,'').trim());
const cited=(s:string)=>[...s.matchAll(/\[M(\d+)\]\(ASSEMBLED_CHARACTER_M\1_RESULT\.md\)/g)].map(m=>Number(m[1]));
// Final checks logs (M422 onward), for suites run on the final candidate.
const finalLogs:{m:number;log:string}[]=readdirSync(planning).map((n:string)=>n.match(/^ASSEMBLED_CHARACTER_M(\d+)_CHECKS\.txt$/)).filter((m:RegExpMatchArray|null)=>m&&Number(m[1])>=FINAL_FROM).map((m:RegExpMatchArray)=>({m:Number(m[1]),log:readFileSync(planning+m[0],'utf8') as string}));
const passedOnFinal=(path:string)=>finalLogs.filter(x=>new RegExp('^\\s*✓ '+path.replace(/[.]/g,'\\.')+'( |$)','m').test(x.log)).map(x=>'M'+x.m);
it('survey563 condition-9 baseline survey on final0.186',()=>{
 const b=JSON.parse(readFileSync(planning+'ASSEMBLED_CHARACTER_BASELINE.json','utf8'));
 const evidence=(m:number)=>{expect(existsSync(result(m)),result(m)).toBe(true);return {package:'M'+m,result:result(m),sha256:hash(readFileSync(result(m)))};};
 // Members: register row "<class> | C-<X> — <id> ..." with final classification and a post-M422 cited package.
 const members=b.members.map((x:{id:string})=>{const r=rows.filter(l=>l.includes(' — '+x.id));expect(r,x.id).toHaveLength(1);const c=cells(r[0]),ms=cited(c[2]);
  const isFinal=/^(ACCEPTED|EQUIVALENT) \(final0\.186\)$/.test(c[0])&&ms.length>0&&ms[0]>=FINAL_FROM;
  return {id:x.id,register:c[0],cited:ms.map(m=>'M'+m),class:isFinal?'final':'open',...(isFinal?{evidence:evidence(ms[0])}:{})};});
 // Families: register row "F-<id> — <title>", ACCEPTED (final0.186), E covering every pinned clause, post-M422 package.
 const families=b.families.map((x:{id:string;clauseIds:string[]})=>{const r=rows.filter(l=>l.includes('| F-'+x.id+' — '));expect(r,x.id).toHaveLength(1);const c=cells(r[0]),ms=cited(c[2]),n=x.clauseIds.length;
  const e=c[3].match(/^E:([^;]*);/)![1],covered=e===('1..'+n)||e===Array.from({length:n},(_,i)=>String(i+1)).join(',');
  const isFinal=c[0]==='ACCEPTED (final0.186)'&&covered&&/(P:none; N:none; U:none|P\/N\/U:none)\./.test(c[3])&&ms.length>0&&ms[0]>=FINAL_FROM;
  return {id:x.id,clauses:n,register:c[0],E:e,cited:ms.map(m=>'M'+m),class:isFinal?'final':'open',...(isFinal?{evidence:evidence(ms[0])}:{})};});
 // Pinned conditional obligations: their current status (triggers retained; ACTIVE named with what it blocks).
 const ro=JSON.parse(readFileSync(planning+'RESEARCH_OBLIGATIONS.json','utf8')).obligations;
 const obligations=b.conditionalObligationIds.map((id:string)=>{const o=ro.find((x:{id:string})=>x.id===id);expect(o,id).toBeDefined();
  return {id,status:o.status,class:o.status==='CONDITIONAL'?'conditional':o.status==='CLOSED'?'closed':'open',...(o.status==='ACTIVE'?{blocks:o.blocks,doesNotBlock:o.doesNotBlock}:{})};});
 // Supplement: the final Values integration closure and its tests, run on the final candidate or not.
 const closure=JSON.parse(readFileSync(b.supplement.closureRef,'utf8')),plan=readFileSync(b.supplement.originalModelsRunsAndComparisonsRef,'utf8') as string;
 const valuesTests=[...new Set([...plan.matchAll(/src\/test\/[A-Za-z0-9]+\.test\.ts/g),...JSON.stringify(closure).matchAll(/src\/test\/[A-Za-z0-9]+\.test\.ts/g)].map(m=>m[0]))].sort();
 const valuesRuns=valuesTests.map(t=>({test:t,exists:existsSync(t),finalPasses:passedOnFinal(t)}));
 const supplement={name:b.supplement.name,closureStatus:closure.status,tests:closure.tests,runs:closure.runs,suites:valuesRuns,class:valuesRuns.every(v=>v.finalPasses.length>0)?'final':'open'};
 // Carry-forward: the SEM correction suites on final; the affect trace defect by its obligation.
 const sem=b.carryForward.semCorrection.paths.map((t:string)=>({test:t,finalPasses:passedOnFinal(t)}));
 const affect=ro.find((x:{id:string})=>x.id===b.carryForward.affectTraceDefect.obligation);
 const carryForward={semCorrection:{suites:sem,class:sem.every((v:{finalPasses:string[]})=>v.finalPasses.length>0)?'final':'open'},affectTraceDefect:{obligation:affect.id,status:affect.status,class:affect.status==='CONDITIONAL'?'conditional':'open'}};
 // Foundation constraints: M422's final foundation and frozen-control gate; required perception implementations present.
 const m422=readFileSync(result(422),'utf8') as string;
 const foundation={gate:evidence(422),allFoundationAndFrozenControlsPass:m422.includes('All165 C0/C1 foundation checks and16 frozen C2 controls pass'),requiredImplementations:b.foundationConstraints.perceptionIntegration.requiredImplementations.map((p:string)=>({path:p,exists:existsSync(p)})),verdicts:b.foundationConstraints.verdicts.length};
 const foundationClass=foundation.allFoundationAndFrozenControlsPass&&foundation.requiredImplementations.every((p:{exists:boolean})=>p.exists)?'final':'open';
 const open=[...members.filter((x:any)=>x.class==='open').map((x:any)=>'member '+x.id),...families.filter((x:any)=>x.class==='open').map((x:any)=>'family '+x.id),...obligations.filter((x:any)=>x.class==='open').map((x:any)=>'obligation '+x.id+' ('+x.status+')'),...(supplement.class==='open'?['supplement '+supplement.name]:[]),...(carryForward.semCorrection.class==='open'?['carry-forward semCorrection']:[]),...(carryForward.affectTraceDefect.class==='open'?['carry-forward affectTraceDefect']:[]),...(foundationClass==='open'?['foundation constraints']:[])];
 const census={members:{total:members.length,final:members.filter((x:any)=>x.class==='final').length},families:{total:families.length,clauses:families.reduce((n:number,x:any)=>n+x.clauses,0),final:families.filter((x:any)=>x.class==='final').length},obligations:Object.fromEntries(['conditional','closed','open'].map(k=>[k,obligations.filter((x:any)=>x.class===k).length])),supplement:supplement.class,semCorrection:carryForward.semCorrection.class,affectTraceDefect:carryForward.affectTraceDefect.class,foundation:foundationClass,open};
 console.info('M563 SURVEY',JSON.stringify(census));
 expect(members).toHaveLength(21);expect(families).toHaveLength(15);expect(census.families.clauses).toBe(b.familyClauseCount);expect(obligations).toHaveLength(18);
 const target=planning+'ASSEMBLED_CHARACTER_M563_EVIDENCE.json';expect(existsSync(target)).toBe(false);
 writeFileSync(target,JSON.stringify({candidate:'0.186',production:'063bdd72',finalFrom:'M'+FINAL_FROM,census,members,families,obligations,supplement,carryForward,foundation:{...foundation,class:foundationClass}},null,2)+'\n');
});
