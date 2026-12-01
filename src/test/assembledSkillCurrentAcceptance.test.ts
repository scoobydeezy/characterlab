import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync} from 'node:fs';
// @ts-expect-error Lossless evidence.
import {inflateRawSync,gunzipSync} from 'node:zlib';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
const file='docs/planning/ASSEMBLED_CHARACTER_M354_EVIDENCE.json';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
it('acceptance355 current Family12.8 all-eight-clause receipt and preservation',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),prior=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M353_EVIDENCE.json','utf8'));
 expect(e.candidate).toBe('0.167');expect(e.admission.errors).toEqual([]);
 for(const p of ['trained-negative','trained-positive','untrained-positive','impaired','blocked','hidden']){
  expect(e['skill-'+p].rows.map((r:{at:number})=>r.at)).toEqual([10,12,14,16,18,20,22]);
  expect(e['skill-'+p].terminal.sha256).toMatch(/^[a-f0-9]{64}$/);
 }
 const trained=e['skill-trained-positive'],untrained=e['skill-untrained-positive'];
 expect(trained.typed).toEqual(untrained.typed);expect(Object.keys(trained.typed)).toEqual(['425','426','431']);
 expect(trained.rows[2].success).toBe(true);expect(untrained.rows[2].success).toBe(false);
 const lost=e['memory-lost'],retained=e['memory-retained'],none=e['memory-untrained'],original=e['memory-original'];
 expect(lost.episode).toBe(retained.episode);expect(lost.removed).toBe(true);expect(retained.removed).toBe(false);
 expect(lost.probe6).toEqual({K:'1/2',success:true});expect(retained.probe6).toEqual(lost.probe6);expect(none.probe6).toEqual({K:'0/1',success:false});
 expect(original.probe6).toBeNull();expect(original.probe7).toEqual({K:'1/4',success:false});expect(lost.probe7).toEqual(original.probe7);expect(lost.restored).toBe(true);
 expect(e.long.restored).toBe(true);expect(e.long.rows).toEqual([{at:30,K:'1/128',success:false},{at:32,K:'0/1',success:false},{at:34,K:'0/1',success:false},{at:36,K:'1/8',success:false}]);
 expect(e.long.receiving.sourceEdits).toEqual([]);
 expect(prior.coverage).toMatchObject({original:52,native:20,oneReference:true,restores:20,intentEquality:true});
 let blocks=0,decodedBytes=0;
 function verify(v:unknown){if(Array.isArray(v)){v.forEach(verify);return;}if(!v||typeof v!=='object')return;
  const d=v as Record<string,unknown>;
  if(typeof d.deflateBase64==='string'){
   // @ts-expect-error Node buffer.
   const bytes=inflateRawSync(Buffer.from(d.deflateBase64,'base64'));
   expect(bytes.length).toBe(d.length);expect(hash(bytes)).toBe(d.sha256);blocks++;decodedBytes+=bytes.length;
  }
  Object.values(d).forEach(verify);
 }
 verify(e);expect(blocks).toBe(13);
 e.sourceHashes=Object.fromEntries(['src/test/assembledSkillCarryCurrent.test.ts','src/test/fixtures/assembledSkillCurrent.ts','src/test/assembledSkillCurrentAcceptance.test.ts','src/test/assembledSkillCurrentEvidence.test.ts','src/test/assembledSkillDisuseCurrent.test.ts','src/test/assembledSkillFamilyCurrent.test.ts','src/test/fixtures/assembledSkillCarry.ts','src/test/fixtures/assembledSkillIntegration.ts','src/test/fixtures/assembledSkillMemory.ts','src/test/fixtures/assembledLongitudinalCompletion.ts'].map(p=>[p,hash(new TextEncoder().encode(readFileSync(p,'utf8').replace(/\r\n/g,'\n')))]));
 e.acceptance={family:'12.8',candidate:'0.167',clauses:[1,2,3,4,5,6,7,8],originalRuns:52,nativeCorpusHistories:20,affectedSkillHistories:6,memoryHistories:4,longHistories:1,intentEquality:true,losslessBlocks:blocks,decodedBytes,wholeCandidateReplay:false};
 const read=(n:number)=>JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json','utf8'));
 const rust=read(351),first=read(352),oldRust=read(285),oldCorpus=read(286),oldCarry=read(287);
 expect(rust.candidate).toBe('0.167');expect(prior.candidate).toBe('0.167');
 expect(rust.primary.main.rows).toEqual(oldRust.primary.main.rows);
 expect(rust.primary.dense.rows).toEqual(rust.primary.main.rows);
 expect(rust.primary.old.rows).toEqual(oldRust.primary.old.rows);
 expect(rust.continuation).toMatchObject({restore4:true,restore8:true,repeat:true});
 expect(rust.rollback.reached).toBe(true);expect(rust.boundaries.long.denominatorBits).toBe(250001);
 for(const name of ['hidden','blocked','interference'])expect(rust[name].K).toBe(oldRust[name].K);
 expect(prior.comparisons).toEqual(oldCorpus.comparisons);expect(prior.original).toEqual(oldCorpus.original);
 expect(prior.original.runs).toBe(52);expect(prior.original.prefixes).toBe(279);
 expect(prior.comparisons.filter((x:any)=>x.changes.length)).toHaveLength(34);
 expect(prior.comparisons.reduce((n:number,x:any)=>n+x.changes.length,0)).toBe(277);
 for(let i=0;i<10;i++)expect(prior.native[i]).toEqual(first.native[i]);
 const receiptFiles=[351,352,353,354],receipts=receiptFiles.map(n=>{
  const raw=readFileSync('docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json'),v=JSON.parse(raw);
  expect(v.correspondence.candidate).toBe('0.167');return {milestone:n,sha256:hash(raw),saves:v.correspondence.rows.length,traceRows:v.correspondence.rows.reduce((s:number,r:any)=>s+r.traceRows,0)};
 });
 expect(receipts.map(r=>r.saves)).toEqual([7,10,10,13]);expect(receipts.reduce((n,r)=>n+r.traceRows,0)).toBe(16899);
 const family=JSON.parse(readFileSync('docs/planning/campaign3-hq012-exit-review-rev1/families.json','utf8')).families.find((f:any)=>f.family==='12.8');
 expect(family.clauses.map((c:any)=>c.id)).toEqual(Array.from({length:8},(_,i)=>'BRIEF-12.8-'+(i+1)));
 expect(oldCarry.acceptance.clauses).toEqual([1,2,3,4,5,6,7,8]);
 for(const value of [rust,first,prior,oldRust,oldCorpus,oldCarry])verify(value);
 const numbers=[285,286,287,351,352,353,354],archives=JSON.parse(readFileSync('evidence-archives/manifest.json','utf8')).files.filter((x:any)=>numbers.some(n=>x.path==='docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json'));
 expect(archives).toHaveLength(7);
 for(const x of archives){const raw=readFileSync(x.path),compressed=readFileSync(x.archive.path);expect(raw.length).toBe(x.bytes);expect(hash(raw)).toBe(x.sha256);expect(compressed.length).toBe(x.archive.bytes);expect(hash(compressed)).toBe(x.archive.sha256);expect(hash(gunzipSync(compressed))).toBe(x.sha256);}
 const result={...e.acceptance,plan:'76b21225',production:'133043a5',sourceHashNormalization:'UTF-8 LF',sourceHashes:e.sourceHashes,receipts,clauseIds:family.clauses.map((c:any)=>c.id),currentSaveComparisons:40,currentTraceRows:16899,classifiedOriginalCases:34,classifiedOriginalDifferences:277,integrityBlocks:blocks,integrityDecodedBytes:decodedBytes,archives:archives.map((x:any)=>({path:x.path,sha256:x.sha256,archive:x.archive})),diagnostics:'Three original declaration diagnostics preserved separately from13 successful carry saves; no current simulation rerun.',conditionalObligations:18,wholeCandidateReplay:false};
 writeFileSync('docs/planning/ASSEMBLED_CHARACTER_M355_EVIDENCE.json',JSON.stringify(result,null,2)+'\n');console.info('M355 current Family12.8 ACCEPTED: eight clauses,40 saves,16899 trace rows,52 originals/20 native histories.');
});
