// R22. The character has one scheduler. Personal opportunity stays
// in the existing motivation path. Plan review sees only feedback.
import {vi} from 'vitest';
import * as performance from '../../assembled/performance';
import * as e7 from './routeSwitch';
import * as access from './habitAccess';
import {veto} from './alternativeEvidence';
import {baseline} from './adaptiveRoute';
import type {Feedback} from './contextRank';

export const version='characterlab/reconsideration/1',decoder='reconsiderationDecoder/1';
export type Policy=typeof veto|typeof baseline;
export {veto,baseline};

// Called only on one reported failure and a usable alternative.
// Count ties on the current route. For the other route only the
// last two outcomes matter. No other task's rows enter the call.
export function review(route:number,started:bigint,rows:readonly Feedback[]){
    const last=rows.at(-1);
    let visits=0,n=0,fail=0,recent=0,good=false;
    if(last){
        visits++;
        if(last.route===route&&!last.success&&last.at>=started){
            for(let i=rows.length-2;i>=0;i--){
                visits++;
                const x=rows[i];
                if(x.route===route){n++;fail+=Number(!x.success);}
                else if(recent<2){recent++;good||=x.success;}
            }
        }
    }
    const unusual=4*(fail+1)<=n+1;
    const blocked=unusual&&recent===2&&!good;
    return {visits,n,fail,unusual,blocked,early:unusual&&!blocked};
}
type Result=ReturnType<typeof performance.monitorRoute>;
type Check={base:Result;selected:number;review?:ReturnType<typeof review>};
export function install(selection:typeof version,registry:Uint8Array,end:number,policy:Policy=baseline){
    if(selection!==version||![baseline,veto].includes(policy))throw Error('unknown selection');
    const bind=e7.installRouteSwitch;
    const adapter=access.install(access.version,registry,end);
    const checks:Check[]=[];
    // Replace R18's observing reader at the same E7 binding. Never
    // pay for both route readers or let a second monitor vote.
    vi.mocked(e7.installRouteSwitch).mockImplementation(()=>{
        const take=bind();
        const call=vi.mocked(performance.monitorRoute),original=call.getMockImplementation()!;
        call.mockImplementation((...args)=>{
            const [prior,planned,available,started,rows]=args;
            const base=original(...args),other=prior===0?1:0;
            const probe=policy===veto&&prior<2&&prior===planned&&available[other]&&base.count===1?
                review(prior,started,rows):undefined;
            const choice=probe?.early?{...base,selected:other,switched:true}:base;
            checks.push({base,selected:choice.selected,review:probe});
            return choice;
        });
        return take;
    });
    return {...adapter,drain(){
        const {intent,...r}=adapter.drain();
        if(intent.reports.length)throw Error('duplicate review');
        return {...r,guards:intent.guards,probes:intent.probes,policy,checks:checks.splice(0)};
    }};
}
