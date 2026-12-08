/** M520: final Family12.2 (all six clauses) receipt review on final0.186.
 * Finite review of the M507, M467–M469 and M517–M519 final replay receipts only: no simulation. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Archived evidence.
import {gunzipSync} from 'node:zlib';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
const plan='b7eeea6a';
const logPath=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_CHECKS.txt';
const evidence=(n:number,part='')=>{const name='ASSEMBLED_CHARACTER_M'+n+(part?'_'+part:'')+'_EVIDENCE.json',p='docs/planning/'+name,a='evidence-archives/'+name+'.gz';
 const raw:Uint8Array=existsSync(p)?readFileSync(p):gunzipSync(readFileSync(a));if(existsSync(a))expect(hash(gunzipSync(readFileSync(a))),name+' archive').toBe(hash(raw));
 return {name,raw,d:JSON.parse(new TextDecoder().decode(raw))};};
const NAMED:Record<number,string[]>={
 507:['final507 trajectory319 fast full current receiving path','final507 trajectory319 slow full current receiving path','final507 trajectory319 no-delivery full current receiving path',...['alias41','alias49','fine41','denied','unavailable'].map(b=>'final507 boundary319 '+b+' current sensing'),'final507 compareReserve319 finite current reserve gate'],
 467:[...['concentrated','diversified','knownAlternative','knownFailure'].map(c=>'final467 m330 A '+c),...['absentInfo','deniedInfo','noDemand','unavailable'].map(c=>'final467 m330 B '+c),...['bothAvailable','withheldInformation','withheldLearning'].map(c=>'final467 m330 C '+c),'final467 m330 rollback after arbitration and learning','final467 m330 saved correspondence and full privacy','correspondence467 final alternatives against accepted M330 0.167'],
 468:[...['correctedConcentrated','correctedDiversified','otherCue','restoredA','unseenTraining'].map(c=>'final468 m331 A '+c),'final468 m331 saved correspondence',...['deniedFeedback','diversified','falseTraining','hiddenBlocked'].map(c=>'final m332 A '+c),'correspondence468 final corrections/outcomes against accepted M331/M332 0.167'],
 469:[...['failure','falseSuccess','trueSuccess'].map(c=>'final m332 B '+c),'final m332 all22 correspondence','final m332 failed delivery repeat and restore','final m332 whole safe views and pre-outcome meaning','correspondence469 final corrections/outcomes against accepted M331/M332 0.167'],
 517:['final517 need327 primary current Need acts without task adoption','final517 need327 joint independent sources change actual decision probabilities','final517 need327 correspondence resolves retained joint evidence identities','final517 need327 response zero unknown boundaries','final517 need327 hidden bodily truth aliases','final517 need327 exact repeat restore rollback and current physical perception','final517 priority328 four cells retain importance distinction with all motives active','final517 priority328 boundaries preserve known zero unknown and denied evidence','final517 priority328 repeat restore1 and restore5 match all settled bytes','correspondence517 need final Need against accepted M327 0.167','correspondence517 priority final priority against accepted M328 0.167'],
 518:['final518 acquired329 primary histories retain grounds and coverage','final518 acquired329 controls classify negative history and preserve evidence boundaries','final518 acquired329 repeat and save6 continue exactly','final518 acquired329 rollback admission and joint scalar receiving','correspondence518 acquired final acquired motives against accepted M329 0.167'],
 519:[...['capable','incompetent','obstructed','denied','hiddenIncompetent','hiddenObstructed','external'].map(c=>'final519 goal333i native '+c),'final519 goal333i original correspondence privacy and boundaries','final519 goal333i rollback repeat and continuation','final519 goal333c reuse current external',...['externalHidden','absentExternal','falseCriterion','adoptionCriterion'].map(c=>'final519 goal333c native '+c),'final519 goal333c hidden privacy and retained evidence','final519 goal333c repeat and continuation',...['main','noOutcome','hiddenSuccess','expiry','denied','noDisplay','duplicate','noAdoption'].map(c=>'final519 goal334 native '+c),'final519 goal334 privacy and preservation','final519 goal334 repeat and continuation','correspondence519 item against accepted M333 item 0.167','correspondence519 criterion against accepted M333 criterion 0.167','correspondence519 route against accepted M334 route 0.167'],
};
const PARTS:Record<number,string[]>={507:[''],467:[''],468:[''],469:[''],517:['NEED','PRIORITY'],518:['ACQUIRED'],519:['ITEM','CRITERION','ROUTE']};
it('acceptance520 final Family12.2 receipt review',()=>{
 const integrity:any[]=[];
 for(const n of [507,467,468,469,517,518,519]){const p=logPath(n);expect(existsSync(p),p).toBe(true);const log=readFileSync(p,'utf8'),exits=[...log.matchAll(/^EXIT (-?\d+);/gm)].map(m=>Number(m[1]));
  expect(exits.at(-1),'M'+n+' last logged command').toBe(0);
  for(const name of NAMED[n])expect(log.split('\n').some((l:string)=>/^\s*✓ /.test(l)&&l.includes('> '+name)),'M'+n+' '+name).toBe(true);
  integrity.push({milestone:'M'+n,tests:NAMED[n].length,commands:exits.length,retainedFailures:exits.filter(v=>v!==0).length,log:hash(new TextEncoder().encode(log)),evidence:PARTS[n].map(x=>{const e=evidence(n,x);return {file:e.name,bytes:e.raw.length,sha256:hash(e.raw)};})});}
 // 12.2-1: M319 reserve/sensing (M507).
 const e507=evidence(507).d;for(const k of ['fast','slow','no-delivery','alias41','alias49','fine41','denied','unavailable'])expect(e507[k].correspondence,k).toMatchObject({candidate:'0.186',pass:true});
 // 12.2-6: all22 learned alternatives (M467–M469) — M330's11, M331's5, M332's7 (diversified shared).
 const e467=evidence(467).d,e468=evidence(468).d,e469=evidence(469).d;
 for(const e of [e467,e468,e469])expect(e.candidate).toBe('0.186');
 expect(e467.correspondence467).toBeDefined();expect(e468.correspondence468).toBeDefined();expect(e469.correspondence469).toBeDefined();
 const m330=Object.keys(e467.m330).filter(k=>!['rollback','mapping330'].includes(k)),m331=Object.keys(e468.m331).filter(k=>k!=='mapping331'),m332=[...Object.keys(e468.m332),...['falseSuccess','trueSuccess','failure'].filter(k=>k in e469.m332)];
 expect([m330.length,m331.length,m332.length]).toEqual([11,5,7]);expect(new Set([...m330,...m331,...m332]).size).toBe(22);
 // 12.2-2..6: M517–M519 correspondence with accepted M327/M328/M329/M333/M334.
 const need=evidence(517,'NEED').d,priority=evidence(517,'PRIORITY').d,acq=evidence(518,'ACQUIRED').d,item=evidence(519,'ITEM').d,crit=evidence(519,'CRITERION').d,route=evidence(519,'ROUTE').d;
 const c=(x:any)=>({parts:x.parts.length,saves:x.saves.length,exact:(x.exact??[]).length,rows:x.traceRows,strict:x.strict.length,order:x.descriptionOrder.length});
 const corr={need:c(need.correspondence517),priority:c(priority.correspondence517),acquired:c(acq.correspondence518),item:c(item.correspondence519),criterion:c(crit.correspondence519),route:c(route.correspondence519)};
 expect(corr).toEqual({need:{parts:12,saves:2,exact:0,rows:1366,strict:0,order:0},priority:{parts:12,saves:0,exact:0,rows:4392,strict:0,order:0},acquired:{parts:12,saves:0,exact:1,rows:4176,strict:0,order:3},item:{parts:7,saves:1,exact:13,rows:1986,strict:0,order:0},criterion:{parts:4,saves:1,exact:0,rows:961,strict:0,order:0},route:{parts:8,saves:1,exact:16,rows:2787,strict:0,order:0}});
 expect(acq.correspondence518.exact).toEqual(['m329/negative159']);
 expect(need._activationCarry.candidate).toBe('0.186');expect(priority.candidate).toBe('0.186');expect(acq.candidate).toBe('0.186');
 const clauses={
  '12.2-1 body state / experienced pressure':'M507 (M319 eight profiles: mediated sensing, alias/fine resolution, denied and unavailable)',
  '12.2-2 general importance / current urgency':'M517 (M328 four histories, 24 live decisions consumed; zero/absent/denied/gap boundaries; repeat/restore1/5)',
  '12.2-3 bodily Need / psychological motive':'M517 (M327 direct Need without task adoption; M328 independent task importance/urgency path)',
  '12.2-4 motive / Reason':'M517 (M327 no Reason without a response; known zero/unknown); M467 (M330 unavailable/no-demand controls)',
  '12.2-5 several motives / one action':'M517 (M327 independent Need/Commitment grounds change probabilities); M518 (M329 ten acquired cases: source identity, joint scalar receiving)',
  '12.2-6 one motive / several actions':'M467–M469 (all22 learned alternatives); M519 (M333 seven item arms and five criterion mappings, M334 eight route cases)'};
 const failures=integrity.reduce((n:number,r:any)=>n+r.retainedFailures,0);
 const out={candidate:'0.186',plan,integrity,alternatives:{m330,m331,m332,unique:22},correspondence:corr,clauses,retainedFailures:failures};
 console.info('M520 REVIEW',JSON.stringify({packages:integrity.length,tests:integrity.reduce((n:number,r:any)=>n+r.tests,0),failures}));
 const file='docs/planning/ASSEMBLED_CHARACTER_M520_EVIDENCE.json';expect(existsSync(file)).toBe(false);writeFileSync(file,JSON.stringify(out,null,2)+'\n');
});
