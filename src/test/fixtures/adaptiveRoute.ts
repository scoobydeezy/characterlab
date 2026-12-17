// Test-only switch on the planner's own read of acknowledged task
// feedback. The choice that follows is still evaluated by 0.186.
import {vi} from 'vitest';
import * as performance from '../../assembled/performance';
import * as e7 from './routeSwitch';
import {diverse,version as r7} from './diverse';
import {failureRank,full,compact,type Rank} from './contextRank';

export const variant='characterlab/surprisingRoute/1',baseline='characterlab/observeRoute/1';
export const decoder='routeComparison/1';
export type Selection=typeof variant|typeof baseline;
export type Inspection={route:number;base:number;other:boolean;count:number;rows:number;last?:number;
    rank?:Rank;read:number;early:boolean;result:number};
type Monitor=typeof performance.monitorRoute;
export function routePolicy(policy:Selection,fast:boolean,log:Inspection[],monitor:Monitor):Monitor{
    if(policy!==variant&&policy!==baseline)throw Error('unknown route policy');
    return (...args)=>{
        const [prior,planned,usable,started,rows]=args;
        const result=monitor(...args);
        const alt=prior===0?1:0;
        const other=prior<2&&planned===prior&&!!usable[alt];
        // A route may have prior exposure in earlier visits, but only a
        // failure of the active visit can trigger the extra comparison.
        const eligible=other&&result.count===1;
        const rank=eligible?failureRank(fast?compact:full,prior,started,rows):undefined;
        const early=policy===variant&&rank?.status==='unusual';
        const next=early?{...result,selected:alt,switched:true}:result;
        log.push({route:prior,base:planned,other,count:result.count,rows:rows.length,
            last:rows.length?Number(rows.at(-1)!.at):undefined,rank,read:eligible?rows.length:0,
            early,result:next.selected});
        return next;
    };
}
export function install(policy:Selection,fast:boolean,horizon:number){
    const log:Inspection[]=[];
    if(!fast){
        const original=performance.monitorRoute;
        vi.spyOn(performance,'monitorRoute').mockImplementation(routePolicy(policy,false,log,original));
    }
    else{
        const original=e7.installRouteSwitch;
        vi.spyOn(e7,'installRouteSwitch').mockImplementation(()=>{
            const drain=original();
            const call=vi.mocked(performance.monitorRoute),monitor=call.getMockImplementation();
            if(!monitor)throw Error('missing E7');
            call.mockImplementation(routePolicy(policy,true,log,monitor));
            return drain;
        });
    }
    const adapter=fast?diverse(r7,horizon):undefined;
    return {adapter,take:()=>log.splice(0)};
}
