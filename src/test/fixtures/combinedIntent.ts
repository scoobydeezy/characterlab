// R18. One selection per run. Install inside the existing live reader
// so that the reduced holder, history and scheduler remain in control.
import {vi} from 'vitest';
import * as routes from './adaptiveRoute';
import * as focus from './taskFocus';
import * as bridge from './liveReasonBridge';
import * as band from './interruptBands';
import * as compiler from '../../assembled/reasons';
import * as arbitration from '../../assembled/arbitration';
import {receivingRecord as rec,cognitiveRecord as r} from '../../assembled/codecs';
import {dataItems,dataField as f,dataKey as key,dataUnsigned as uint} from '../../campaign2/canonicalData';
import {decodeCognitive} from '../../campaign2/cognitiveCodecs';
import {ONE,ZERO,readQ,qValue} from '../../campaign2/cognitiveMath';
import {list,signed,text,typedIdentifier,unsigned as u,type CanonicalValue as V} from '../../substrate/canonicalEncoding';

export const version='characterlab/combinedIntent/1',decoder='combinedIntentDecoder/1';
const rows=(x:V)=>dataItems(x,'list');
type Resolve=Parameters<typeof arbitration.arbitrationOutput>;
type Proof=NonNullable<ReturnType<typeof focus.inspect>['proof']>;
type Guard={path:string;descriptions:number;visited:number;options:number;audit?:number;decoder?:string};

// Reconstruct the certain answer from R8. Check the independent,
// still-mandatory audit against the proof before releasing the output.
function certain([root,at,context,law,,limit]:Resolve,raw:V,{actions,owner}:Proof,guard:Guard){
    const ctx=rec(context,408n),ns=rows(f(ctx,3n)),def=rec(law,440n);
    const roll=readQ(f(def,1n)),player=readQ(f(def,2n)),chosen=actions[owner];
    if(at<=0n||key(raw)!==key(f(ctx,2n))||actions.length>(limit??2)||!ns.length||
        roll.compare(ZERO)<=0||roll.compare(ONE)>0||player.compare(ZERO)<0||player.compare(ONE)>0)
        throw Error('R18 unsupported decision');
    for(const n of ns){
        const id=rec(f(rec(n,407n),1n),404n);
        if(key(f(id,1n))!==key(chosen)||uint(f(id,4n))!==1n)throw Error('R18 audit contradiction');
    }
    guard.audit=ns.length;
    guard.decoder=focus.decoder;
    const odds=actions.map((a,i)=>r(421,[a,qValue(i===owner?ONE:ZERO)])),z=qValue(ZERO);
    const data=r(420,[chosen,list(odds),qValue(ONE),z,z,z,z,u(1),list([]),r(423,[u(1)])]);
    return r(409,[root,signed(at),context,r(419,[u(3),data])]);
}

export function install(mode:typeof version,registry:Uint8Array,horizon:number,
    policy:routes.Selection=routes.baseline){
    if(mode!==version)throw Error('R18 selection');
    const definition=key(typedIdentifier(1027,text('definition/task-reason-dice')));
    const defs=dataItems(rows(decodeCognitive(registry))[0],'set');
    const source=defs.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n&&
        key(f(v,1n))===definition);
    if(!source)throw Error('R18 calibration missing');
    const calibration=f(rec(source,171n),4n),expected=key(calibration),valid=band.supported(calibration);
    const installGeneral=bridge.installLive,compile=compiler.compileDescribedReasons;
    const guards:Guard[]=[],probes:band.Probe[]=[];
    let inner=false;
    vi.spyOn(bridge,'installLive').mockImplementation(()=>{
        // R11 installs S17 itself. Delegate only that nested call.
        if(inner)return installGeneral();
        inner=true;
        const drain=band.install(band.version,calibration);
        inner=false;
        const describe=vi.mocked(compiler.compileDescribedReasons),choose=vi.mocked(arbitration.arbitrationOutput);
        const general=describe.getMockImplementation()!,normal=choose.getMockImplementation()!;
        let pending:{raw:V;proof:Proof;guard:Guard}|undefined;
        describe.mockImplementation((...args)=>{
            if(pending)throw Error('R18 overlapping decision');
            const [raw,dice,limit,law,context,rounding]=args;
            if(valid&&limit===5&&law==='SourceCoverage'&&context&&rounding&&
                rec(raw,403n).schema.schemaVersion===4n&&key(dice)===expected){
                const {proof,...guard}=focus.inspect(raw,dice);
                guards.push(guard);
                if(proof){
                    pending={raw,proof,guard};
                    return compile(...args);
                }
            }else guards.push({path:'profile',descriptions:0,visited:0,options:0});
            return general(...args);
        });
        choose.mockImplementation(async(...args)=>{
            const p=pending;
            pending=undefined;
            return p?certain(args,p.raw,p.proof,p.guard):normal(...args);
        });
        return ()=>{
            if(pending)throw Error('R18 unresolved');
            const result=drain();
            probes.push(...result.probes);
            return result.calls;
        };
    });
    const route=routes.install(policy,true,horizon);
    const adapter=route.adapter!;
    return {...adapter,drain(){
        const data=adapter.drain();
        return {...data,intent:{policy,guards:guards.splice(0),probes:probes.splice(0),reports:route.take()}};
    }};
}
