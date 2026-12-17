// R20. Vary only consequence sensing during instructed practice.
// Preserve dose, current sensing, actions, load and comparison keys.
import {expect} from 'vitest';
import {REWARD_SOURCE,rewardAnchor} from '../../assembled/rewardExperience';
import {CONTROL_VIEW} from '../../assembled/control';
import {ACTION_BODY} from '../../assembled/actionBody';
import {decodeCognitive as decode,receivingRecord as rec} from '../../assembled/codecs';
import {restoreAuthoritativeState} from '../../substrate/state';
import {canonicalEncode as enc,list,signed,text,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {dataItems,dataKey as key,dataField as f,dataText,dataUnsigned as u} from '../../campaign2/canonicalData';
import {readQ} from '../../campaign2/cognitiveMath';
import {hash} from './researchReceipt';
import {loadBreadthArm,readBreadthManifest} from '../../ui/breadthRunner';
import manifest from '../../ui/breadth.json';

const masks={recent:[-1000,-1000,-1000,0],early:[0,-1000,-1000,-1000],
    none:[-1000,-1000,-1000,-1000],high:[0,0,0,0]};
export type Experience=keyof typeof masks;
const rows=(x:V)=>dataItems(x,'list');
const ratio=(x:V)=>{const q=readQ(x);return q.numerator+'/'+q.denominator;};
const cases=readBreadthManifest(manifest);
export async function situation(arm:number,experience:Experience){
    const c=cases.cases.find(x=>x.id==='relapse')!;
    const {source,input}=await loadBreadthArm(cases,c,arm);
    const changed:number[]=[];
    const events=rows(decode(input.orderedInputs)).map(event=>{
        const a=[...rows(event)];
        if(a.length!==5||key(a[2])!==key(REWARD_SOURCE))return event;
        const time=a[0];
        if(typeof time==='boolean'||time.kind!=='signed')throw Error('time');
        const at=Number(time.value);
        if(at<4||at>7)return event;
        const payload=[...rows(a[3])],bias=rows(payload[2]);
        expect(bias).toEqual([signed(0),signed(masks.recent[at-4])]);
        changed.push(at);
        payload[2]=list([bias[0],signed(masks[experience][at-4])]);
        a[3]=list(payload);
        return list(a);
    });
    expect(changed.sort()).toEqual([4,5,6,7]);
    const orderedInputs=enc(list(events));
    if(experience==='recent')expect(hash(orderedInputs)).toBe(hash(input.orderedInputs));
    return {source,input:{...input,orderedInputs}};
}

export function physical(state:Uint8Array){
    const actual=restoreAuthoritativeState(decode(state)).entries()
        .filter(e=>e.path.rootStateTypeId===455n&&e.path.fieldId===4n);
    expect(actual).toHaveLength(1);
    return rewardAnchor(actual[0].value).level;
}
export function contest(outputs:Uint8Array,at:number){
    const os=[...rows(decode(outputs))].reverse();
    function report(name:string){
        const v=os.find(o=>typeof o==='object'&&o.kind==='list'&&o.items.length&&key(o.items[0])===key(text(name)));
        if(!v)throw Error('missing report '+name);
        return rows(v);
    }
    const candidates=report('assembled-action-reward/candidates'),cv=report(CONTROL_VIEW);
    const row=rows(rows(candidates[4])[0]),belief=rows(row[1]),effect=report(ACTION_BODY);
    const decision=rec(os.find(v=>typeof v==='object'&&v.kind==='record'&&v.schema.typeId===409n)!,409n);
    expect([Number(u(candidates[1])),key(f(decision,2n))]).toEqual([at,key(signed(at))]);
    expect(Number(u(cv[1]))).toBe(at);
    const raw=rec(f(rec(f(decision,3n),408n),2n),403n),choice=rec(f(rec(f(decision,4n),419n),2n),420n);
    const target=(v:V)=>key(f(rec(v,395n),2n))===key(row[0]);
    const options=rows(f(choice,2n)).map(v=>rec(v,421n));
    const i=options.find(v=>target(f(v,1n)));
    const signals=[...rows(f(raw,6n)),...rows(f(raw,7n))].map(v=>{
        const a=rows(v),s=rec(a[2],402n),origin=rec(f(s,1n),401n);
        return {label:dataText(a[0]),target:target(f(origin,1n)),role:Number(u(f(origin,3n))),strength:ratio(f(s,2n))};
    });
    const selected=f(choice,1n);
    expect(key(f(rec(selected,395n),2n))).toBe(key(effect[3]));
    const samples=rows(belief[6]).map(v=>Number(u(rows(v)[6])));
    return {at,samples,support:rows(belief[5]).map(x=>hash(enc(x))),mean:Number(u(rows(belief[4])[0])),
        habit:ratio(row[3]),demand:ratio(candidates[2]),known:row[4]===true,eligible:row[5]===true,offered:row[6]===true,
        goal:cv[2]===true,maintained:cv[3]===true,inhibited:cv[9]===true,spare:Number(u(cv[8])),
        available:!!i,signals,mode:Number(u(f(choice,8n))),faces:rows(f(choice,9n)).length,
        odds:i?ratio(f(i,2n)):'0/1',took:target(selected),effect:dataText(effect[5])};
}
