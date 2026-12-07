/** M494: final C-REL member and Family12.11 (all ten clauses) receipt review on final0.186.
 * Finite review of the M488–M493 final replay receipts only: no simulation. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Lossless evidence.
import {gunzipSync} from 'node:zlib';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const path=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json';
const PACKAGES=[488,489,490,491,492,493];
it('acceptance494 final C-REL and Family12.11 receipt review',()=>{
 const manifest=JSON.parse(readFileSync('evidence-archives/manifest.json','utf8')).files,E:Record<number,any>={},integrity:any[]=[];
 // Integrity: every final package's evidence is present, archived ones equal their manifest hashes and restore from gzip.
 for(const n of PACKAGES){const p=path(n);expect(existsSync(p),p).toBe(true);const raw=readFileSync(p),x=manifest.find((v:any)=>v.path===p);
  if(x){expect(raw.length).toBe(x.bytes);expect(hash(raw)).toBe(x.sha256);const c=readFileSync(x.archive.path);expect(hash(c)).toBe(x.archive.sha256);expect(hash(gunzipSync(c))).toBe(x.sha256);}
  E[n]=JSON.parse(raw.toString('utf8'));expect(E[n].candidate,'M'+n+' candidate').toBe('0.186');
  const corr=Object.keys(E[n]).filter(k=>k.startsWith('correspondence'));expect(corr.length,'M'+n+' correspondence record').toBe(n===488?0:1);
  const c=n===488?{strict:[],descriptionOrder:[],stateDescriptionOrder:[]}:E[n][corr[0]],order=(c.descriptionOrder??[]).length+(c.stateDescriptionOrder??[]).length;expect(c.strict,'M'+n+' no strict save').toEqual([]);
  const log=readFileSync('docs/planning/ASSEMBLED_CHARACTER_M'+n+'_CHECKS.txt','utf8'),exits=[...log.matchAll(/^EXIT (-?\d+);/gm)].map(m=>Number(m[1]));
  integrity.push({milestone:'M'+n,archived:!!x,bytes:raw.length,sha256:hash(raw),correspondence:corr[0]??'logged values (M151 saved no evidence)',traceRows:c.traceRows??0,strict:c.strict.length,descriptionOrder:order,commands:exits.length,retainedFailures:exits.filter(v=>v!==0).length,finalCommandPassed:exits.at(-1)===0});
  expect(exits.at(-1),'M'+n+' last logged command').toBe(0);
 }
 // C-REL witness M151 (M488): matched person estimate, different own history, different live decision.
 const m488=E[488];for(const k of ['primary','comparison','boundary','persistence','rollback'])expect(m488[k].pass,k).toBe(true);
 expect(m488.primary.matched4).toEqual({history:{mode:'PlayerFacingRoll',probabilities:['47/72','25/72']},witness:{mode:'PlayerFacingRoll',probabilities:['25/72','47/72']}});
 expect(m488.comparison.probes.map((p:any)=>p.at)).toEqual([4,7,9]);expect(m488.persistence.clock).toBe('101');
 expect(m488.primary.identity.receiving.sourceEdits).toEqual([]);
 // Dimensions (M489/M393): four lenses separate; affection contact2/3 vs1/3; respect automatic advice.
 const lens=(m:string)=>Object.values(E[489][m].samples[0].lenses);
 expect(lens('main')).toEqual(['1/1','0/1','1/1','0/1']);expect(lens('giftGone')).toEqual(['0/1','0/1','1/1','0/1']);expect(lens('taskGood')).toEqual(['1/1','1/1','1/1','0/1']);
 expect(lens('broken')).toEqual(['1/1','0/1','0/1','0/1']);expect(lens('calm')).toEqual(['1/1','0/1','1/1','1/1']);expect(lens('noCue')).toEqual(['1/1','0/1','1/1','unknown']);
 expect(lens('witness')).toEqual(['unknown','0/1','unknown','0/1']);expect(lens('otherTarget')).toEqual(['unknown','unknown','unknown','0/1']);expect(lens('denied')).toEqual(['unknown','unknown','unknown','unknown']);
 expect(E[489].receivingPrivacy).toMatchObject({pass:true,affectionProbability:['2/3','1/3'],respectChangesRegimeToAutomaticAdvice:true,matchedPersonDifferentOwnHistory:true});
 // Incidents (M490/M394): cause and intent corrections separate; harm retained; betrayal needs promise, failure, intent, control.
 const at4=(m:string)=>{const v=E[490][m].samples.find((s:any)=>s.at==='4').values;return [v.harm,v.caution,v.betrayal];};
 expect(at4('noCorrection')).toEqual(['1/1','1/1','1/1']);expect(at4('causeOnly')).toEqual(['1/1','0/1','1/1']);expect(at4('intentOnly')).toEqual(['1/1','1/1','0/1']);expect(at4('main')).toEqual(['1/1','0/1','0/1']);
 expect(at4('controlOnly')[2]).toBe('0/1');expect(at4('unknownIntent')[2]).toBe('unknown');expect(at4('witness')[0]).toBe('unknown');expect(at4('denied')).toEqual(['unknown','unknown','unknown']);
 expect(E[490].receivingPrivacy).toMatchObject({pass:true,laterActualProductionDistributionsDiffer:true,sameRetainedOwnHarmAndPromise:true});
 expect(E[490].isolatedReceiving).toMatchObject({pass:true,twoByTwoExplanation:true,causeOnlyChangesActualDistribution:true});
 // Valence and reliance (M491/M395): familiarity without liking; trust from commitment history; comfort from present threat.
 const v=(m:string,i:number)=>E[491][m].samples[i];
 expect(['neutral','positive','adverse'].map(m=>v(m,0).valence)).toEqual(['0/1','1/1','-1/1']);expect(v('witness',0).valence).toBe('unknown');expect(v('absent',0).valence).toBe('unknown');
 expect([0,1,2].map(i=>v('trust',i).dimensions.trust)).toEqual(['1/1','1/2','1/2']);expect([0,1,2].map(i=>v('reverse',i).dimensions.trust)).toEqual(['0/1','1/2','1/2']);
 expect([v('threat',0).dimensions.comfort,v('calm',0).dimensions.comfort]).toEqual(['0/1','1/1']);
 expect(E[491].receiving).toMatchObject({pass:true,matchedFamiliarityIndependentOfValence:true,trustAndComfortActualConsumers:true,hiddenAndDeniedWholeView:true});
 // Attachment and grief (M492/M493/M396): bond from meaningful dependence; loss vs reunion from the future report; correction redirects without rewriting history.
 const R={...E[492],...E[493]},loss=(m:string,at:string)=>Object.values(R[m].samples.find((s:any)=>s.at===at).loss);
 expect(loss('main','3')).toEqual(['1/1','1/1','0/1','1/1','0/1']);expect(loss('temporary','3')).toEqual(['1/1','1/1','1/1','0/1','1/1']);expect(loss('uncertain','3')).toEqual(['1/1','1/1','1/2','1/2','1/2']);
 expect(loss('selfSufficient','3')).toEqual(['0/1','0/1','0/1','0/1','0/1']);expect(loss('one','3')).toEqual(['1/2','1/2','0/1','1/2','0/1']);expect(loss('noReport','3')).toEqual(['1/1','1/1','unknown','unknown','unknown']);
 expect(loss('corrected','3')).toEqual(['1/1','1/1','0/1','1/1','0/1']);expect(loss('corrected','4')).toEqual(['1/1','1/1','1/1','0/1','1/1']);
 expect(loss('practical','4')).toEqual(loss('main','4'));expect(loss('missingCue','3')).toEqual(['1/1','unknown','0/1','unknown','unknown']);expect(loss('otherTarget','4')).toEqual(loss('main','4'));
 const ar=(m:string)=>{const d=R[m].samples.find((s:any)=>s.at==='3').dimensions;return [d.affection,d.respect];},cb=(m:string)=>{const d=R[m].samples.find((s:any)=>s.at==='4').incident;return [d.caution,d.betrayal];};
 expect(ar('affection')).toEqual(['1/1','0/1']);expect(ar('respect')).toEqual(['0/1','1/1']);expect(ar('lensNeutral')).toEqual(['0/1','0/1']);
 expect(cb('incidentNeither')).toEqual(['1/1','1/1']);expect(cb('incidentCause')).toEqual(['0/1','1/1']);expect(cb('incidentIntent')).toEqual(['1/1','0/1']);expect(cb('incidentBoth')).toEqual(['0/1','0/1']);
 expect(E[493].receiving).toMatchObject({pass:true,dependenceVersusBenefit:true,equalPersonEvidenceApartFromObservationIds:true,lossVersusReunion:true,correctedFuturePreservesOwnHistory:true,practicalSubstituteDoesNotEraseLoss:true,currentAffectionRespectAndIncidentConsumers:true,otherTargetDoesNotReviseFirst:true,wholeViewHiddenAndDenied:true});
 for(const n of [489,490,491,493])expect(E[n].preservation.pass,'M'+n+' preservation').toBe(true);
 const clauses={
  '12.11-1 affection without respect':'M489 (M393 lenses), M493 (M396 affection1/respect0 changes contact)',
  '12.11-2 respect without affection':'M489 (respect gives automatic advice), M493 (M396 respect role)',
  '12.11-3 trust without comfort':'M491 (M395 trust1 with comfort0; entrust/approach consumers)',
  '12.11-4 familiarity without liking':'M491 (M395 familiarity1 with neutral0 or adverse-1 valence)',
  '12.11-5 attachment after repeated meaningful dependence':'M492 (M396 bond1/2 then1; self-sufficient help gives0)',
  '12.11-6 betrayal':'M490 (M394 promise/failure/intent/control), M493 (M396 four incident arms)',
  '12.11-7 later attribution correction':'M490 (cause/intent 2x2, harm retained), M493 (M396 incidents)',
  '12.11-8 grief after loss':'M492 (main/temporary/uncertain/corrected), M493 (otherTarget/practical/missingCue)',
  '12.11-9 changing reliance after commitment history':'M491 (trust1,1/2,1/2; reversed0,1/2,1/2)',
  '12.11-10 relationship specificity':'M489/M491 other target, M493 (M396 otherTarget does not revise the first)'};
 const member={
  'PHEN-REL-001:3 setup':'M488 (M151): equal person estimate2/3 at4 with own history2 vs0; later contact, rupture and absence probes',
  'PHEN-REL-001:4 interventions':'M488: only admitted dyadic history (history/witness/denied), later explanation (positive/negative) or contact opportunity varies',
  'PHEN-REL-001:5 history-dependent response':'M488: P47/72 vs25/72 at matched estimate; rupture kept after explanation3/4, cleared by cooperation; M492/M493 attachment/grief separately',
  'PHEN-REL-001:6 alternatives':'M488 comparison151: original LatestInteraction fold, stored vs refolded equal, person-only differs at4/7/9, StickyRupture retained',
  'PHEN-REL-001:7 own evidence only':'M488 boundary151 denied history absent, hidden kind exact; M489 witness has no own history',
  'PHEN-REL-001:8 horizon':'M488: acquisition1/2, matched probe4, breach5, explanation6, repair8, absence10/11, persistence through101',
  'PHEN-REL-001:9 frozen comparison':'exact estimate equality (2/3) and exact native distributions at4/7/9',
  'PHEN-REL-001:10 trace':'M488 relationship reports (count, rupture, comfort, missing contact), person means, probabilities and modes'};
 const out={candidate:'0.186',plan:'6c4b67fc',integrity,clauses,member,tracked:['PHEN-REL-001:11','PHEN-REL-001:12'],
  retainedFailures:integrity.reduce((n:number,r:any)=>n+r.retainedFailures,0),traceRows:integrity.reduce((n:number,r:any)=>n+r.traceRows,0),descriptionOrderUses:integrity.reduce((n:number,r:any)=>n+r.descriptionOrder,0)};
 console.info('M494 REVIEW',JSON.stringify({packages:integrity.length,retainedFailures:out.retainedFailures,traceRows:out.traceRows,order:out.descriptionOrderUses}));
 const file=path(494);expect(existsSync(file)).toBe(false);writeFileSync(file,JSON.stringify(out,null,2)+'\n');
});
