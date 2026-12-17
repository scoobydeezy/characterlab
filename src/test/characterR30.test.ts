import {expect,it} from 'vitest';
import {receipt,hash,read} from './fixtures/researchReceipt';
import {FORMATION,LEARNING_PROFILE,compileFormation,appendFormation,formDisposition,formationSignals,
    type LearningProfile} from '../assembled/formation';
import {disusedPractice,disusedSkill} from '../assembled/skill';
import {updateExpectation} from '../assembled/performanceExpectation';
import {cognitiveRecord as r,decodeCognitive,receivingRecord as rec} from '../assembled/codecs';
import {qValue,readQ,choiceAlignment,ONE,ZERO} from '../campaign2/cognitiveMath';
import {dataKey as key,dataItems,dataField as f} from '../campaign2/canonicalData';
import {list,map,set,unsigned as u,text,typedIdentifier as id,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {ExactRational as Q} from '../substrate/exactMath';
// @ts-expect-error Pinned component input.
import {inflateSync} from 'node:zlib';

const q=(n:number,d=1)=>Q.of(BigInt(n),BigInt(d));
const scalar=(x:Q)=>x.numerator+'/'+x.denominator;
const items=(v:V)=>dataItems(v,'list');
const axes=['practiceRate','expectationRate','formationRate','interferenceLoss','disuseInterval','disuseRetention'] as const;
function profile(bits:number){
    const a=(i:number,lo:number,hi:number)=>bits&(1<<i)?hi:lo;
    return compileFormation(list([text(LEARNING_PROFILE),list([text(FORMATION)]),list([
        qValue(q(a(0,2,3),8)),qValue(q(a(1,1,2),8)),qValue(q(a(2,1,2),8)),
        qValue(q(a(3,1,2),32)),u(a(4,2,4)),qValue(q(a(5,2,3),4))])]),true)!;
}
type Fact={source:V;time:bigint;input:Q;phase:number};
type Standing={facts:Fact[];p:Q};
const start=():Standing=>({facts:[],p:ZERO});
// Only current standing is hot. No persistent gain, event delta,
// option contribution or fixed character label.
function qualify(s:Standing,e:Fact,l:LearningProfile){
    s.p=formDisposition(s.p,e.input,e.phase,l.formationRate).after;
    s.facts.push(e);
}
function restore(facts:Fact[],l:LearningProfile){
    let p=ZERO;
    const rows=facts.map(e=>{
        const step=formDisposition(p,e.input,e.phase,l.formationRate);
        p=step.after;
        return list([e.source,u(e.time),qValue(e.input),u(e.phase),qValue(step.gain),qValue(step.delta)]);
    });
    return {p,history:rows.length?list([text(FORMATION),list(rows),qValue(p)]):undefined};
}
function packet(){
    const point=read('S6').runs[1].points.at(-1);
    const bytes=new Uint8Array(inflateSync(Uint8Array.from(atob(point.save),c=>c.charCodeAt(0))));
    expect(hash(bytes)).toBe(read('R4').data.result.source);
    const outputs=items(f(rec(decodeCognitive(bytes),132n),12n));
    const decision=outputs.filter(v=>typeof v==='object'&&v.kind==='record'&&v.schema.typeId===409n).at(-1)!;
    const raw=rec(f(rec(f(rec(decision,409n),3n),408n),2n),403n);
    const header=rec(f(raw,2n),398n),option=rec(items(f(header,3n))[0],397n),first=f(option,1n);
    const second=r(395,[f(rec(first,395n),1n),id(1027,text('test/other-action'))]);
    const offered=r(398,[f(header,1n),f(header,2n),list([option,r(397,[second,f(option,2n)])])]);
    return (alignment:Q)=>{
        const meaning=map([[first,qValue(alignment)],[second,qValue(ZERO)]]);
        return {raw:r(403,[f(raw,1n),offered,set([]),meaning]),options:[first,second],
            meanings:new Map([[key(first),alignment],[key(second),ZERO]])};
    };
}
function formation(make:ReturnType<typeof packet>,l:LearningProfile){
    const s=start(),timeline:string[]=[],strengths:string[]=[];
    let native:V|undefined;
    const history:[[number,Q],...[number,Q][]]=[[0,ONE],[0,ONE],[1,q(-1,2)],[3,q(-1)],[4,q(1,2)]];
    for(const [index,[phase,input]] of history.entries()){
        const time=BigInt(index+1),source=id(1138,u(time));
        native=appendFormation(native,source,time,input,phase,100n,l.formationRate).value;
        qualify(s,{source,time,input,phase},l);
        const recovered=restore(s.facts,l);
        expect(key(recovered.history!)).toBe(key(native));
        expect(s.p).toEqual(recovered.p);
        timeline.push(scalar(s.p));
        for(const sign of [ONE,ZERO,q(-1)]){
            const {raw,options,meanings}=make(sign);
            const control=formationSignals(raw,native,true,100n,l.formationRate);
            const replay=formationSignals(raw,recovered.history,true,100n,l.formationRate);
            expect(key(replay.output)).toBe(key(control.output));
            const directions=options.map(v=>{
                const alignment=choiceAlignment(v,meanings),value=s.p.multiply(alignment);
                strengths.push(scalar(value));
                return list([v,qValue(alignment),qValue(value)]);
            });
            const report=items(control.report);
            expect(key(list(directions))).toBe(key(report[3]));
            expect(key(list(s.facts.map(t=>t.source)))).toBe(key(report[4]));
        }
    }
    return {timeline,strengths};
}
function learn(l:LearningProfile){
    const action=text('procedure');
    const exercise=disusedPractice(undefined,action,1n,100n,4,true,false,l);
    const interference=disusedPractice(exercise.value,action,2n,100n,4,false,true,l);
    const skill=[exercise.after,interference.after,...[3n,5n,9n].map(at=>disusedSkill(interference.value,action,at,100n,l).K)];
    const success=updateExpectation(undefined,true,4,l.expectationRate);
    const setback=updateExpectation(success.mean,false,4,l.expectationRate);
    return {skill:skill.map(scalar),expectation:[success.mean,setback.mean].map(scalar)};
}
it('R30 independent learning under identical experience',async()=>{
    const data={path:'earned-standing/1',axes,profiles:[] as {bits:number;timeline:string[];strengths:string[];
        skill:string[];expectation:string[]}[],edges:[] as number[],outcomes:0};
    await receipt('R30',['src/test/characterR30.test.ts','src/assembled/formation.ts','src/assembled/skill.ts',
        'src/assembled/performanceExpectation.ts','src/campaign3/developmentComponent.ts'],data,async()=>{
        const make=packet();
        for(let bits=0;bits<64;bits++){
            const l=profile(bits);
            data.profiles.push({bits,...formation(make,l),...learn(l)});
        }
        const observation=({strengths,skill,expectation}:typeof data.profiles[number])=>JSON.stringify([strengths,skill,expectation]);
        data.outcomes=new Set(data.profiles.map(observation)).size;
        data.edges=axes.map((_,i)=>data.profiles.filter((p,j)=>!(j&(1<<i))&&
            observation(p)!==observation(data.profiles[j|(1<<i)])).length);
        expect(data.edges).toEqual(axes.map(()=>32));
        expect(data.outcomes).toBe(64);
    },x=>{
        expect(x.edges).toEqual(axes.map(()=>32));
        expect(x.outcomes).toBe(64);
        expect(x.profiles.every(p=>p.timeline[0]===p.timeline[1]&&p.timeline[0]==='1/2')).toBe(true);
    });
},90000);
