import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync} from 'node:fs';
// @ts-expect-error Lossless evidence.
import {inflateSync,gunzipSync} from 'node:zlib';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Node buffer.
import {Buffer} from 'node:buffer';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const path=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json';
const ascii=(h:string)=>Buffer.from(h,'hex').toString('latin1');
/** Canonical rational key (tag6, zigzag numerator, unsigned denominator) -> "n/d". */
function fraction(h:string){const b=Buffer.from(h,'hex');expect(b[0]).toBe(6);let i=1;const varint=()=>{let v=0n,s=0n;for(;;){const x=BigInt(b[i++]);v|=(x&127n)<<s;s+=7n;if(x<128n)return v;}};const z=varint(),d=varint();expect(i).toBe(b.length);return ((z>>1n)^-(z&1n))+'/'+d;}
const value=(p:string)=>{const [n,d]=p.split('/').map(Number);return n/d;};
it('acceptance460 final C-MULTI member receipt review',()=>{
 const raw=readFileSync(path(459)),e=JSON.parse(raw.toString('utf8')),manifest=JSON.parse(readFileSync('evidence-archives/manifest.json','utf8')).files;
 // Integrity: M459 and M246 evidence equal their manifest hashes and both archives restore them.
 const archives=[459,246].map(n=>manifest.find((x:any)=>x.path===path(n)));
 for(const x of archives){const r=readFileSync(x.path),c=readFileSync(x.archive.path);expect(r.length).toBe(x.bytes);expect(hash(r)).toBe(x.sha256);expect(hash(c)).toBe(x.archive.sha256);expect(hash(gunzipSync(c))).toBe(x.sha256);}
 expect(e.candidate).toBe('0.186');expect(e.plan).toBe('a0163df6');expect(e.comparison.priorEvidence).toBe(archives[1].sha256);
 expect(Object.keys(e)).toEqual(['candidate','plan','first','first-checks','last','last-checks','collective','collective-checks','duplicate','duplicate-checks','failure-controls-1','unlinked','hidden','denied','zero','negative','negative-activation','none','controls','continuation','rollback','admission','joint-scalar','comparison']);
 expect(Object.keys(e).filter(k=>k.includes('failure'))).toEqual(['failure-controls-1']);expect(e['failure-controls-1'].ruling).toContain('48ecd513');
 let blocks=0,decodedBytes=0;
 function verify(v:unknown){if(Array.isArray(v)){v.forEach(verify);return;}if(!v||typeof v!=='object')return;const d=v as Record<string,unknown>;
  if(typeof d.deflate==='string'){const b=inflateSync(Buffer.from(d.deflate,'base64'));expect(b.length).toBe(d.bytes);expect(hash(b)).toBe(d.hash);blocks++;decodedBytes+=b.length;}
  Object.values(d).forEach(verify);}
 verify(e);
 // Every M459 gate passed in the retained checks log; exactly two run failures preceded the ruling and repair.
 const log=readFileSync('docs/planning/ASSEMBLED_CHARACTER_M459_CHECKS.txt','utf8');
 for(const g of ['M459 PRIMARY PASS','M459 CONTROLS PASS','M459 PERSISTENCE PASS','M459 ROLLBACK/ADMISSION PASS','M459 JOINT SCALAR PASS','✓ src/test/assembledMultiFinalReplay.test.ts > comparison459'])expect(log).toContain(g);
 expect(log.match(/Tests {2}1 failed/g)).toHaveLength(2);
 // Decoded probabilities: every native equals M246 except the owner-ruled negative control.
 const runs=['first','last','collective','duplicate','unlinked','hidden','denied','zero','negative','none'];
 const table=Object.fromEntries(e.comparison.table.map((r:any)=>[r.run,r]));expect(Object.keys(table)).toEqual(runs);
 const prob=Object.fromEntries(runs.map(r=>{expect(e[r].prob).toEqual(table[r].prob);expect(e[r].clock).toBe('8');expect(e[r].rules).toBe('rules/assembled-character/0.186-candidate');return [r,e[r].prob.map(fraction)];}));
 expect(runs.filter(r=>!table[r].sameAsM246)).toEqual(['negative']);expect(e.comparison.changedFromM246).toEqual(['negative']);
 const primary=['485/576','91/576'];
 expect(prob).toEqual({first:primary,last:primary,collective:primary,duplicate:primary,unlinked:['1/2','1/2'],hidden:primary,denied:['25/72','47/72'],zero:['341/432','91/432'],negative:['101/144','43/144'],none:['341/432','91/432']});
 expect(table.negative.m246.map(fraction)).toEqual(['0/1','1/1']);
 for(const r of runs){const s=prob[r].map(value).reduce((a:number,b:number)=>a+b,0);expect(s).toBeCloseTo(1,12);expect(e[r].receiving).toMatchObject({sourceEdits:[],oldSlots:60,currentSlots:63,removedUndeclaredItemLocations:1});}
 // :4 two genuinely different admitted families (Value, Commitment) on one action; :11 trace fields.
 const rows=Object.fromEntries(['first','last','collective','duplicate'].map(m=>{const c=e[m+'-checks'];expect(c.prob).toEqual(primary);expect(c.m246Prob).toEqual(primary);expect(c.sharedActionDistinctGrounds).toBe(true);expect(c.scalarProbe110).toBe(true);expect(c.originalKernelCrossFamily).toBe(1);
  return [m,c.sources.map((s:any[])=>({description:ascii(s[0]).slice(2),family:ascii(s[1]).endsWith('Value')?'Value':ascii(s[1]).endsWith('Commitment')?'Commitment':'?',ground:s[2],role:s[3],strength:s[4]+'/'+s[5],basis:s[6]}))];}));
 for(const m of Object.keys(rows)){expect(rows[m].filter((r:any)=>r.family==='Value')).toHaveLength(1);expect(rows[m].every((r:any)=>r.family!=='?')).toBe(true);const v=rows[m].find((r:any)=>r.family==='Value');expect(rows[m].find((r:any)=>r.description==='receiptFirst').ground).not.toBe(v.ground);expect(rows[m].some((r:any)=>r.family==='Commitment')).toBe(true);}
 const receipts=(m:string)=>rows[m].filter((r:any)=>r.description.startsWith('receipt')).map((r:any)=>[r.description,r.strength,r.basis]);
 expect(receipts('first')).toEqual([['receiptFirst','3/4',1]]);expect(receipts('duplicate')).toEqual([['receiptFirst','3/4',1],['receiptDuplicate','2/3',1]]);
 expect(receipts('collective')).toEqual([['receiptLast','2/3',1],['receiptFirst','3/4',1],['receiptUnion','1/4',2]]);
 // :5/:7/:10 alternatives on independent and shared evidence; DescriptionDice 4/5/6 under activation0.
 const laws=(m:string)=>Object.fromEntries(e[m+'-checks'].alternatives.laws.map(([l,p,r]:[string,string[],string[]])=>[l,[p,r]]));
 expect(laws('collective')).toEqual({GroundAggregate:[primary,['1/8']],GroundPairwise:[primary,['1/8']],GroundUncovered:[primary,['1/4']],FamilyNormalized:[primary,['3/32']]});
 expect(laws('last').FamilyNormalized).toEqual([['341/432','91/432'],[]]);expect(laws('first').FamilyNormalized).toEqual([primary,[]]);
 expect(['first','last','duplicate','collective'].map(m=>e[m+'-checks'].alternatives.dice)).toEqual([[4,['1271/1296','25/1296']],[4,['1271/1296','25/1296']],[5,['575/576','1/576']],[6,['7775/7776','1/7776']]]);
 expect(e.comparison.m223AlternativeTable).toBe(true);
 // :6/:8 provenance and hidden truth; :5 sign order under the owner ruling.
 expect(e.controls).toMatchObject({valueOffOnly:true,hiddenRawAndDecisionEqual:true,unknownZeroNegativeAbsentDistinct:true,m246Semantics:true,predictedProbabilities:true});
 for(const k of ['state','outputs'])expect(e.hidden[k].hash).toBe(e.first[k].hash);expect(e.hidden.registry).toBe(e.first.registry);expect(e.hidden.inputs).not.toBe(e.first.inputs);
 const a=e['negative-activation'];expect(a).toMatchObject({ruling:'owner2026-12-06',m246Decision6:'withheld (status2)',finalDecision6:['1/1','0/1'],attempt6Receipt:true,learnedValue:'1/2',m246Choice8:['0/1','1/1'],finalChoice8:prob.negative,optionOneOrder:'positive>zero>negative>0'});
 expect(value(prob.first[0])).toBeGreaterThan(value(prob.zero[0]));expect(value(prob.zero[0])).toBeGreaterThan(value(prob.negative[0]));expect(value(prob.negative[0])).toBeGreaterThan(0);
 // :9 horizon, persistence and rollback.
 expect(e.continuation).toMatchObject({clock:'101',prefixes:12,learnedS0Rejected:true});
 expect(e.rollback.clock).toBe('7');for(const k of ['state','outputs','trace'])expect(e.rollback.after[k].hash).toBe(e.rollback.before[k].hash);expect(e.rollback.faultedSaveRejected).toBe(true);
 expect(e.admission).toMatchObject({malformedAndLegacyEmptyRejected:true,wrongScalarPhaseRejected:true});expect(e['joint-scalar']).toMatchObject({clock:'8',sameInstantDecisionExecutionObservation:true,exactRestore:true});
 // Pinned member keys and historical receipts preserved.
 const member=JSON.parse(readFileSync('docs/planning/campaign3-hq012-exit-review-rev1/corpus.json','utf8')).members.find((m:any)=>m.id==='PHEN-MULTI-001');
 expect(member.requirements.map((r:any)=>r.key)).toEqual(Array.from({length:10},(_,i)=>'PHEN-MULTI-001:'+(i+4)));
 for(const n of [223,246])expect(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M'+n+'_RESULT.md','utf8').length).toBeGreaterThan(0);
 const clauseReceipts={4:'Value and Commitment families on one action, distinct grounds; first/last independent receipts; collective receiptUnion aggregate basis',
  5:'duplicate; Value-off unlinked 1/2,1/2; denied 25/72,47/72 and none; zero 341/432,91/432 and negative 101/144,43/144 (owner-ruled activation0)',
  6:'collective/duplicate covered contribution zero, both motive keys kept; Value-only removal changes 485/576,91/576',
  7:'GroundAggregate/Pairwise/Uncovered/FamilyNormalized and DescriptionDice 4/5/6 on independent and shared evidence; M223 table reproduced',
  8:'hidden truth: equal state, outputs and probabilities; inputs differ only by hidden truth',9:'receipts 4/6, two productions, consolidation, decision 8; continuation 12 prefixes to 101; rollback 7',
  10:'SourceCoverage0.5 reviewed global law (M94/RO-C3-001): collective redundancy zero; cross-family duplicate effects measured by alternatives',11:'source rows family/ground/role/strength/basis, probabilities and mode'};
 const sources=['src/test/assembledMultiFinalAcceptance.test.ts','src/test/assembledMultiFinalReplay.test.ts','src/test/fixtures/assembledMultiFinal.ts'];
 const result={member:'PHEN-MULTI-001',memberKeys:[4,5,6,7,8,9,10,11],standingKeys:[12,13],candidate:'0.186',production:'063bdd726b79bf751d5606ef90334f5343e5854c',plan:'fdffb750',
  receipt:{milestone:459,plan:'a0163df6',ruling:'48ecd513',sha256:archives[0].sha256,archive:archives[0].archive},prior:{milestone:246,sha256:archives[1].sha256},
  probabilities:prob,changedFromM246:['negative'],negative:{m246:['0/1','1/1'],final:prob.negative,disposition:'superseded by adopted activation0 at decision6 (owner ruling 2026-12-06)'},
  sources:rows,clauseReceipts,integrity:{blocks,decodedBytes},sourceHashNormalization:'UTF-8 LF',
  sourceHashes:Object.fromEntries(sources.map(p=>[p,hash(new TextEncoder().encode(readFileSync(p,'utf8').replace(/\r\n/g,'\n')))])),
  retained:'M223/M246 original controls, version-boundary controls and all historical failures retained; no simulation rerun.',conditionalObligations:['RO-C3-001','RO-C3-008','RO-C3-020'],wholeCandidateReplay:false};
 writeFileSync(path(460),JSON.stringify(result,null,2)+'\n');
 console.info('M460 final C-MULTI ACCEPTED: PHEN-MULTI-001:4..11 from M459, '+blocks+' blocks/'+decodedBytes+' decoded bytes; negative superseded by activation0.');
},120000);
