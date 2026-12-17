// R15. R4's admitted one-task profile. Compare an offer the character
// has noticed with the same route hidden, unavailable or differently valued.
import {expect} from 'vitest';
// @ts-expect-error Native control bytes.
import {inflateSync} from 'node:zlib';
import {hash,read,digest} from './researchReceipt';
import {OBSERVED_OBS,HABIT,informedExpectation} from '../../assembled/habit';
import {actionRewardCandidates,actionRewardRaw,rewardMotive} from '../../assembled/actionReward';
import {compileReward,REWARD_INFORMATION} from '../../assembled/rewardExperience';
import {receivingRecord as rec,decodeCognitive} from '../../assembled/codecs';
import {dataField as f,dataItems,dataKey as key} from '../../campaign2/canonicalData';
import {ONE,readQ} from '../../campaign2/cognitiveMath';
import {list,unsigned as u,text,typedIdentifier as id,record,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {ExactRational as Q,roundEven} from '../../substrate/exactMath';
import type {StatePath} from '../../substrate/state';
const rows=(x:V)=>dataItems(x,'list');
const ratio=(q:Q)=>q.numerator+'/'+q.denominator;
export function rewards(){
    const old=read('R4').data;
    expect(digest(old)).toBe('ac7b056384d014cace6bdc5056d3023673523565d1636f0d04fd60658eb1acb1');
    const point=read('S6').runs[1].points.at(-1);
    const bytes=new Uint8Array(inflateSync(Uint8Array.from(atob(point.save),c=>c.charCodeAt(0))));
    expect(hash(bytes)).toBe(old.result.source);
    const os=rows(f(rec(decodeCognitive(bytes),132n),12n));
    const decision=os.filter(v=>typeof v==='object'&&v.kind==='record'&&v.schema.typeId===409n).at(-1)!;
    const raw=rec(f(rec(f(rec(decision,409n),3n),408n),2n),403n),options=f(raw,2n);
    const src=rec(f(rec(rows(rows(f(raw,6n))[0])[2],402n),1n),401n);
    const task=f(src,2n),candidate=rec(f(src,1n),395n),actor=f(candidate,1n),action=f(candidate,2n);
    expect(rewardMotive(options,task).equals(ONE)).toBe(true);
    const d=compileReward(list([text(REWARD_INFORMATION),list([action]),task,u(0),u(1000),u(500),u(1),
        id(1000,text('observer/reward-report'))]),true,true,true);
    const routes=[{task,plans:[{actionId:action,instructionId:id(1027,text('definition/task-instruction-one'))}]}];
    const results=[];
    for(const amount of [0,1,200,800])for(const performed of [false,true])for(const known of [false,true])
        for(const visible of [false,true])for(const correction of [false,true]){
            const samples=[amount,...correction?[0]:[]].map((gain,i)=>list([text(OBSERVED_OBS),
                id(1164,u(i+1)),u(i+1),list([true]),i===0&&performed,gain>0,u(gain)]));
            const belief=informedExpectation(samples);
            const journal=performed?list([text(HABIT),list([samples[0]])]):undefined;
            function access(path:StatePath){
                if(![821n,823n].includes(path.rootStateTypeId))throw Error('unexpected read');
                const value=path.rootStateTypeId===821n?journal:belief;
                return {value,record:{accessorId:id(1025,text('accessor/reward')),path,presence:!!value,value,derivedSources:[]}};
            }
            const m=list([]),planner=list([m,m,m,list([list([task,m,list([list([text(known?'KnownAvailable':'Unknown')])])])])]);
            const reading=visible?list([m,m,m,list([true])]):undefined;
            const current={practice:false};
            const offer=actionRewardCandidates(actor,d,routes,access,options,planner,reading,current,20n,100n);
            const report=rows(rows(rows(offer.report)[4])[0]);
            const input=record(raw.schema,new Map(raw.fields).set(2n,offer.output));
            const rawResult=actionRewardRaw(actor,d,access,input,current,20n,100n);
            const reason=rows(rows(rows(rawResult.report)[3])[0]);
            const mean=roundEven(BigInt(amount),BigInt(samples.length));
            const eligible=visible&&(mean>0n||performed&&amount>0);
            const admitted=known&&eligible;
            const support=rows(rows(belief)[5]).map(key);
            expect(support).toEqual(samples.map(s=>key(rows(s)[1])));
            expect([report[5],report[6],reason[1],ratio(readQ(reason[5]))]).toEqual([
                eligible,admitted,admitted,ratio(Q.of(mean,1000n))]);
            const strength=ratio(readQ(report[3])),signal=admitted?ratio(readQ(reason[5])):null;
            if(visible&&known&&correction&&(amount===1||amount===800)){
                const prior=old.result.outcomes[amount===1?performed?'practiced':'told':performed?'positive':'report'];
                expect([strength,signal]).toEqual([prior.strength,prior.signal]);
            }
            results.push({amount,performed,known,visible,correction,strength,signal,support});
        }
    return results;
}
