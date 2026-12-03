/** M392: M149's fixed display/report program on current shared0.173.
 * One active character; two passive independent observers. BODY10/rate0/seed0.
 * Both character-side knowledge and passive person models share PERSON_OWNER. */
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './assembledAttributedKnowledge';
import {compileSocialWitness,SW_SOURCE} from '../../assembled/socialWitness';
import {PRIORITY_DISPLAY} from '../../assembled/priority';
import {AuthoritativeState,restoreAuthoritativeState} from '../../substrate/state';
export type Mode='main'|'denied'|'false'|'duplicate'|'missing'|'silent'|'swapped'|'both'|'reverse'|'hidden';
export function fixture(mode:Mode='main'){
 const b=prior('main'),slots=[...items(decode(b.s.registry),'list')],w=[...items(slots[50],'list')];w[1]=b.task;w[2]=mode==='reverse';slots[50]=list(w);
 const people=items(items(slots[19],'list')[1],'list').map(v=>items(v,'list')[0]),recipients=items(items(slots[18],'list')[2],'list');
 const witness=compileSocialWitness(slots[50],recipients,items(items(slots[12],'list')[1],'list').map(v=>items(v,'list')[0]),people);
 const original=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')];if(mode==='hidden'&&key(a[2])===key(PRIORITY_DISPLAY)){const p=items(a[3],'list');a[3]=list([p[0],list(items(p[1],'list').map(v=>{const r=[...items(v,'list')];if(key(r[0])===key(b.task))r[1]=list([]);return list(r);}))]);}return list(a);});
 const sources=[2,3,5,6].map((at,i)=>{
  const probe=i===3,access=i===0?[true,true]:probe?[false,false]:mode==='denied'?[false,false]:mode==='swapped'?[false,true]:mode==='both'?[true,true]:[true,false];
  return list([signed(at),u(30),SW_SOURCE,list([b.task,u(i===0?1:2),u(probe||mode==='silent'?0:i===0||mode==='false'?4:3),u(probe||mode==='missing'?0:mode==='duplicate'&&i>0?2:i+1),true,...access]),list([])]);
 });
 const initial=restoreAuthoritativeState(decode(b.d.initialState)),entries=initial.entries().filter(e=>mode!=='hidden'||!(e.path.rootStateTypeId===373n&&[1n,2n].includes(e.path.fieldId)&&e.path.selectors[0]?.kind==='mapKey'&&key(e.path.selectors[0].key)===key(b.task)));
 return {...b,mode,witness,s:{...b.s,registry:enc(list(slots))},d:{...b.d,initialState:enc(new AuthoritativeState(entries).canonicalValue()),orderedInputs:enc(list([...original,...sources]))}};
}
export {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory};
export type {CanonicalValue};
