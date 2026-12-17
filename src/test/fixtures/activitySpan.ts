// R10 detached execution experiment. Decisions and the ordering of
// interruptions are inputs. Neither implementation chooses the action.
export const dense='characterlab/activityStep/1',span='characterlab/activitySpan/1';
export const decoder='activityDecoder/1';
export type Contract={
    goal:string;route:string;quota:number;until:number;
    onPause:'keep'|'restart';order:'inputFirst'|'workFirst';
};
type Signal=
    |{kind:'grant';goal:string;route:string;decision:string}
    |{kind:'rate';value:number}
    |{kind:'look';visible:boolean}
    |{kind:'pause'|'cancel'|'expire'};
export type Input=Signal&{at:number};
export type Schedule={contract:Contract;initial:string;rate:number;inputs:Input[];end:number};
type Mode=typeof dense|typeof span;
type End='complete'|'cancel'|'expire';
type State={work:number;rate:number;permit:string|null;end:End|null};
type Entry={at:number;kind:string;permit:string|null;work:number};
type Read={at:number;seen:number|null};
const blank=()=>({advances:0,forecasts:0,wakes:0,inputs:0,guards:0,reads:0,completions:0});
type Saved={version:Mode;decoder:typeof decoder;contract:Contract;at:number;state:State};
const valid=(x:number)=>Number.isSafeInteger(x)&&x>=0&&x<=1000000;
export function activity(mode:Mode,s:Schedule,through=s.end,save?:string){
    const c=s.contract;
    if((mode!==dense&&mode!==span)||!valid(s.rate)||!valid(c.quota)||!c.quota||
        !valid(c.until)||!c.until||!valid(s.end)||!valid(through)||through>s.end||
        !s.initial||!c.goal||!c.route)throw Error('Invalid activity');
    const saved:Saved|undefined=save?JSON.parse(save):undefined;
    if(saved&&(saved.version!==mode||saved.decoder!==decoder||JSON.stringify(c)!==JSON.stringify(saved.contract)||
        !valid(saved.at)||saved.at>through))throw Error('Foreign activity save');
    const state:State=saved?.state??{work:0,rate:s.rate,permit:s.initial,end:null};
    const start=saved?.at??0;
    // Within an instant preserve input order. Expiry has priority among
    // controls. The ordering of that group vs the work tick is varied.
    const batches=new Map<number,Input[]>();
    function place(x:Input){
        if(x.at<=start||x.at>through)return;
        const row=batches.get(x.at)??[];
        row.push(x);
        batches.set(x.at,row);
    }
    place({at:c.until,kind:'expire'});
    for(const x of s.inputs){
        if(!valid(x.at)||x.at===0||x.kind==='rate'&&!valid(x.value))throw Error('Invalid control');
        place(x);
    }
    const log:Entry[]=[],reads:Read[]=[],cost=blank();
    const record=(at:number,kind:string)=>log.push({at,kind,permit:state.permit,work:state.work});
    function finish(at:number,end:End){
        record(at,end);
        if(end==='complete')cost.completions++;
        state.end=end;
        state.permit=null;
    }
    function controls(at:number,inputs:Input[]){
        for(const x of inputs){
            cost.inputs++;
            if(x.kind==='look'){
                reads.push({at,seen:x.visible?state.work:null});
                cost.reads++;
                continue;
            }
            if(state.end)continue;
            if(x.kind==='expire'||x.kind==='cancel')finish(at,x.kind);
            if(x.kind==='rate')state.rate=x.value; // physical channel only
            if(x.kind==='pause'&&state.permit){
                record(at,'pause');
                state.permit=null;
                if(c.onPause==='restart')state.work=0;
            }
            if(x.kind==='grant'){
                cost.guards++;
                if(x.goal!==c.goal||x.route!==c.route||!x.decision){
                    record(at,'unbound');
                    continue;
                }
                const kind=state.permit?'renew':'resume';
                state.permit=x.decision;
                record(at,kind);
            }
        }
    }
    const moving=()=>state.permit!==null&&state.rate>0;
    // Reference counts a physical update on each productive tick.
    // Paused or mechanically stalled periods cost no productive wakes.
    if(mode===dense){
        for(let t=start+1;t<=through;t++){
            const inputs=batches.get(t);
            if(inputs||moving())cost.wakes++;
            if(inputs&&c.order==='inputFirst')controls(t,inputs);
            if(moving()){
                cost.advances++;
                state.work+=Math.min(c.quota-state.work,state.rate);
                if(state.work===c.quota)finish(t,'complete');
            }
            if(inputs&&c.order==='workFirst')controls(t,inputs);
        }
    }else{
        let at=start,lastWake=-1;
        function wake(t:number){
            if(t!==lastWake){cost.wakes++;lastWake=t;}
        }
        // Advance a whole constant segment. Charge the endpoint read
        // (including an arbitrary save split) even if no control arrived.
        function advance(to:number,boundary:number){
            if(to>at&&moving()){
                cost.forecasts++;
                const ticks=Math.ceil((c.quota-state.work)/state.rate);
                cost.advances++;
                if(at+ticks<=to){
                    state.work=c.quota;
                    wake(at+ticks);
                    finish(at+ticks,'complete');
                }else{
                    state.work+=(to-at)*state.rate;
                    wake(boundary);
                }
            }
            at=to;
        }
        for(const t of [...batches.keys()].sort((a,b)=>a-b)){
            advance(c.order==='inputFirst'?t-1:t,t);
            wake(t);
            controls(t,batches.get(t)!);
        }
        advance(through,through);
    }
    const packet:Saved={version:mode,decoder,contract:c,at:through,state};
    return {mode,decoder,cost,log,reads,state,save:JSON.stringify(packet)};
}
