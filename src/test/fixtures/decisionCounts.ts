// S11. Test-only arbitration on authenticated 0.186 operands.
// Reference results, observations and character state never enter this calculation.
import {vi} from 'vitest';
import * as arbitration from '../../assembled/arbitration';
import {cognitiveRecord as r,receivingRecord as rec,randomDrawRecord} from '../../assembled/codecs';
import {createAssembledRandomSession,type StandingDraws} from '../../assembled/random';
import {standingDistribution,ROUNDING_SPAN} from '../../assembled/standingRounding';
import {decisionPresentationView} from '../../assembled/decisionView';
import {absolute,bounded,readQ,qValue,distributionValue,ZERO,ONE} from '../../campaign2/cognitiveMath';
import {dataField as f,dataItems,dataKey as key,dataUnsigned as uint} from '../../campaign2/canonicalData';
import {ExactRational as Q} from '../../substrate/exactMath';
import {canonicalEncode as enc,type CanonicalValue as V,unsigned as u,signed,list,record,
    text,typedIdentifier} from '../../substrate/canonicalEncoding';
import {sha} from './pressureAlternative';

export const version='characterlab/decisionCounts/1',decoder='decisionCountsDecoder/1';
const full=arbitration.arbitrationOutput;
type Args=Parameters<typeof full>;
const rows=(x:V)=>dataItems(x,'list');
const hash=(x:V)=>sha(enc(x));
const scalar=(x:V)=>{
    if (typeof x==='boolean'||x.kind!=='signed') throw Error('Expected signed score');
    return x.value;
};

// Twice the strict wins plus the tied outcomes. Offsets count down from
// the maximum score difference. Each subset enforces one set of die limits.
function chance(max:bigint,widths:bigint[]) {
    const k=widths.length;
    if (k!==2 && k!==3) throw Error('Decision count domain');
    let numerator=0n,positiveTerms=0;
    const terms=1<<k;
    for (let mask=0;mask<terms;mask++) {
        let t=max,sign=1n;
        for (let i=0;i<k;i++) if (mask&(1<<i)) {
            t-=widths[i];
            sign=-sign;
        }
        if (t<0n) continue;
        positiveTerms++;
        const h=k===2?(t+1n)*(t+1n):(t+1n)*(t+2n)*(2n*t+3n)/6n;
        numerator+=sign*h;
    }
    const denominator=widths.reduce((a,b)=>a*b,2n);
    if (numerator<0n||numerator>denominator) throw Error('Invalid face count');
    return {p:Q.of(numerator,denominator),terms,positiveTerms};
}

function operands(context:V) {
    const ctx=rec(context,408n),raw=rec(f(ctx,2n),403n);
    const options=rows(f(rec(f(raw,2n),398n),3n));
    const actions=options.map(o=>f(rec(o,397n),1n));
    return {raw,actions,ns:rows(f(ctx,3n))};
}
function analyze(args:Args) {
    const [,at,context,definition,,limit=2]=args;
    const {raw,actions,ns}=operands(context);
    if (at<=0n||raw.schema.schemaVersion!==4n||actions.length!==2||limit<2||
        key(actions[0])===key(actions[1])||ns.length<2||ns.length>3) return;
    const def=rec(definition,440n),roll=readQ(f(def,1n)),player=readQ(f(def,2n));
    if (roll.compare(ZERO)<=0||roll.compare(ONE)>0||player.compare(ZERO)<0||player.compare(ONE)>0) return;
    const masses=[ZERO,ZERO],widths:bigint[]=[];
    const dice=[];
    let max=0n,entries=0;
    for (const value of ns) {
        const n=rec(value,407n),nk=rec(f(n,1n),404n);
        if (n.schema.schemaVersion!==3n||uint(f(nk,4n))!==1n||uint(f(n,10n))!==0n) return;
        const side=actions.findIndex(c=>key(c)===key(f(nk,1n)));
        if (side<0) return;
        const h=scalar(f(n,5n)),x=scalar(f(n,6n)),c=scalar(f(n,8n)),d=uint(f(n,4n));
        if (scalar(f(n,9n))!==h||![4n,6n,8n,10n,12n].includes(d)) return;
        const low=1n+h+x+c,high=d+h+x+c;
        const support=f(rec(f(n,7n),424n),1n);
        if (typeof support==='boolean'||support.kind!=='map'||support.entries.length!==Number(d)) return;
        let seen=0n;
        for (const [score,weight] of support.entries) {
            const offset=scalar(score)-low;
            if (offset<0n||offset>=d||!readQ(weight).equals(Q.of(1n,d))||(seen&(1n<<offset))) return;
            seen|=1n<<offset;
            entries++;
        }
        max+=side===0?high:-low;
        masses[side]=masses[side].add(absolute(Q.of(low+high,2n)));
        widths.push(d);
        dice.push({side,value,nk,h,x,c,d});
    }
    if (!dice.some(n=>n.side===0)||!dice.some(n=>n.side===1)) return;
    const {p,terms,positiveTerms}=chance(max,widths);
    const odds=[p,ONE.subtract(p)];
    const margin=absolute(odds[0].subtract(odds[1])),contest=ONE.subtract(margin);
    const conflict=masses[0].compare(masses[1])<0?masses[0]:masses[1];
    const stake=bounded(conflict),authorship=contest.multiply(stake);
    const mode=contest.compare(roll)<0?1:authorship.compare(player)>=0?3:2;
    return {actions,dice,odds,metrics:[margin,contest,conflict,stake,authorship],mode,entries,terms,positiveTerms};
}

// Preserve candidate and nucleus order. The analytic count never samples a
// winner. Real rolls use the run's original addressed capability.
async function decodeChoice(args:Args,a:NonNullable<ReturnType<typeof analyze>>) {
    const [root,at,context,,draws]=args;
    const {actions,odds,mode,metrics}=a,transcript:V[]=[];
    const scores=[0n,0n];
    if (mode!==1) for (const die of a.dice) {
        const {side,nk,d,h,x,c}=die, draw=randomDrawRecord(await draws.reason(die.value));
        const face=uint(f(draw,3n))+1n;
        if (face>d||uint(f(draw,4n))!==d) throw Error('Invalid reason draw');
        const score=face+h+x+c;
        scores[side]+=score;
        transcript.push(r(422,[nk,u(d),signed(h),signed(x),draw,u(face),signed(score),
            signed(c),list([]),signed(h)],3));
    }
    const delta=mode===1?odds[0].compare(odds[1]):scores[0]===scores[1]?0:scores[0]>scores[1]?1:-1;
    let chosen=actions[delta<0?1:0],tie=r(423,[u(1)]);
    if (!delta) {
        const leaders=key(actions[0])<key(actions[1])?actions:[actions[1],actions[0]];
        chosen=leaders[0];
        if (mode!==1) {
            const draw=randomDrawRecord(await draws.tie(leaders));
            chosen=leaders[Number(uint(f(draw,3n)))];
            tie=r(423,[u(2),list(leaders),draw,chosen]);
        }
    }
    const result=r(420,[chosen,list(actions.map((v,i)=>r(421,[v,qValue(odds[i])]))),
        ...metrics.map(qValue),u(mode),list(transcript),tie]);
    return r(409,[root,signed(at),context,r(419,[u(3),result])]);
}

// Post-call work accounting. Count original score products from support
// widths only for these contiguous, validated decision operands.
function observe(args:Args,output:V,a:ReturnType<typeof analyze>) {
    const {actions,ns}=operands(args[2]);
    let referenceProducts=0,referenceEntries=0;
    const sizes=actions.map(c=>{
        let width=1;
        for (const v of ns) {
            const n=rec(v,407n);
            if (key(f(rec(f(n,1n),404n),1n))!==key(c)) continue;
            const support=f(rec(f(n,7n),424n),1n);
            if (typeof support==='boolean'||support.kind!=='map') throw Error('Missing distribution');
            const size=support.entries.length;
            referenceEntries+=size;
            referenceProducts+=width*size;
            width+=size-1;
        }
        return width;
    });
    const referenceJoint=actions.length&&ns.length?sizes.reduce((x,y)=>x*y,1):0;
    return {path:a?version:'full',decoder:a?decoder:'full',at:Number(args[1]),context:hash(args[2]),
        definition:hash(args[3]),output:hash(output),referenceProducts,referenceEntries,referenceJoint,
        products:a?0:referenceProducts,joint:a?0:referenceJoint,terms:a?.terms??0,
        nonzero:a?.positiveTerms??0,validated:a?.entries??0,midpoints:a?.dice.length??0};
}
async function resolve(args:Args) {
    const a=analyze(args);
    const output=a?await decodeChoice(args,a):await full(...args);
    return {output,work:observe(args,output,a)};
}
export function installCounts() {
    const calls:ReturnType<typeof observe>[]=[];
    vi.spyOn(arbitration,'arbitrationOutput').mockImplementation(async(...args)=>{
        const {output,work}=await resolve(args);
        calls.push(work);
        return output;
    });
    return ()=>calls.splice(0);
}

// Detached arbitration only. Use valid address templates, then impose
// legal face/tie outcomes as in M83. No run uses these tokens.
function replace(v:V,k:bigint,x:V) {
    if (typeof v==='boolean'||v.kind!=='record') throw Error('Record required');
    return record(v.schema,new Map(v.fields).set(k,x));
}
function token(value:V,n:number) {
    const draw=randomDrawRecord(value),attempt=rows(f(draw,7n))[0];
    const accepted=replace(replace(replace(attempt,1n,u(0)),2n,u(n)),3n,false);
    return replace(replace(draw,3n,u(n)),7n,list([accepted]));
}
export type Probe={name:string;path:string;output:string;requests:string[];mode:number;visible:number;chosen:string};
export async function detached(mixed3:V,mixed4:V,definition:V,checks:Probe[]) {
    const three=rec(mixed3,409n),four=rec(mixed4,409n);
    async function probe(name:string,d:typeof three,context:V,def:V,fast:boolean,tie?:number,mode?:number) {
        const root=f(d,1n),at=scalar(f(d,2n));
        async function run(control:boolean) {
            const random=createAssembledRandomSession(new Uint8Array(32),undefined,3,true,true,undefined,true);
            random.begin(at);
            const templates=random.forResolution(root,context),requests:string[]=[];
            const draws:StandingDraws={
                async reason(n) {
                    const face=tie===undefined?requests.length:0;
                    requests.push('face '+hash(n));
                    return token(await templates.reason(n),face);
                },
                async rounding(n) {
                    requests.push('round '+hash(n));
                    return templates.rounding!(n);
                },
                async tie(leaders) {
                    requests.push('tie '+hash(list(leaders)));
                    return token(await templates.tie(leaders),tie??0);
                }
            };
            const args:Args=[root,at,context,def,draws,3];
            try {
                const {output,work}=control?{output:await full(...args),work:{path:'full'}}:await resolve(args);
                const data=rec(f(rec(f(rec(output,409n),4n),419n),2n),420n);
                const view=decisionPresentationView([output]);
                return {output,requests,view,path:work.path,mode:Number(uint(f(data,8n))),
                    visible:rows(rows(view)[1]).length,chosen:hash(f(data,1n))};
            } finally { random.close(); }
        }
        const x=await run(true),y=await run(false);
        if (key(x.output)!==key(y.output)||key(x.view)!==key(y.view)||x.requests.join()!==y.requests.join()||
            y.path!==(fast?version:'full')||(mode!==undefined&&y.mode!==mode)||y.visible!==Number(y.mode===3)||
            (tie!==undefined&&!y.requests.at(-1)?.startsWith('tie '))) throw Error('Detached mismatch '+name);
        checks.push({name,path:y.path,output:hash(y.output),requests:y.requests,mode:y.mode,visible:y.visible,chosen:y.chosen});
    }
    const ctx=f(three,3n),{raw,ns}=operands(ctx);
    await probe('tie first',four,f(four,3n),definition,true,0,3);
    await probe('tie second',four,f(four,3n),definition,true,1,3);
    if (checks[0].chosen===checks[1].chosen) throw Error('Tie outcome ignored');
    await probe('roll equality',three,ctx,r(440,[qValue(Q.of(2n,3n)),qValue(ONE)]),true,undefined,2);
    await probe('player equality',three,ctx,r(440,[qValue(Q.of(1n,2n)),qValue(Q.of(10n,21n))]),true,undefined,3);
    function shift(v:V,base:bigint,threshold:bigint) {
        const n=rec(v,407n),plan={base,upper:threshold?base+1n:base,threshold};
        const dist=standingDistribution(uint(f(n,4n)),1n,scalar(f(n,6n)),scalar(f(n,8n)),plan);
        return replace(replace(replace(replace(n,5n,signed(base)),7n,distributionValue(dist)),
            9n,signed(plan.upper)),10n,u(threshold));
    }
    await probe('negative shift',three,replace(ctx,3n,list(ns.map(n=>shift(n,-2n,0n)))),definition,true);
    await probe('fractional standing',three,replace(ctx,3n,list([shift(ns[0],0n,ROUNDING_SPAN/2n),ns[1]])),
        definition,false);
    const options=rec(f(raw,2n),398n),items=rows(f(options,3n));
    const withOptions=(vs:readonly V[])=>replace(ctx,2n,replace(raw,2n,replace(options,3n,list(vs))));
    const third=replace(items[0],1n,replace(f(rec(items[0],397n),1n),2n,
        typedIdentifier(1027,text('definition/protocol-contact-three'))));
    await probe('third option',three,withOptions([...items,third]),definition,false);
    const one=ns.filter(n=>key(f(rec(f(rec(n,407n),1n),404n),1n))===key(f(rec(items[0],397n),1n)));
    await probe('unopposed',three,replace(withOptions([items[0]]),3n,list(one)),definition,false,undefined,1);
}
