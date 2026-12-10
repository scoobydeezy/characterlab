/** Four original demands through ordinary current recognition and later cost perception. */
import {fixture as prior} from './assembledOrdinaryAppointment';
import {start} from './assembledUndertakingMeaning';
import {coercionCases} from '../enactedCoercionFixtures';
import {COERCION,coercionStockPath} from '../../assembled/coercion';
import {COERCION_SOURCE} from '../../assembled/coercion';
import {COERCION_RULES,COERCION_REGISTRY} from '../../assembled/model';
import {CURRENT_SEM_SOURCE} from '../../assembled/semanticLanes';
import {SOCIAL_SOURCE} from '../../assembled/social';
import {PROTOCOL_PERMISSION,PROTOCOL_PERMISSION_SOURCE} from '../../assembled/protocolPermission';
import {IDENTITY_CONTEXT} from '../../assembled/identityEligibility';
import {PRIORITY_DISPLAY} from '../../assembled/priority';
import {itemPath} from '../../assembled/itemWorld';
import {sid} from '../../assembled/skill';
import {changeDefinition} from './assembledCharacter';
import {walk} from './assembledConfiguration';
import {set} from '../../substrate/canonicalEncoding';
import {cognitiveRecord as r} from '../../assembled/codecs';
import {semanticReferentFromAuthoredContent as ref} from '../../substrate/referentOrigin';
import {AuthoritativeState,restoreAuthoritativeState} from '../../substrate/state';
import {rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,type CanonicalValue} from './assembledAttributedKnowledge';
export function fixture(name='main',seed=0){
 const old=prior(seed),oldContent=sid(1038,'content/undertaking-appointment'),content=sid(1038,'content/avoid-refusal-cost'),oldSpec=sid(1027,'definition/undertaking-appointment'),spec=sid(1027,'definition/avoid-refusal-cost'),third=r(371,[C,ref(content)]),rename=(v:CanonicalValue)=>walk(v,x=>key(x)===key(old.third)?third:key(x)===key(oldContent)?content:key(x)===key(oldSpec)?spec:x);
 const b={...old,third:rename(old.third),s:{...old.s,registry:enc(rename(decode(old.s.registry))),content:enc(rename(decode(old.s.content)))},d:{...old.d,initialState:enc(rename(decode(old.d.initialState))),orderedInputs:enc(rename(decode(old.d.orderedInputs)))}},slots=[...items(decode(b.s.registry),'list')],frames=coercionCases()[name];
 if(!frames)throw Error('unknown original coercion case');
 const catalog=items(items(slots[21],'list')[1],'list').map(v=>items(v,'list')),people=items(items(slots[19],'list')[1],'list').map(v=>items(v,'list')[0]),other=catalog.find(v=>key(v[0])!==key(b.target)&&people.some(p=>key(p)===key(v[0])))!;
 if(!other)throw Error('second recognized external actor missing');const demanders=[b.target,other[0]],refuse=sid(1027,'definition/protocol-contact-one'),comply=sid(1027,'definition/protocol-contact-two'),resource=sid(1601,'item/refusal-reserve');
 const declaration={resource,refuse,comply,riskTask:b.third,demanders};slots[22]=list([...items(slots[22],'list'),list([text(COERCION),resource,refuse,comply,b.third,list(demanders)])]);
 const routes=items(slots[12],'list');slots[12]=list([routes[0],list(items(routes[1],'list').map(v=>key(items(v,'list')[0])===key(b.third)?list([b.third,sid(1027,'definition/task-instruction-two'),sid(1027,'definition/task-instruction-one')]):v))]);
 const world=[...items(slots[59],'list')];world[1]=set([...items(world[1],'set'),resource]);slots[59]=list(world);
 let s={...b.s,rulesVersion:COERCION_RULES,registrySchemaVersion:COERCION_REGISTRY,registry:enc(list(slots))};for(const name of ['definition/task-a','definition/task-b','definition/avoid-refusal-cost'])s=changeDefinition(s,name,5n,signed(3));
 const time=(v:CanonicalValue)=>Number((items(v,'list')[0]as {value:bigint}).value),opportunity=sid(1001,'event/deliberation-opportunity'),original=items(decode(b.d.orderedInputs),'list');
 const rows=original.filter(v=>![opportunity,IDENTITY_CONTEXT,...['self','values','causal','interference'].map(n=>sid(1001,'event/assembled-'+n+'-context'))].some(t=>key(items(v,'list')[2])===key(t))||time(v)<3||[3,5,7,9].includes(time(v))&&frames[(time(v)-3)/2].demand).map(v=>{const a=[...items(v,'list')],at=time(v);
 if(key(a[2])===key(PRIORITY_DISPLAY)){const p=items(a[3],'list'),values=items(p[1],'list').filter(v=>key(items(v,'list')[0])!==key(b.third)).map(v=>{const z=[...items(v,'list')],importance=key(z[0])===key(b.task)?q(3,4):key(z[0])===key(b.other)?q(1,4):undefined;if(importance&&items(z[1],'list').length)z[1]=list([importance]);return list(z);});a[3]=list([p[0],list([...values,list([b.third,at===1?list([q(1,1)]):list([]),true,list([q(1,1)]),true])])]);}
 if(key(a[2])===key(IDENTITY_CONTEXT)){const p=[...items(a[3],'list')];p[2]=b.contexts[0];a[3]=list(p);}
 return list(a);});
 for(const [i,frame]of frames.entries()){const at=3+2*i,source=rows.find(v=>time(v)===at&&key(items(v,'list')[2])===key(SOCIAL_SOURCE))!;if(!source)throw Error('normal perception source missing');
 const p=[...items(items(source,'list')[3],'list')];if(frame.demander===1){if(i>0&&frames[i-1].demander!==frame.demander)p[3]=list([false,true,false,false]);p[2]=other[0];p[5]=list([list([u(1),items(other[1],'list')[0],true,true])]);const a=[...items(source,'list')];a[3]=list(p);rows[rows.indexOf(source)]=list(a);}
 const social=[...items(p[1],'list')];social[3]=u(0);social[4]=u(0);p[1]=list(social);
 rows.push(list([signed(at),u(0),CURRENT_SEM_SOURCE,list([...p.slice(0,6),p[7]]),list([])]));
 rows.push(list([signed(at),u(0),COERCION_SOURCE,list([text(COERCION),demanders[frame.demander],frame.demand,frame.power,u(frame.penalty),frame.access,list(frame.display===null?[]:[u(frame.display)])]),list([])]));
 rows.push(list([signed(at),u(100),PROTOCOL_PERMISSION_SOURCE,list([text(PROTOCOL_PERMISSION),C,set(b.actions.map(action=>list([action,frame.permitted])))]),list([])]));
 }
 const state=new AuthoritativeState([...restoreAuthoritativeState(decode(b.d.initialState)).entries().map(e=>e.path.rootStateTypeId===373n&&e.path.fieldId===2n&&e.path.selectors.some(p=>p.kind==='mapKey'&&key(p.key)===key(b.third))?{...e,value:r(390,[sid(1027,'definition/task-instruction-two')])}:e),{path:itemPath(resource),value:b.origin},{path:coercionStockPath(declaration),value:u(4000)}]);
 return {...b,caseName:name,frames,coercionDeclaration:declaration,s,d:{...b.d,initialState:enc(state.canonicalValue()),orderedInputs:enc(list(rows))}};
}
export {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u};
