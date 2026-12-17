// R8. Two independent cuts on already authorized 0.186 inputs.
import {vi} from 'vitest';
import {selectMaintained,type WorkCard} from '../../assembled/workMaintenance';
import * as compiler from '../../assembled/reasons';
import * as arbitration from '../../assembled/arbitration';
import {receivingRecord as rec,cognitiveRecord as r} from '../../assembled/codecs';
import {dataItems,dataField as f,dataKey as key,dataUnsigned as uint} from '../../campaign2/canonicalData';
import {ONE,ZERO,readQ,qValue} from '../../campaign2/cognitiveMath';
import {list,signed,unsigned as u,type CanonicalValue as V} from '../../substrate/canonicalEncoding';

export const version='characterlab/taskFocus/1',decoder='taskFocusDecoder/1';
const rows=(v:V)=>dataItems(v,'list');

// The caller has already filtered by observation, activity and deadline.
// Only card 1 can receive protection or cue priority in WORK 0.1.
export function attend(cards:readonly WorkCard[],prior:readonly number[],slots:number,support:boolean,cue:boolean):{
    path:'native'|'protected'|'reminded'|'contest';ids:number;priorities:number;
    choice:ReturnType<typeof selectMaintained>
}{
    let ids=0,priorities=0;
    if(slots!==1)return {path:'native',ids,priorities,choice:selectMaintained(cards,prior,slots,support,cue)};
    const protectedTask=support&&prior.includes(1);
    if(protectedTask||cue){
        for(const c of cards){
            ids++;
            if(c.id===1)return {path:protectedTask?'protected':'reminded',ids,priorities,
                choice:{selected:[1],control:protectedTask?1:2}};
        }
    }
    // Without a privileged task every eligible challenger matters.
    // A running maximum suffices, even if the old focus is gone.
    let best:WorkCard|undefined;
    for(const c of cards){
        priorities++;
        if(!best||c.priority>best.priority||c.priority===best.priority&&c.id<best.id)best=c;
    }
    return {path:'contest',ids,priorities,choice:{selected:best?[best.id]:[],control:0}};
}

type Certainty={actions:V[];owner:number};
type Check={visited:number;descriptions:number;options:number;path:string;proof?:Certainty};
// SourceCoverage takes the strongest positive base in a group in full.
// Additional same-sign rows cannot reduce it. Require a sufficient base
// even before adding modifiers. Value has a zero relevance threshold.
export function inspect(input:V,dice:V):Check {
    const raw=rec(input,403n);
    if(raw.schema.schemaVersion!==4n)throw Error('R8 receiving profile');
    const options=rows(f(rec(f(raw,2n),398n),3n));
    const primary=rows(f(raw,6n)),additional=rows(f(raw,7n));
    const work={visited:0,descriptions:primary.length+additional.length,options:options.length};
    if(!options.length||options.length>2)return {...work,path:'domain'};
    const actions=options.map(o=>f(rec(o,397n),1n)),keys=actions.map(key);
    if(new Set(keys).size!==keys.length)return {...work,path:'duplicate'};
    const threshold=readQ(f(rec(dice,437n),2n));
    let owner=-1,sufficient=false;
    for(const group of [primary,additional])for(const row of group){
        work.visited++;
        const s=rec(rows(row)[2],402n),amount=readQ(f(s,2n));
        if(!amount.numerator)continue;
        const source=rec(f(s,1n),401n),base=uint(f(source,3n))===1n;
        if(amount.numerator<0n&&(base||keys.length>1))return {...work,path:'opposition'};
        if(!base)continue;
        const i=keys.indexOf(key(f(source,1n)));
        if(i<0||owner>=0&&owner!==i)return {...work,path:'competition'};
        owner=i;
        if(threshold.compare(ONE)<=0&&amount.compare(threshold)>=0)sufficient=true;
    }
    if(!sufficient)return {...work,path:'unproven'};
    // Only one grounded action. With two options every possible score
    // for the grounded option is positive, the other's mass is zero.
    return {...work,path:version,proof:{actions,owner}};
}

type Resolve=Parameters<typeof arbitration.arbitrationOutput>;
function decodeChoice([root,at,context]:Resolve,{actions,owner}:Certainty){
    const odds=actions.map((a,i)=>r(421,[a,qValue(i===owner?ONE:ZERO)])),z=qValue(ZERO);
    const data=r(420,[actions[owner],list(odds),qValue(ONE),z,z,z,z,u(1),list([]),r(423,[u(1)])]);
    return r(409,[root,signed(at),context,r(419,[u(3),data])]);
}

export type Call=Omit<Check,'proof'>&{at:number;reasons:number;decoder:string};
export function install(mode:typeof version,calls:Call[]){
    if(mode!==version)throw Error('R8 selection');
    const compile=compiler.compileDescribedReasons,resolve=arbitration.arbitrationOutput;
    let pending:{raw:V;check:Check}|undefined;
    vi.spyOn(compiler,'compileDescribedReasons').mockImplementation((...args)=>{
        if(pending||args[3]!=='SourceCoverage'||!args[4]||!args[5])throw Error('R8 profile');
        pending={raw:args[0],check:inspect(args[0],args[1])};
        // Always pay the original source report, support and reason history.
        return compile(...args);
    });
    vi.spyOn(arbitration,'arbitrationOutput').mockImplementation(async(...args)=>{
        const ctx=rec(args[2],408n);
        if(!pending||key(pending.raw)!==key(f(ctx,2n))||args[1]<=0n)throw Error('R8 unbound');
        const {proof,...work}=pending.check;
        pending=undefined;
        const def=rec(args[3],440n),roll=readQ(f(def,1n)),player=readQ(f(def,2n));
        if(work.options>(args[5]??2)||roll.compare(ZERO)<=0||roll.compare(ONE)>0||
            player.compare(ZERO)<0||player.compare(ONE)>0)throw Error('R8 decision profile');
        calls.push({...work,at:Number(args[1]),reasons:rows(f(ctx,3n)).length,decoder:proof?decoder:'full'});
        return proof?decodeChoice(args,proof):resolve(...args);
    });
    return ()=>{if(pending)throw Error('R8 unresolved');};
}
