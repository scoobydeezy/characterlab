// R11. Physical forecasts are private. Live choice sees admitted
// descriptions only. No predicted crossing can synthesize an observation.
import {vi} from 'vitest';
import {receivingRecord as rec,cognitiveRecord as r} from '../../assembled/codecs';
import {NEED_CRITERION,NEED_MOTIVE} from '../../assembled/need';
import {dataField as f,dataItems,dataKey as key,dataUnsigned as uint} from '../../campaign2/canonicalData';
import {bounded,readQ,ONE,ZERO} from '../../campaign2/cognitiveMath';
import {ExactRational as Q,floorDiv} from '../../substrate/exactMath';
import {text,typedIdentifier,list,unsigned as u,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {firstPossible,version as onset,type Anchor} from './pressureWake';
import {installLive} from './liveReasonBridge';
import * as live from './liveReasons';

export const version='characterlab/interrupt/1',decoder='interruptDecoder/1';
const three=Q.of(3n);
export function windows(a:Anchor){
    const active=firstPossible(onset,a);
    // For the admitted 2/5 cutoff, upper <= threshold/3 earns d6.
    // Find the last qualifying bin upper edge before applying bias.
    const x=a.threshold.divide(three).divide(a.width);
    const edge=a.width.multiply(Q.of(floorDiv(x.numerator,x.denominator)));
    const cut=edge.subtract(a.capacity.multiply(Q.of(a.bias,1000n)));
    if(edge.numerator<=0n||cut.numerator<=0n)return {active,strong:undefined};
    if(a.reserve.compare(cut)<0)return {active,strong:a.at};
    if(!a.rate.numerator)return {active,strong:undefined};
    const gap=a.reserve.subtract(cut).divide(a.rate);
    return {active,strong:a.at+floorDiv(gap.numerator,gap.denominator)+1n};
}
export function band(w:ReturnType<typeof windows>,at:bigint){
    if(w.strong!==undefined&&at>=w.strong)return 6;
    return w.active!==undefined&&at>=w.active?4:0;
}
// One positive unit-domain primary. Bounding x/(1+x) reaches 2/5
// exactly at 2/3. Higher cuts are unreachable.
export function sides(raw:Q){
    if(raw.compare(ZERO)<0||raw.compare(ONE)>0)throw Error('R11 unit domain');
    return !raw.numerator?0:3n*raw.numerator>=2n*raw.denominator?6:4;
}
export function priority(importance:Q|undefined,urgency:Q|undefined,horizon:Q){
    if(!importance||!urgency)return 0;
    return sides(importance.multiply(ONE.add(urgency)).multiply(horizon).divide(Q.of(2n)));
}
const rows=(v:V)=>dataItems(v,'list');
const commitment=key(typedIdentifier(1040,text('Commitment')));
export function supported(dice:V){
    const d=rec(dice,437n),cuts=rec(f(d,1n),438n);
    return readQ(f(d,2n)).equals(ZERO)&&[1n,2n,3n,4n,5n].every(i=>readQ(f(cuts,i)).equals(Q.of(i,5n)));
}
export type Probe={path:string;checked:number;bases:number;modifiers:number;decoder:string};
// Only admitted inputs, exactly one signal per nonzero role.
// With no earlier source in the role its full contribution survives.
function direct(v:V,dice:V,p:Probe):live.Live|undefined {
    const raw=rec(v,403n);
    if(raw.schema.schemaVersion!==4n)return;
    const actions=rows(f(rec(f(raw,2n),398n),3n)).map(x=>f(rec(x,397n),1n));
    if(!actions.length||actions.length>2||new Set(actions.map(key)).size!==actions.length)return;
    const mod=rec(f(rec(dice,437n),4n),439n),unit=readQ(f(mod,1n)),cap=uint(f(mod,2n));
    type Group={id:V;roles:Set<bigint>;die:number;shift:bigint};
    const groups=new Map<string,Group>();
    for(const batch of [rows(f(raw,6n)),rows(f(raw,7n))])for(const row of batch){
        p.checked++;
        const [,motive,entry]=rows(row),signal=rec(entry,402n),source=rec(f(signal,1n),401n);
        const amount=readQ(f(signal,2n)),role=uint(f(source,3n)),action=f(source,1n);
        if(!amount.numerator)continue;
        const need=source.schema.schemaVersion===3n;
        if(need?key(motive)!==key(NEED_MOTIVE)||key(f(source,2n))!==key(NEED_CRITERION)||role!==1n:
            key(motive)!==commitment)return;
        if(!actions.some(a=>key(a)===key(action)))return;
        const subject=need?f(source,2n):f(rec(f(source,2n),371n),2n);
        const id=r(404,[action,motive,subject,u(1)],need?3:1),k=key(id);
        const g=groups.get(k)??{id,roles:new Set<bigint>(),die:0,shift:0n};
        if(g.roles.has(role))return;
        g.roles.add(role);
        if(role===1n){
            if(amount.numerator<0n||amount.compare(ONE)>0)return;
            g.die=sides(amount);
            p.bases++;
        }else if(role===2n||role===4n){
            const z=bounded(amount).divide(unit),n=z.numerator/z.denominator;
            g.shift+=n>cap?cap:n< -cap?-cap:n;
            p.modifiers++;
        }else return; // includes standing, which can require a fresh rounding draw
        groups.set(k,g);
    }
    if(!groups.size||groups.size>2||[...groups.values()].some(g=>!g.die))return;
    const reasons=[...groups.keys()].sort().map(k=>{
        const {id,die,shift}=groups.get(k)!;
        return {id,sides:BigInt(die),shift,residual:0n};
    });
    return {actions,reasons};
}

export function install(mode:typeof version,calibration:V){
    if(mode!==version)throw Error('R11 selection');
    const original=live.project,valid=supported(calibration),expected=key(calibration);
    const probes:Probe[]=[];
    vi.spyOn(live,'project').mockImplementation((raw,dice)=>{
        const probe:Probe={path:'S17',checked:0,bases:0,modifiers:0,decoder:'S17'};
        probes.push(probe);
        const fast=valid&&key(dice)===expected?direct(raw,dice,probe):undefined;
        if(!fast)return original(raw,dice);
        probe.path=version;
        probe.decoder=decoder;
        return fast;
    });
    const drain=installLive();
    return ()=>({probes:probes.splice(0),calls:drain()});
}
