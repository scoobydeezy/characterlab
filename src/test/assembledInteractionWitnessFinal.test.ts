/** M567: conditions 6 and 7 witnesses on final0.186, from retained logs; no simulation.
 * M3 (rules0.3) stays historical: unchanged on final production it passes; its lift to0.186 is infeasible without
 * migrating its task topology. Condition 7's final witness is M488 (C-REL M151 replayed on final0.186). */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const P=(m:number,k:string)=>'docs/planning/ASSEMBLED_CHARACTER_M'+m+'_'+k;
const pin=(p:string)=>({path:p,sha256:hash(readFileSync(p))});
it('witness567 conditions 6 and 7 on final0.186',()=>{
 const m567:string=readFileSync(P(567,'CHECKS.txt'),'utf8'),m488:string=readFileSync(P(488,'CHECKS.txt'),'utf8');
 // M3 unchanged on final production: four passes, the calibration test timed out (5s default) and passes with a longer timeout.
 const m3=(name:string,mark:'✓'|'×')=>new RegExp('^ '+mark+' src/test/assembledInteraction\\.test\\.ts > M3 B: one learned-history x body interaction > '+name,'m').test(m567);
 for(const n of ['fixed unit1 control and unit1/10 candidate','exact repeat and restore after learning','hidden body truth with identical evidence','without acquired history, body evidence'])expect(m3(n,'✓'),n).toBe(true);
 expect(m3('binds the declared calibration','×')).toBe(true);expect(m567).toContain('Error: Test timed out in 5000ms.');expect(m3('binds the declared calibration','✓')).toBe(true);
 expect(m567).toContain('M3 unit 1 group 0,1,2,3,4,5,6,7: changed choices=0, identical shared-address draws=18');
 expect(m567).toContain('M3 unit 1/10 group 0,1,2,3,4,5,6,7: changed choices=1, identical shared-address draws=0');
 // The four diagnosed lift failures, retained.
 const lift=['expected false to be true','unsupported assembled model version bundle','relationship standing unit1/4 cap3 required','task/spec cardinality mismatch'];
 for(const x of lift)expect(m567,x).toContain(x);
 expect(m567).toContain('NOTE M567: the M3 rules0.3 -> 0.186 lift was abandoned');
 // Condition 7: M488 on final0.186, own history vs none at the same estimate changes the live decision.
 const e=JSON.parse(readFileSync(P(488,'EVIDENCE.json'),'utf8'));expect([e.candidate,e.production.slice(0,8),e.primary.pass]).toEqual(['0.186','063bdd72',true]);
 expect(e.primary.identity.receiving.sourceEdits).toEqual([]);
 expect(m488).toMatch(/^ ✓ src\/test\/assembledRelationshipCompletionFinal\.test\.ts > final primary151: own history with exactly matched person belief changes the live decision/m);
 expect(m488).toContain("M151 matched4 [ '47/72', '25/72' ] [ '25/72', '47/72' ] modes PlayerFacingRoll PlayerFacingRoll");
 for(const n of ['comparison151','boundary151','rollback151','persistence151'])expect(m488).toMatch(new RegExp('^ ✓ src/test/assembledRelationshipCompletionFinal\\.test\\.ts > final '+n,'m'));
 // Condition 6: M463/M464 reinforcement loop (M566).
 const survey=JSON.parse(readFileSync(P(566,'EVIDENCE.json'),'utf8'));expect(survey.classes.C6).toBe('final');
 const target=P(567,'EVIDENCE.json');expect(existsSync(target)).toBe(false);
 writeFileSync(target,JSON.stringify({candidate:'0.186',production:'063bdd72',C6:{class:'final',witness:'M463/M464 assembledReinforcementFinal'},
  C7:{class:'final',witness:'M488 final primary151',matched:'2/3',probabilities:{ownHistory:['47/72','25/72'],none:['25/72','47/72']},receiver:'finalCandidate, no source edit'},
  M3:{class:'historical',unchangedOnFinalProduction:{passed:5,timedOutThenPassed:'binds the declared calibration'},liftFailures:lift},inputs:[pin(P(488,'EVIDENCE.json')),pin(P(566,'EVIDENCE.json'))]},null,2)+'\n');
});
