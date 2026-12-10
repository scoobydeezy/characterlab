/** M466: M325's observed-zero reward gate on final0.186; its retained0.159 control is read, not rerun. */
import {intox,start} from './fixtures/assembledBodyCarry';
import {finalHabit} from './fixtures/assembledHabitFinal';
// @ts-expect-error Node-only test evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless bytes.
import {inflateSync,deflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M466_EVIDENCE.json',group='m325',accepted=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M325_REWARD_EVIDENCE.json','utf8'));
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')});
const all=()=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.186',plan:'83bf9a6c'};
const put=(name:string,value:unknown)=>{value=JSON.parse(JSON.stringify(value,(_k,x)=>typeof x==='bigint'?String(x):x));const w=all(),e=(w[group]??={});expect(e[name],'never overwrite evidence').toBeUndefined();e[name]=value;writeFileSync(file,JSON.stringify(w,null,2)+'\n');};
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
afterEach(c=>{if(c.task.result?.state==='fail'&&active){const s=active.snapshot();put('failure-'+Object.keys(all()[group]??{}).filter(k=>k.startsWith('failure-')).length,{test:c.task.name,clock:String(s.clock),state:pack(s.state),outputs:pack(s.outputs),trace:pack(s.trace)});}active=undefined;});
const outputs=(r:Run)=>items(decode(r.snapshot().outputs),'list');
const state=(r:Run)=>restoreAuthoritativeState(decode(r.snapshot().state));
const view=(r:Run)=>safe(r,outputs(r));
function learning(r:Run){const s=state(r);return {count:habitJournal(s.read(habitPath(C)).value,EXTENDED_TIME_LIMIT,'observed').length,mean:Number(rewardValue(s.read(rewardPath(C)).value,EXTENDED_TIME_LIMIT,'observed')?.mean),bytes:enc(list([s.read(habitPath(C)).value??list([]),s.read(rewardPath(C)).value??list([])]))};}
function receipt(r:Run){const a=tags(outputs(r),OBSERVED_RECEIPT).find(v=>v.length===8&&key(v[2])===key(signed(9)));expect(a,'live permitted consequence receipt9').toBeDefined();return a!;}
function physical(r:Run){const os=outputs(r),m=tags(os,MOTOR).find(v=>key(v[2])===key(signed(9)));expect(m,'live motor assessment9').toBeDefined();const b=tags(os,ACTION_BODY).find(v=>key(v[1])===key(m![1]));expect(b).toBeDefined();return {motor:m![6],status:key(b![5])};}
async function runIntox(name:string,scenario:'BlindSober'|'BlindSlow',saturated:boolean,end:number,positive=true){const x=await start(finalHabit(intox(scenario,saturated,positive)));active=x.r;await through(x.r,end);put(name,{...capture(x.r),registry:hash(x.b.s.registry),priorRegistry:hash(x.b.prior.registry),mapping:x.b.mapping,learning:{count:learning(x.r).count,mean:learning(x.r).mean},physical:physical(x.r)});return x;}
it('final466 m325 reward325 observed zero changes weak receiving without disclosing physical success',async()=>{
 const a=await runIntox('zero-sober','BlindSober',true,10),b=await runIntox('zero-slow','BlindSlow',true,10);
 expect(physical(a.r)).toEqual({motor:true,status:key(text('Applied'))});expect(physical(b.r)).toEqual({motor:false,status:key(text('Blocked'))});expect(view(a.r)).toEqual(view(b.r));expect(learning(a.r).bytes).toEqual(learning(b.r).bytes);
 for(const x of [a,b]){expect(items(receipt(x.r)[6],'list')).toEqual([u(0)]);expect(learning(x.r)).toMatchObject({count:2,mean:300});const reason=tags(outputs(x.r),OBSERVED_REWARD+'/reasons').find(v=>key(v[1])===key(u(10)));expect(reason).toBeDefined();expect(reason![2]).toBe(true);expect(reason![5]).toEqual(q(3,10));}
 const p=gate(a.r.snapshot().outputs,a.b.s,10);expect(p.result).toBeDefined();expect(p.ns.length).toBeGreaterThan(p.oldNuclei);
 const control={b:intox('BlindSlow',true,false)},kept=accepted['zero159-slow'],keptOutputs=inflateSync(Uint8Array.from(atob(kept.outputs.deflate),(ch:string)=>ch.charCodeAt(0))) as Uint8Array;expect(hash(keptOutputs)).toBe(kept.outputs.hash);expect(control.b.mapping).toEqual(kept.mapping);
 const c=gate(keptOutputs,control.b.s,10),old=oldEvidence('ASSEMBLED_CHARACTER_M220_INTOXICATION_EVIDENCE.json'),oldOutputs=enc(items(decode(unpack(old.value.boundary.fixedLearning.observer)),'list')[0]),o=gate(oldOutputs,control.b.original,10,false);
 expect(semantic(c.raw)).toEqual(semantic(o.raw));expect(c.prob).toEqual(o.prob);expect(semantic(p.raw)).toEqual(semantic(c.raw));expect(p.prob).not.toEqual(c.prob);
 put('zero-finding',{...summary(p),reference:summary(c),original:{path:old.path,hash:old.hash},keptControl:{path:'docs/planning/ASSEMBLED_CHARACTER_M325_REWARD_EVIDENCE.json',key:'zero159-slow',outputs:kept.outputs.hash},sameProducedSemantics:true,wholeObserverEqual:true,privateAppliedBlocked:true,count:2,mean:300,classification:'Direct activation-policy difference on the same learned weak reward; known-zero evidence and private effects remain separate'});console.info('M466 M325 observed zero/native weak reason/current reference correspondence PASS');
},590000);
