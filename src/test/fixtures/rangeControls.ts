import { expect,vi } from 'vitest';
import { dataKey as key } from '../../campaign2/canonicalData';
import { list,text,signed,unsigned } from '../../substrate/canonicalEncoding';
import { scheduledEventValue } from '../../substrate/persistence';
import { simInstant } from '../../substrate/time';
import { SchedulerContractError,type EventHandler,type ScheduledEvent as Event } from '../../substrate/scheduler';
import { AuthoritativeState as State } from '../../substrate/state';
import { bodyId } from '../../assembled/bodyIdentifiers';
import { INFORMATION_SAMPLE,REWARD_SOURCE } from '../../assembled/rewardExperience';
import { SOCIAL_STAGES } from '../../assembled/social';
import { instant } from './observationPass';
import * as route from './observationRoutes';
import { direct,meter } from './directDelivery';
import { counts,ranges } from './orderedRange';
import { position,span,visits } from './rangeMath';

const at = simInstant(1n), empty = list([]), peer = SOCIAL_STAGES[0];
const fp = (e:Event) => key(scheduledEventValue(e));
const current = route.routes.find(x=>x.lane === 'current')!;

// Enumerate short and long routes in every lane order, including
// interrupted rounds. The scalar oracle shifts one event at a time.
export function geometry() {
    let cases = 0, positions = 0, partial = 0;
    const base = { nextEventId:100n,nextEventSequence:500n };
    for (let n=1;n<=5;n++) for (let mask=0;mask<2**n;mask++)
    for (let phase=11;phase<=13;phase++) for (let split=1;split<=n;split++) {
        const slots:route.Slot[] = Array.from({ length:n },(_,i)=>({
            route:{ ...(mask & (1<<i) ? current : route.routes[0]),calls:[] },
            index:phase-11+Number(i>=split),id:BigInt(10+i*3),seq:BigInt(20+i*2),
            parent:BigInt(i),payload:unsigned(i)
        }));
        if (slots.some(s=>s.index>=s.route.steps.length-1)) continue;
        for (let q=phase;q<=15;q++) for (let k=1;k<=n;k++) {
            const other:Event = { dueAt:at,phase:BigInt(q),eventId:81n,eventSequence:BigInt(19+k*2),
                eventTypeId:peer,causalParentEventIds:[],payload:empty,dependencies:empty };
            const plan = span(slots,at,other,100n);
            const fifo = slots.map(s=>({ ...s }));
            let rank = 0;
            while (true) {
                const s = fifo[0], step = s.route.steps[s.index];
                if (s.index === s.route.steps.length-1 || step.phase > other.phase ||
                    step.phase === other.phase && s.seq > other.eventSequence) break;
                const i = rank%n, visit = Math.floor(rank/n);
                const expected = position(slots[i],i,n,visit,at,base);
                if (s.id !== expected.eventId || s.seq !== expected.eventSequence || s.parent !== expected.causalParentEventIds[0] ||
                    step.phase !== expected.phase || step.type !== expected.eventTypeId || s.payload !== expected.payload)
                    throw Error('Logical identity mismatch');
                fifo.push({ ...fifo.shift()!,index:s.index+1,id:100n+BigInt(rank),seq:500n+BigInt(rank),parent:s.id });
                rank++;
            }
            if (rank !== plan.length || plan.exhausted) throw Error('Wrong interruption');
            for (let i=0;i<n;i++) {
                const s = fifo[(i+n-rank%n)%n], count = visits(n,rank,i);
                const final = position(slots[i],i,n,count,at,base);
                if (s.id !== final.eventId || s.seq !== final.eventSequence || s.parent !== final.causalParentEventIds[0] ||
                    s.index !== slots[i].index+count) throw Error('Wrong terminal slot');
            }
            cases++; positions += rank; partial += Number(rank%n !== 0);
        }
    }
    return { cases,positions,partial };
}

type Case = 'ordered'|'late'|'unbound'|'observer'|'peerFailure';
async function run(jump:boolean,limit:number,mode:Case) {
    const holder = bodyId(1027,'holder'), observer = bodyId(1000,'observer/test');
    const pending = new Set<string>(), d = meter(at), c = counts(at);
    const info = { holder,model:text('model'),run:text('run'),version:'probe' };
    const [first,,,end] = current.steps;
    const payload = (who=observer)=>list([list([text(INFORMATION_SAMPLE),bodyId(1115,'probe'),
        holder,signed(at),list([list([text('A'),unsigned(5)])]),text('Current'),who]),unsigned(3)]);
    const source:Event = { dueAt:at,eventId:1n,eventSequence:1n,phase:10n,eventTypeId:REWARD_SOURCE,
        payload:empty,dependencies:empty,causalParentEventIds:[] };
    const handlers = new Map<string,EventHandler<State>>();
    const emit = (type:typeof peer) => ({ dueAt:at,phase:11n,eventTypeId:type,payload:payload(),dependencies:empty });
    handlers.set(key(REWARD_SOURCE),({ state })=>({ nextState:state,outputs:[],traceContributions:[],
        emittedEvents:[emit(first.type),emit(peer),emit(first.type)],traceFactory(children) {
            for (const i of [0,2]) {
                if (mode === 'unbound' && i === 0) continue;
                pending.add(fp(mode === 'observer' && i === 2 ?
                    { ...children[i],payload:payload(bodyId(1000,'observer/other')) } : children[i]));
            }
            return [];
        } }));
    handlers.set(key(peer),({ state,allocateRuntimeId })=>{
        if (mode === 'peerFailure') throw new SchedulerContractError('INPUT_NOT_ADMITTED','interrupt');
        return { nextState:state,outputs:[unsigned(allocateRuntimeId())],traceContributions:[],emittedEvents:[] };
    });
    for (const s of current.steps) handlers.set(s.code,()=>{ throw Error('Unexpected owner call'); });
    handlers.set(end.code,({ state,event })=>{
        if (!pending.delete(fp(event))) throw Error('Missing authorization');
        return { nextState:state,emittedEvents:[],traceContributions:[],outputs:[unsigned(event.eventId)] };
    });
    const original = route.passages;
    const owners = new Map([['reward' as const,{ pending,info }]]);
    const spy = vi.spyOn(route,'passages').mockImplementation((...args)=>
        jump ? ranges(original(...args),at,args[2],owners,d,c) : direct(original(...args),owners,d));
    let closed = 0, committed = false;
    try {
        const sim = instant({ handlers,initialQueue:[source],initialState:new State([]),
            initialAllocators:{ nextEventId:10n,nextEventSequence:20n,nextRuntimeId:40n },
            stateAdapter:{ clone:s=>new State(s.entries()),validate(){},canonicalValue:s=>s.canonicalValue() },
            maxSettlementWorkPerSimulationInstant:BigInt(limit),
            adaptationSettlement:{ version:'adaptation-settlement/0.2-candidate',beforeInstant(){},
                prepare(){ throw Error('Unexpected learning'); },validateRuntimeEmission(){},
                beforeCommit(){
                    if (pending.size) throw Error('Unused authorization');
                    if (mode === 'late') throw new SchedulerContractError('INPUT_NOT_ADMITTED','abort');
                },close(){ closed++; pending.clear(); } } },()=>{ committed = true; });
        const snapshot = () => {
            const { state,status,...data } = sim.exportQuiescentSnapshot();
            return { state:key(state.canonicalValue()),...data };
        };
        const before = snapshot();
        if (mode === 'ordered' && limit === 10) {
            const settled = await sim.settleNextInstant();
            expect(settled.executedEvents.map(e=>Number(e.eventId))).toEqual([1,10,11,12,13,14,15,16,17,18]);
            expect(settled.outputs).toEqual([unsigned(40),unsigned(17),unsigned(18)]);
            expect(committed && closed === 1 && pending.size === 0).toBe(true);
            if (jump) expect(c).toMatchObject({ lengths:[1,5],scalar:0,rows:6,allocations:2,moves:3 });
            return { events:settled.executedEvents,after:snapshot(),delivery:d };
        }
        await expect(sim.settleNextInstant()).rejects.toBeInstanceOf(SchedulerContractError);
        expect([sim.status,committed,closed,pending.size]).toEqual(['Failed',false,1,0]);
        expect(snapshot()).toEqual(before);
        return { failure:sim.failureDiagnostic! };
    } finally { spy.mockRestore(); }
}

export async function interruptions() {
    const failures = [];
    for (const mode of ['ordered','unbound','observer','peerFailure','late'] as const) {
        const limits = mode === 'ordered' ? [1,2,3,4,5,6,7,8,9,10] : mode === 'unbound' ? [1,10] : [10];
        for (const limit of limits) {
            const expected = await run(false,limit,mode), actual = await run(true,limit,mode);
            expect(actual).toEqual(expected);
            if (actual.failure) {
                const f = actual.failure;
                if (mode === 'ordered' || limit === 1) expect(f.code).toBe('CASCADE_LIMIT_EXCEEDED');
                else expect(f.code).toBe('INPUT_NOT_ADMITTED');
                failures.push({ mode,limit,event:Number(f.currentEventId),code:f.code,chain:f.causalChain.map(Number) });
            }
        }
    }
    return failures;
}
