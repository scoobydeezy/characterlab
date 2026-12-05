import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync} from 'node:fs';
// @ts-expect-error Lossless evidence.
import {inflateRawSync,gunzipSync} from 'node:zlib';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const path=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json';
const read=(n:number)=>JSON.parse(readFileSync(path(n),'utf8'));
const same=(a:unknown,b:unknown)=>expect(JSON.stringify(a)).toBe(JSON.stringify(b));
it('acceptance453 final SKILL member and all-eight Family12.8 receipt review',()=>{
 const rust=read(449),first=read(450),second=read(451),carry=read(452);
 const old={rust:read(351),first:read(352),second:read(353),carry:read(354)},current=read(355);
 for(const [v,plan] of [[rust,'M449 pre-code CURRENT card'],[first,'M450 pre-code CURRENT card'],[second,'M451 pre-code CURRENT card'],[carry,'be1233d0']] as const){
  expect(v.candidate).toBe('0.186');expect(v.plan).toBe(plan);expect(v.correspondence.candidate).toBe('0.186');
 }
 // M449: rust, recovery, independent clocks, controls, rollback and exact long-time arithmetic.
 expect(rust.law).toBe('PeriodicDisuse/0.1 H4/half');expect(rust.law).toBe(old.rust.law);
 same(rust.primary.main.rows,old.rust.primary.main.rows);same(rust.primary.dense.rows,rust.primary.main.rows);
 same(rust.primary.old.rows,old.rust.primary.old.rows);same(rust.primary.main.anchors,rust.primary.dense.anchors);
 const main=rust.primary.main.rows;
 expect(main.find((r:any)=>r.at===4)).toMatchObject({procedure:'A',success:true});
 expect(main.find((r:any)=>r.at===7)).toMatchObject({procedure:'A',success:false,K:'1/4'});
 expect(main.find((r:any)=>r.at===10)).toMatchObject({procedure:'A',success:true,K:'1/2'});
 for(const name of ['hidden','blocked','interference'])expect(rust[name].K).toBe(old.rust[name].K);
 expect(rust.continuation).toMatchObject({restore4:true,restore8:true,repeat:true});
 same(rust.rollback,old.rust.rollback);expect(rust.rollback.reached).toBe(true);
 expect(rust.boundaries.oldPrefix).toBe(old.rust.boundaries.oldPrefix);expect(rust.boundaries.oldTerminal).toBe(old.rust.boundaries.oldTerminal);
 expect(rust.boundaries.long).toMatchObject({clock:'1000000',denominatorBits:250001});
 // M450+M451: all52 original cases/279 prefixes through20 native histories under one reference.
 expect(second.firstHalf).toEqual({path:path(450),sha256:hash(readFileSync(path(450))),groups:10});
 for(let i=0;i<20;i++){
  const now=(i<10?first:second).native[i],was=(i<10?old.first:old.second).native[i];
  same(now.rows,was.rows);same(now.typed,was.typed);same(now.names,was.names);expect(now.restored).toBe(true);
 }
 expect(second.coverage).toMatchObject({original:52,native:20,oneReference:true,restores:20,intentEquality:true});
 same(second.comparisons,old.second.comparisons);expect(second.comparisons).toHaveLength(52);
 expect(second.comparisons.filter((x:any)=>x.changes.length)).toHaveLength(34);
 expect(second.comparisons.reduce((n:number,x:any)=>n+x.changes.length,0)).toBe(277);
 expect(old.second.original).toMatchObject({runs:52,prefixes:279});
 // M452: six profiles, four scene-loss histories and LONG BIO/REL/procedure continuation.
 const profiles=['trained-negative','trained-positive','untrained-positive','impaired','blocked','hidden'];
 for(const p of profiles){const now=carry['skill-'+p];same(now.rows,old.carry['skill-'+p].rows);same(now.typed,old.carry['skill-'+p].typed);expect(now.rows.map((r:any)=>r.at)).toEqual([10,12,14,16,18,20,22]);}
 const trained=carry['skill-trained-positive'],untrained=carry['skill-untrained-positive'],negative=carry['skill-trained-negative'];
 same(trained.typed,untrained.typed);expect(Object.keys(trained.typed)).toEqual(['425','426','431']);
 expect(trained.rows[2]).toMatchObject({at:14,success:true});expect(untrained.rows[2]).toMatchObject({at:14,success:false});
 expect(negative.rows[2]).toMatchObject({at:14,success:true});
 for(const k of ['memory-original','memory-lost','memory-retained','memory-untrained'])for(const f of ['episode','removed','probe6','probe7','restored'])same(carry[k][f],old.carry[k][f]);
 const lost=carry['memory-lost'],retained=carry['memory-retained'],none=carry['memory-untrained'],original=carry['memory-original'];
 expect(lost.removed).toBe(true);expect(retained.removed).toBe(false);expect(lost.probe6).toEqual({K:'1/2',success:true});
 expect(retained.probe6).toEqual(lost.probe6);expect(none.probe6).toEqual({K:'0/1',success:false});
 expect(original.probe6).toBeNull();expect(original.probe7).toEqual({K:'1/4',success:false});expect(lost.restored).toBe(true);
 same(carry.long.rows,old.carry.long.rows);expect(carry.long.bio).toBe(old.carry.long.bio);expect(carry.long.relation).toBe(old.carry.long.relation);
 expect(carry.long.restored).toBe(true);expect(carry.long.receiving.sourceEdits).toEqual([]);
 // All40 saved correspondences: twelve+28 zero-P, LONG's two under the owner-ruled strict reader.
 const receipts=[[449,rust,351],[450,first,352],[451,second,353],[452,carry,354]].map(([n,v,prior]:any)=>{
  expect(v.correspondence.prior).toBe(prior);expect(v.correspondence.priorEvidence).toBe(hash(readFileSync(path(prior))));
  const strict=v.correspondence.rows.filter((r:any)=>r.positiveFormation);
  return {milestone:n,prior,sha256:hash(readFileSync(path(n))),saves:v.correspondence.rows.length,traceRows:v.correspondence.rows.reduce((s:number,r:any)=>s+r.traceRows,0),strictSaves:strict.map((r:any)=>r.path)};
 });
 expect(receipts.map(r=>r.saves)).toEqual([7,10,10,13]);expect(receipts.map(r=>r.traceRows)).toEqual([2783,4127,4112,5877]);
 expect(receipts.reduce((n,r)=>n+r.traceRows,0)).toBe(16899);
 expect(receipts.map(r=>r.strictSaves)).toEqual([[],[],[],['/long/prefix9','/long/terminal']]);
 expect(carry.correspondence.positive.ruling).toBe('Owner2026-12-05 strict nonzero-P reader');
 const census=carry.correspondence.rows.filter((r:any)=>r.positiveFormation).map((r:any)=>({path:r.path,rows:r.changedRows.length,census:r.census}));
 expect(census.map((c:any)=>c.rows)).toEqual([7,99]);
 // Lossless integrity of every final compressed block and the archive chain.
 let blocks=0,decodedBytes=0;const perFile:number[]=[];
 function verify(v:unknown){if(Array.isArray(v)){v.forEach(verify);return;}if(!v||typeof v!=='object')return;
  const d=v as Record<string,unknown>;
  if(typeof d.deflateBase64==='string'){
   // @ts-expect-error Node buffer.
   const bytes=inflateRawSync(Buffer.from(d.deflateBase64,'base64'));
   expect(bytes.length).toBe(d.length);expect(hash(bytes)).toBe(d.sha256);blocks++;decodedBytes+=bytes.length;
  }
  Object.values(d).forEach(verify);
 }
 for(const v of [rust,first,second,carry]){const b=blocks;verify(v);perFile.push(blocks-b);}
 const numbers=[285,286,287,351,352,353,354,449,450,451,452],archives=JSON.parse(readFileSync('evidence-archives/manifest.json','utf8')).files.filter((x:any)=>numbers.some(n=>x.path===path(n)));
 expect(archives).toHaveLength(11);
 for(const x of archives){const raw=readFileSync(x.path),compressed=readFileSync(x.archive.path);expect(raw.length).toBe(x.bytes);expect(hash(raw)).toBe(x.sha256);expect(compressed.length).toBe(x.archive.bytes);expect(hash(compressed)).toBe(x.archive.sha256);expect(hash(gunzipSync(compressed))).toBe(x.sha256);}
 // Pinned clauses and historical acceptance preserved.
 const family=JSON.parse(readFileSync('docs/planning/campaign3-hq012-exit-review-rev1/families.json','utf8')).families.find((f:any)=>f.family==='12.8');
 expect(family.clauses.map((c:any)=>c.id)).toEqual(Array.from({length:8},(_,i)=>'BRIEF-12.8-'+(i+1)));
 const member=JSON.parse(readFileSync('docs/planning/campaign3-hq012-exit-review-rev1/corpus.json','utf8')).members.find((m:any)=>m.id==='PHEN-SKILL-001');
 const keys=member.requirements.map((r:any)=>r.key);for(let k=3;k<=10;k++)expect(keys).toContain('PHEN-SKILL-001:'+k);
 expect(current.clauses).toEqual([1,2,3,4,5,6,7,8]);expect(current.candidate).toBe('0.167');expect(current.currentTraceRows).toBe(16899);
 const sources=['src/test/assembledSkillFinalAcceptance.test.ts','src/test/assembledSkillFinalEvidence.test.ts','src/test/assembledSkillDisuseFinalReplay.test.ts','src/test/assembledSkillFamilyFinalReplay.test.ts','src/test/assembledSkillCarryFinalReplay.test.ts','src/test/fixtures/assembledSkillFinal.ts','src/test/fixtures/assembledSkillCurrent.ts','src/test/fixtures/assembledSkillCarry.ts','src/test/fixtures/assembledSkillMemory.ts'];
 const result={family:'12.8',member:'PHEN-SKILL-001',memberKeys:[3,4,5,6,7,8,9,10],standingKeys:[11,12],candidate:'0.186',production:'063bdd726b79bf751d5606ef90334f5343e5854c',plan:'740f5aaf',
  clauses:[1,2,3,4,5,6,7,8],clauseIds:family.clauses.map((c:any)=>c.id),originalRuns:52,originalPrefixes:279,nativeCorpusHistories:20,affectedSkillHistories:6,memoryHistories:4,longHistories:1,intentEquality:true,
  classifiedOriginalCases:34,classifiedOriginalDifferences:277,finalSaveComparisons:40,finalTraceRows:16899,receipts,strictReader:{ruling:carry.correspondence.positive.ruling,saves:census},
  integrity:{blocks,perFile,decodedBytes},archives:archives.map((x:any)=>({path:x.path,sha256:x.sha256,archive:x.archive})),
  historical:{current355:hash(readFileSync(path(355))),candidate:'0.167'},sourceHashNormalization:'UTF-8 LF',
  sourceHashes:Object.fromEntries(sources.map(p=>[p,hash(new TextEncoder().encode(readFileSync(p,'utf8').replace(/\r\n/g,'\n')))])),
  retained:'Impaired16 null, original memory7 failure, M449/M452 reader failures and all historical diagnostics retained; no simulation rerun.',conditionalObligations:17,wholeCandidateReplay:false};
 writeFileSync(path(453),JSON.stringify(result,null,2)+'\n');
 console.info('M453 final SKILL and Family12.8 ACCEPTED: eight clauses, PHEN-SKILL-001:3..10, 40 saves/16899 trace rows, '+blocks+' blocks/'+decodedBytes+' decoded bytes.');
});
