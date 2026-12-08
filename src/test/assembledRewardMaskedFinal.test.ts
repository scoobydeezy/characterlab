/** M513 da2ec81e: M325's masked-reward and known-zero continuation gates (Family12.1) on final0.186; the observed-zero
 * gate passed final at M466. Generated from assembledRewardCarry.test.ts: every run receives the exact0.167 fixture
 * through the accepted M461 finalHabit receiver; every assertion is unchanged; records are compared with accepted M325. */
import {intox,start} from './fixtures/assembledBodyCarry';
import {finalHabit} from './fixtures/assembledHabitFinal';
// @ts-expect-error Node-only test evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless bytes.
import {deflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M513_EVIDENCE.json',accepted=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M325_REWARD_EVIDENCE.json','utf8'));
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const all=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',plan:'da2ec81e'};
const put=(name:string,value:unknown)=>{value=JSON.parse(JSON.stringify(value,(_k,x)=>typeof x==='bigint'?String(x):x));const w=all();expect(w[name],'never overwrite evidence').toBeUndefined();w[name]=value;writeFileSync(file,JSON.stringify(w,null,2)+'\n');};
let active:Run|undefined;
import {it,expect,afterEach} from 'vitest';
import {reappraisal,through,finish,restore,exact,capture,gate,oldEvidence,unpack,summary,records,tags,rec,f,items,key,uint,decode,enc,list,text,q,signed,C,u,restoreAuthoritativeState,type Run} from './fixtures/assembledActivationEffects';
import {safe} from './assembledIntoxicationCohort.test';
import {OBSERVED_RECEIPT} from '../assembled/rewardExperience';
import {habitPath,rewardPath,habitJournal,rewardValue,OBSERVED_REWARD} from '../assembled/habit';
import {MOTOR} from '../assembled/sleepControl';
import {ACTION_BODY} from '../assembled/actionBody';
import {EXTENDED_TIME_LIMIT} from '../assembled/timeDomain';
import {SHARED_AFFECT_APPRAISAL,REAPPRAISAL_MOTIVE,reappraisalPath,framePath,reappraisalFrame} from '../assembled/reappraisal';
import {semantic} from './fixtures/assembledActivationNative';
afterEach(c=>{if(c.task.result?.state==='fail'&&active){const s=active.snapshot();put('failure-'+Object.keys(all()).filter(k=>k.startsWith('failure-')).length,{test:c.task.name,clock:String(s.clock),state:pack(s.state),outputs:pack(s.outputs),trace:pack(s.trace)});}active=undefined;});
const outputs=(r:Run)=>items(decode(r.snapshot().outputs),'list');
const state=(r:Run)=>restoreAuthoritativeState(decode(r.snapshot().state));
const view=(r:Run)=>safe(r,outputs(r));
function learning(r:Run){const s=state(r);return {count:habitJournal(s.read(habitPath(C)).value,EXTENDED_TIME_LIMIT,'observed').length,mean:Number(rewardValue(s.read(rewardPath(C)).value,EXTENDED_TIME_LIMIT,'observed')?.mean),bytes:enc(list([s.read(habitPath(C)).value??list([]),s.read(rewardPath(C)).value??list([])]))};}
function receipt(r:Run){const a=tags(outputs(r),OBSERVED_RECEIPT).find(v=>v.length===8&&key(v[2])===key(signed(9)));expect(a,'live permitted consequence receipt9').toBeDefined();return a!;}
function physical(r:Run){const os=outputs(r),m=tags(os,MOTOR).find(v=>key(v[2])===key(signed(9)));expect(m,'live motor assessment9').toBeDefined();const b=tags(os,ACTION_BODY).find(v=>key(v[1])===key(m![1]));expect(b).toBeDefined();return {motor:m![6],status:key(b![5])};}
async function runIntox(name:string,scenario:'BlindSober'|'BlindSlow',saturated:boolean,end:number,positive=true){const x=await start(finalHabit(intox(scenario,saturated,positive)));active=x.r;await through(x.r,end);put(name,{...capture(x.r),registry:hash(x.b.s.registry),priorRegistry:hash(x.b.prior.registry),mapping:x.b.mapping,learning:{count:learning(x.r).count,mean:learning(x.r).mean},physical:physical(x.r)});return x;}
it('final513 reward325 masked intoxication keeps whole observer and learning equal',async()=>{
 const a=await runIntox('masked-sober','BlindSober',false,13),b=await runIntox('masked-slow','BlindSlow',false,13);
 expect(physical(a.r)).toEqual({motor:true,status:key(text('Applied'))});expect(physical(b.r)).toEqual({motor:false,status:key(text('Blocked'))});
 expect(view(a.r)).toEqual(view(b.r));expect(learning(a.r).bytes).toEqual(learning(b.r).bytes);
 for(const x of [a,b]){expect(learning(x.r)).toMatchObject({count:1,mean:600});expect(receipt(x.r)).toHaveLength(8);expect(items(receipt(x.r)[6],'list')).toHaveLength(0);expect(items(receipt(x.r)[7],'list')).toHaveLength(1);for(const at of [9,10,11,12,13])expect(gate(x.r.snapshot().outputs,x.b.s,at).result).toBeDefined();}
 put('masked',{wholeObserverEqual:true,learnedStateEqual:true,privateAppliedBlocked:true,mean:600,count:1});console.info('M325 masked whole observer/held learning/actual execution PASS');
},590000);
it('final513 reward325 known-zero learning repeat and restore exactly',async()=>{
 for(const [name,b,checkpoint]of [['zero',finalHabit(intox('BlindSlow',true)),9]] as const){
  const a=await start(b),repeat=await start(b);active=a.r;await through(a.r,checkpoint);await through(repeat.r,checkpoint);exact(a.r,repeat.r);const restored=await restore(a);exact(a.r,restored);const clocks=[];
  for(let n=0;n<128;n++){const more=await a.r.settleNextInstant();for(const r of [repeat.r,restored]){expect(await r.settleNextInstant()).toBe(more);exact(a.r,r);}clocks.push(String(a.r.snapshot().clock));if(!more)break;if(n===127)throw Error('queue cap');}
  put(name+'-continuation',{...capture(a.r),checkpoint,clocks,fullStateOutputTraceSave:true});console.info('M325 exact continuation',name,'PASS');
 }
},590000);
// M513 correspondence with accepted M325 (0.167): masked learning/observer/execution flags, both masked runs'
// mapping/learning/physical results, and the known-zero continuation's checkpoint and clock sequence.
it('correspondence513 final masked and known-zero reward against accepted M325',()=>{
 const w=all(),fields:Record<string,string[]>={masked:['wholeObserverEqual','learnedStateEqual','privateAppliedBlocked','mean','count'],'masked-sober':['mapping','learning','physical'],'masked-slow':['mapping','learning','physical'],'zero-continuation':['checkpoint','clocks','fullStateOutputTraceSave']};
 for(const [k,fs]of Object.entries(fields)){expect(w[k],k).toBeDefined();expect(accepted[k],'accepted '+k).toBeDefined();for(const g of fs)expect(w[k][g],k+'/'+g+' equals accepted M325').toEqual(accepted[k][g]);}
 expect(Object.keys(w).filter(k=>k.startsWith('failure-'))).toEqual([]);
 w.correspondence513={accepted:'docs/planning/ASSEMBLED_CHARACTER_M325_REWARD_EVIDENCE.json',fields,pass:true};writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
