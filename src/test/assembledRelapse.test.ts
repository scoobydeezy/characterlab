import {it,expect,afterEach} from 'vitest';
import {fixture,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type Case,type CanonicalValue} from './fixtures/assembledRelapse';
import {brief,outputs,rows,projections,fraction} from './assembledGeneralHabit.test';
import {CONTROL_VIEW,CONTROL_OPTIONS} from '../assembled/control';
import {PROTECTION} from '../assembled/protectiveIdentity';
import {ACTION_BODY} from '../assembled/actionBody';
import {restorePreparedCharacterRun} from '../assembled/character';
import {restoreAuthoritativeState} from '../substrate/state';
import {compileTimedComparison} from '../assembled/timedComparison';
import {comparisonAddress} from '../assembled/comparison';
import {coupledRandomKeyValue} from '../substrate/random';
import {randomDrawRecord} from '../assembled/codecs';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Evidence hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless evidence.
import {deflateRawSync} from 'node:zlib';
const file='docs/planning/ASSEMBLED_CHARACTER_M372_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const saved=()=>JSON.parse(readFileSync(file,'utf8'));
function put(k:string,v:unknown){const e=existsSync(file)?saved():{candidate:'0.168',production:'d4211eaf',plan:'b0ddaf7f'};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');}
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;type Run=X['r'];let active:X|undefined;
const tag=(v:CanonicalValue,s:string)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&key(v.items[0])===key(text(s));
const learned=(x:X)=>brief({...x,b:{...x.b,name:'recent' as const}});
function exact(a:Run,b:Run){expect(a.snapshot().clock).toBe(b.snapshot().clock);for(const k of ['state','outputs','trace']as const)expect(hash(a.snapshot()[k])).toBe(hash(b.snapshot()[k]));expect(hash(a.save())).toBe(hash(b.save()));}
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const s=active.r.snapshot();put('failure-'+Object.keys(existsSync(file)?saved():{}).filter(k=>k.startsWith('failure-')).length,{test:task.name,name:active.b.name,seed:active.b.seed,at:String(s.clock),state:pack(s.state),outputs:pack(s.outputs),trace:pack(s.trace),inputs:pack(active.b.d.orderedInputs)});}active=undefined;});
function capture(x:X,n:number){
 const os=outputs(x.r,n),cv=items(os.find(v=>tag(v,CONTROL_VIEW))!,'list'),held=x.b.name==='noLoad'||n!==12;
 expect(cv[2],'retained goal').toBe(true);expect(cv[3],'maintained goal').toBe(true);expect(cv[4],'neutral card').toBe(!held);expect(uint(cv[8])).toBe(held?1n:0n);expect(cv[9]).toBe(held);
 const cs=items(os.find(v=>tag(v,'assembled-action-reward/candidates'))!,'list');expect(fraction(cs[2]),'live reward task').toBe('1/1');
 const protection=items(os.find(v=>tag(v,PROTECTION))!,'list');expect(protection[1],'protective reason live').toBe(true);expect(fraction(protection[4])).toBe('3/5');
 const d=rec(os.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n)!,409n),status=rec(f(d,4n),419n);expect(uint(f(status,1n)),'actual choice').toBe(3n);const c=rec(f(status,2n),420n);
 const action=(v:CanonicalValue)=>x.b.actions.findIndex(a=>key(a)===key(f(rec(v,395n),2n))),choice=action(f(c,1n)),probabilities=items(f(c,2n),'list').map(v=>({action:action(f(rec(v,421n),1n)),p:fraction(f(rec(v,421n),2n))})),pA=probabilities.find(v=>v.action===0)?.p??'0/1';
 if(held){expect(choice).toBe(1);expect(pA).toBe('0/1');}else expect(pA).not.toBe('0/1');
 const effect=items(os.find(v=>tag(v,ACTION_BODY))!,'list');expect(effect[3]).toEqual(x.b.actions[choice]);expect(effect[5]).toEqual(text(choice===1?'Withheld':'Applied'));
 const map=compileTimedComparison(x.b.header),draws=rows(x.r,n).flatMap(t=>items(f(t,14n),'list')).map(randomDrawRecord).map(d=>{const a=comparisonAddress(f(d,1n)),k=map.bind(BigInt(n),a.causalRootId).resolve(a);expect(k).toBeDefined();expect(f(d,2n)).toEqual(coupledRandomKeyValue(k!));return {key:key(f(d,2n)),span:String(uint(f(d,4n))),result:String(uint(f(d,3n))),firstCandidate:String(uint(f(rec(items(f(d,7n),'list')[0],410n),2n)))};});
 return {at:n,active:cv[2],maintained:cv[3],held,spare:String(uint(cv[8])),pA,choice,probabilities,draws,control:pack(enc(list(cv))),protection:pack(enc(list(protection))),decision:pack(enc(d)),effect:pack(enc(list(effect)))};
}
for(const seed of [0,1,2,3,4,5,6,7])for(const name of ['main','noLoad'] as const)it('relapse372 '+name+' '+seed,async()=>{
 const x=await start(fixture(name,seed));active=x;expect(learned(x).map(v=>v.count)).toEqual([0,0]);const prefixes=[],probes=[];let acquired:ReturnType<typeof learned>|undefined;
 for(let i=0;i<128;i++){
  const save=x.r.save(),peer=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save}));exact(x.r,peer);
  const more=await x.r.settleNextInstant();expect(await peer.settleNextInstant()).toBe(more);exact(x.r,peer);prefixes.push({before:hash(save),after:hash(x.r.save()),at:String(x.r.snapshot().clock),more});
  if(!more)break;expect(i).toBeLessThan(127);const n=Number(x.r.snapshot().clock);
  if(n===8){acquired=learned(x);expect(acquired.map(v=>v.count)).toEqual([4,0]);expect(acquired.map(v=>v.mean)).toEqual(['200',null]);}
  if(n>=9&&n<=13){expect(acquired).toBeDefined();expect(learned(x)).toEqual(acquired);probes.push(capture(x,n));}
 }
 expect(probes).toHaveLength(5);expect(x.r.diagnostic()).toBeUndefined();
 put(name+'-'+seed,{initial:hash(x.b.d.initialState),registry:hash(x.b.s.registry),header:hash(enc(x.b.header)),input:hash(x.b.d.orderedInputs),seed,acquired,probes,prefixes,proof:'every-prefix exact restore and complete next-settlement equality; deterministic continuation induction',terminal:pack(x.r.save())});
 console.info('M372 PASS',name,seed,JSON.stringify(probes.map(v=>({at:v.at,pA:v.pA,choice:v.choice}))),prefixes.length);
},560000);
it('relapse372 cohort',()=>{
 const e=saved(),returned=[];for(let seed=0;seed<8;seed++){const a=e['main-'+seed],b=e['noLoad-'+seed];expect(a.acquired).toEqual(b.acquired);for(const k of ['initial','registry','header'])expect(a[k]).toBe(b[k]);expect(a.probes.map((v:any)=>v.choice).filter((_:any,i:number)=>i!==3)).toEqual([1,1,1,1]);expect(b.probes.map((v:any)=>v.choice)).toEqual([1,1,1,1,1]);if(a.probes[3].choice===0)returned.push(seed);}
 expect(returned.length).toBeGreaterThan(0);put('cohort',{pass:true,returned,allSeeds:Array.from({length:8},(_,i)=>i),actualWithholding:true});
});
it('relapse372 repeat',async()=>{const x=await start(fixture('main',0));while(await x.r.settleNextInstant());expect(hash(x.r.save())).toBe(saved()['main-0'].terminal.sha256);put('repeat',{pass:true,terminal:hash(x.r.save())});},560000);
