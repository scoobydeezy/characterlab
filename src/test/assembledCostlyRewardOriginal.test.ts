/** All original costly-reward laws and exact published trajectories remain controls. */
import {it,expect} from 'vitest';
import {createCostlyRun,restoreCostlyRun,type Law,type Frame} from '../campaign3/costlyReward';
import {costlyCases} from './costlyRewardFixtures';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Package routing.
const packageId=process.env.CHARACTER_MEMORY_PACKAGE??'M379';
const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_ORIGINAL.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
it.each([0,1,2,3,4])('costly original50 group %i',async(group)=>{
 const planBytes=readFileSync('docs/planning/COSTLY_REWARD_PLAN_REV1.json'),resultBytes=readFileSync('docs/planning/COSTLY_REWARD_RESULT_REV1.json'),plan=JSON.parse(planBytes),old=JSON.parse(resultBytes),prior=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{plan:hash(planBytes),result:hash(resultBytes),rows:[],groups:[]};
 expect(prior.plan).toBe(hash(planBytes));expect(prior.result).toBe(hash(resultBytes));expect(prior.groups).not.toContain(group);
 for(const p of plan.runs.slice(group*10,(group+1)*10)){
  const name=p.name as keyof ReturnType<typeof costlyCases>,law=p.law as Law,seed=p.seed;expect(p.frames).toEqual(costlyCases()[name]);expect(prior.rows.some((r:any)=>r.law===law&&r.name===name&&r.seed===seed)).toBe(false);
  const run=createCostlyRun(law,p.frames as Frame[],seed),saves=[run.save()],snaps=[run.snapshot()],views=[run.observerView()];
  while(await run.step()){saves.push(run.save());snaps.push(run.snapshot());views.push(run.observerView());expect(saves.length).toBeLessThanOrEqual(13);}
  const published=old.results.find((r:any)=>r.law===law&&r.name===name&&r.seed===seed);expect(published).toBeDefined();expect(saves).toHaveLength(13);expect(saves.map(hash)).toEqual(published.prefixHashes);expect(run.snapshot()).toEqual(published.snapshot);expect(run.observerView()).toEqual(published.observerView);
  for(let i=0;i<13;i++){const peer=await restoreCostlyRun(law,p.frames,saves[i],seed);expect(peer.save()).toEqual(saves[i]);expect(peer.snapshot()).toEqual(snaps[i]);expect(peer.observerView()).toEqual(views[i]);expect(await peer.step()).toBe(i<12);expect(peer.save()).toEqual(saves[Math.min(i+1,12)]);}
  const snap=run.snapshot();prior.rows.push({law,name,seed,prefixHashes:saves.map(hash),exactPublished:true,sequence:published.sequence,history:snap.history,probes:snap.rows.map(r=>({at:r.at,reward:r.rewardBelief,harm:r.harmBelief,habit:r.habit,goal:r.goal,maintained:r.maintained,admitted:r.admittedA,inhibited:r.inhibited,intent:r.intent,receipt:r.receipt})),world:snap.world});
  writeFileSync(file,JSON.stringify(prior,null,2)+'\n');console.info('costly original',prior.rows.length,name,law,seed);
 }
 prior.groups.push(group);writeFileSync(file,JSON.stringify(prior,null,2)+'\n');
},560000);
it('costly original50 complete',()=>{
 const e=JSON.parse(readFileSync(file,'utf8'));expect(e.rows).toHaveLength(50);expect(new Set(e.rows.map((v:any)=>v.law)).size).toBe(6);expect(e.groups.slice().sort()).toEqual([0,1,2,3,4]);expect(e.rows.reduce((n:number,r:any)=>n+r.prefixHashes.length,0)).toBe(650);expect(e.rows.every((r:any)=>r.exactPublished)).toBe(true);e.pass=true;writeFileSync(file,JSON.stringify(e,null,2)+'\n');
});
