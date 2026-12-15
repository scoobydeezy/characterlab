// S12. A zero-scoring rival is still an eligible action. Keep the
// ordinary arbitration whenever it can win or tie.
import {vi} from 'vitest';
import * as arbitration from '../../assembled/arbitration';
import {cognitiveRecord as r,receivingRecord as rec} from '../../assembled/codecs';
import {createAssembledRandomSession,type StandingDraws} from '../../assembled/random';
import {standingDistribution} from '../../assembled/standingRounding';
import {readDistribution,readQ,qValue,distributionValue,ZERO,ONE} from '../../campaign2/cognitiveMath';
import {dataField as f,dataItems,dataKey as key,dataUnsigned as uint} from '../../campaign2/canonicalData';
import {canonicalEncode as enc,type CanonicalValue as V,unsigned as u,signed,list,record} from '../../substrate/canonicalEncoding';
import {sha} from './pressureAlternative';

export const version='characterlab/certainChoice/1',decoder='certainChoiceDecoder/1';
const full=arbitration.arbitrationOutput;
type Args=Parameters<typeof full>;
const rows=(x:V)=>dataItems(x,'list');
const hash=(x:V)=>sha(enc(x));
function operands(context:V) {
    const ctx=rec(context,408n),raw=rec(f(ctx,2n),403n);
    const options=rows(f(rec(f(raw,2n),398n),3n));
    return {raw,actions:options.map(o=>f(rec(o,397n),1n)),ns:rows(f(ctx,3n))};
}

function certain(args:Args,counts:{validated:number;tests:number}) {
    const [,at,context,definition,,limit=2]=args;
    const {raw,actions,ns}=operands(context);
    if (at<=0n||raw.schema.schemaVersion!==4n||ns.length!==1||
        !actions.length||actions.length>2||actions.length>limit||
        new Set(actions.map(key)).size!==actions.length) return;
    const def=rec(definition,440n),roll=readQ(f(def,1n)),player=readQ(f(def,2n));
    if (roll.compare(ZERO)<=0||roll.compare(ONE)>0||player.compare(ZERO)<0||player.compare(ONE)>0) return;
    const n=rec(ns[0],407n);
    if (n.schema.schemaVersion!==3n||uint(f(n,10n))!==0n) return;
    const candidate=f(rec(f(n,1n),404n),1n);
    const owner=actions.findIndex(a=>key(a)===key(candidate));
    if (owner<0) return;
    // readDistribution checks positive, unique, normalized support.
    const support=readDistribution(f(n,7n));
    counts.validated=support.size;
    if (actions.length===2) for (const score of support.keys()) {
        counts.tests++;
        if (score<=0n) return;
    }
    return {actions,owner};
}
function decodeCertain(args:Args,{actions,owner}:NonNullable<ReturnType<typeof certain>>) {
    const [root,at,context]=args;
    const odds=actions.map((action,index)=>r(421,[action,qValue(index===owner?ONE:ZERO)]));
    const z=qValue(ZERO);
    const data=r(420,[actions[owner],list(odds),qValue(ONE),z,z,z,z,u(1),list([]),r(423,[u(1)])]);
    return r(409,[root,signed(at),context,r(419,[u(3),data])]);
}

// The observer counts reference work from the actual contiguous score
// supports, after either implementation has already returned.
async function resolve(args:Args) {
    const counts={validated:0,tests:0},hit=certain(args,counts);
    const output=hit?decodeCertain(args,hit):await full(...args);
    const {actions,ns}=operands(args[2]);
    let products=0,entries=0;
    const sizes=actions.map(c=>{
        let width=1;
        for (const v of ns) {
            const n=rec(v,407n);
            if (key(f(rec(f(n,1n),404n),1n))!==key(c)) continue;
            const scores=[...readDistribution(f(n,7n)).keys()];
            if (Math.max(...scores.map(Number))-Math.min(...scores.map(Number))+1!==scores.length)
                throw Error('Noncontiguous cost operand');
            entries+=scores.length;
            products+=width*scores.length;
            width+=scores.length-1;
        }
        return width;
    });
    const joint=actions.length&&ns.length?sizes.reduce((a,b)=>a*b,1):0;
    return {output,work:{at:Number(args[1]),context:hash(args[2]),definition:hash(args[3]),output:hash(output),
        path:hit?version:'full',decoder:hit?decoder:'full',actions:actions.length,reasons:ns.length,
        referenceProducts:products,referenceJoint:joint,referenceEntries:entries,
        products:hit?0:products,joint:hit?0:joint,...counts}};
}
export function installCertain() {
    const calls:Awaited<ReturnType<typeof resolve>>['work'][]=[];
    vi.spyOn(arbitration,'arbitrationOutput').mockImplementation(async(...args)=>{
        const {output,work}=await resolve(args);
        calls.push(work);
        return output;
    });
    return ()=>calls.splice(0);
}

export type Probe={shift:number;odds:string;path:string;requests:string[];output:string};
function replace(v:V,k:bigint,x:V) {
    if (typeof v==='boolean'||v.kind!=='record') throw Error('Record required');
    return record(v.schema,new Map(v.fields).set(k,x));
}
// Only the frozen arbitration context is varied here. No changed evidence
// or decision enters the world. Both calls get independent identical RNGs.
export async function detached(decision:V,definition:V,checks:Probe[]) {
    const d=rec(decision,409n),root=f(d,1n),ctx=rec(f(d,3n),408n);
    const n=rec(rows(f(ctx,3n))[0],407n);
    const offset=(k:bigint)=>(f(n,k) as {value:bigint}).value;
    if (uint(f(n,4n))!==6n||offset(5n)+offset(6n)+offset(8n)!==0n)
        throw Error('Expected unshifted six-sided case');
    for (const shift of [-1,-3]) {
        const delta=BigInt(shift);
        const dist=standingDistribution(6n,1n,delta,0n,{base:0n,upper:0n,threshold:0n});
        const modified=replace(replace(n,6n,signed(delta+offset(6n))),7n,distributionValue(dist));
        const context=replace(ctx,3n,list([modified]));
        async function run(control:boolean) {
            const rng=createAssembledRandomSession(new Uint8Array(32),undefined,3,true,true,undefined,true);
            rng.begin(4n);
            const session=rng.forResolution(root,context),requests:string[]=[];
            const draws:StandingDraws={
                async reason(v){requests.push('face '+hash(v));return session.reason(v);},
                async tie(v){requests.push('tie '+hash(list(v)));return session.tie(v);},
                async rounding(){throw Error('Unexpected rounding');}
            };
            const args:Args=[root,4n,context,definition,draws,3];
            try {
                const result=control?{output:await full(...args),work:{path:'full'}}:await resolve(args);
                const data=rec(f(rec(f(rec(result.output,409n),4n),419n),2n),420n);
                const odds=readQ(f(rec(rows(f(data,2n))[0],421n),2n));
                return {shift,requests,path:result.work.path,odds:odds.numerator+'/'+odds.denominator,
                    output:hash(result.output),bytes:key(result.output)};
            } finally {rng.close();}
        }
        const left=await run(true),{bytes,...right}=await run(false);
        if (left.bytes!==bytes||left.requests.join()!==right.requests.join()||right.path!=='full'||
            right.odds!==(shift===-1?'11/12':'7/12')) throw Error('Boundary '+shift+' '+right.odds);
        checks.push(right);
    }
}
