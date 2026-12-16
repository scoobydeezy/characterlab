import {expect,it} from 'vitest';
import {receipt,read,digest} from './fixtures/researchReceipt';
import {pair} from './fixtures/sleepPair';
import {sleepValue,sleepElapsed,sleepRecover,sleepAnchor,motorAssessment,readiness,
    type SleepDeclaration as Law} from '../assembled/sleepControl';
import {canonicalEncode as enc,list,text,unsigned,signed,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {decodeCognitive} from '../assembled/codecs';
import {hash} from './fixtures/researchReceipt';

type Input=readonly (number|undefined)[];
// For validated integer inputs. At exactly k + 1/2, ties go to the even neighbor.
const limit=(k:number)=>2*k+1-(k&1);
const half=(n:number)=>(n>>1)+Number(n%4===3);
function gate(v:Input,d:Law,load?:number){
    const known=load!==undefined && v.every(x=>x!==undefined);
    if(!known)return {known,allowed:!d.enabled};
    const k=1000-load-d.threshold;
    return {known,allowed:!d.enabled||!d.threshold||k>=0&&v[0]!+v[1]!+v[2]!+Math.abs(v[3]!-500)<=limit(k)};
}
function report(v:Input,d:Law,load?:number){
    const decision=gate(v,d,load);
    if(!decision.known)return {...decision,capacity:undefined,quant:[]};
    const n=v[0]!+v[1]!+v[2]!+Math.abs(v[3]!-500),p=half(n);
    return {...decision,capacity:Math.max(0,1000-load!-p),quant:[list([text('ties-even'),signed(n),unsigned(2),signed(p)])]};
}
// Read the actual anchor only in the physical branch. Skip a full body projection.
function motor(value:V,at:bigint,d:Law){
    const p=sleepAnchor(value),c=d.motorCompetence!;
    if(!d.intoxication||c===undefined||p.at>at||at>1000000n)throw Error('motor domain');
    const burden=Math.max(0,p.burden-Number(at-p.at)*d.clearance);
    return {allowed:c>0&&burden<=limit(c-1),decode:()=>({burden,challenge:half(burden),competence:c})};
}
function compare(v:Input,d:Law,l?:number){
    const full=readiness(v,d,l),out=report(v,d,l);
    if(full.known!==out.known||full.allowed!==out.allowed||full.capacity!==out.capacity||
        hash(enc(list(full.quant)))!==hash(enc(list(out.quant))))throw Error('readiness '+JSON.stringify([v,d,l]));
    return [out.capacity??null,out.allowed];
}
function testMotor(x:V,t:bigint,d:Law){
    const expected=motorAssessment(x,t,d),cut=motor(x,t,d);
    if(expected.allowed!==cut.allowed||expected.burden!==cut.decode().burden||
        expected.challenge!==cut.decode().challenge||expected.competence!==cut.decode().competence)throw Error('execution disagreement');
    return expected;
}
async function compareAll(){
    const {law}=await pair(1);
    const s1=read('S1'),s2=read('S2');
    const linked=[0,1].map(i=>{
        const at=(x:{at:number})=>x.at===9;
        const view=s1.runs[i].points.find(at).body;
        const control=view.controls[0],v=view.samples[0];
        const known=compare(v,law,control.load);
        expect(known).toEqual([control.capacity,control.allowed]);
        const p=s2.runs[i].points.find((x:{at:number})=>x.at===10).body;
        expect(p.samples).toEqual([]);
        const noSample=compare(Array(4).fill(undefined),law,p.controls[0].load);
        const a=p.anchor,x=sleepValue(BigInt(a.at),a.debt,a.phase,a.burden,a.arousal);
        const physical=testMotor(x,10n,law);
        expect(physical).toEqual(p.motors[0]);
        return {v,known,noSample,physical};
    });
    let reads=0,executions=0;
    // Every attainable sum. Check the inclusive threshold and its nearest neighbors.
    for(let n=0;n<=3500;n++){
        const v=[0,1000,2000,3000].map(k=>Math.min(k===3000?500:1000,Math.max(0,n-k)));
        v[3]+=500;
        const cap=readiness(v,law,0).capacity!;
        for(const threshold of new Set([0,1,cap,Math.min(1000,cap+1),1000])){
            compare(v,{...law,threshold},0);reads++;
        }
    }
    for(const t of [0,1,799,800,1000])for(const l of [0,1,200,1000,undefined])
        for(const enabled of [true,false])for(const gap of [-1,0,1,2,3]){
            compare([200,0,100,600].map((x,i)=>i===gap?undefined:x),{...law,enabled,threshold:t},l);reads++;
        }
    for(let n=0;n<=1000;n++){
        const x=sleepValue(0n,0,8,n),m=motorAssessment(x,0n,law).challenge;
        for(const motorCompetence of new Set([0,1,m,m+1,1000])){
            testMotor(x,0n,{...law,motorCompetence});executions++;
        }
    }
    const splits=[];
    for(const clearance of [0,50,100,1000])for(const motorCompetence of [299,300,301]){
        const d={...law,clearance,motorCompetence};
        const x=sleepValue(1n,800,23,898,300);
        const saved=decodeCognitive(enc(sleepElapsed(x,3n,d)));
        const uninterrupted=testMotor(x,4n,d);
        expect(testMotor(saved,4n,d)).toEqual(uninterrupted);
        const disturbed=testMotor(sleepRecover(saved,false,d,1),4n,d);
        splits.push({clearance,motorCompetence,uninterrupted,disturbed});
        executions+=3;
    }
    const profiles=[20,40].flatMap(accumulation=>[100,300].map(recovery=>{
        const d={...law,accumulation,recovery};
        const x=sleepValue(0n,600,8,0,500);
        const wake=sleepAnchor(sleepRecover(sleepElapsed(x,4n,d),true,d));
        const v=[wake.debt,0,0,wake.arousal];
        return {accumulation,recovery,debt:wake.debt,answers:[700,750,800].map(threshold=>compare(v,{...d,threshold},0))};
    }));
    return {version:'integer-gates/1',decoder:'disclosed-score/1',controls:[digest(s1),digest(s2)],law,
        linked,reads:reads+profiles.length*3+4,executions:executions+2,splits,profiles};
}
it('R3 gates preserve the perceived and actual decision boundaries',async()=>{
    type Result=Awaited<ReturnType<typeof compareAll>>;
    const data:{result?:Result}={};
    await receipt('R3',['src/test/characterReadinessGates.test.ts','src/assembled/sleepControl.ts','src/test/fixtures/sleepPair.ts'],
        data,async()=>{data.result=await compareAll();},r=>{
            const a=r.result!;
            expect(a.linked.map(x=>x.known)).toEqual([[850,true],[750,false]]);
            expect(a.linked.map(x=>x.noSample)).toEqual([[null,false],[null,false]]);
            expect(a.linked.map(x=>x.physical.allowed)).toEqual([true,false]);
            expect(a.splits.some(s=>s.uninterrupted.allowed!==s.disturbed.allowed)).toBe(true);
            expect(new Set(a.profiles.map(x=>x.debt)).size).toBe(4);
            expect(a.reads).toBeGreaterThan(10000);
            expect(a.executions).toBeGreaterThan(3900);
            expect(a.controls).toEqual([digest(read('S1')),digest(read('S2'))]);
        });
},90000);
