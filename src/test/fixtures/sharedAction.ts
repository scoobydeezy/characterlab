// S15. Isolated adapter for one generated phase-80 occurrence at a time.
// Each authenticated options occurrence is immutable across the source chain.
// The codecs reconstitute records, so bind occurrences, not object addresses.
import {expect,vi} from 'vitest';
import * as task from '../../campaign2/cognitiveTransforms';
import * as value from '../../assembled/valueReceiving';
import * as need from '../../assembled/need';
import {cognitiveRecord as r,receivingRecord as rec} from '../../assembled/codecs';
import {cognitiveRecord as base} from '../../campaign2/cognitiveCodecs';
import {dataField as f,dataKey as key,dataItems,dataUnsigned as uint} from '../../campaign2/canonicalData';
import {readQ,qValue,ZERO,ONE,bounded,foldIdentityHistory} from '../../campaign2/cognitiveMath';
import {canonicalEncode as enc,list,set,map,unsigned as u,type CanonicalValue as V,text} from '../../substrate/canonicalEncoding';
import {sha} from './pressureAlternative';

export const version='characterlab/sharedAction/1',decoder='sharedActionDecoder/1';
const originalTask=task.rawSignalOutput,originalMotive=value.valueMotive,originalValue=value.valueRaw;
const originalOffer=need.needCandidates,originalNeed=need.needRaw;
const rows=(v:V)=>dataItems(v,'list'),members=(v:V)=>dataItems(v,'set'),hash=(v:V)=>sha(enc(v));
type TaskArgs=Parameters<typeof originalTask>;
type NeedArgs=Parameters<typeof originalNeed>;
type Plan={motive:V;responses:NeedArgs[1];at:bigint};
type Work={at:number;task:string;value:string;need:string;options:number;origins:number;
    valueOrigins:number;responseTests:number;valueMatches:number;needMatches:number;
    pressure:string;taskOutput:string;valueOutput:string;needOutput:string};

function route(plan:Plan,args:TaskArgs) {
    const [occurrence,input,standing,k]=args;
    if (standing) return;
    const m=rows(plan.motive);
    if (m.length!==9 || key(m[0])!==key(text(value.VALUE_MOTIVE_PROVENANCE)) ||
        uint(rows(m[7])[2])!==plan.at) return;
    const options=rec(input,398n),motives=rec(f(options,2n),394n),concern=rec(f(motives,2n),388n);
    const workspace=rec(f(rec(f(concern,2n),384n),2n),381n),forecast=rec(f(workspace,5n),380n);
    const fold=foldIdentityHistory([],k),empty=base(400,[map([])]);
    const observations=uint(f(forecast,1n))===2n?members(f(rec(f(forecast,2n),361n),2n)):[];
    const basis=base(400,[map(observations.map(o=>[base(399,[u(1),o]),qValue(ONE)]))]);
    const demand=new Map(rows(f(motives,3n)).map(v=>{
        const row=rec(v,393n);
        return [key(f(row,1n)),readQ(f(row,2n))];
    }));
    const response=new Map(rows(f(concern,3n)).map(v=>{
        const row=rec(v,387n),x=rec(f(row,2n),386n);
        return [key(f(row,1n)),uint(f(x,1n))===2n?readQ(f(x,2n)):ZERO];
    }));
    const signals:V[]=[],meaning:[V,V][]=[],direct:V[]=[];
    const wanted=readQ(m[6]).numerator!==0n?key(m[2]):undefined;
    let learned:V|undefined,origins=0,valueOrigins=0,responseTests=0;
    const entries=rows(f(options,3n));
    for (const entry of entries) {
        const o=rec(entry,397n),c=f(o,1n),action=key(f(rec(c,395n),2n));
        const target=action===key(m[2]);
        if (plan.responses.some(p=>{responseTests++;return action===key(p.actionId);})) direct.push(c);
        let pressure=ZERO,linked=false;
        for (const origin of members(f(o,2n))) {
            const t=f(rec(origin,396n),1n),id=key(t);
            origins++;
            if (target&&!linked) {
                valueOrigins++;
                linked=id===key(m[1]);
            }
            const p=demand.get(id)??ZERO,x=response.get(id)??ZERO;
            if (p.numerator) signals.push(base(402,[base(401,[c,t,u(1)]),qValue(p),empty]));
            if (x.numerator) signals.push(base(402,[base(401,[c,t,u(2)]),qValue(x),basis]));
            pressure=pressure.add(p).add(x);
        }
        if (action===wanted&&linked) {
            if (learned) throw Error('Value source multiplicity');
            learned=c;
        }
        meaning.push([c,qValue(bounded(pressure))]);
    }
    const output=base(403,[occurrence,input,set(signals),map(meaning)]);
    const work:Work={at:Number(plan.at),task:version,value:'pending',need:'pending',
        options:entries.length,origins,valueOrigins,responseTests,valueMatches:learned?1:0,
        needMatches:direct.length,pressure:'',taskOutput:hash(output),valueOutput:'',needOutput:''};
    return {plan,occurrence:key(occurrence),offered:key(f(options,1n)),direct,learned,
        result:{output,quantizationOperations:fold.operations},work};
}
type Routed=NonNullable<ReturnType<typeof route>>;
function aligned(j:Routed,input:V) {
    const raw=rec(input,403n),options=rec(f(raw,2n),398n);
    return key(f(raw,1n))===j.occurrence && key(f(options,1n))===j.offered &&
        rows(f(options,3n)).length===j.work.options;
}
function decodeValue(j:Routed,input:V,motive:V) {
    if (j.plan.motive!==motive || !aligned(j,input)) return;
    const v=rec(input,403n),m=rows(motive),signals:V[]=[];
    if (j.learned) {
        const ids=rows(m[8]).map(entry=>rows(rows(entry)[0])[1]);
        const basis=r(400,[map(ids.map(id=>[r(399,[u(3),id],2),qValue(ONE)]))]);
        signals.push(r(402,[r(401,[j.learned,m[1],u(1)]),m[6],basis]));
    }
    return r(403,[f(v,1n),f(v,2n),f(v,3n),f(v,4n),set(signals)],2);
}
function decodeNeed(j:Routed,[input,responses,e,at,t]:NeedArgs) {
    const v=rec(input,403n);
    if (j.plan.responses!==responses || j.plan.at!==at || v.schema.schemaVersion!==3n || !aligned(j,input)) return;
    const a=need.assessment(e,at,t),descriptions:V[]=[];
    j.work.pressure=!a.pressure?'Unavailable':a.pressure.numerator?'Positive':'KnownZero';
    if (a.pressure?.numerator && j.direct.length) {
        const id=f(rec(a.sample,461n),1n);
        const basis=r(400,[map([[r(399,[u(1),r(237,[u(1),id])]),qValue(ONE)]])]);
        for (const c of j.direct) descriptions.push(list([text('bodyPressure'),need.NEED_MOTIVE,
            r(402,[r(401,[c,need.NEED_CRITERION,u(1)],3),qValue(a.pressure),basis])]));
    }
    return r(403,[...Array.from({length:6},(_,i)=>f(v,BigInt(i+1))),list(descriptions)],4);
}

export function installShared() {
    const log:Work[]=[];
    let motive:V|undefined,plan:Plan|undefined,j:Routed|undefined;
    let example:{plan:Plan;args:TaskArgs;need:NeedArgs}|undefined,taskArgs:TaskArgs|undefined;
    vi.spyOn(value,'valueMotive').mockImplementation((...args)=>{
        plan=j=undefined;
        return motive=originalMotive(...args);
    });
    vi.spyOn(need,'needCandidates').mockImplementation((...args)=>{
        const result=originalOffer(...args);
        plan=motive?{motive,responses:args[2],at:args[4]}:undefined;
        motive=undefined;
        return result;
    });
    vi.spyOn(task,'rawSignalOutput').mockImplementation((...args)=>{
        taskArgs=args;
        j=plan?route(plan,args):undefined;
        plan=undefined;
        if (!j) return originalTask(...args);
        log.push(j.work);
        return j.result;
    });
    vi.spyOn(value,'valueRaw').mockImplementation((input,m)=>{
        if (!j) return originalValue(input,m);
        const output=decodeValue(j,input,m);
        j.work.value=output?decoder:'full';
        const result=output??originalValue(input,m);
        j.work.valueOutput=hash(result);
        return result;
    });
    vi.spyOn(need,'needRaw').mockImplementation((...args)=>{
        if (!j) return originalNeed(...args);
        if (j.learned) example={plan:j.plan,args:taskArgs!,need:args};
        const output=decodeNeed(j,args);
        j.work.need=output?decoder:'full';
        const result=output??originalNeed(...args);
        j.work.needOutput=hash(result);
        j=undefined;
        return result;
    });
    return {drain:()=>log.splice(0),example:()=>example};
}

// Detached operands from the linked decision, never fed back into the run.
export function detached({plan,args,need:needArgs}:NonNullable<ReturnType<ReturnType<typeof installShared>['example']>>) {
    const j=route(plan,args)!,options=rec(args[1],398n),entries=rows(f(options,3n));
    const without=(xs:V[])=>base(398,[f(options,1n),f(options,2n),list(xs)]);
    const noOrigin=without(entries.map(v=>base(397,[f(rec(v,397n),1n),set([])])));
    const other:TaskArgs=[...args];
    other[1]=noOrigin;
    const stripped=route(plan,other)!;
    expect(key(stripped.result.output)).toBe(key(originalTask(...other).output));
    expect([!!j.learned,!!stripped.learned]).toEqual([true,false]);
    const changed=decodeValue(stripped,stripped.result.output,plan.motive)!;
    expect(key(changed)).toBe(key(originalValue(stripped.result.output,plan.motive)));
    expect(members(f(rec(changed,403n),5n))).toHaveLength(0);
    const fewer:TaskArgs=[...args];
    fewer[1]=without([]);
    const foreign=originalTask(...fewer).output;
    expect(decodeValue(j,foreign,plan.motive)).toBeUndefined();
    const fallback=originalValue(foreign,plan.motive);
    expect(members(f(rec(fallback,403n),5n))).toHaveLength(0);
    const legacy:TaskArgs=[...args];
    legacy[2]=true;
    expect(route(plan,legacy)).toBeUndefined();
    const unknown:NeedArgs=[...needArgs];
    unknown[2]=undefined;
    const zero=decodeNeed(j,needArgs)!;
    expect(j.work.pressure).toBe('KnownZero');
    expect(key(zero)).toBe(key(originalNeed(...needArgs)));
    const missing=decodeNeed(j,unknown)!;
    expect(j.work.pressure).toBe('Unavailable');
    expect(key(missing)).toBe(key(originalNeed(...unknown)));
    return {wrongOrigin:hash(changed),changedOptions:hash(fallback),standing:'full',
        pressure:['KnownZero','Unavailable'],zero:hash(zero),missing:hash(missing)};
}
