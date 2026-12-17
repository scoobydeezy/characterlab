// R24. Control has already resolved at phase 40. Only the options
// for this opportunity are projected. Feedback, reports, other
// consumers, action selection and later opportunities are unchanged.
import {vi} from 'vitest';
import * as control from '../../assembled/controlExecution';
import * as reward from '../../assembled/actionReward';
import {CONTROL_VIEW} from '../../assembled/control';
import {cognitiveRecord as r,receivingRecord as rec} from '../../assembled/codecs';
import {list,set,text,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {dataItems,dataKey as key,dataField as f,dataUnsigned as u} from '../../campaign2/canonicalData';
import * as combined from './reconsideration';

export const version='characterlab/inhibitedOffer/1',decoder='inhibitedOfferDecoder/1';
const rows=(v:V)=>dataItems(v,'list');
const eq=(a:V,b:V)=>key(a)===key(b);
type Counts={options:number;origins:number;stripped:number;dropped:number};
type Cost=Counts&{at:number;path:string;decoder?:string;auditReads:number;removed:number};
export function survivors(input:V,blocked:V,task:V,cost:Counts){
    const a=rec(input,398n);
    const keep=rows(f(a,3n)).flatMap(value=>{
        const o=rec(value,397n),candidate=f(o,1n);
        cost.options++;
        if(eq(f(rec(candidate,395n),2n),blocked)){
            cost.dropped++;
            return [];
        }
        const before=dataItems(f(o,2n),'set');
        cost.origins+=before.length;
        const after=before.filter(v=>!eq(f(rec(v,396n),1n),task));
        cost.stripped+=before.length-after.length;
        if(after.length===before.length)return [value]; // Includes ungrounded options.
        return after.length?[r(397,[candidate,set(after)])]:[];
    });
    return r(398,[f(a,1n),f(a,2n),list(keep)]);
}
type Workspace={at:bigint;actor:V;target:V;held:boolean};
type Projection={at:bigint;options:V;planner:V;cost:Cost};
export function install(mode:typeof version,registry:Uint8Array,horizon:number){
    if(mode!==version)throw Error('R24 selection');
    const adapter=combined.install(combined.version,registry,horizon,combined.veto);
    const make=control.createControlExecution;
    const calls:Cost[]=[];
    let view:Workspace|undefined,pending:Projection|undefined;
    vi.spyOn(control,'createControlExecution').mockImplementation((...args)=>{
        const original=make(...args);
        const [actor,target]=args;
        return Object.freeze({...original,
            begin(at){
                if(pending)throw Error('unconsumed projection');
                view=undefined;
                original.begin(at);
            },
            workspace(...params){
                const result=original.workspace(...params),v=rows(result.report);
                if(!eq(v[0],text(CONTROL_VIEW))||u(v[1])!==params[0].dueAt)throw Error('control binding');
                view={actor,target,at:params[0].dueAt,held:v[9]===true};
                return result;
            },
            candidates(event,input,planner){
                const p=pending;
                pending=undefined;
                if(!p)return original.candidates(event,input,planner);
                if(event.dueAt!==p.at||!planner||!eq(planner,p.planner))throw Error('stale projection');
                // Preserve the normal path for making withholding available.
                // Only use the projected options for the live decision.
                const live=original.candidates(event,p.options,planner);
                const audit=original.candidates(event,input,planner);
                if(!eq(live.output,audit.output))throw Error('R24 lost surviving option or origin');
                p.cost.removed=rows(rows(audit.report)[3]).length;
                p.cost.decoder=decoder;
                return {...audit,output:live.output};
            }
        } satisfies ReturnType<typeof make>);
    });
    // R21 stays installed. Even suppressed offers must be described
    // exactly in the reference's complete candidate and removal reports.
    const call=vi.mocked(reward.actionRewardCandidates),audit=call.getMockImplementation()!;
    call.mockImplementation((...args)=>{
        const [actor,declaration,,,input,planner,,current,at]=args;
        if(pending)throw Error('overlapping projections');
        const cost:Cost={at:Number(at),path:'R22',options:0,origins:0,stripped:0,dropped:0,auditReads:0,removed:0};
        calls.push(cost);
        if(view?.held&&view.at===at&&eq(view.actor,actor)&&!current.practice&&
            declaration.actions.length===1&&eq(declaration.actions[0],view.target)){
            cost.path=version;
            pending={at,planner,cost,options:survivors(input,view.target,declaration.task,cost)};
        }
        const result=audit(...args);
        cost.auditReads=result.reads.length;
        return result;
    });
    return {...adapter,drain(){
        if(pending)throw Error('unresolved offer');
        return {...adapter.drain(),calls:calls.splice(0)};
    }};
}
