// R19. Test the optional early change only. Keep the current two-failure
// monitor, including its authority to switch even with a bad alternative.
import {vi} from 'vitest';
import * as e7 from './routeSwitch';
import * as performance from '../../assembled/performance';
import {install,version} from './combinedIntent';
import {variant} from './adaptiveRoute';
import type {Feedback} from './contextRank';
export const veto='characterlab/alternativeEvidence/1',decoder='alternativeEvidenceDecoder/1';

export function recent(other:number,rows:readonly Feedback[]){
    let tests=0,matched=0;
    for(let i=rows.length-1;i>=0;i--){
        tests++;
        if(rows[i].route!==other)continue;
        matched++;
        if(rows[i].success)return {tests,matched,reject:false};
        if(matched===2)return {tests,matched,reject:true};
    }
    return {tests,matched,reject:false};
}
export function combined(policy:typeof variant|typeof veto,registry:Uint8Array,end:number){
    if(policy!==variant&&policy!==veto)throw Error('R19 policy');
    const base=install(version,registry,end,variant);
    const inspections:(ReturnType<typeof recent>&{selected:number;proposed:number;decoder:string})[]=[];
    if(policy===veto){
        const bind=vi.mocked(e7.installRouteSwitch);
        const original=bind.getMockImplementation()!;
        bind.mockImplementation(()=>{
            const take=original();
            const call=vi.mocked(performance.monitorRoute),monitor=call.getMockImplementation()!;
            call.mockImplementation((...args)=>{
                const proposal=monitor(...args);
                if(!proposal.switched||proposal.count!==1)return proposal;
                const review=recent(proposal.selected,args[4]);
                const result=review.reject?{...proposal,switched:false,selected:args[0]}:proposal;
                inspections.push({...review,proposed:proposal.selected,selected:result.selected,decoder});
                return result;
            });
            return take;
        });
    }
    return {...base,drain(){
        return {...base.drain(),reviews:inspections.splice(0)};
    }};
}
