// R9. The body can forecast a possible positive sensor bin. No truth,
// future input or wake time is sent to the character's decision reader.
import {ExactRational as Q,ceilDiv,floorDiv} from '../../substrate/exactMath';

export const version='characterlab/pressureWake/1',decoder='pressureWakeDecoder/1';
export type Anchor={at:bigint;reserve:Q;rate:Q;capacity:Q;width:Q;threshold:Q;bias:bigint};

// Fixed admitted declaration, no intervening delivery or sensor change.
// Only bin upper < threshold counts. Equality belongs on the quiet side.
export function firstPossible(mode:typeof version,a:Anchor):bigint|undefined {
    if(mode!==version)throw Error('R9 selection');
    const bins=a.threshold.divide(a.width);
    const boundary=ceilDiv(bins.numerator,bins.denominator)-1n;
    if(boundary<=0n)return;
    const cut=a.width.multiply(Q.of(boundary)).subtract(a.capacity.multiply(Q.of(a.bias,1000n)));
    if(cut.numerator<=0n)return;
    if(a.reserve.compare(cut)<0)return a.at;
    if(!a.rate.numerator)return;
    const span=a.reserve.subtract(cut).divide(a.rate);
    return a.at+floorDiv(span.numerator,span.denominator)+1n;
}

// Deliberation still requires selection at this very opportunity.
// This is only the status channel. Magnitude and support remain native.
export function decodeStatus(mode:typeof decoder,first:bigint|undefined,at:bigint,selected:boolean){
    if(mode!==decoder)throw Error('R9 decoder');
    return !selected?'Unavailable':first!==undefined&&first<=at?'Positive':'KnownZero';
}
