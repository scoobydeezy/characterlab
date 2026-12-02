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
it('relapse original31 frozen conformance',async()=>{
 const old=JSON.parse(readFileSync('docs/planning/RELAPSE_RESULT_REV2.json','utf8')),plan=JSON.parse(readFileSync('docs/planning/RELAPSE_PLAN_REV2.json','utf8'));
 const results=[],models=new Map<string,{source:ReturnType<typeof controlRecipe>;model:Awaited<ReturnType<typeof prepareControlModel>>;initialState:Uint8Array}>();
 let prefixes=0;
 for(const row of plan.runs){
  const k=row.candidate+'/'+row.law;let m=models.get(k);if(!m){const source=controlRecipe({candidate:row.candidate,law:row.law}),compiled=await compileControlModel(source);m={source,model:await prepareControlModel(source),initialState:enc(compiled.initial.canonicalValue())};models.set(k,m);}
  const orderedInputs=controlInputs(relapseCases()[row.name as keyof ReturnType<typeof relapseCases>]),input={initialState:m.initialState,orderedInputs,runSeed:new Uint8Array(32).fill(row.seed)},run=await createControlRun(m.model,input),published=old.results.find((v:any)=>v.candidate===row.candidate&&v.law===row.law&&v.name===row.name&&v.seed===row.seed),saves=[run.save()],snaps=[run.snapshot()],safe=[run.observerView()];
  while(await run.settleNextInstant()){saves.push(run.save());snaps.push(run.snapshot());safe.push(run.observerView());expect(saves.length).toBeLessThanOrEqual(9);}
  expect(saves).toHaveLength(9);expect(saves.map(hash)).toEqual(published.prefixHashes);
  for(let i=0;i<saves.length;i++){
   const peer=await restoreControlRun(m.source,{initialState:m.initialState,orderedInputs,save:saves[i]});expect(peer.save()).toEqual(saves[i]);expect(peer.snapshot()).toEqual(snaps[i]);expect(peer.observerView()).toEqual(safe[i]);expect(await peer.settleNextInstant()).toBe(i<8);const j=Math.min(i+1,8);expect(peer.save()).toEqual(saves[j]);expect(peer.snapshot()).toEqual(snaps[j]);expect(peer.observerView()).toEqual(safe[j]);prefixes++;
  }
  const snap=run.snapshot();expect(hash(snap.state)).toBe(published.stateSha256);expect(hash(snap.outputs)).toBe(published.outputSha256);expect(hash(snap.trace)).toBe(published.traceSha256);expect(hash(run.observerView())).toBe(published.safeSha256);
  results.push({name:row.name,seed:row.seed,candidate:row.candidate,law:row.law,prefixHashes:saves.map(hash),summary:relapseSummary(snap.outputs),exactPublishedBytes:true});
 }
 expect(results).toHaveLength(31);expect(models.size).toBe(7);expect(prefixes).toBe(279);
 const returns=results.filter(v=>v.name==='main'&&v.candidate===1&&v.law===1&&v.summary.actions[6]===true).map(v=>v.seed);expect(returns).toEqual([1,7]);
 const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_ORIGINAL.json';expect(existsSync(file)).toBe(false);writeFileSync(file,JSON.stringify({pass:true,source:hash(new TextEncoder().encode(readFileSync('docs/planning/RELAPSE_RESULT_REV2.json','utf8'))),models:7,runs:31,prefixes,returnedSeeds:returns,results},null,2)+'\n');
},560000);
