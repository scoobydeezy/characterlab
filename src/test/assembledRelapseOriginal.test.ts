/** Original relapse controls remain unchanged; exact published bytes, not new laws. */
import {it,expect} from 'vitest';
import {compileControlModel,controlRecipe} from '../campaign3/controlModel';
import {createControlRun,prepareControlModel,restoreControlRun} from '../campaign3/controlFactory';
import {relapseCases,relapseSummary} from './relapseFixtures';
import {controlInputs} from './controlFixtures';
import {canonicalEncode as enc} from '../substrate/canonicalEncoding';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Package routing only.
const packageId=process.env.CHARACTER_MEMORY_PACKAGE??'M372';
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
it.each([0,1,2,3])('relapse original31 frozen group %i',async(group)=>{
 const old=JSON.parse(readFileSync('docs/planning/RELAPSE_RESULT_REV2.json','utf8')),plan=JSON.parse(readFileSync('docs/planning/RELAPSE_PLAN_REV2.json','utf8'));
 const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_ORIGINAL.json',source=hash(new TextEncoder().encode(readFileSync('docs/planning/RELAPSE_RESULT_REV2.json','utf8'))),prior=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{source,results:[],groups:[]};expect(prior.source).toBe(source);const results=prior.results as any[],models=new Map<string,{source:ReturnType<typeof controlRecipe>;model:Awaited<ReturnType<typeof prepareControlModel>>;initialState:Uint8Array}>();
 let prefixes=0;
 for(const row of plan.runs.slice(group*8,Math.min((group+1)*8,31))){
  if(results.some((v:any)=>v.name===row.name&&v.seed===row.seed&&v.candidate===row.candidate&&v.law===row.law))continue;
  const k=row.candidate+'/'+row.law;let m=models.get(k);if(!m){const source=controlRecipe({candidate:row.candidate,law:row.law}),compiled=await compileControlModel(source);m={source,model:await prepareControlModel(source),initialState:enc(compiled.initial.canonicalValue())};models.set(k,m);}
  const orderedInputs=controlInputs(relapseCases()[row.name as keyof ReturnType<typeof relapseCases>]),input={initialState:m.initialState,orderedInputs,runSeed:new Uint8Array(32).fill(row.seed)},run=await createControlRun(m.model,input),published=old.results.find((v:any)=>v.candidate===row.candidate&&v.law===row.law&&v.name===row.name&&v.seed===row.seed),saves=[run.save()],snaps=[run.snapshot()],safe=[run.observerView()];
  while(await run.settleNextInstant()){saves.push(run.save());snaps.push(run.snapshot());safe.push(run.observerView());expect(saves.length).toBeLessThanOrEqual(9);}
  expect(saves).toHaveLength(9);expect(saves.map(hash)).toEqual(published.prefixHashes);
  for(let i=0;i<saves.length;i++){
   const peer=await restoreControlRun(m.source,{initialState:m.initialState,orderedInputs,save:saves[i]});expect(peer.save()).toEqual(saves[i]);expect(peer.snapshot()).toEqual(snaps[i]);expect(peer.observerView()).toEqual(safe[i]);expect(await peer.settleNextInstant()).toBe(i<8);const j=Math.min(i+1,8);expect(peer.save()).toEqual(saves[j]);expect(peer.snapshot()).toEqual(snaps[j]);expect(peer.observerView()).toEqual(safe[j]);prefixes++;
  }
  const snap=run.snapshot();expect(hash(snap.state)).toBe(published.stateSha256);expect(hash(snap.outputs)).toBe(published.outputSha256);expect(hash(snap.trace)).toBe(published.traceSha256);expect(hash(run.observerView())).toBe(published.safeSha256);
  results.push({name:row.name,seed:row.seed,candidate:row.candidate,law:row.law,prefixHashes:saves.map(hash),summary:relapseSummary(snap.outputs),exactPublishedBytes:true});
  writeFileSync(file,JSON.stringify({...prior,results},null,2)+'\n');console.info('original relapse complete',results.length,row.name,row.seed,row.candidate,row.law);
 }
 const wanted=plan.runs.slice(group*8,Math.min((group+1)*8,31));for(const row of wanted)expect(results.some(v=>v.name===row.name&&v.seed===row.seed&&v.candidate===row.candidate&&v.law===row.law)).toBe(true);
 expect(prior.groups).not.toContain(group);prior.groups.push(group);writeFileSync(file,JSON.stringify({...prior,results},null,2)+'\n');
},560000);

it('relapse original31 complete',()=>{
 const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_ORIGINAL.json',e=JSON.parse(readFileSync(file,'utf8')),results=e.results;
 expect(results).toHaveLength(31);expect(new Set(results.map((v:any)=>v.candidate+'/'+v.law)).size).toBe(7);expect(e.groups.slice().sort()).toEqual([0,1,2,3]);
 expect(results.reduce((n:number,v:any)=>n+v.prefixHashes.length,0)).toBe(279);expect(results.every((v:any)=>v.exactPublishedBytes)).toBe(true);
 const returned=results.filter((v:any)=>v.name==='main'&&v.candidate===1&&v.law===1&&v.summary.actions[6]===true).map((v:any)=>v.seed);expect(returned).toEqual([1,7]);
 expect(e.pass).toBeUndefined();writeFileSync(file,JSON.stringify({...e,pass:true,models:7,runs:31,prefixes:279,returnedSeeds:returned},null,2)+'\n');
});
