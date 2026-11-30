import {currentBody} from './fixtures/assembledBodyCarry';
import {it,expect,vi} from 'vitest';
// @ts-expect-error Node-only evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Node-only lossless compression.
import {deflateSync} from 'node:zlib';
import {cohort as historicalCohort,start,through,labels,state,items,decode,enc,list,text,u,C,key,at,type Run} from './fixtures/assembledIntoxicationCohort';
import {hash,eqbytes,safe} from './assembledIntoxicationCohort.test';
import {OBSERVED_RECEIPT,REWARD_RECEIPT,REWARD_EVIDENCE,REWARD_EVIDENCE_VERSION,compileReward} from '../assembled/rewardExperience';
import {habitPath,rewardPath,habitJournal,rewardValue,habitObservation,OBSERVED_OBS,NUMERIC_OBS,OBSERVED_REWARD} from '../assembled/habit';
import {ACTION_BODY} from '../assembled/actionBody';
import {MOTOR} from '../assembled/sleepControl';
import {EXTENDED_TIME_LIMIT} from '../assembled/timeDomain';
import {restorePreparedCharacterRun} from '../assembled/character';
import {cachedMemory} from './fixtures/assembledMemoryFinal';
import * as traces from '../substrate/trace';
const cohort=(...args:Parameters<typeof historicalCohort>)=>currentBody(historicalCohort(...args));
const file='docs/planning/ASSEMBLED_CHARACTER_M325_ROLLBACK_EVIDENCE.json';
const put=(name:string,value:unknown)=>{const d=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.167'};expect(d[name]).toBeUndefined();d[name]=value;writeFileSync(file,JSON.stringify(d,null,2)+'\n');};
const view=(run:Run)=>safe(run,items(decode(run.snapshot().outputs),'list'));
const learned=(run:Run,legacy=false)=>{const s=state(run),mode=legacy?true:'observed' as const;return {count:habitJournal(s.read(habitPath(C)).value,EXTENDED_TIME_LIMIT,mode).length,mean:Number(rewardValue(s.read(rewardPath(C)).value,EXTENDED_TIME_LIMIT,mode)?.mean),bytes:enc(list([s.read(habitPath(C)).value??list([]),s.read(rewardPath(C)).value??list([])]))};};
const receipt=(run:Run,legacy=false)=>labels(run,legacy?REWARD_RECEIPT:OBSERVED_RECEIPT).find(a=>a.length===(legacy?9:8)&&at(a[2])===9n)!;
const physical=(run:Run)=>{const m=labels(run,MOTOR).find(a=>at(a[2])===9n)!;expect(m).toBeDefined();const b=labels(run,ACTION_BODY).find(a=>key(a[1])===key(m[1]))!;expect(b).toBeDefined();return {motor:m[6],status:(b[5] as {value:string}).value};};
const compressed=(b:Uint8Array)=>({hash:hash(b),bytes:b.length,deflate:deflateSync(b).toString('base64')});
async function pair(legacy=false,saturated=false,end=9n){const a=await start(cohort({scenario:'BlindSober',law:'Full',seed:0},{legacy,saturated})),b=await start(cohort({scenario:'BlindSlow',law:'Full',seed:0},{legacy,saturated}));for(const x of [a,b])await through(x.run,end);expect(physical(a.run)).toEqual({motor:true,status:'Applied'});expect(physical(b.run)).toEqual({motor:false,status:'Blocked'});return {a,b};}
// Nonsocial tasks; genuine600 acquisition; burden and pleasure masked from logical3.
// Saturated control opens pleasure at logical8 only, bias1000 in both arms.
it('rollback325 repeat prepared restore rollback and closed numeric versions',async()=>{const fixture=cohort({scenario:'BlindSlow',law:'Full',seed:0},{saturated:true}),a=await start(fixture),b=await start(fixture);await through(a.run,9n);await through(b.run,8n);const prior=b.run.save(),snap=b.run.snapshot(),write=traces.traceRecordValue;let hit=false;const spy=vi.spyOn(traces,'traceRecordValue').mockImplementation(v=>{if(v.seamVersion===REWARD_EVIDENCE_VERSION&&v.event.phase===124n){hit=true;throw Error('M217 after reward receipt');}return write(v);});try{await expect(b.run.settleNextInstant()).rejects.toThrow('M217 after reward receipt');expect(hit).toBe(true);for(const k of ['state','trace','outputs'] as const)eqbytes(b.run.snapshot()[k],snap[k]);expect(b.run.snapshot().clock).toBe(snap.clock);expect(()=>b.run.save()).toThrow('active quiescent');}finally{spy.mockRestore();}
 const recovered=cachedMemory(await restorePreparedCharacterRun(a.handle,{initialState:a.b.d.initialState,orderedInputs:a.b.d.orderedInputs,save:prior}));await through(recovered,9n);eqbytes(a.run.save(),recovered.save());const checkpoint=a.run.save(),restored=cachedMemory(await restorePreparedCharacterRun(a.handle,{initialState:a.b.d.initialState,orderedInputs:a.b.d.orderedInputs,save:checkpoint}));eqbytes(checkpoint,restored.save());for(const run of [a.run,restored])await through(run,10n);eqbytes(a.run.save(),restored.save());
 const slot=items(decode(fixture.s.registry),'list')[57];expect(()=>compileReward(slot)).toThrow();expect(compileReward(slot,true).observed).toBe(true);const old=[...items(slot,'list')];old[0]=text('assembled-reward-experience/0.1');expect(()=>compileReward(list(old),true)).toThrow();
 const obs=habitJournal(state(a.run).read(habitPath(C)).value,EXTENDED_TIME_LIMIT,'observed')[1],fields=[...items(obs,'list')];expect(fields[0]).toEqual(text(OBSERVED_OBS));expect(()=>habitObservation(obs,EXTENDED_TIME_LIMIT,true)).toThrow();fields[0]=text(NUMERIC_OBS);expect(()=>habitObservation(list(fields),EXTENDED_TIME_LIMIT,'observed')).toThrow();expect(()=>rewardValue(state(a.run).read(rewardPath(C)).value,EXTENDED_TIME_LIMIT,true)).toThrow();
 put('persistence',{pass:true,repeat:hash(checkpoint),next:hash(a.run.save()),rollback:true,closedVersions:true});console.info('M217 PERSISTENCE PASS repeat9, complete prepared9->10, phase124 rollback, closed numeric versions');},600000);
