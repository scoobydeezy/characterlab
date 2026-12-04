/** M409: ordinary appointment has its own task; garden remains reappraisal-owned. */
import {fixture as prior} from './assembledUndertakingMeaning';
import {fixture as scaffold} from '../assembledObserverIdentity.test';
import {replace,walk} from './assembledConfiguration';
import {dataRecord as baseRec} from '../../campaign2/canonicalData';
import {cognitiveRecord as r} from '../../assembled/codecs';
import {decode,enc,items,f,key,list,signed,q,u,C} from './assembledAttributedKnowledge';
import {sid} from '../../assembled/skill';
import {semanticReferentFromAuthoredContent as ref} from '../../substrate/referentOrigin';
import {set} from '../../substrate/canonicalEncoding';
import {AuthoritativeState,restoreAuthoritativeState} from '../../substrate/state';
import {PRIORITY_DISPLAY} from '../../assembled/priority';
import {DISPLAY} from '../../assembled/strategy';
export function fixture(seed=0){
 const b=prior(seed),slots=[...items(decode(b.s.registry),'list')],defs=items(slots[0],'set'),content=items(decode(b.s.content),'set');
 const spec=sid(1027,'definition/undertaking-appointment'),contentId=sid(1038,'content/undertaking-appointment'),third=r(371,[C,ref(contentId)]),instruction=sid(1027,'definition/undertaking-attend-instruction');
 const oldSpec=sid(1027,'definition/configurable-garden'),oldContent=sid(1038,'content/configurable-garden');
 const source=baseRec(defs.find(v=>key(f(baseRec(v,171n),1n))===key(oldSpec))!,171n),extraSpec=replace(source,1n,spec);
 const taskContent=content.find(v=>key(f(baseRec(v,170n),1n))===key(oldContent))!;
 const extraContent=walk(taskContent,v=>key(v)===key(oldContent)?contentId:key(v)===key(oldSpec)?spec:v);
 slots[0]=walk(set([...defs,extraSpec]),v=>typeof v!=='boolean'&&v.kind==='record'&&[374n,416n].includes(v.schema.typeId)?replace(v,2n,set([...items(f(v,2n),'set'),spec])):v);
 const routes=items(slots[12],'list'),original=items(items(items(decode(scaffold().s.registry),'list')[12],'list')[1],'list'),garden=original.find(v=>key(items(v,'list')[0])===key(b.third))!;
 slots[12]=list([routes[0],list([...items(routes[1],'list').map(v=>key(items(v,'list')[0])===key(b.third)?garden:v),list([third,instruction,sid(1027,'definition/task-instruction-one')])])]);
 const rows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')],at=(a[0]as {value:bigint}).value;
 if(key(a[2])===key(PRIORITY_DISPLAY)&&(at===1n||at===11n)){const p=items(a[3],'list');a[3]=list([p[0],list([...items(p[1],'list'),list([third,at===1n?list([q(1,1)]):list([]),true,list([q(1,1)]),true])])]);}
 if(key(a[2])===key(DISPLAY)&&at===1n){const p=items(a[3],'list');a[3]=list([p[0],list([...items(p[1],'list'),...[0,1].map(route=>list([third,u(route),u(15+route),route===0,u(1),u(20),true]))])]);}
 return list(a);});
 const state=new AuthoritativeState([...restoreAuthoritativeState(decode(b.d.initialState)).entries(),{path:{rootStateTypeId:373n,fieldId:1n,selectors:[{kind:'mapKey' as const,key:third}]},value:r(372,[u(1)])},{path:{rootStateTypeId:373n,fieldId:2n,selectors:[{kind:'mapKey' as const,key:third}]},value:r(390,[instruction])}]);
 return {...b,garden:b.third,third,s:{...b.s,registry:enc(list(slots)),content:enc(set([...content,extraContent]))},d:{...b.d,initialState:enc(state.canonicalValue()),orderedInputs:enc(list(rows))}};
}
