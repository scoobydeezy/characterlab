/** M483: M378 harm domains, ownership and consumed prior evidence on final0.186 (reads M479's final main-0; writes M483). */
import {it,expect} from 'vitest';
import {finalRelief} from './fixtures/assembledHabitFinal';
import {fixture,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,type CanonicalValue} from './fixtures/assembledCostlyReward';
import {harmPath,harmRows,harmEstimate,harmValue,HARM_OWNER} from '../assembled/harm';
import {REWARD_SOURCE,REWARD_HARM,compileReward,rewardSource} from '../assembled/rewardExperience';
import {RELIEF_RULES,RELIEF_REGISTRY,compileCharacterModel} from '../assembled/model';
import {compileCharacterState} from '../assembled/state';
import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {AuthoritativeState,restoreAuthoritativeState,statePathValue} from '../substrate/state';
import {sid} from '../assembled/skill';
import {ExactRational as Q} from '../substrate/exactMath';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync} from 'node:fs';
// @ts-expect-error Hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Evidence.
import {inflateRawSync} from 'node:zlib';
const sourceFile='docs/planning/ASSEMBLED_CHARACTER_M479_EVIDENCE.json',file='docs/planning/ASSEMBLED_CHARACTER_M483_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex');
it('final harm domains ownership and consumed prior evidence',async()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),core=JSON.parse(readFileSync(sourceFile,'utf8'))['main-0-final'],b=finalRelief(fixture('main',0)),p=harmPath(C,b.actions[0]);
 const unpack=(v:any)=>{const bytes=new Uint8Array(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),(c:string)=>c.charCodeAt(0))));expect(hash(bytes)).toBe(v.sha256);return bytes;};
 const save=rec(decode(unpack(core.boundaries['8'])),132n),state=restoreAuthoritativeState(f(save,5n)),learned=state.read(p).value!,rows=harmRows(learned,C,b.actions[0],1000000n);expect(rows).toHaveLength(4);expect(harmEstimate(rows)!.equals(Q.of(1n,4n))).toBe(true);
 let finite=0;for(let mask=0;mask<16;mask++){const rs=rows.map((r,i)=>{const a=[...items(r,'list')],s=[...items(a[4],'list')];s[6]=list([!!(mask&(1<<i))]);a[4]=list(s);return list(a);});expect(harmEstimate(harmRows(harmValue(rs),C,b.actions[0],1000000n))!.equals(Q.of(BigInt(rs.filter((_,i)=>mask&(1<<i)).length),4n))).toBe(true);finite++;}
 expect(harmEstimate([])).toBeUndefined();
 const bad=[harmValue([]),harmValue([...rows,rows[0]]),harmValue([...rows].reverse()),...[
  (a:CanonicalValue[])=>{a[8]=list([b.actions[1]]);},
  (a:CanonicalValue[])=>{a[7]=list([]);},
  (a:CanonicalValue[])=>{a[2]=signed(1000001);},
  (a:CanonicalValue[])=>{const s=[...items(a[4],'list')];s[6]=list([]);a[4]=list(s);},
  (a:CanonicalValue[])=>{const s=[...items(a[4],'list')];s[6]=list([u(1)]);a[4]=list(s);},
  (a:CanonicalValue[])=>{const s=[...items(a[4],'list')];s[1]=sid(1115,'foreign');a[4]=list(s);},
  (a:CanonicalValue[])=>{a[5]=items(rows[1],'list')[5];}
 ].map(m=>{const a=[...items(rows[0],'list')];m(a);return harmValue([list(a),...rows.slice(1)]);})];
 for(const v of bad)expect(()=>harmRows(v,C,b.actions[0],1000000n)).toThrow();
 const model=await compileCharacterModel(b.s),component=await compileCharacterState(model),sm=component.stateModel,empty=component.initialState(b.d.initialState),scope={writableRoots:[362n],targetPaths:[p]};
 const patch=(prior:CanonicalValue|undefined,next:CanonicalValue)=>({operations:[{kind:'set' as const,path:p,expected:prior?{presence:true as const,value:prior}:{presence:false as const},newValue:next}]});
 const first=harmValue(rows.slice(0,1)),second=harmValue(rows.slice(0,2)),s1=sm.applyPatch(empty,patch(undefined,first),HARM_OWNER,scope).state,s2=sm.applyPatch(s1,patch(first,second),HARM_OWNER,scope).state;
 expect(sm.read(s2,p).value).toEqual(second);expect(()=>sm.applyPatch(empty,patch(undefined,first),sid(1025,'authority/body'),scope)).toThrow();
 expect(()=>sm.applyPatch(empty,patch(undefined,first),HARM_OWNER,{writableRoots:[362n],targetPaths:[]})).toThrow();
 expect(()=>sm.applyPatch(s1,patch(first,first),HARM_OWNER,scope)).toThrow();expect(()=>sm.applyPatch(s1,patch(first,learned),HARM_OWNER,scope)).toThrow();
 expect(()=>sm.applyPatch(s2,{operations:[{kind:'remove',path:p,expectedOldValue:second}]},HARM_OWNER,scope)).toThrow();
 expect(()=>sm.validatePath(harmPath(C,b.actions[1]))).toThrow();
 const handle=await prepareCharacterModel(b.s),badInitial=enc(new AuthoritativeState([...empty.entries(),{path:p,value:first}]).canonicalValue());await expect(createCharacterRun(handle,{...b.d,initialState:badInitial})).rejects.toThrow('initial learned');
 const slots=items(decode(b.s.registry),'list'),declaration=compileReward(slots[57],true,true,true,true,true,true),source=items(items(decode(b.d.orderedInputs),'list').filter(v=>items(v,'list').length===5).find(v=>key(items(v,'list')[2])===key(REWARD_SOURCE))!,'list')[3],src=items(source,'list');
 for(const [index,value] of [[6,u(1)],[7,u(3)]] as const)expect(()=>rewardSource(list(src.map((v,i)=>i===index?value:v)),declaration)).toThrow();
 await expect(prepareCharacterModel({...b.s,rulesVersion:RELIEF_RULES,registrySchemaVersion:RELIEF_REGISTRY})).rejects.toThrow();
 const terminal=rec(decode(unpack(core.terminal)),132n),trace=items(f(terminal,11n),'list').map(v=>rec(v,160n)),at=(t:CanonicalValue)=>Number((f(rec(f(rec(t,160n),4n),130n),2n) as {value:bigint}).value);
 let consumed=0,writes=0;
 for(const probe of core.probes){const ts=trace.filter(t=>at(t)===probe.at),protect=ts.find(t=>key(f(t,5n))===key(sid(1036,'seam/assembled-protective-meaning')));expect(protect).toBeDefined();
  const reads=items(f(protect!,11n),'list').map(v=>rec(v,147n));const read=reads.find(v=>key(f(v,2n))===key(statePathValue(p)));expect(read).toBeDefined();consumed++;
  // Full retained source rows determine exact prior mean, already compared to the emitted reason.
  expect(probe.signals.filter((v:any)=>v.label==='protectiveGoal').map((v:any)=>v.strength)).toEqual([probe.before.mean]);
 }
 for(const t of trace){const patchValue=rec(f(t,16n),144n);if(key(patchValue).includes(key(statePathValue(p))))writes++;}
 expect(consumed).toBe(8);expect(writes).toBeGreaterThanOrEqual(4);
 expect(e.harmSafety).toBeUndefined();e.harmSafety={pass:true,finite,malformed:bad.length,unknownDistinct:true,legitimateAuthority:true,scope:true,appendOnly:true,initialLearnedRejected:true,oldVersionRejected:true,actualPriorRead:consumed,writes};
 writeFileSync(file,JSON.stringify(e,null,2)+'\n');
},560000);
