// S14. Test-only projection from the current, already checked relief appraisal.
// The owner, candidate filters, learning, compiler and arbitration stay intact.
import {vi} from 'vitest';
import * as relief from '../../assembled/relief';
import * as need from '../../assembled/need';
import {cognitiveRecord as r,receivingRecord as rec} from '../../assembled/codecs';
import {sid} from '../../assembled/skill';
import type {BodyEvidence} from '../../assembled/body';
import {qValue,ONE} from '../../campaign2/cognitiveMath';
import {dataField as f,dataIdentity as id,dataItems,dataKey as key} from '../../campaign2/canonicalData';
import {traceRecordValue} from '../../substrate/trace';
import type {ScheduledEvent} from '../../substrate/scheduler';
import {canonicalEncode as enc,list,map,set,signed,text,unsigned as u,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {sha} from './pressureAlternative';

export const version='characterlab/needProjection/1',decoder='needProjectionDecoder/1';
const create=relief.createRelief,offer=need.needCandidates,raw=need.needRaw;
const rows=(v:V)=>dataItems(v,'list'),hash=(v:V)=>sha(enc(v));
const options=(v:V)=>rows(f(rec(v,398n),3n));
const candidate=(o:V)=>rec(f(rec(o,397n),1n),395n);
type Appraisal=ReturnType<ReturnType<typeof create>['appraise']>;
type Requests=Parameters<typeof offer>[2];
type Frame={a:Appraisal;sampleEvent:bigint;args:Parameters<typeof create>};
type Pair={direct:V;learned:V;responses:Requests;frame:Frame};
type Projection={intermediate:V;output:V;report:V};
type Work={at:number;offer:string;reason:string;decoder:string;eligible:boolean;
    assessed:number;options:number;visits:number;fullVisits:number;signals:string[];
    fallbackChecks:boolean[];appraisal:string;offerReport:string;reasonReport:string};

function current(frame:Frame,e:BodyEvidence|undefined,at:bigint,t:Parameters<typeof raw>[4]) {
    return frame.a.event.dueAt===at && frame.args[7]===t && !!e?.sample && !!e.selection &&
        !!e.experience && e.settledEvent.phase===20n && e.settledEvent.dueAt===at &&
        e.settledEvent.eventId===frame.sampleEvent;
}
function admit(frame:Frame|undefined,[input,C,responses,e,at,t]:Parameters<typeof offer>):Pair|undefined {
    if (!frame || !frame.a.body.pressure || frame.a.body.pressure.numerator<=0n ||
        !current(frame,e,at,t) || key(C)!==key(frame.args[0]) || responses.length!==1 ||
        options(input).length!==0) return;
    const direct=r(395,[C,responses[0].actionId]),learned=r(395,[C,frame.args[1].action]);
    if (key(direct)===key(learned)) return;
    return {frame,direct,learned,responses};
}
function offers(input:V,p:Pair) {
    const {direct,learned,frame:{a},responses:[response]}=p,body=a.body,v=rec(input,398n);
    const option=(c:V)=>r(397,[c,set([])]);
    const output=(entries:V[])=>r(398,[f(v,1n),f(v,2n),list(entries)]);
    const first=option(direct),intermediate=output([first]);
    const both=a.eligible?output(key(direct)<key(learned)?[first,option(learned)]:[option(learned),first]):intermediate;
    const report=list([text(need.NEED),signed(a.event.dueAt),text('Positive'),qValue(body.pressure!),
        body.sample,body.experience,body.selection,list([list([response.instructionId,response.actionId])])]);
    return {intermediate,output:both,report};
}

// The final list may have been filtered since the offer. Match it here.
// Direct support precedes learned support regardless of candidate order.
function reasons(input:V,p:Pair) {
    const {frame:{a},direct,learned}=p,v=rec(input,403n);
    if (v.schema.schemaVersion!==3n) throw Error('Expected described receiving');
    const sample=f(rec(a.body.sample,461n),1n);
    const signal=(c:V,x:V,ids:V[])=>{
        const basis=r(400,[map(ids.map(i=>[r(399,[u(1),r(237,[u(1),i])]),qValue(ONE)]))]);
        return list([text('bodyPressure'),need.NEED_MOTIVE,
            r(402,[r(401,[c,need.NEED_CRITERION,u(1)],3),x,basis])]);
    };
    const directRows:V[]=[];
    let present=false;
    for (const o of options(f(v,2n))) {
        const c=candidate(o);
        if (key(f(c,2n))===key(f(rec(direct,395n),2n)))
            directRows.push(signal(c,qValue(a.body.pressure!),[sample]));
        else if (a.eligible && key(c)===key(learned)) present=true;
    }
    const result=(xs:V[])=>r(403,[...Array.from({length:6},(_,i)=>f(v,BigInt(i+1))),list(xs)],4);
    const intermediate=result(directRows);
    const output=present?result([...directRows,signal(learned,qValue(a.urge!),
        [sample,...a.rows.map(v=>rows(rows(v)[0])[1])])]):intermediate;
    return {output,intermediate,present};
}

// Rebuild both original relief trace projections. Neither event disappears.
function decode(frame:Frame,event:ScheduledEvent,input:V,phase:70n|80n,p:Projection) {
    const {a,args:[C,,,,model,run]}=frame;
    if (event.phase!==phase || event.dueAt!==a.event.dueAt || input!==p.intermediate)
        throw Error('Broken Need to relief handoff');
    return {output:p.output,report:p.report,trace:()=>traceRecordValue({
        traceSchemaVersion:'trace/0.2-candidate',modelIdentity:model,runIdentity:run,event,
        seamId:sid(1036,'seam/assembled-relief'),seamVersion:relief.RELIEF_VERSION,
        recordKind:event.eventTypeId,subjectIds:[id(C)],sourceRecordIds:[],registeredReadDomain:[],
        actualReadRecords:[],inputProjection:list([input,a.report]),outputProjection:list([p.output]),
        randomDrawRecords:[],quantizationOperations:[],statePatch:{operations:[]},
        structuralMutationDiffs:[],emittedEvents:[],invariantResults:[]
    })};
}

export function installProjection() {
    let frame:Frame|undefined,pair:Pair|undefined,pending:Projection|undefined;
    let w:Work|undefined,appraised:Appraisal|undefined;
    const log:Work[]=[];
    function reset(){frame=pair=pending=w=appraised=undefined;}
    vi.spyOn(relief,'createRelief').mockImplementation((...args)=>{
        const owner=create(...args);
        return {...owner,
            begin(t){reset();owner.begin(t);},
            close(){reset();owner.close();},
            appraise(event,state,e){
                const a=owner.appraise(event,state,e);
                appraised=a;
                if (e?.sample) frame={args,a,sampleEvent:e.settledEvent.eventId};
                w={at:Number(event.dueAt),offer:'full',reason:'full',decoder:'full',eligible:a.eligible,
                    assessed:e?.sample?1:0,options:0,visits:0,fullVisits:0,signals:[],fallbackChecks:[],
                    appraisal:hash(a.report),offerReport:'',reasonReport:''};
                log.push(w);
                return a;
            },
            candidates(event,input){
                const result=pending?decode(frame!,event,input,70n,pending):owner.candidates(event,input);
                pending=undefined;
                w!.offerReport=hash(result.report);
                return result;
            },
            raw(event,input){
                const result=pending?decode(frame!,event,input,80n,pending):owner.raw(event,input);
                pending=undefined;
                w!.reasonReport=hash(result.report);
                w!.signals=rows(f(rec(result.output,403n),7n)).map(hash);
                return result;
            }
        };
    });
    vi.spyOn(need,'needCandidates').mockImplementation((...args)=>{
        pair=admit(frame,args);
        const [input,C,responses,e,at,t]=args;
        if (!pair) {
            if (w&&e?.sample) w.assessed++;
            return offer(...args);
        }
        const projected=offers(input,pair);
        w!.offer=version;
        w!.decoder=decoder;
        pending={...projected,report:list([text(relief.RELIEF+'/candidate'),u(at),frame!.a.eligible,
            frame!.args[1].action])};
        // Diagnostic guard probes only. Neither can enter the model.
        const other={...e!,settledEvent:{...e!.settledEvent,eventId:e!.settledEvent.eventId+1n}};
        w!.fallbackChecks=[!admit(frame,[projected.intermediate,C,responses,e,at,t]),
            !admit(frame,[input,C,responses,other,at,t])];
        return {output:projected.intermediate,report:projected.report};
    });
    vi.spyOn(need,'needRaw').mockImplementation((input,responses,e,at,t)=>{
        if (!w) return raw(input,responses,e,at,t);
        // Receipt accounting only. Reconstruct reference visits independently.
        const os=options(f(rec(input,403n),2n));
        w.options=os.length;
        const index=frame?os.findIndex(o=>key(candidate(o))===key(r(395,[frame!.args[0],frame!.args[1].action]))):-1;
        w.fullVisits=(appraised?.body.pressure?.numerator?os.length:0)+(index<0?os.length:index+1);
        if (!pair || pair.responses!==responses || !current(pair.frame,e,at,t)) {
            w.visits=w.fullVisits;
            if (e?.sample) w.assessed++;
            return raw(input,responses,e,at,t);
        }
        const projected=reasons(input,pair);
        w.reason=version;
        w.visits=os.length;
        pending={...projected,report:list([text(relief.RELIEF+'/reason'),u(at),projected.present,
            frame!.args[1].action,frame!.a.report])};
        return projected.intermediate;
    });
    return ()=>log.splice(0);
}
