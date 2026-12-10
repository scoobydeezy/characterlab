/** M368: M367 acquired history; both motives live; control access varies. */
import {fixture as prior,start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './assembledHabitOverlap';
import {CONTROL,CONTROL_SOURCE} from '../../assembled/control';
export const cases=['supported','lost','hidden','absent','disabled'] as const;
export type Case=typeof cases[number];
export function fixture(name:Case){
 const b=prior('recent'),hidden=name==='hidden'||name==='absent';
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{
  const a=[...items(v,'list')];if(a.length!==5||key(a[2])!==key(CONTROL_SOURCE))return v;
  const t=(a[0] as {value:bigint}).value;
  if(t>=9n&&t<=11n)a[3]=list([text(CONTROL),u(t===9n?1:0),t===11n||t===9n&&name!=='absent',!(name==='lost'&&t===10n),name==='hidden'&&t===9n,!(hidden&&t===9n),u(0)]);
  return list(a);
 });
 let source=b.s;if(name==='disabled'){const slots=[...items(decode(b.s.registry),'list')],sleep=[...items(slots[55],'list')];if(sleep[7]!==true)throw Error('control flag changed');sleep[7]=false;slots[55]=list(sleep);source={...b.s,registry:enc(list(slots))};}
 return {...b,s:source,name,d:{...b.d,orderedInputs:enc(list(rows))}};
}
export {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory};
export type {CanonicalValue};
