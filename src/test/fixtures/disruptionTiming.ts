// R25. Shift disclosure, not the issue time, decision clock or seed.
// Only authorized input rows change. Neither the planner nor the
// control layer is given the future schedule.
import {expect} from 'vitest';
import {cases,scene} from './collision';
import {decodeCognitive as decode} from '../../assembled/codecs';
import {DISPLAY,STRATEGY,STRATEGY_EVAL,STRATEGY_OBS} from '../../assembled/strategy';
import {HABIT_SOURCE} from '../../assembled/habit';
import {PERFORMANCE_SETTING,PERFORMANCE} from '../../assembled/performance';
import {dataItems,dataKey as key,dataUnsigned as uint,dataText} from '../../campaign2/canonicalData';
import {canonicalEncode as enc,list,signed,text,unsigned as u,type CanonicalValue as V} from '../../substrate/canonicalEncoding';

export const schedules={
    before:{notice:8},during:{notice:9},hidden:{notice:0},
    afterAction:{feedback:9},cueNow:{pulse:9},cueLater:{pulse:10}
} as const;
export type Name=keyof typeof schedules;
const rows=(v:V)=>dataItems(v,'list');
const same=(a:V,b:V)=>key(a)===key(b);

export async function situation(name:Name){
    const spec=schedules[name];
    const source=await scene('pulse' in spec?cases.both:cases.offer);
    const {input,target}=source;
    let edits=0;
    const events=rows(decode(input.orderedInputs)).map(v=>{
        const e=[...rows(v)];
        if(e.length!==5)return v;
        const time=e[0];
        if(typeof time==='boolean'||time.kind!=='signed')throw Error('instant');
        const at=Number(time.value);
        if('pulse' in spec&&same(e[2],HABIT_SOURCE)&&at>=9){
            const p=[...rows(e[3])];
            expect(p[2]).toBe(true);
            p[2]=at===spec.pulse;
            e[3]=list(p);edits++;
        }
        if('notice' in spec&&same(e[2],DISPLAY)&&at===8){
            const p=rows(e[3]);
            e[3]=list([p[0],list(rows(p[1]).map(row=>{
                const a=rows(row);
                if(!same(a[0],target)||uint(a[1])!==0n)return row;
                expect(a.slice(2)).toEqual([u(3),true,u(8),u(101),true]);
                edits++;
                return notice(target,spec.notice===8);
            }))]);
        }
        return list(e);
    });
    if('notice' in spec){
        expect(edits).toBe(1);
        // Same receipt on both displays. At most one perception.
        const p=list([text(STRATEGY),list([notice(target,spec.notice===9)])]);
        events.push(list([signed(9),u(30),DISPLAY,p,list([])]));
    }else if('feedback' in spec){
        // A result of the real attempt at 9. Never replay the action at 7.
        const p=list([text(PERFORMANCE),list([list([target,true,u(1)])])]);
        events.push(list([signed(spec.feedback),u(30),PERFORMANCE_SETTING,p,list([])]));
    }else expect(edits).toBe(5);
    return {...source,input:{...input,orderedInputs:enc(list(events))}};
}
function notice(task:V,visible:boolean){
    return list([task,u(0),u(3),false,u(8),u(101),visible]);
}

// Read the plan's own source, separately from observations delivered
// later in the same settled instant. No state lookup from a later tick.
export function timing(outputs:Uint8Array,offset:number,target:V){
    const delta=rows(decode(outputs)).slice(offset);
    const reports=(tag:string)=>delta.filter(v=>typeof v==='object'&&v.kind==='list'&&v.items.length&&
        same(v.items[0],text(tag))).map(rows);
    const seen=reports(STRATEGY_OBS).filter(x=>same(x[3],target)&&uint(x[4])===0n)
        .map(x=>({received:Number(uint(x[2])),receipt:Number(uint(x[5])),available:x[6]===true,
            issued:Number(uint(x[7])),source:key(x[1])}));
    const plans=reports(STRATEGY_EVAL);
    if(!plans.length)return {seen,plan:null};
    const row=rows(plans[0][3]).map(rows).find(x=>same(x[0],target))!;
    const known=rows(rows(row[2])[0]),audit=rows(row[3]),journal=rows(audit[7]);
    const feedback=journal.length?rows(journal[1]).map(v=>{
        const x=rows(v);
        return {at:Number(uint(x[2])),success:x[6]===true};
    }):[];
    return {seen,plan:{knowledge:dataText(known[0]),source:key(known[1]),feedback}};
}
