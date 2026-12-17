// R11. Change only the physical consequence of the A response or
// the B urgency visible in the regular phase-10 priority display.
import {expect} from 'vitest';
import {setup,taskB} from './sustainedWork';
import {BODY_DELIVERY} from '../../assembled/body';
import {receivingRecord as rec} from '../../assembled/codecs';
import {dataField as f} from '../../campaign2/canonicalData';
import {PRIORITY_DISPLAY} from '../../assembled/priority';
import {decodeCognitive as decode} from '../../assembled/codecs';
import {dataItems,dataKey as key} from '../../campaign2/canonicalData';
import {list,set,unsigned as u,signed,rational as q,canonicalEncode as enc,text,typedIdentifier,
    type CanonicalValue as V} from '../../substrate/canonicalEncoding';
export {taskB};
export type Arm='none'|'now'|'early'|'late'|'edge'|'below';
const rows=(v:V)=>dataItems(v,'list');
const same=(a:V,b:V)=>key(a)===key(b);
export function scenario(name:Arm){
    const b=setup('missing');
    if(name==='none')return b;
    let changed=0;
    if(name==='early'||name==='late'){
        const C=f(rec(taskB,371n),1n);
        const event=list([signed(name==='early'?5:6),u(110),BODY_DELIVERY,list([C,q(9,1),false]),list([])]);
        const inputs=[...rows(decode(b.d.orderedInputs)),event];
        return {...b,d:{...b.d,orderedInputs:enc(list(inputs))}};
    }
    if(name==='now'){
        const reg=[...rows(decode(b.s.registry))],effects=rows(reg[10]);
        expect(effects[1]).toBe(true);
        const A=typedIdentifier(1027,text('definition/protocol-contact-one'));
        reg[10]=list([effects[0],effects[1],set(dataItems(effects[2],'set').map(v=>{
            const [act,amount,delay]=rows(v);
            if(!same(act,A))return v;
            expect([amount,delay]).toEqual([q(0,1),u(0)]);
            changed++;
            return list([act,q(9,1),u(0)]);
        }))]);
        expect(changed).toBe(1);
        return {...b,s:{...b.s,registry:enc(list(reg))}};
    }
    const inputs=rows(decode(b.d.orderedInputs)).map(v=>{
        const a=[...rows(v)];
        if(!same(a[0],signed(5))||!same(a[2],PRIORITY_DISPLAY))return v;
        const p=rows(a[3]);
        a[3]=list([p[0],list(rows(p[1]).map(x=>{
            const row=[...rows(x)];
            if(!same(row[0],taskB))return x;
            expect([row[3],row[4]]).toEqual([list([q(1,1)]),true]);
            changed++;
            row[3]=list([name==='edge'?q(1,3):q(33,100)]);
            return list(row);
        }))]);
        return list(a);
    });
    expect(changed).toBe(1);
    return {...b,d:{...b.d,orderedInputs:enc(list(inputs))}};
}
