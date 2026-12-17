// R23. Existing ordered stimuli only. Both goals can use the
// practiced action. The performance setting addresses the second goal.
import {expect} from 'vitest';
import {situation,type Experience} from './temptation';
import {decodeCognitive as decode,receivingRecord as rec} from '../../assembled/codecs';
import {PERFORMANCE_SETTING,PERFORMANCE} from '../../assembled/performance';
import {DISPLAY} from '../../assembled/strategy';
import {CONTROL_SOURCE} from '../../assembled/control';
import {HABIT_SOURCE} from '../../assembled/habit';
import {dataItems,dataKey as key,dataField as f,dataUnsigned as uint} from '../../campaign2/canonicalData';
import {canonicalEncode as enc,list,signed,text,unsigned as u,type CanonicalValue as V} from '../../substrate/canonicalEncoding';

const rows=(v:V)=>dataItems(v,'list');
const same=(a:V,b:V)=>key(a)===key(b);
export type Setting={cue:boolean;feedback:'missing'|'failure'|'success';experience:Experience;load:boolean};
const both:Setting={cue:true,feedback:'failure',experience:'recent',load:true};
export const cases={
    both,neither:{...both,feedback:'missing',cue:false},offer:{...both,feedback:'missing'},
    setback:{...both,cue:false},early:{...both,experience:'early'},high:{...both,experience:'high'},
    held:{...both,load:false},success:{...both,feedback:'success'}
} satisfies Record<string,Setting>;
export type Name=keyof typeof cases;

export async function scene(config:Setting){
    const {source,input}=await situation(0,config.experience);
    const slots=rows(decode(source.registry)),target=rows(slots[56])[2],reward=rows(slots[57])[2];
    expect(same(target,reward)).toBe(false);
    const changes={route:0,load:0,cue:0};
    const events=rows(decode(input.orderedInputs)).map(v=>{
        const a=[...rows(v)];
        if(a.length!==5)return v;
        const t=a[0];
        if(typeof t==='boolean'||t.kind!=='signed')throw Error('event time');
        const at=Number(t.value);
        if(same(a[2],PERFORMANCE_SETTING))throw Error('unexpected prior report');
        if(same(a[2],DISPLAY)&&at===3){
            const p=rows(a[3]);
            a[3]=list([p[0],list(rows(p[1]).map(item=>{
                const r=[...rows(item)];
                if(same(target,r[0])&&uint(r[1])===0n){
                    expect(r[3]).toBe(false);
                    r[3]=true;changes.route++;
                }
                return list(r);
            }))]);
        }else if(same(a[2],CONTROL_SOURCE)&&at===9){
            const p=[...rows(a[3])];
            expect(p[4]).toBe(false);
            p[4]=config.load;changes.load++;a[3]=list(p);
        }else if(same(a[2],HABIT_SOURCE)&&at===9){
            const p=[...rows(a[3])];
            expect(p[2]).toBe(true);
            p[2]=config.cue;changes.cue++;a[3]=list(p);
        }
        return list(a);
    });
    expect(changes).toEqual({route:1,load:1,cue:1});
    for(const at of [4,5,6,7]){
        const visible=at<7||config.feedback!=='missing';
        const success=at<7||config.feedback==='success';
        const report=list([target,visible,u(success?2:1)]);
        events.push(list([signed(at),u(30),PERFORMANCE_SETTING,list([text(PERFORMANCE),list([report])]),list([])]));
    }
    return {source,input:{...input,orderedInputs:enc(list(events))},target,reward,take:rows(rows(slots[57])[1])[0]};
}

// Read only the current output delta. The choice may have multiple
// origins even though there is only one plan per task.
export function origins(outputs:Uint8Array,offset:number,target:V,reward:V,take:V){
    const out=rows(decode(outputs)).slice(offset);
    const decisions=out.filter(v=>typeof v==='object'&&v.kind==='record'&&v.schema.typeId===409n);
    expect(decisions).toHaveLength(1);
    for(const id of [426n,433n])expect(out.filter(v=>typeof v==='object'&&v.kind==='record'&&v.schema.typeId===id)).toHaveLength(1);
    const ctx=rec(f(rec(decisions[0],409n),3n),408n),raw=rec(f(ctx,2n),403n);
    const result=rows(f(rec(f(raw,2n),398n),3n)).map(o=>{
        const option=rec(o,397n);
        const action=f(rec(f(option,1n),395n),2n);
        const tasks=dataItems(f(option,2n),'set').map(v=>f(rec(v,396n),1n));
        return {take:same(action,take),otherGoal:tasks.some(t=>same(t,target)),reward:tasks.some(t=>same(t,reward)),count:tasks.length};
    });
    return result;
}
