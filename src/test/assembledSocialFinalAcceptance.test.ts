import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync} from 'node:fs';
// @ts-expect-error Lossless evidence.
import {inflateRawSync,gunzipSync} from 'node:zlib';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const path=(n:number|string)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+(typeof n==='number'?'_EVIDENCE':'')+'.json';
const read=(n:number|string)=>JSON.parse(readFileSync(path(n),'utf8'));
it('acceptance458 final SOCIAL member and all-eight Family12.10 receipt review',()=>{
 const disposition=read(454),context=read(455),knowledge=read(456),observers=read(457);
 const finals:[number,any,string,unknown][]=[[454,disposition,'6f00b525',389],[455,context,'bff53e12',390],[456,knowledge,'eb517eda',[391,392]],[457,observers,'ac075288',392]];
 const receipts=finals.map(([n,v,plan,prior])=>{
  expect(v.candidate).toBe('0.186');expect(v.plan).toBe(plan);expect(v.correspondence.candidate).toBe('0.186');expect(v.correspondence.prior).toEqual(prior);
  expect(Object.keys(v).filter(k=>k.startsWith('failure-'))).toEqual([]);
  for(const [p,h] of Object.entries(v.correspondence.priorEvidence))expect(hash(readFileSync(p)),n+' prior '+p).toBe(h);
  const rows=v.correspondence.rows;
  return {milestone:n,plan,prior,sha256:hash(readFileSync(path(n))),saves:rows.length,traceRows:rows.reduce((s:number,r:any)=>s+r.traceRows,0),strictSaves:rows.filter((r:any)=>r.positiveFormation).map((r:any)=>r.path),exactBlocks:v.correspondence.exact.length,withinBlocks:v.correspondence.within.length};
 });
 expect(receipts.map(r=>r.saves)).toEqual([18,17,18,11]);expect(receipts.map(r=>r.traceRows)).toEqual([4881,4881,8438,5557]);
 const traceRows=receipts.reduce((n,r)=>n+r.traceRows,0);expect(traceRows).toBe(23757);
 expect(receipts.map(r=>r.strictSaves)).toEqual([[],[],[],[]]);
 // BRIEF-12.10-1/2 (M454): uncertain mixed impression; correct disposition, wrong current intention.
 for(const c of ['split','mixed','denied','failed','missing','hiddenTrue','hiddenFalse'])expect(disposition[c+'-live'].candidate).toBe('0.186');
 expect(disposition.receiving).toMatchObject({pass:true,currentIntentAppraisal:'11/120',mixedDispositionAppraisal:'77/240',allTrueDispositionAppraisal:'0/1',unknownUnavailable:true});
 expect(disposition.finite).toMatchObject({pass:true,vectors:189});expect(disposition.privacy).toMatchObject({pass:true,actualDraws:0});
 expect(disposition.continuation.pass).toBe(true);expect(disposition.rollback).toMatchObject({pass:true,forgedS0Rejected:true});
 // BRIEF-12.10-3/4/8 (M455): fear versus guilt, inferred goals, hearsay versus direct observation.
 const coordinates=context.receiving.actualTaskCoordinates;
 expect(coordinates).toEqual({fear:['11/160','11/320','11/1120'],goal:['Unavailable','11/160','33/400'],mirror:['Unavailable','11/480','33/400'],hub:['Unavailable','11/240','11/240'],hearsay:['0/1','11/120','11/120'],denied:['Unavailable','Unavailable','Unavailable']});
 for(const c of ['fear','goal','mirror','hub','hearsay','denied','hiddenTrue','hiddenFalse'])expect(context[c].pass).toBe(true);
 expect(context.hiddenTrue.safe.sha256).toBe(context.hiddenFalse.safe.sha256);expect([context.hiddenTrue.draws,context.hiddenFalse.draws]).toEqual([0,0]);
 expect(context.finite).toMatchObject({pass:true,fearVectors:729,goalVectors:324,hearsayVectors:81});
 expect(context.persistence).toMatchObject({pass:true,rollback:true,forgedS0:true,conflictingTicket:true});
 expect(context.carry).toMatchObject({pass:true,noSimulation:true,traceRows:385});expect(context.carry.positiveFormation).toBeUndefined();
 expect(observers.goal).toMatchObject({pass:true,coordinates:['11/480','11/1200'],priorCoordinates:['11/160','33/400']});
 // BRIEF-12.10-5/6 (M456): mistaken belief about what another knows, bounded second order in actual choice.
 const actions=(n:string)=>knowledge[n].actions;
 expect(actions('main-cued')).toEqual(['defer','defer','explain']);expect(actions('changed-cued')).toEqual(['explain','explain','explain']);
 expect(knowledge.failed.own.sha256).toBe(knowledge.changedFailed.own.sha256);expect(knowledge.failed.target.sha256).toBe(knowledge.changedFailed.target.sha256);expect(actions('failed')).not.toEqual(actions('changedFailed'));
 const expected:Record<string,string[]>={ignorance:['explain','explain','explain'],ownUnknown:['defer','defer','defer'],ownFalse:['explain','explain','defer'],failed:['defer','defer','explain'],denied:['defer','defer','explain'],hiddenTruth:['defer','defer','explain'],hiddenTarget:['defer','defer','explain'],changedFailed:['explain','explain','explain'],targetAbsent:['defer','defer','explain'],deniedOwnChange:['defer','defer','defer'],noNewReport:['defer','defer','defer']};
 for(const [n,a] of Object.entries(expected))expect(actions(n),n).toEqual(a);
 for(const n of ['denied','hiddenTruth','hiddenTarget','targetAbsent'])expect(knowledge[n].focal.sha256).toBe(knowledge.failed.focal.sha256);
 expect(knowledge.privacy).toMatchObject({pass:true,unknownVersusIgnoranceActualDistributions:true,unknownDraws:7});
 for(const n of ['unknown','unknownHiddenTruth','unknownHiddenTarget']){expect(knowledge[n].draws).toBe(7);expect(knowledge[n].focal.sha256).toBe(knowledge.unknown.focal.sha256);}
 expect(knowledge.contestedPrivacy).toMatchObject({pass:true,actualDraws:7});expect(knowledge.finite).toMatchObject({pass:true,vectors:1023,latestMajorityNoModel:[2,3,0]});
 expect(knowledge.admission).toMatchObject({pass:true,foreignRecipient:true,ownObservationCapacity16:true});
 expect(knowledge.persistence).toMatchObject({pass:true,rollbackAfterBothOwners:true,forgedS0:true,repeatAndRestoreEverySuccessor:9,prior0172WholeSave:'M455 /hearsay/terminal correspondence'});
 const hearsayRow=context.correspondence.rows.find((r:any)=>r.path==='/hearsay/terminal');expect(knowledge.persistence.currentTerminal).toBe(hearsayRow.current);expect(knowledge.persistence.priorTerminal).toBe(hearsayRow.old);
 // BRIEF-12.10-7 and PHEN-SOCIAL-001:4..11 (M457): two observers, M149 witness on final shared state.
 const results:Record<string,string[]>={main:['2/3','0/1'],hidden:['2/3','0/1'],reverse:['2/3','0/1'],duplicate:['1/2','0/1'],false:['0/1','0/1'],denied:['0/1','0/1'],swapped:['0/1','2/3'],both:['2/3','2/3'],missing:['unknown','unknown'],silent:['unknown','unknown']};
 for(const [n,r] of Object.entries(results)){expect(observers[n].result,n).toEqual(r);expect(observers[n].actualTruth).toEqual(Array(4).fill(n!=='hidden'));}
 expect(observers.main.means).toEqual([{at:'2',values:['0/1','0/1']},{at:'3',values:['1/2','0/1']},{at:'5',values:['2/3','0/1']},{at:'6',values:['2/3','0/1']}]);expect(observers.main.continuationSuccessors).toBe(10);
 for(let i=0;i<2;i++)for(const n of ['hidden','reverse'])expect(observers[n].views[i].sha256).toBe(observers.main.views[i].sha256);
 for(const n of ['denied','false']){expect(observers[n].views[1].sha256).toBe(observers.main.views[1].sha256);expect(observers[n].views[0].sha256).not.toBe(observers.main.views[0].sha256);}
 expect(observers.privacy).toMatchObject({pass:true,wholeLaterObserverViews:true,hiddenActualCommitment:true,nonrecipientIsolation:true,reversedOrder:true,originalM149MeanSequence:true});
 const originals=Object.keys(observers).filter(k=>k.startsWith('original/'));expect(originals).toHaveLength(72);expect(observers.correspondence.originalProgramsJsonExact).toBe(72);
 const kinds:Record<string,number>={};for(const k of originals){const t=k.split('/')[1];kinds[t]=(kinds[t]??0)+1;}expect(kinds).toEqual({fear:13,goal:14,hearsay:16,disposition:14,attribution:15});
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
 for(const v of [disposition,context,knowledge,observers]){const b=blocks;verify(v);perFile.push(blocks-b);}
 const archived=[389,390,391,'392_OBSERVERS',454,455,456,457].map(path),archives=JSON.parse(readFileSync('evidence-archives/manifest.json','utf8')).files.filter((x:any)=>archived.includes(x.path));
 expect(archives).toHaveLength(8);
 for(const x of archives){const raw=readFileSync(x.path),compressed=readFileSync(x.archive.path);expect(raw.length).toBe(x.bytes);expect(hash(raw)).toBe(x.sha256);expect(compressed.length).toBe(x.archive.bytes);expect(hash(compressed)).toBe(x.archive.sha256);expect(hash(gunzipSync(compressed))).toBe(x.sha256);}
 // Pinned clauses, member keys and historical acceptance preserved.
 const family=JSON.parse(readFileSync('docs/planning/campaign3-hq012-exit-review-rev1/families.json','utf8')).families.find((f:any)=>f.family==='12.10');
 expect(family.clauses.map((c:any)=>c.id)).toEqual(Array.from({length:8},(_,i)=>'BRIEF-12.10-'+(i+1)));
 const member=JSON.parse(readFileSync('docs/planning/campaign3-hq012-exit-review-rev1/corpus.json','utf8')).members.find((m:any)=>m.id==='PHEN-SOCIAL-001');
 const keys=member.requirements.map((r:any)=>r.key);for(let k=4;k<=13;k++)expect(keys).toContain('PHEN-SOCIAL-001:'+k);
 const historical=readFileSync('docs/planning/ASSEMBLED_CHARACTER_M392_RESULT.md','utf8');expect(historical).toContain('All eight Family12.10 clauses are accepted');
 const clauseReceipts={1:'M454 mixed disposition1/2 -> appraisal77/240; unknown Unavailable',2:'M454 split disposition1/intention0 -> 11/120 vs0/1',3:'M455 fear3/4,3/8,3/28 -> 11/160,11/320,11/1120; hidden pair equal, zero draws',
  4:'M455 goal3/4,9/10, mirror1/4->9/10, hub1/2; M457 opposite goal11/480,11/1200',5:'M456 main defer/defer/explain vs changed explain x3; failed vs changedFailed same own/target knowledge',
  6:'M456 actual motivation/arbitration/communication; unknown vs ignorance distributions; seven actual draws',7:'M457 ten observer modes, M149 0,1/2,2/3 sequence, whole views and nonrecipient isolation',8:'M455 hearsay0 ->11/120 with direct priority; finite81 DirectPriority'};
 const sources=['src/test/assembledSocialFinalAcceptance.test.ts','src/test/assembledPersonFinalReplay.test.ts','src/test/assembledPersonRichFinalReplay.test.ts','src/test/assembledAttributedFinalReplay.test.ts','src/test/assembledPersonObserversFinal.test.ts','src/test/assembledPersonOriginalCasesFinal.test.ts','src/test/fixtures/assembledPersonFinal.ts','src/test/fixtures/assembledPersonRichFinal.ts','src/test/fixtures/assembledAttributedFinal.ts','src/test/fixtures/assembledPersonObserversFinal.ts','src/test/fixtures/finalSaveCorrespondence.ts'];
 const result={family:'12.10',member:'PHEN-SOCIAL-001',memberKeys:[4,5,6,7,8,9,10,11],standingKeys:[12,13],candidate:'0.186',production:'063bdd726b79bf751d5606ef90334f5343e5854c',plan:'b45a94e9',
  clauses:[1,2,3,4,5,6,7,8],clauseIds:family.clauses.map((c:any)=>c.id),clauseReceipts,finiteVectors:{personstate:189,fear:729,goal:324,hearsay:81,attributed:1023},originalPrograms:kinds,observerModes:10,
  finalSaveComparisons:receipts.reduce((n,r)=>n+r.saves,0),finalTraceRows:traceRows,strictSaves:0,receipts,carry:{m455:context.carry.path,m456:knowledge.persistence.prior0172WholeSave},
  integrity:{blocks,perFile,decodedBytes},archives:archives.map((x:any)=>({path:x.path,sha256:x.sha256,archive:x.archive})),
  historical:{m392Result:hash(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M392_RESULT.md')),candidate:'0.173'},sourceHashNormalization:'UTF-8 LF',
  sourceHashes:Object.fromEntries(sources.map(p=>[p,hash(new TextEncoder().encode(readFileSync(p,'utf8').replace(/\r\n/g,'\n')))])),
  retained:'M149 original qualification/control suite and source cohort, M389–392 original models/alternatives and all historical failures retained; original controls are not re-executed; no simulation rerun.',conditionalObligations:17,wholeCandidateReplay:false};
 writeFileSync(path(458),JSON.stringify(result,null,2)+'\n');
 console.info('M458 final SOCIAL and Family12.10 ACCEPTED: eight clauses, PHEN-SOCIAL-001:4..11, '+result.finalSaveComparisons+' saves/'+traceRows+' trace rows, '+blocks+' blocks/'+decodedBytes+' decoded bytes.');
},120000);
