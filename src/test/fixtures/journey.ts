// Detached walking example. The governing grant and a proposed route
// are inputs. No personality, priority, learning or renewal is fabricated.
import {digest} from './researchReceipt';
export const unit='characterlab/grantedStep/1',span='characterlab/grantedLeg/1',decoder='journeyDecoder/1';
type Mode=typeof unit|typeof span;
type Policy='bounded'|'exact'|'goalOnly';
type Change='expiring'|'ordinary'|'detour'|'unknown'|'denied'|'expired'|'risk'|'toll'|'promise'|'otherTarget'|'newGoal'|'newActor';
type Stop='cancel'|'expire'|'contest'|'visibleBlock'|'hiddenBlock';
export type Journey={
    grant:{actor:string;goal:string;intent:string;target:string;door:boolean;allowance:number};
    effort:number;first:boolean;next:Change;event?:{at:number;kind:Stop};
};
export const base:Journey={grant:{actor:'first',goal:'home/1',intent:'choice/7',target:'home',door:true,allowance:20},
    effort:1,first:false,next:'ordinary'};
type Leg={actor:string;goal:string;target:string;route:string;length:number;
    evidence:'open'|'unknown'|'denied';until:number;risk:boolean;toll:boolean;promise:boolean};
function proposal(c:Journey,i:number):Leg{
    const x=i===2?c.next:i===1&&c.first?'detour':'ordinary';
    return {actor:x==='newActor'?'other':c.grant.actor,goal:x==='newGoal'?'home/2':c.grant.goal,
        target:x==='otherTarget'?'elsewhere':c.grant.target,
        route:i===3?'ownDoor':x==='detour'?'sideStreet':'street',length:i===3?1:x==='detour'?110:100,
        evidence:x==='unknown'||x==='denied'?x:'open',until:x==='expired'?200:x==='expiring'?250:400,
        risk:x==='risk',toll:x==='toll',promise:x==='promise'};
}
type End=Stop|'scope'|'door'|'route'|'overBudget'|'expired'|'denied'|'unknown'|'risk'|'toll'|'promise'|'completed';
type State={at:number;leg:number;left:number;reserved:number;end:End|null};
type Attempt={from:number;to:number;leg:number;route:string;intent:string;applied:boolean};
type StopRecord={at:number;reason:End;seen:string|null};
type Saved={version:Mode;decoder:typeof decoder;binding:string;state:State};
// Authority consumes the proposed bounds, never the private blockage.
function guard(policy:Policy,c:Journey,l:Leg,s:State,at:number):End|null{
    const g=c.grant;
    if(l.target!==g.target)return 'scope';
    if(policy==='goalOnly')return null;
    if(l.actor!==g.actor||l.goal!==g.goal)return 'scope';
    if(l.evidence!=='open')return l.evidence;
    if(at>l.until)return 'expired';
    if(l.risk)return 'risk';
    if(l.toll)return 'toll';
    if(l.promise)return 'promise';
    if(l.route==='ownDoor'&&!g.door)return 'door';
    if(l.route==='sideStreet'&&policy==='exact')return 'route';
    if(!s.left&&s.reserved+extra(c,l)>g.allowance)return 'overBudget';
    return null;
}
const extra=(c:Journey,l:Leg)=>Math.max(0,l.length-100)*c.effort;
export function journey(mode:Mode,c:Journey,to=400,save?:string,policy:Policy='bounded'){
    if(![unit,span].includes(mode)||!c.grant.intent||!Number.isSafeInteger(to)||to<0||to>400||
       !Number.isSafeInteger(c.effort)||c.effort<=0||!Number.isSafeInteger(c.grant.allowance)||c.grant.allowance<0)
        throw Error('outside journey domain');
    const binding=digest([policy,c]),saved:Saved|undefined=save?JSON.parse(save):undefined;
    if(saved&&(saved.version!==mode||saved.decoder!==decoder||saved.binding!==binding||
       saved.state.at>to||saved.state.end))throw Error('foreign or spent grant');
    const state:State=saved?.state??{at:0,leg:0,left:0,reserved:0,end:null};
    const records:Attempt[]=[],stops:StopRecord[]=[];
    const cost={checks:0,advances:0,events:0,reservations:0};
    const finish=(reason:End,at:number)=>{
        state.end=reason;
        state.at=at;
        stops.push({at,reason,seen:reason==='hiddenBlock'?null:reason==='visibleBlock'?'failed':reason});
    };
    while(!state.end&&state.at<to){
        const t=state.at+1,leg=proposal(c,state.leg);
        const event=c.event?.at===t?c.event.kind:null;
        if(event)cost.events++;
        // Revocation and mandatory decision come before plan or work.
        if(event==='cancel'||event==='expire'||event==='contest'){finish(event,t);break;}
        cost.checks++;
        const stop=guard(policy,c,leg,state,t);
        if(stop){finish(stop,t);break;}
        if(!state.left){
            state.left=leg.length;
            state.reserved+=extra(c,leg);
            if(extra(c,leg))cost.reservations++;
        }
        // Physical permission can fail after authorization. No automatic retry.
        const applied=!event;
        let n=1;
        if(mode===span&&applied){
            const beforeEvent=c.event&&c.event.at>t?c.event.at-t:Infinity;
            n=Math.min(state.left,to-t+1,beforeEvent,policy==='goalOnly'?Infinity:leg.until-t+1);
            if(n<=0)throw Error('nonpositive authorized span');
        }
        cost.advances++;
        records.push({from:t,to:t+n-1,leg:state.leg,route:leg.route,intent:c.grant.intent,applied});
        if(event){finish(event,t);break;}
        state.left-=n;
        state.at+=n;
        if(!state.left&&++state.leg===4)finish('completed',state.at);
    }
    return {state,records,stops,cost,save:JSON.stringify({version:mode,decoder,binding,state} satisfies Saved)};
}
export type Result=ReturnType<typeof journey>;
export function decodeJourney(...paths:Result[]){
    const attempts=paths.flatMap(p=>p.records.flatMap(r=>
        Array.from({length:r.to-r.from+1},(_,i)=>[r.from+i,r.leg,r.route,r.intent,r.applied])));
    return {attempts,stops:paths.flatMap(p=>p.stops),state:paths[paths.length-1].state};
}
export function journeys(){
    const batch:Journey[]=[];
    for(const allowance of [0,10,20,40])for(const effort of [1,2])for(const first of [false,true]){
        const c={...base,grant:{...base.grant,allowance},effort,first};
        for(const next of ['ordinary','detour','unknown','denied','expired','expiring','risk','toll','promise',
            'otherTarget','newGoal','newActor'] as const)for(const door of [true,false])
                batch.push({...c,grant:{...c.grant,door},next});
        for(const kind of ['contest','cancel','expire','visibleBlock','hiddenBlock'] as const)
            for(const at of [1,100,101,102,200,201,210,211,301,311,321])
                batch.push({...c,next:'detour',event:{at,kind}});
    }
    return batch;
}
