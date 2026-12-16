import {it,expect} from 'vitest';
// @ts-expect-error S6 control bytes.
import {inflateSync} from 'node:zlib';
// @ts-expect-error S6 control bytes.
import {Buffer} from 'node:buffer';
import {read,receipt,hash} from './fixtures/researchReceipt';
import {OBSERVED_OBS,HABIT,habitObservation,informedExpectation,INFORMED_REWARD} from '../assembled/habit';
import {actionRewardCandidates,actionRewardRaw,rewardMotive} from '../assembled/actionReward';
import {compileReward,REWARD_INFORMATION} from '../assembled/rewardExperience';
import {receivingRecord as rec,decodeCognitive as decode} from '../assembled/codecs';
import {dataField as f,dataItems,dataUnsigned as uint,dataKey as key} from '../campaign2/canonicalData';
import {readQ} from '../campaign2/cognitiveMath';
import {canonicalEncode as enc,list,unsigned as u,text,typedIdentifier as id,record,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {ExactRational as Q,roundEven} from '../substrate/exactMath';
import type {StatePath} from '../substrate/state';

const rows=(v:V)=>dataItems(v,'list');
const fraction=(x:Q)=>x.numerator+'/'+x.denominator;
type Cue=boolean|null;
type Fact=[number,Cue,boolean];
const sample=([amount,cue,performed]:Fact,i:number)=>list([text(OBSERVED_OBS),id(1164,u(i+1)),u(i+1),
    list(cue===null?[]:[cue]),performed,amount>0,u(amount)]);
const facts:Record<string,Fact[]>={
    practiced:[[1,true,true],[0,true,false]],
    told:[[1,true,false],[0,true,false]],
    other:[[1,false,true],[0,true,false]],
    reversal:[[1,true,true],[0,true,true]],
    positive:[[800,true,true],[0,true,false]],
    report:[[800,true,false],[0,true,false]],
    uncued:[[1,null,true],[0,true,false]],
    ceiling:Array.from({length:16},(_,i)=>[i?0:1,true,true])
};

// One admitted archive. No per-cue mutation, cached total, bit or mean.
// General access still needs the cue answer when the forecast is positive.
function query(xs:V[],cue:Cue,practice:boolean,general:boolean,known:boolean){
    let total=0n,visits=0;
    for(const row of xs)total+=uint(rows(row)[6]);
    const positive=2n*total>BigInt(xs.length);
    let hit=false;
    if(!practice && cue!==null && (!positive||general)){
        for(let i=xs.length-1;i>=0;i--){
            visits++;
            const a=rows(xs[i]);
            if(a[4]===true&&rows(a[3])[0]===cue){hit=a[5]===true;break;}
        }
    }
    const eligible=practice||cue!==null&&(positive||hit);
    return {total,eligible,admitted:known&&eligible,visits,positive};
}
function disclose(xs:V[],cue:Cue,total:bigint){
    const practices:V[]=[],ids:V[]=[];
    let numerator=0n,scale=1n;
    for(const row of xs){
        const a=habitObservation(row,100n,'informed'),c=rows(a[3]);
        ids.push(a[1]);
        if(a[4]!==true||!c.length)continue;
        practices.push(row);
        if(c[0]===cue){if(a[5]===true)numerator+=scale;scale*=2n;}
    }
    const last=rows(xs.at(-1)!),mean=roundEven(total,BigInt(xs.length));
    const belief=list([text(INFORMED_REWARD),last[5],last[1],last[2],list([u(mean)]),list(ids),list(xs)]);
    return {belief,journal:practices.length?list([text(HABIT),list(practices)]):list([]),h:Q.of(numerator,scale),mean};
}

function setup(){
    const point=read('S6').runs[1].points.at(-1),bytes=new Uint8Array(inflateSync(Buffer.from(point.save,'base64')));
    expect(hash(bytes)).toBe(point.digest);
    const os=rows(f(rec(decode(bytes),132n),12n));
    const d=os.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n).at(-1)!;
    const raw=rec(f(rec(f(rec(d,409n),3n),408n),2n),403n),options=f(raw,2n);
    const signal=rec(rows(rows(f(raw,6n))[0])[2],402n),src=rec(f(signal,1n),401n);
    const task=f(src,2n),candidate=rec(f(src,1n),395n),actor=f(candidate,1n),action=f(candidate,2n);
    const demand=rewardMotive(options,task);
    expect(demand.numerator).toBeGreaterThan(0n);
    const declaration=compileReward(list([text(REWARD_INFORMATION),list([action]),task,u(0),u(1000),u(500),u(1),
        id(1000,text('observer/reward-report'))]),true,true,true);
    const routes=[{task,plans:[{actionId:action,instructionId:id(1027,text('definition/task-instruction-one'))}]}];
    return {actor,action,task,raw,options,declaration,routes,demand,source:point.digest};
}
function compare(s:ReturnType<typeof setup>,xs:V[],cue:Cue,practice=false,general=false,known=true){
    const {actor,action,task,raw,options,declaration:d,routes,demand}=s;
    const history=xs.filter(x=>rows(x)[4]===true&&rows(rows(x)[3]).length===1);
    const journal=history.length?list([text(HABIT),list(history)]):undefined,belief=informedExpectation(xs);
    function access(path:StatePath){
        if(![821n,823n].includes(path.rootStateTypeId))throw Error('unexpected access');
        const value=path.rootStateTypeId===821n?journal:belief;
        return {value,record:{accessorId:id(1025,text('accessor/reward')),path,presence:value!==undefined,value,derivedSources:[]}};
    }
    const marker=list([]),planner=list([marker,marker,marker,list([list([task,marker,
        list([list([text(known?'KnownAvailable':'Unknown')])])])])]);
    const reading=cue===null?undefined:list([marker,marker,marker,list([cue])]);
    const current={practice,practiceAction:practice?action:undefined};
    const offer=actionRewardCandidates(actor,d,routes,access,options,planner,reading,current,20n,100n,general);
    const report=rows(rows(rows(offer.report)[4])[0]);
    const cut=query(xs,cue,practice,general,known),detail=disclose(xs,cue,cut.total);
    expect([key(detail.belief),key(detail.journal),fraction(detail.h),known,cut.eligible,cut.admitted])
        .toEqual([key(report[1]),key(report[2]),fraction(readQ(report[3])),...report.slice(4)]);
    const input=record(raw.schema,new Map(raw.fields).set(2n,offer.output));
    const result=actionRewardRaw(actor,d,access,input,current,20n,100n);
    const reason=rows(rows(rows(result.report)[3])[0]);
    const strength=demand.multiply(practice?Q.of(1n):Q.of(detail.mean,1000n));
    expect([reason[1],fraction(readQ(reason[5]))]).toEqual([cut.admitted,fraction(strength)]);
    return {mean:Number(detail.mean),strength:fraction(detail.h),admitted:cut.admitted,signal:cut.admitted?fraction(strength):null,
        visits:cut.visits,total:Number(cut.total),support:hash(enc(detail.belief))};
}
function trial(){
    const s=setup(),outcomes:Record<string,ReturnType<typeof compare>>={};
    let reads=0,reverse=0,rowsRead=0,restores=0,skips=0;
    for(const [name,history] of Object.entries(facts)){
        const xs=history.map(sample);
        for(const cue of [true,false,null])for(const general of [false,true])for(const [practice,known] of [[false,true],[false,false],[true,true]]){
            const answer=compare(s,xs,cue,practice,general,known);
            if(cue===true&&!general&&!practice&&known)outcomes[name]=answer;
            reads++;reverse+=answer.visits;rowsRead+=xs.length;if(!answer.visits)skips++;
        }
        const prefix=rows(decode(enc(list(xs.slice(0,-1)))));
        expect(compare(s,[...prefix,xs.at(-1)!],true)).toEqual(outcomes[name]);restores++;
    }
    return {version:'informed-archive/1',decoder:'cue-report/1',source:s.source,reads,reverse,rowsRead,skips,restores,outcomes};
}
it('R4 shared evidence preserves independent forecast and access',async()=>{
    const data:{result?:ReturnType<typeof trial>}={};
    await receipt('R4',['src/test/characterSharedPractice.test.ts','src/assembled/habit.ts','src/assembled/actionReward.ts'],
        data,async()=>{data.result=trial();},r=>{
            const x=r.result!.outcomes;
            expect([x.practiced,x.told,x.other,x.reversal].map(o=>[o.mean,o.admitted])).toEqual([[0,true],[0,false],[0,false],[0,false]]);
            expect(x.positive.signal).toBe(x.report.signal);
            expect(x.positive.strength).not.toBe(x.report.strength);
            expect(x.ceiling.strength).toBe('1/65536');
            expect(r.result!.reads).toBe(144);
        });
});
