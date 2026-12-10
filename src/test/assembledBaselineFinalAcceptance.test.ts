/** M565: definition-of-assembled condition 9 on final0.186. The pinned baseline's every entry is final, conditional with
 * its trigger retained, or (RO-C3-009) ACTIVE under the owner's 2026-12-09 ruling with its blocks retained. Built on the
 * M563 survey and the M564 Values supplement replay; no simulation. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const planning='docs/planning/',P=(m:number,k:string)=>planning+'ASSEMBLED_CHARACTER_M'+m+'_'+k;
const json=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const pin=(p:string)=>({path:p,sha256:hash(readFileSync(p))});
it('acceptance565 condition 9 on final0.186',()=>{
 const b=json(planning+'ASSEMBLED_CHARACTER_BASELINE.json'),survey=json(P(563,'EVIDENCE.json')),values=json(P(564,'EVIDENCE.json'));
 const register:string=readFileSync(planning+'ASSEMBLED_CHARACTER_RECONCILIATION.md','utf8'),rows=register.split('\n').filter((l:string)=>l.startsWith('| '));
 const ro=json(planning+'RESEARCH_OBLIGATIONS.json'),obligations:{id:string;status:string;blocks?:string[]}[]=Array.isArray(ro)?ro:ro.obligations;
 // M563: everything but the two named items is final or conditional.
 expect(survey.census).toEqual({members:{total:21,final:21},families:{total:15,clauses:132,final:15},obligations:{conditional:17,closed:0,open:1},supplement:'open',semCorrection:'final',affectTraceDefect:'conditional',foundation:'final',open:['obligation RO-C3-009 (ACTIVE)','supplement Final Values integration closure']});
 expect(survey.members.map((x:{id:string})=>x.id)).toEqual(b.members.map((x:{id:string})=>x.id));
 expect(survey.families.map((x:{id:string})=>x.id)).toEqual(b.families.map((x:{id:string})=>x.id));
 expect(survey.families.reduce((n:number,f:{clauses:number})=>n+f.clauses,0)).toBe(b.familyClauseCount);
 for(const f of survey.families){const r=rows.filter(l=>l.includes('F-'+f.id+' — '));expect(r,f.id).toHaveLength(1);expect(r[0]).toMatch(/^\| ACCEPTED \(final0\.186\) \|/);expect(r[0]).toMatch(/(P:none; N:none; U:none|P\/N\/U:none)\./);}
 // Pinned obligations: 17 conditional with triggers; RO-C3-009 still ACTIVE with its blocks.
 const pinned=b.conditionalObligationIds as string[];expect(pinned).toHaveLength(18);
 const status=pinned.map(id=>{const o=obligations.filter(x=>x.id===id);expect(o,id).toHaveLength(1);return {id,status:o[0].status};});
 expect(status.filter(x=>x.status==='CONDITIONAL').map(x=>x.id)).toEqual(pinned.filter(id=>id!=='RO-C3-009'));
 const ro9=obligations.find(x=>x.id==='RO-C3-009')!;expect(ro9.status).toBe('ACTIVE');
 expect(ro9.blocks).toEqual(['Whole biography qualification','Identity reduction based on zero integer modifier or stored-history equality']);
 expect(survey.carryForward.affectTraceDefect).toEqual({obligation:'RO-C3-011',status:'CONDITIONAL',class:'conditional'});
 expect(obligations.find(x=>x.id==='RO-C3-011')!.status).toBe('CONDITIONAL');
 // Owner ruling 2026-12-09 recorded in CURRENT and the register PRESERVE row.
 const preserve=rows.filter(l=>l.includes('PRESERVE — obligations/history'));expect(preserve).toHaveLength(1);
 expect(preserve[0]).toContain('Owner ruling2026-12-09: condition 9 may be declared with RO-C3-009 ACTIVE and its blocks (whole biography qualification; identity reduction) retained; not discharged or reclassified.');
 expect(readFileSync(planning+'CURRENT.md','utf8')).toContain('Owner ruling2026-12-09 ("yes, accept it"): condition 9 may be declared with RO-C3-009');
 // No final acceptance claims a blocked item: final results (M422 onward, excluding the M563 survey that quotes them).
 const claims:string[]=[];
 for(let m=422;m<=564;m++){if(m===563||!existsSync(P(m,'RESULT.md')))continue;const t:string=readFileSync(P(m,'RESULT.md'),'utf8');
  if(/whole[- ]biography qualif/i.test(t))claims.push('M'+m+' whole biography');
  for(const x of t.matchAll(/identity reduction/gi))if(!/\bno\s+$/i.test(t.slice(Math.max(0,(x.index??0)-4),x.index)))claims.push('M'+m+' identity reduction');}
 for(const r of rows.filter(l=>/^\| ACCEPTED \(final0\.186\) \| F-/.test(l)))if(/whole[- ]biography qualif|identity reduction/i.test(r))claims.push(r.slice(0,40));
 expect(claims).toEqual([]);
 // Supplement: M564 replay.
 expect(values.counts).toEqual({runs:125,prefixes:625,advancing:500,terminal:125,nativeStages:6500,models:5});expect(values.equalReceipts).toBe(125);
 expect(values.closure.path).toBe(b.supplement.closureRef);expect(values.restoration.counts).toEqual({lf:123,crlf:19,split:8});
 const m564:string=readFileSync(P(564,'CHECKS.txt'),'utf8');
 expect(m564).toMatch(/Tests {2}47 passed \(47\)/);expect(m564).toContain('PASS Values integration: 5 models /125 runs /625 native prefixes /6500 stages; 47 affected /328 reference tests.');
 // Every pinned entry classified; differences named.
 const entries=[
  ...survey.members.map((x:{id:string})=>({entry:'member '+x.id,class:'final'})),
  ...survey.families.map((x:{id:string})=>({entry:'family '+x.id,class:'final'})),
  {entry:'foundation',class:'final'},{entry:'carry-forward semCorrection',class:'final'},
  {entry:'carry-forward affectTraceDefect',class:'conditional (RO-C3-011 trigger retained)'},
  ...status.map(x=>({entry:'obligation '+x.id,class:x.id==='RO-C3-009'?'ACTIVE under owner ruling2026-12-09; blocks retained':'conditional (trigger retained)'})),
  {entry:'supplement '+b.supplement.name,class:'final (M564)'}];
 expect(entries).toHaveLength(21+15+2+1+18+1);
 const differences=['family declared final classes in each register row (same-version reader, rules-only receiver, named order classes, byte-exact records)','M564 working-copy line endings of the frozen Values plan (123 LF, 19 CRLF, 8 split); content equal to committed blobs','M564 phase50 test correction as documented by the closure'];
 const target=P(565,'EVIDENCE.json');expect(existsSync(target)).toBe(false);
 writeFileSync(target,JSON.stringify({candidate:'0.186',production:'063bdd72',condition:9,accepted:true,ruling:'2026-12-09 condition 9 with RO-C3-009 ACTIVE, blocks retained',inputs:[pin(P(563,'EVIDENCE.json')),pin(P(564,'EVIDENCE.json')),pin(planning+'ASSEMBLED_CHARACTER_BASELINE.json'),pin(planning+'RESEARCH_OBLIGATIONS.json')],entries,differences,unresolved:[]},null,2)+'\n');
 console.info('acceptance565 entries '+entries.length+' unresolved 0');
});
