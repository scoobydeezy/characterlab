/** M566: definition-of-assembled conditions 1–7 and register rows U1–U4 on final0.186; no simulation.
 * Each condition's declared witnesses are found in the checks logs: final (assembled witness at rules0.186, from M422),
 * foundation (only substrate/control witnesses on final), historical (assembled witnesses only before final), static. */
import {it,expect} from 'vitest';
// @ts-expect-error Evidence files.
import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs';
const FINAL_FROM=422,planning='docs/planning/';
const logs:{m:string;n:number;log:string}[]=readdirSync(planning).map((n:string)=>n.match(/^ASSEMBLED_CHARACTER_M(\d+)([A-Z]?)_CHECKS\.txt$/)).filter(Boolean).map((m:RegExpMatchArray)=>({m:'M'+m[1]+m[2],n:Number(m[1]),log:readFileSync(planning+m[0],'utf8') as string}));
const passes=(file:string)=>{const re=new RegExp('^\\s*✓ src/test/'+file.replace(/[.]/g,'\\.')+'\\.test\\.ts( |$)','m'),hit=logs.filter(x=>re.test(x.log));
 return {file,final:hit.filter(x=>x.n>=FINAL_FROM).map(x=>x.m),historical:hit.filter(x=>x.n<FINAL_FROM).map(x=>x.m)};};
type Kind='assembled-final'|'assembled'|'foundation';
const W=(file:string,kind:Kind,role:string)=>{expect(existsSync('src/test/'+file+'.test.ts'),file).toBe(true);return {...passes(file),kind,role};};
it('survey566 conditions 1-7 and U1-U4 on final0.186',()=>{
 const register:string=readFileSync(planning+'ASSEMBLED_CHARACTER_RECONCILIATION.md','utf8'),rows=register.split('\n').filter((l:string)=>l.startsWith('| '));
 const row=(id:string)=>{const r=rows.filter(l=>new RegExp('^\\| [^|]+ \\| '+id+' — ').test(l));expect(r,id).toHaveLength(1);return r[0];};
 // Condition 4 static scan: no scenario-name selection and no research-runtime fan-out in src/assembled.
 const files=readdirSync('src/assembled').filter((n:string)=>n.endsWith('.ts'));
 const scenario=files.filter((n:string)=>/scenario/i.test(readFileSync('src/assembled/'+n,'utf8')));
 const fanout=files.filter((n:string)=>/from '\.\.\/campaign[23]\/[A-Za-z]*(Factory|Runtime)[A-Za-z]*'/.test(readFileSync('src/assembled/'+n,'utf8')));
 const conditions=[
  {n:1,need:'one model/state/scheduler/trace/run identity/checkpoint; variants change identity',register:['S2','S4','V1'],witnesses:[W('assembledDeterminismFinal','assembled-final','M423: M115 determinism on final'),W('assembledCharacter','foundation','M1 entry and frozen C2 control (V1)'),W('assembledAdmission','assembled','M2a: authoritative changes alter identity; repeat/restore')]},
  {n:2,need:'one mutation authority per persistent state family',register:['FND4','U1'],witnesses:[W('state','foundation','C0 ownership'),W('semanticStateAuthority','foundation','C1 authority'),W('assembledAdmission','assembled','M2a: duplicate/overlap authority rejects')]},
  {n:3,need:'accepted phase order, both perception lanes, phase150 sentinel',register:['FND3','V3'],witnesses:[W('scheduler','foundation','C0 scheduler'),W('semanticPhaseOrdering','foundation','C1 phase order'),W('observationIntegration','foundation','C1 lanes')]},
  {n:4,need:'no scenario-name switch selecting a replacement pipeline',register:['S2'],witnesses:[],static:{scenarioTokens:scenario,researchRuntimeImports:fanout}},
  {n:5,need:'every valid configuration admissible; specific rejections; a valid non-preset configuration',register:['A1','A2','A3','U3'],witnesses:[W('assembledAdmission','assembled','M2a non-preset and rejections'),W('assembledConfigurationAdmission','assembled','M21b declarations'),W('assembledConfiguration','assembled','M21b configurable tasks'),W('assembledConfigurationConsumers','assembled','M21b consumers')]},
  {n:6,need:'one actual loop with retained learning affecting a later decision',register:['U4'],witnesses:[W('assembledReinforcementFinal','assembled-final','M463/M464: chosen action gates feedback, changing later choice'),W('assembledInteraction','assembled','M3 loop')]},
  {n:7,need:'retained experience x later bodily/social condition changes appraisal/decision, controlled comparison',register:['U4'],witnesses:[W('assembledInteraction','assembled','M3: learning x later body, unit control'),W('assembledBody','assembled','M3 body owner'),W('assembledSocial','assembled','received social belief to choice')]},
 ].map(c=>{c.register.forEach(row);const ws=c.witnesses,finalAssembled=ws.filter(w=>w.kind==='assembled-final'&&w.final.length),finalFoundation=ws.filter(w=>w.kind==='foundation'&&w.final.length);
  const cls=c.n===4?((c as {static?:{scenarioTokens:string[];researchRuntimeImports:string[]}}).static!.scenarioTokens.length===0&&(c as {static?:{researchRuntimeImports:string[]}}).static!.researchRuntimeImports.every(f=>f==='m1Control.ts')?'static':'open'):finalAssembled.length?'final':finalFoundation.length?'foundation':ws.some(w=>w.historical.length)?'historical':'open';
  const replay=ws.filter(w=>w.kind==='assembled'&&w.final.length===0).map(w=>w.file);
  return {...c,class:cls,historicalAssembledToReplay:replay};});
 const classes=Object.fromEntries(conditions.map(c=>['C'+c.n,c.class]));
 expect(classes).toEqual({C1:'final',C2:'foundation',C3:'foundation',C4:'static',C5:'historical',C6:'final',C7:'historical'});
 expect(conditions[3].static).toEqual({scenarioTokens:[],researchRuntimeImports:['m1Control.ts']});
 // Register U1–U4: still classified UNRESOLVED; their named gates.
 const u=['U1','U2','U3','U4'].map(id=>{const r=row(id);return {id,classification:r.split(' | ')[0].replace(/^\| /,''),row:r.slice(0,160)};});
 expect(u.map(x=>x.classification)).toEqual(['UNRESOLVED','UNRESOLVED','UNRESOLVED','UNRESOLVED']);
 expect(row('U4')).toContain('Final replay pending.');
 const replay=[...new Set(conditions.flatMap(c=>c.historicalAssembledToReplay))];
 expect(replay).toEqual(['assembledAdmission','assembledConfigurationAdmission','assembledConfiguration','assembledConfigurationConsumers','assembledInteraction','assembledBody','assembledSocial']);
 const target=planning+'ASSEMBLED_CHARACTER_M566_EVIDENCE.json';expect(existsSync(target)).toBe(false);
 writeFileSync(target,JSON.stringify({candidate:'0.186',production:'063bdd72',finalFrom:'M'+FINAL_FROM,classes,conditions,registerUnresolved:u,replay},null,2)+'\n');
 console.info('survey566 '+JSON.stringify(classes)+' replay '+replay.join(','));
});
