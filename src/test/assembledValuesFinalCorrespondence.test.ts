/** M564: the Values supplement (baseline.supplement, final Values integration closure) on final0.186.
 * scripts/replay-values-integration-final.mjs is the closure's qualifier with only its output directory changed;
 * it executed all125 frozen runs on final production in a temporary detached worktree whose artifacts hold the
 * frozen plan's working bytes (scripts/restore-values-closure-bytes.mjs; only line endings differ from the committed
 * blobs). Every new receipt must equal the closure's byte for byte (LF, as written and hashed by the closure). */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const closureDir='docs/planning/values-integration-matrix-rev1',finalDir='docs/planning/values-integration-final-m564';
/** This checkout converts committed LF to CRLF; strip every CR before LF to recover the committed bytes. */
const lf=(b:Uint8Array)=>Uint8Array.from(b.filter((x,i)=>!(x===13&&b[i+1]===10)));
const bytes=(p:string)=>new Uint8Array(readFileSync(p));
const text=(p:string)=>new TextDecoder().decode(lf(bytes(p)));
/** The restoration's variants: LF; CRLF (split0); or LF for the first split lines, then CRLF. */
const variant=(b:Uint8Array,split:number)=>{const out:number[]=[];let line=0;for(const x of b){if(x===10){if(line>=split)out.push(13);line++;}out.push(x);}return Uint8Array.from(out);};
it('values564 replay runner differs from the closure qualifier only in its output directory',()=>{
 const original=text('scripts/qualify-values-integration.mjs'),derived=text('scripts/replay-values-integration-final.mjs');
 const a="const dir='"+closureDir+"'",b="const dir='"+finalDir+"'";
 expect(original.split(a)).toHaveLength(2);expect(derived).toBe(original.replace(a,b));
 expect(hash(bytes(finalDir+'/plan.json'))).toBe(hash(lf(bytes(closureDir+'/plan.json'))));
});
it('values564 restoration manifest reproduces every frozen hash from the committed content',()=>{
 const m=JSON.parse(text(finalDir+'/line-endings.json')),plan=JSON.parse(text(closureDir+'/plan.json')),closure=JSON.parse(text(closureDir+'/closure.json'));
 const correction=JSON.parse(text('docs/planning/values-integration-development-rev1/phase-fixture-correction.json'));
 expect(m.manifest.map((x:{path:string})=>x.path)).toEqual([...plan.artifacts.map((a:{path:string})=>a.path),...closure.evidence.map((e:{path:string})=>e.path),correction.preservedSource]);
 for(const x of m.manifest as {path:string;class:'lf'|'crlf'|'split';split?:number;sha256:string;correction?:boolean}[]){
  const committed=lf(bytes(x.path)),restored=x.class==='lf'?committed:variant(committed,x.split??0);
  expect({path:x.path,sha256:hash(restored)}).toEqual({path:x.path,sha256:x.sha256});
  const frozen=x.correction?correction.correctedSha256:x.path===correction.preservedSource?correction.frozenSha256:(plan.artifacts.find((a:{path:string})=>a.path===x.path)??closure.evidence.find((e:{path:string})=>e.path===x.path)).sha256;
  expect(x.sha256).toBe(frozen);
 }
 expect({artifacts:m.artifacts,targets:m.targets,counts:m.counts}).toEqual({artifacts:142,targets:150,counts:{lf:123,crlf:19,split:8}});
});
it('values564 every final receipt equals the closure receipt',()=>{
 const closure=JSON.parse(text(closureDir+'/closure.json')),plan=JSON.parse(text(closureDir+'/plan.json'));
 expect(closure.status).toBe('PASS');expect(closure.plan.sha256).toBe(hash(lf(bytes(closureDir+'/plan.json'))));
 expect(readdirSync(finalDir).filter((n:string)=>n.startsWith('failure-'))).toEqual([]);
 expect(closure.receipts).toHaveLength(125);expect(plan.runs).toHaveLength(125);
 let prefixes=0,stages=0,advancing=0,terminal=0;
 const runs=closure.receipts.map((r:{path:string;sha256:string},index:number)=>{
  expect(r.path).toBe(closureDir+'/run-'+index+'.json');
  const old=lf(bytes(r.path)),now=bytes(finalDir+'/run-'+index+'.json'),x=JSON.parse(new TextDecoder().decode(now));
  expect(hash(old)).toBe(r.sha256);
  expect({index,sha256:hash(now),bytes:now.length}).toEqual({index,sha256:r.sha256,bytes:old.length});
  expect(x.status).toBe('PASS');expect(x.runIdentity).toBe(plan.runs[index].runIdentity);
  prefixes+=x.prefixes.length;stages+=x.nativeStages;terminal+=x.prefixes.filter((p:{terminal?:boolean})=>p.terminal).length;advancing+=x.prefixes.filter((p:{successorSha256?:string})=>p.successorSha256).length;
  return {index,law:x.law,appraisal:x.appraisal,name:x.name,seed:x.seed,sha256:r.sha256,bytes:now.length};
 });
 const counts={runs:runs.length,prefixes,advancing,terminal,nativeStages:stages,models:new Set(runs.map((r:{law:string;appraisal:string})=>r.law+'/'+r.appraisal)).size};
 expect(counts).toEqual({runs:closure.runs,prefixes:closure.prefixes,advancing:closure.advancing,terminal:closure.terminal,nativeStages:closure.nativeStages,models:closure.models});
 const lines=JSON.parse(text(finalDir+'/line-endings.json'));
 const target='docs/planning/ASSEMBLED_CHARACTER_M564_EVIDENCE.json';expect(existsSync(target)).toBe(false);
 writeFileSync(target,JSON.stringify({candidate:'0.186',production:'063bdd72',supplement:'Final Values integration closure',closure:{path:closureDir+'/closure.json',sha256:hash(lf(bytes(closureDir+'/closure.json')))},
  runner:{path:'scripts/replay-values-integration-final.mjs',sha256:hash(lf(bytes('scripts/replay-values-integration-final.mjs')))},restoration:{path:'scripts/restore-values-closure-bytes.mjs',sha256:hash(lf(bytes('scripts/restore-values-closure-bytes.mjs'))),...lines},
  counts,equalReceipts:runs.length,runs},null,2)+'\n');
 console.info('correspondence564 '+JSON.stringify(counts)+' equal '+runs.length);
});
