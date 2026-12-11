import {it,expect} from 'vitest';
// @ts-expect-error Node-only suite receipts.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Node-only fixed selection.
import process from 'node:process';
import {runBreadthArm,manifestHash,compareBreadth,digest,loadBreadthArm} from '../ui/breadthRunner';
import {restorePreparedCharacterRun} from '../assembled/character';
import type {BreadthManifest,BreadthBaseline,BreadthResult} from '../ui/breadthTypes';
const selected=(process.env.UI12_CASES??'need').split(',');
for(const id of selected)it('UI12 native '+id,async()=>{
 const m:BreadthManifest=JSON.parse(readFileSync('src/ui/breadth.json','utf8')),c=m.cases.find(c=>c.id===id);expect(c).toBeDefined();
 const path='src/ui/breadthBaseline.json',hash=await manifestHash(m),baseline:BreadthBaseline=existsSync(path)?JSON.parse(readFileSync(path,'utf8')):{format:'characterlab-breadth-baseline/1',manifest:hash,results:[]};expect(baseline.manifest).toBe(hash);
 const results:BreadthResult[]=[];for(let arm=0;arm<2;arm++){const {result}=await runBreadthArm(m,c!,arm,at=>console.info('UI12 '+id+'/'+arm+' @ '+at));expect(result.checkpoints.at(-1)?.at).toBe(c!.endpoint);results.push(result);console.info('UI12 observed '+id+'/'+arm+' '+Math.round(result.elapsedMs)+'ms; '+result.readings.length+' readouts');}
 if(process.env.UI12_REFRESH_READOUTS==='1'&&baseline.results.some(r=>r.caseId===id)){
  for(const r of results)expect(compareBreadth(r,baseline),'Readout refresh may not change the reference trajectory').toBe('Exact reference match');
  baseline.results=baseline.results.map(old=>{const fresh=results.find(r=>r.caseId===old.caseId&&r.arm===old.arm);return fresh?{...old,readings:fresh.readings}:old;});writeFileSync(path,JSON.stringify(baseline,null,2)+'\n');
 }else if(process.env.UI12_RECORD==='1'){expect(baseline.results.some(r=>r.caseId===id),'Never overwrite recorded reference').toBe(false);baseline.results.push(...results);writeFileSync(path,JSON.stringify(baseline,null,2)+'\n');}else for(const r of results)expect(compareBreadth(r,baseline)).toBe('Exact reference match');
},590000);
it.skipIf(process.env.UI12_PRESERVATION!=='1')('UI12 repeat and exact continuation',async()=>{
 const m:BreadthManifest=JSON.parse(readFileSync('src/ui/breadth.json','utf8')),c=m.cases.find(c=>c.id==='need')!,a=await runBreadthArm(m,c,0),b=await runBreadthArm(m,c,0);
 expect(a.result.checkpoints).toEqual(b.result.checkpoints);expect(a.result.save).toBe(b.result.save);
 const restored=await restorePreparedCharacterRun(a.model as Parameters<typeof restorePreparedCharacterRun>[0],{initialState:a.input.initialState,orderedInputs:a.input.orderedInputs,save:a.run.save()});
 expect(await digest(restored.save())).toBe(a.result.save);
 const moreA=await a.run.settleNextInstant(),moreB=await restored.settleNextInstant();expect(moreA).toBe(moreB);expect(await digest(restored.save())).toBe(await digest(a.run.save()));
 const bad=structuredClone(m);bad.blobs[c.arms[0].input.initialState]='AAAA';await expect(loadBreadthArm(bad,bad.cases.find(x=>x.id===c.id)!,0)).rejects.toThrow('integrity');
 const changed={...a.result,checkpoints:a.result.checkpoints.map((s,i)=>i? s:{...s,state:'changed'})};expect(compareBreadth(changed,{format:'characterlab-breadth-baseline/1',manifest:await manifestHash(m),results:[a.result]})).toMatch('Changed at instant');
},590000);
