/** M487: final C-HABIT member and Family12.9 (all eleven clauses) receipt review on final0.186.
 * Finite review of the M461–M486 final replay receipts only: no simulation. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Lossless evidence.
import {gunzipSync} from 'node:zlib';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const path=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json';
const PACKAGES=[461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486];
it('acceptance487 final C-HABIT and Family12.9 receipt review',()=>{
 const manifest=JSON.parse(readFileSync('evidence-archives/manifest.json','utf8')).files,E:Record<number,any>={},integrity:any[]=[];
 // Integrity: every final package's evidence is present, archived ones equal their manifest hashes and restore from gzip.
 for(const n of PACKAGES){const p=path(n);expect(existsSync(p),p).toBe(true);const raw=readFileSync(p),x=manifest.find((v:any)=>v.path===p);
  if(x){expect(raw.length).toBe(x.bytes);expect(hash(raw)).toBe(x.sha256);const c=readFileSync(x.archive.path);expect(hash(c)).toBe(x.archive.sha256);expect(hash(gunzipSync(c))).toBe(x.sha256);}
  E[n]=JSON.parse(raw.toString('utf8'));expect(E[n].candidate,'M'+n+' candidate').toBe('0.186');
  const corr=Object.keys(E[n]).filter(k=>k.startsWith('correspondence'));if(n<=465)expect(E[n][corr[0]]?.semanticValuesEqual,'M'+n+' semantic values').toBe(true);expect(corr.length,'M'+n+' correspondence record').toBe(1);const c=E[n][corr[0]];
  const strict=c.strict??[],order=(c.descriptionOrder??[]).length+(c.stateDescriptionOrder??[]).length;expect(strict,'M'+n+' no strict save').toEqual([]);
  const log=readFileSync('docs/planning/ASSEMBLED_CHARACTER_M'+n+'_CHECKS.txt','utf8'),exits=[...log.matchAll(/^EXIT (-?\d+);/gm)].map(m=>Number(m[1]));
  integrity.push({milestone:'M'+n,archived:!!x,bytes:raw.length,sha256:hash(raw),correspondence:corr[0],strict:strict.length,descriptionOrder:order,commands:exits.length,retainedFailures:exits.filter(v=>v!==0).length,finalCommandPassed:exits.at(-1)===0});
  expect(exits.at(-1),'M'+n+' last logged command').toBe(0);
 }
 // 12.9-1 repeated success becomes habitual (M461/M290): equal reward means, different histories.
 const m290=E[461].m290,pa=(r:any)=>r.probes.map((p:any)=>p.probabilities.find((q:any)=>q.action===0)?.value??'0/1');
 const ch=(r:any)=>r.probes.map((p:any)=>p.choice);
 expect(pa(m290.recent)).toEqual(['1/2','1/2','1/2']);expect(pa(m290.remote)).toEqual(['0/1','0/1','0/1']);expect(pa(m290['other-cue'])).toEqual(['0/1','0/1','0/1']);expect(pa(m290.controlled)).toEqual(['0/1','0/1','1/2']);
 expect(ch(m290.recent)).toEqual([0,0,0]);expect(ch(m290.remote)).toEqual([1,1,1]);expect(m290.seam).toMatchObject({duplicateIdempotent:true,missingHistory:true,hiddenCue:true,unknownUnavailable:true,zeroMotive:true});
 for(const k of ['recent','remote','other-cue','controlled'])expect(m290[k].acquired[0].mean,k+' equal mean').toBe('200');
 expect(m290.recent.acquired[0].strength).toBe('1/2');expect(m290.remote.acquired[0].strength).toBe('1/16');
 // 12.9-2 persists after reward changes (M461/M291): correction changes expectation, not habit; reversal weakens it.
 const m291=E[461].m291,acq=(k:string)=>m291[k].acquired[0];
 expect([acq('trained').strength,acq('trained').mean]).toEqual(['7/8','750']);expect([acq('untrained').strength,acq('untrained').mean]).toEqual(['0/1','0']);
 expect([acq('reversed').strength,acq('reversed').mean]).toEqual(['7/16','600']);expect(acq('denied-correction').strength).toBe('7/8');expect(acq('absent-correction')).toEqual(acq('denied-correction'));expect(pa(m291.trained)).toEqual(['1/2','1/2','1/2']);expect(pa(m291.reversed)).toEqual(['0/1','0/1','0/1']);expect(ch(m291.trained)).toEqual([0,0,0]);expect(ch(m291.reversed)).toEqual([1,1,1]);expect(m291.trained.alternatives).toEqual(['7/8','3/4','0/1']);expect(m291.reversed.alternatives).toEqual(['7/16','1/2','0/1']);expect(Object.keys(E[466].m325)).toContain('hidden');
 expect(m291.privacy).toMatchObject({acquiredEqual:true,resolutionsEqual:true});
 // 12.9-3 resisting through control (M462/M367/M368; M341 at M447).
 expect(E[462].m367.comparison).toMatchObject({pass:true,recent:['55/144','55/144','55/144'],remote:['0/1','0/1','0/1'],cue:['0/1','0/1','0/1'],controlled:['0/1','0/1','55/144'],sameMeanBothTasksLive:true,noRewardOnlyNecessityClaim:true});
 expect(E[462].m368.comparison).toMatchObject({pass:true,privacy:true,liveProbabilityChange:true,restore:true});expect(E[462].m368.supported.probes.map((p:any)=>p.pA)).toEqual(['0/1','0/1','0/1']);expect(E[462].m368.hidden.probes[0].pA).toBe('55/144');
 // 12.9-4/5 concentrated satisfier and substitutes (M467–469 all22).
 expect(E[467].m330.mapping330).toMatchObject({nativeCases:11,candidate:'0.186',privacy:true,rollback:true});
 expect(E[468].m331.mapping331).toMatchObject({nativeCases:5,probes:15,candidate:'0.186'});expect(E[469].m332.comparisons.preOutcomeMeaning).toBe(true);
 expect(E[469].m332.mapping332).toMatchObject({nativeCases:22,candidate:'0.186',fullPrivacyPairs:4,preOutcomeMeaning:true,exactFailureContinuation:true});
 // 12.9-6 reinforcement (M463–465): seven of eight pairs change later choices; false=true success in the safe view.
 const cohort=E[464].m364.combinedCohort.rows;expect(cohort).toHaveLength(8);expect(cohort.map((r:any)=>r.changed)).toEqual([true,false,true,true,true,true,true,true]);expect(cohort.every((r:any)=>r.firstProbabilityEqual&&r.nextProbability==='2/3')).toBe(true);
 for(let s=0;s<4;s++){const {seed,...row}=cohort[s];expect(seed).toBe(s);expect(E[463].m293['pair-'+s],'pair'+s).toEqual(row);}
 expect(E[465].m366.falseSuccessComparison).toMatchObject({completeSafeBytesEqual:true,safeBytes:793116,allFiveLearningChoicesExpressionsDrawsEqual:true,physicalDeliveryDifferent:true});expect(Object.keys(E[465].m365)).toEqual(['noDemand','unavailable','unseenTraining','noLearning','failure']);
 // 12.9-7 tolerance (M466/M325): earned Reciprocal delivery 40/3,10,8,20/3 against 40.
 expect(E[466].m325.tolerance.Reciprocal.effects.map((x:any)=>x.potential)).toEqual(['40/3','10/1','8/1','20/3']);
 expect(E[466].m325.tolerance.Reciprocal.effects.map((x:any)=>x.requested)).toEqual(['40/1','40/1','40/1','40/1']);
 // 12.9-8 absence deficit (M466/M369).
 expect(E[466].m369.comparison).toMatchObject({pass:true,finiteChecks:7623,domainRejects:6,privacy:true});expect(E[466].m369.allPrefixes.cases.every((c:any)=>c.exact)).toBe(true);
 // 12.9-9 craving (M470/M471).
 expect(E[470].m370.core).toMatchObject({pass:true,ineffectiveAutomatic:true,probabilityA:{mixed:'1/3',reliable:'1/2',ineffective:'0/1'}});
 expect(E[471].m371.comparison).toEqual({pass:true,liveDecisionProbability:true,privacy:true,all15:true});
 // 12.9-10 relapse after adaptation (M472–478).
 expect(E[475].cohort).toEqual({pass:true,returned:[1,2,3,4,5,7],allSeeds:[0,1,2,3,4,5,6,7],actualWithholding:true});
 for(const k of ['boundaryRestore-9','boundaryRestore-12','boundaryRestore-13'])expect(E[476][k].pass).toBe(true);
 expect(E[478].comparison.allCases).toHaveLength(10);expect(E[478].comparison).toMatchObject({pass:true,otherCueRemovesHabitOrigins:true,unknownAcquisition:true,negativeInformationMean167:true,retirementSeparate:true,lostMaintenanceRecovers:true,hiddenCardEqual:true,hiddenPhysicalOutcomeEqual:true});
 // 12.9-11 costly acquired pursuit without trait (M479–485).
 expect(E[483].completeCohort).toMatchObject({pass:true,auto:192,roll:0,sharedRawCandidates:0,completeNativeRuns:24,wholeSavePrefixes:816,repeatedCostlySeeds:[0,1,2,3,4,5,6,7]});expect(E[483].completeCohort.rows).toHaveLength(24);expect(E[483].actualWorld.pass).toBe(true);
 expect(E[483].harmSafety).toMatchObject({pass:true,finite:16,malformed:10,actualPriorRead:8,writes:8});expect(E[484].admissions).toEqual({pass:true,cases:5});expect(E[484].noGoal.restoredSuffixes).toBe(20);expect(E[483].rollback.pass).toBe(true);for(const n of [8,11,16])expect(E[483]['restore-'+n].pass).toBe(true);
 expect(E[485].controlsComplete).toMatchObject({pass:true,equalReportsDespitePhysicalDifference:true,deniedHiddenTruthEqual:true,unknownSeparateFromKnownZero:true,realFailureUpdates:true,absentGoalNotCostlyConflict:true,otherCuePositiveBeliefStillEligible:true});expect(E[485].controlsComplete.cases).toHaveLength(10);
 // Joint owner (M486/M388): relief and harm histories coexist under one authority.
 expect(E[486].joint.joint.map((j:any)=>[j.at,j.harm,j.relief])).toEqual([[4,1,1],[5,2,2]]);expect(E[486].joint.exactRestoredSuffixes).toBe(30);
 const clauses={
  '12.9-1 repeated success becomes habitual':'M461 (M290/M291), M462 (M367)',
  '12.9-2 persists after reward changes':'M461 (M290/M291 equal means, correction, cue, no-history), M462 (M367)',
  '12.9-3 resisting through control':'M462 (M368, M367 prior gates); M341 fatigue/recovery at final M447',
  '12.9-4 concentrated satisfier':'M467–469 (M330–332 all22/66 probes)',
  '12.9-5 available substitutes':'M467–469 (M330–332 all22, four full privacy pairs)',
  '12.9-6 reinforcement':'M463–465 (M293/M364–366 cohort0..7 and controls)',
  '12.9-7 tolerance':'M466 (M325)','12.9-8 absence deficit':'M466 (M369)',
  '12.9-9 craving':'M470–471 (M370/M371 all15)',
  '12.9-10 relapse after adaptation':'M472–478 (M372–M377 cohort, restores, ten controls)',
  '12.9-11 costly acquired pursuit without trait':'M479–485 (M378–M387 cohort and ten controls); joint M486 (M388)'};
 const member={
  'PHEN-HABIT-001:3 setup':'M461 m290/m291: actual practice history, changed reward/correction and later probes9..11; expectation means, habit strengths and body adaptation (M466) separately recorded',
  'PHEN-HABIT-001:4 interventions':'M461 m291 trained/untrained (history), reversed (reward), denied/absent correction (corrective evidence), each varied alone',
  'PHEN-HABIT-001:5 persistence/change':'M461 m291 trained 7/8 persists after correction (mean750) and drives A; reversed weakens to7/16 and probes go B',
  'PHEN-HABIT-001:6 candidates':'M461 m291 three cue-strength laws on the same journal (7/8,3/4,0 and 7/16,1/2,0); m290 equal mean200 with history-dependent p(A)1/2 vs0; M118/original candidate images stay historical (candidate-independent)',
  'PHEN-HABIT-001:7 hidden truth':'M461 m291 denied=absent correction (acquired and resolutions equal); M465 hidden failure; M466 m325 hidden adaptation',
  'PHEN-HABIT-001:8 horizon':'M461 acquisition, correction, reversal and repeated probes9..11; restore-continuations',
  'PHEN-HABIT-001:9 frozen comparison':'exact native distributions per probe; equal-mean comparisons (m290 mean200 all arms; M462 m367 same-mean both tasks live)',
  'PHEN-HABIT-001:10 trace':'M461 journals, means, strengths, samples, probabilities, signals and resolutions'};
 const out={candidate:'0.186',plan:'fbea3ac4',integrity,clauses,member,tracked:['PHEN-HABIT-001:11','PHEN-HABIT-001:12'],
  retainedFailures:integrity.reduce((n:number,r:any)=>n+r.retainedFailures,0),strictSaves:integrity.reduce((n:number,r:any)=>n+r.strict,0),descriptionOrderUses:integrity.reduce((n:number,r:any)=>n+r.descriptionOrder,0)};
 console.info('M487 REVIEW',JSON.stringify({packages:integrity.length,retainedFailures:out.retainedFailures,strict:out.strictSaves,order:out.descriptionOrderUses}));
 const file=path(487);expect(existsSync(file)).toBe(false);writeFileSync(file,JSON.stringify(out,null,2)+'\n');
});
