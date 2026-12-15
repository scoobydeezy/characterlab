import {roundEven} from '../../substrate/exactMath';
import {list,text,unsigned,signed,type CanonicalValue} from '../../substrate/canonicalEncoding';

export const version='characterlab/decayGap/1',decoder='decayGapDecoder/1';
type Band={before:number;delta:number;ticks:number};
const inRange=(x:number,max=1000)=>Number.isInteger(x)&&x>=0&&x<=max;

// Absolute distance drops by step until the rounded decrement changes.
// Exactly half a unit belongs to the even neighbour.
export function bandLength(distance:number,rate:number,step:number) {
    if (!step) return Infinity;
    const least=Math.ceil((1000*step-500+step%2)/rate);
    return 1+Math.floor((distance-least)/step);
}

export function advance(level:number,baseline:number,rate:number,gap:number,
    visit?:(band:Band)=>void,target?:number) {
    if (![level,baseline,rate].every(x=>inRange(x))||!inRange(gap,1000001)||
        (target!==undefined&&!inRange(target))) throw Error('Decay domain');
    let crossing:number|null=target===level?0:null;
    let elapsed=0,rounds=0,spans=0;
    while (elapsed<gap) {
        const distance=baseline-level;
        const delta=Number(roundEven(BigInt(distance*rate),1000n));
        rounds++;
        const left=gap-elapsed;
        const ticks=delta===0||left===1?left:
            Math.min(left,bandLength(Math.abs(distance),rate,Math.abs(delta)));
        if (delta!==0&&left>1) spans++;
        const next=level+delta*ticks;
        if (target!==undefined&&crossing===null&&delta!==0&&
            Math.min(level,next)<=target&&target<=Math.max(level,next)) {
            crossing=elapsed+Math.ceil(Math.abs(target-level)/Math.abs(delta));
        }
        visit?.({before:level,delta,ticks});
        level=next;
        elapsed+=ticks;
    }
    return {level,rounds,spans,crossing};
}

// Expand audit rows only for a reader of the exact reference trace.
// The reference emits just one round at a fixed point.
export function quantization(band:Band,baseline:number,rate:number,out:CanonicalValue[]) {
    const count=band.delta===0?1:band.ticks;
    for (let i=0;i<count;i++) {
        const numerator=(baseline-band.before-i*band.delta)*rate;
        out.push(list([text('ties-even'),signed(numerator),unsigned(1000),signed(band.delta)]));
    }
}
