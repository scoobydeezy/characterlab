import {changeDefinition} from './assembledCharacter';
import {feedback,taskA,type History} from './feedbackHistory';
import {decode,enc,items,key,list,signed,text,u,type CanonicalValue as V} from './assembledWorkspaceFamily';
import {PERFORMANCE,PERFORMANCE_SETTING} from '../../assembled/performance';
export {taskA};
const rows=(v:V)=>items(v,'list');
export function inputs(profile:History|'return'|'again'){
    if(profile!=='return'&&profile!=='again')return feedback(profile);
    const b=feedback('rare'),source=rows(decode(b.d.orderedInputs));
    const events=source.flatMap(v=>{
        const a=rows(v),t=a[0];
        if(typeof t==='boolean'||t.kind!=='signed')throw Error('expected time');
        const at=Number(t.value);
        return (at===3?[3,4]:at===7?[7,8]:[at]).map(time=>{
            const data=[signed(time),...a.slice(1)];
            if(key(a[2])===key(PERFORMANCE_SETTING)){
                const fail=time<=4||time===9||profile==='again'&&time===8;
                data[3]=list([text(PERFORMANCE),list([list([taskA,true,u(fail?1:2)])])]);
            }
            return list(data);
        });
    });
    // Match the one-contact practice control of assembledActionReward.
    // The native 1,2 pair spends 12 contacts on AABBBBB (limit 10).
    const s=changeDefinition(b.s,'definition/protocol-contact-two',1n,u(1));
    return {...b,s,d:{...b.d,orderedInputs:enc(list(events))}};
}
