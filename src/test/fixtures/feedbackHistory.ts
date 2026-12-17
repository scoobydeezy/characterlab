import {expect} from 'vitest';
import {fixture,taskA,key,decode,enc,items,list,signed,u,text,type CanonicalValue as V} from './assembledWorkspaceFamily';
import {current} from './assembledControlFinal';
import {PERFORMANCE,PERFORMANCE_SETTING} from '../../assembled/performance';
import {DISPLAY} from '../../assembled/strategy';
import {dataUnsigned} from '../../campaign2/canonicalData';
export {taskA};
const rows=(v:V)=>items(v,'list');
const eq=(a:V,b:V)=>key(a)===key(b);
export type History='rare'|'earlier'|'denied'|'oneRoute'|'twice';
export function feedback(history:History){
    const b=current(fixture('success'));
    expect(b.d.runSeed).toEqual(new Uint8Array(32));
    const source=rows(decode(b.d.orderedInputs)),more=source.filter(v=>eq(rows(v)[0],signed(7)));
    const all=[...source,...[9,11].flatMap(t=>more.map(v=>list([signed(t),...rows(v).slice(1)])))];
    const times:number[]=[];
    let removed=0;
    const events=all.map(v=>{
        const a=[...rows(v)];
        if(history==='oneRoute'&&eq(a[2],DISPLAY)){
            const p=rows(a[3]);
            a[3]=list([p[0],list(rows(p[1]).map(option=>{
                const x=[...rows(option)];
                if(eq(x[0],taskA)&&dataUnsigned(x[1])===1n){
                    expect(x[3]).toBe(true);
                    x[3]=false;removed++;
                }
                return list(x);
            }))]);
            return list(a);
        }
        if(!eq(a[2],PERFORMANCE_SETTING))return v;
        const t=a[0];
        if(typeof t==='boolean'||t.kind!=='signed')throw Error('time');
        const at=Number(t.value);
        times.push(at);
        const fail=at===9||at===3&&history==='earlier'||at===7&&history==='twice';
        // The existing M447 feedback channel can report a result
        // different from the physical one. Never edit a belief.
        a[3]=list([text(PERFORMANCE),list([list([taskA,at!==9||history!=='denied',u(fail?1:2)])])]);
        return list(a);
    });
    expect(times).toEqual([3,5,7,9,11]);
    expect(removed).toBe(Number(history==='oneRoute'));
    return {s:b.s,d:{...b.d,orderedInputs:enc(list(events))}};
}
