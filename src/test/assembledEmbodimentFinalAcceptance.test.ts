/** M516: final Family12.1 (all eight clauses) receipt review on final0.186.
 * Finite review of the M466 and M507–M515 final replay receipts only: no simulation. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Archived evidence.
import {gunzipSync} from 'node:zlib';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const plan='34b5b706';
const logPath=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_CHECKS.txt';
const evidence=(n:number)=>{const p='docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json',a='evidence-archives/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json.gz';
 const raw:Uint8Array=existsSync(p)?readFileSync(p):gunzipSync(readFileSync(a));if(existsSync(a))expect(hash(gunzipSync(readFileSync(a))),'M'+n+' archive').toBe(hash(raw));
 return {raw,d:JSON.parse(new TextDecoder().decode(raw))};};
const seeds=(prefix:string,names:string[],ss:number[])=>ss.flatMap(s=>names.map(n=>prefix+n+'/'+s));
// Original tests each final replay must show passing (vitest verbose lines) on0.186.
const NAMED:Record<number,string[]>={
 466:['final466 m325 tolerance325 independent action earns and receives tolerance','final466 m325 continuation325 earned adaptation and pending receipt','final466 m325 hidden325 unseen later reserve stays outside cognition','final466 m325 reward325 observed zero changes weak receiving without disclosing physical success','correspondence466 final tolerance and absence against accepted M325/M369 0.167'],
 507:['final507 trajectory319 fast full current receiving path','final507 trajectory319 slow full current receiving path','final507 trajectory319 no-delivery full current receiving path',...['alias41','alias49','fine41','denied','unavailable'].map(b=>'final507 boundary319 '+b+' current sensing'),'final507 compareReserve319 finite current reserve gate'],
 508:[...seeds('final sleep320 Full/',['Rested','Deprived','Recovered'],[0]),'final inertSleep320 fixed rested withheld execution boundary','final compareMain320 bounded seed0 sleep control and recovery'],
 509:[...seeds('final sleep320 Full/',['Rested','Deprived','Recovered'],[1,2,3]),'final compareMain321 all original main seeds with retained M320 evidence'],
 510:[...['BlindRested','BlindDeprived','FalseRested','FailedExecution','Unmaintained'].map(c=>'final sleep320 Full/'+c+'/0'),...['Rested','Deprived','Recovered'].map(c=>'final sleep320 NoControl/'+c+'/0'),'final compareSleep320 full frozen twenty-case gate'],
 511:[...seeds('final cohort323 Full/',['Sober','Slow','Fast'],[0]),'final compareMain323 bounded seed0 intoxication control and clearance'],
 512:[...seeds('final cohort323 Full/',['Sober','Slow','Fast'],[1,2,3]),'final compareMain324 bounded seeds1..3 intoxication control and clearance'],
 513:['final513 reward325 masked intoxication keeps whole observer and learning equal','final513 reward325 known-zero learning repeat and restore exactly','correspondence513 final masked and known-zero reward against accepted M325'],
 514:[...['BlindSober','BlindSlow','FalseSober','Interference/0','HighCompetence/1'].map(c=>'final cohort323 Full/'+(c.includes('/')?c:c+'/0')),...['Sober','Slow','Fast'].map(c=>'final cohort323 NoControl/'+c+'/0'),'final compare323 full original intoxication gate'],
 515:['final515 rollback325 repeat prepared restore rollback and closed numeric versions','correspondence515 final rollback325 against accepted M325'],
};
it('acceptance516 final Family12.1 receipt review',()=>{
 const integrity:any[]=[];
 for(const n of [466,507,508,509,510,511,512,513,514,515]){const p=logPath(n);expect(existsSync(p),p).toBe(true);const log=readFileSync(p,'utf8'),exits=[...log.matchAll(/^EXIT (-?\d+);/gm)].map(m=>Number(m[1]));
  expect(exits.at(-1),'M'+n+' last logged command').toBe(0);
  for(const name of NAMED[n])expect(log.split('\n').some((l:string)=>/^\s*✓ /.test(l)&&l.includes('> '+name)),'M'+n+' '+name).toBe(true);
  const {raw}=evidence(n);
  integrity.push({milestone:'M'+n,tests:NAMED[n].length,commands:exits.length,retainedFailures:exits.filter(v=>v!==0).length,log:hash(new TextEncoder().encode(log)),evidence:{bytes:raw.length,sha256:hash(raw)}});}
 // Clauses1–5: M319 reserve/sensing.
 const e507=evidence(507).d,profiles=['fast','slow','no-delivery','alias41','alias49','fine41','denied','unavailable'];
 for(const k of profiles){expect(e507[k].correspondence,k).toMatchObject({candidate:'0.186',prior:'docs/planning/ASSEMBLED_CHARACTER_M319_BODY_EVIDENCE.json',pass:true});}
 expect(e507.reserveQualification).toMatchObject({pass:true,candidate:'0.186',clauses:[1,2,3,4,5]});
 // Clause6 sleep and clause7 intoxication: every case once, each equal to its accepted0.167 record.
 const cohort=(ns:number[],expected:number[],role:string[])=>{const seen=new Set<string>();for(const [i,n]of ns.entries()){const d=evidence(n).d;expect(d.candidate).toBe('0.186');const keys=Object.keys(d.runs);expect(keys,'M'+n+' cases').toHaveLength(expected[i]);
  for(const k of keys){expect(seen.has(k),k+' once').toBe(false);seen.add(k);const c=d.runs[k].correspondence;expect(c.pass).toBe(true);expect(c.accepted0167,'M'+n+' '+k).toMatchObject({pass:true,path:'docs/planning/ASSEMBLED_CHARACTER_'+role[i]+'_'+(role[0]==='M320'?'SLEEP':'INTOXICATION')+'_EVIDENCE.json'});}}
  return seen.size;};
 expect(cohort([508,509,510],[3,9,8],['M320','M321','M322'])).toBe(20);
 expect(cohort([511,512,514],[3,9,8],['M323','M324','M326'])).toBe(20);
 const e510=evidence(510).d,e514=evidence(514).d,m513=evidence(513);
 expect(e510.qualification).toMatchObject({pass:true,originalRuns:20,selectedPrefixes:52,advancing:32,terminal:20,supplementaryInertRuns:2});
 expect(e514.qualification).toMatchObject({pass:true,originalRuns:20,models:5,selectedPrefixes:55,advancing:35,terminal:20});
 expect(e510.retained.map((r:any)=>r.sha256)).toEqual([508,509].map(n=>hash(evidence(n).raw)));
 expect(e514.retained.map((r:any)=>r.sha256)).toEqual([511,512].map(n=>hash(evidence(n).raw)));
 // Clause8: tolerance/continuation/hidden/observed zero (M466), masked/known zero (M513), rollback (M515).
 expect(e514.boundaryReference).toMatchObject({hash:hash(m513.raw),candidate:'0.186',exactContinuation:true});
 expect(m513.d.correspondence513.pass).toBe(true);expect(evidence(515).d.correspondence515.pass).toBe(true);
 const m466=evidence(466).d;expect(Object.keys(m466.m325)).toEqual(['tolerance','continuation','hidden','zero-sober','zero-slow','zero-finding']);
 const clauses={
  '12.1-1 equal reserve, different rates':'M507 (M319 fast/slow/no-delivery trajectories)',
  '12.1-2 constitution separate from adaptation':'M507 (M319 trajectories; compareReserve319)',
  '12.1-3 delivery sampled before application':'M507 (M319 no-delivery vs fast reasons at41); M466 (M325 earned tolerance consumed by delayed receipts)',
  '12.1-4 bounded sensing resolution':'M507 (M319 alias41/alias49, fine41)',
  '12.1-5 no hidden physiology without evidence':'M507 (denied/unavailable), M510 (blind sleep), M514 (blind intoxication), M466 hidden325, M513 masked',
  '12.1-6 sleep loss and recovery':'M508–M510: all20 M320–M322 sleep cases/52 saves and the inert pair, each equal to accepted0.167',
  '12.1-7 intoxication and clearance':'M511, M512, M514: all20 M323/M324/M326 intoxication cases/55 saves, each equal to accepted0.167',
  '12.1-8 earned tolerance and reward privacy':'M466 (tolerance325, continuation325, hidden325, observed zero), M513 (masked, known-zero continuation), M515 (rollback325)'};
 const failures=integrity.reduce((n:number,r:any)=>n+r.retainedFailures,0);
 const out={candidate:'0.186',plan,integrity,cases:{reserve:profiles.length,sleep:20,intoxication:20},clauses,retainedFailures:failures};
 console.info('M516 REVIEW',JSON.stringify({packages:integrity.length,failures}));
 const file='docs/planning/ASSEMBLED_CHARACTER_M516_EVIDENCE.json';expect(existsSync(file)).toBe(false);writeFileSync(file,JSON.stringify(out,null,2)+'\n');
});
