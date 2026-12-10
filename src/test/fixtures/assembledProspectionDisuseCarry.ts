/** Exact adopted disuse correspondence, restricted to captured procedural reports.
 * No owner is dropped: recompute each current practice from its actual trace time;
 * all other state/output bytes must match the preserved assembled control. */
import {expect} from 'vitest';
import {rec,f,items,key,uint,enc,list,text,type CanonicalValue} from './assembledActivationNative';
import {AuthoritativeState,restoreAuthoritativeState,restoreStatePath} from '../../substrate/state';
import {disusedSkill,disusedPractice,disuseAnnex,SKILL_ACTUAL,SKILL_UPDATE,q} from '../../assembled/skill';
import {EXTENDED_TIME_LIMIT} from '../../assembled/timeDomain';
export function compareDisuseCarry(now:CanonicalValue,old:CanonicalValue){
 const a=rec(now,132n),b=rec(old,132n),out=items(f(a,12n),'list'),priorOut=items(f(b,12n),'list');
 expect(out.length).toBe(priorOut.length);
 const traces=items(f(a,11n),'list').map(v=>rec(v,160n)),state=new Map<string,CanonicalValue>(),rows:unknown[]=[];
 const projected=(t:CanonicalValue)=>{const v=f(rec(t,160n),13n);return typeof v!=='boolean'&&v.kind==='list'?[v,...v.items]:[v];};
 const time=(report:CanonicalValue)=>{const ts=traces.filter(t=>projected(t).some(v=>key(v)===key(report))).map(t=>(f(rec(f(t,4n),130n),2n) as {value:bigint}).value);expect(ts.length,'actual procedural producer').toBeGreaterThan(0);expect(new Set(ts).size).toBe(1);return ts[0];};
 const mapped=out.map((v,i)=>{
  if(typeof v==='boolean'||v.kind!=='list'||!v.items.length)return v;
  const execution=key(v.items[0])===key(text(SKILL_ACTUAL)),update=key(v.items[0])===key(text(SKILL_UPDATE));
  if(!execution&&!update)return v;
  const x=[...v.items],y=items(priorOut[i],'list'),at=time(v),p=x[execution?10:8],k=key(p),before=state.get(k),aged=disusedSkill(before,p,at,EXTENDED_TIME_LIMIT);
  const reads=traces.filter(t=>projected(t).some(o=>key(o)===key(v))).flatMap(t=>items(f(t,11n),'list').map(r=>rec(r,147n))).filter(r=>restoreStatePath(f(r,2n)).rootStateTypeId===785n);
  expect(reads.length,'actual procedural prior read').toBeGreaterThan(0);
  for(const r of reads){const path=restoreStatePath(f(r,2n));expect(path.fieldId).toBe(1n);expect(items((path.selectors[0] as {key:CanonicalValue}).key,'list')[1]).toEqual(p);expect(f(r,3n)).toBe(before!==undefined);expect(f(r,4n)).toEqual(before??false);}
  expect(x.at(-1)).toEqual(disuseAnnex(aged));x.pop();
  if(execution){expect(x[3]).toEqual(q(aged.K));x[3]=y[3];}
  else {
   const interference=items(x[9],'list'),e=disusedPractice(before,p,at,EXTENDED_TIME_LIMIT,Number(uint(x[7])),x[5]===true,interference[2]===true);
   expect(x[2]).toEqual(q(aged.K));expect(x[3]).toEqual(q(e.after));expect(x[4]).toEqual(q(e.gain));expect(uint(x[6])).toBe(aged.count+(x[5]===true?1n:0n));expect(interference[3]).toEqual(q(e.afterLoss));
   if(e.changed)state.set(k,e.value);
   rows.push({at:String(at),procedure:k,present:aged.present,anchor:String(aged.anchorAt),intervals:String(aged.intervals),priorOld:key(y[2]),priorCurrent:key(x[2]),afterOld:key(y[3]),afterCurrent:key(x[3]),eligible:x[5]});
   x[2]=y[2];x[3]=y[3];x[9]=list([...interference.slice(0,3),items(y[9],'list')[3]]);
  }
  expect(list(x),'only exactly computed procedural K and annex may differ').toEqual(priorOut[i]);return list(x);
 });
 expect(enc(list(mapped)),'ALL other runtime outputs').toEqual(enc(f(b,12n)));
 const oldState=restoreAuthoritativeState(f(b,5n)),currentState=restoreAuthoritativeState(f(a,5n));let anchors=0;
 const mappedState=new AuthoritativeState(currentState.entries().map(e=>{
  if(e.path.rootStateTypeId!==785n)return e;
  expect(e.path.fieldId).toBe(1n);const x=items(e.value,'list'),old=oldState.read(e.path);expect(old.presence).toBe(true);const y=items(old.value!,'list');
  expect(x[0]).toEqual(text('assembled-procedures/0.2'));expect(x).toHaveLength(5);expect(x.slice(2,4)).toEqual(y.slice(2,4));expect(e.value,'actual final anchored competence').toEqual(state.get(key(x[3])));
  anchors++;return {...e,value:old.value!};
 }));
 expect(anchors).toBe(state.size);expect(enc(mappedState.canonicalValue()),'ALL nonprocedural state bytes').toEqual(enc(f(b,5n)));
 return {anchors,updates:rows,allOtherStateOutputs:true,disposition:'Adopted PeriodicDisuse0.1, exact actual-time prior/decay/update and final anchor checked; every other state/output byte equal.'};
}
