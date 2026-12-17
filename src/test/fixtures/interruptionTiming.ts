// R12 uses original M527 adoption, outcomes, work board and opportunities.
// No injected reasons or memory edits.
import {expect} from 'vitest';
import {fixture,taskA,taskB,decode,enc,key,items,list,signed,q,type CanonicalValue as V} from './assembledTemporalOriginal';
import {current} from './assembledProspectionCarry';
import {finalHabit} from './assembledHabitFinal';
import {temporalCases} from '../temporalGoalFixtures';
import {PRIORITY_DISPLAY} from '../../assembled/priority';
import {BODY_DELIVERY} from '../../assembled/body';
import {scenario} from './interruptScenario';
export {taskA,taskB};
export type Arm='before'|'normal'|'zero'|'unknown';
const rows=(v:V)=>items(v,'list');
export function prepare(arm:Arm){
    const b=arm==='before'?scenario('early'):finalHabit(current(fixture(temporalCases().shortWeak,'HorizonRelative')));
    expect(b.d.runSeed).toEqual(new Uint8Array(32).fill(7));
    if(arm==='normal')return b;
    let count=0;
    const inputs=rows(decode(b.d.orderedInputs)).map(v=>{
        const a=[...rows(v)];
        if(arm==='before'){
            if(key(a[2])!==key(BODY_DELIVERY))return v;
            expect(a[0]).toEqual(signed(5));
            a[0]=signed(4);
            count++;
        }else{
            if(key(a[2])!==key(PRIORITY_DISPLAY)||key(a[0])!==key(signed(4)))return v;
            const p=rows(a[3]);
            a[3]=list([p[0],list(rows(p[1]).map(item=>{
                const x=[...rows(item)];
                if(key(x[0])!==key(taskA))return item;
                expect([x[3],x[4]]).toEqual([list([q(1,1)]),true]);
                x[3]=list([q(0,1)]);
                x[4]=arm==='zero';
                count++;
                return list(x);
            }))]);
        }
        return list(a);
    });
    expect(count).toBe(1);
    return {s:b.s,d:{...b.d,orderedInputs:enc(list(inputs))}};
}
