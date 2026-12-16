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

const tests = ['ordered','unbound','observer','payload','phase','parent','lane','duplicate','skipped','limit','late','earlyLimit'] as const;
type Mode = typeof tests[number];
const fp = (e:Event) => key(scheduledEventValue(e));
async function probe(mode:Mode) {
    const holder = bodyId(1027,'holder'), observer = bodyId(1000,'observer/test'), at = simInstant(1n);
    const current = route.routes.find(x=>x.lane === 'current')!, [first,,,end] = current.steps;
    const peer = SOCIAL_STAGES[0], pending = new Set<string>(), m = meter(at);
    const info = { holder,model:text('model'),run:text('run'),version:'probe' };
    const empty = list([]);
    const payload = (who = observer,n = 5) => list([list([text(INFORMATION_SAMPLE),bodyId(1115,'probe'),
        holder,signed(at),list([list([text('A'),unsigned(n)])]),text('Current'),who]),unsigned(3)]);
    const source:Event = { dueAt:at,eventId:1n,eventSequence:1n,phase:10n,eventTypeId:REWARD_SOURCE,
        payload:empty,dependencies:empty,causalParentEventIds:[] };
    const handlers = new Map<string,EventHandler<State>>();
    const emit = (type:typeof peer) => ({ dueAt:at,phase:11n,eventTypeId:type,payload:payload(),dependencies:empty });
    handlers.set(key(REWARD_SOURCE),({ state })=>({ nextState:state,outputs:[],traceContributions:[],
        emittedEvents:[emit(first.type),emit(peer),emit(first.type)],traceFactory(children) {
            if (mode !== 'unbound' && mode !== 'earlyLimit') for (const i of [0,2]) pending.add(fp(children[i]));
            return [];
        } }));
    handlers.set(key(peer),({ state,allocateRuntimeId })=>({ nextState:state,outputs:[unsigned(allocateRuntimeId())],
        traceContributions:[],emittedEvents:[] }));
    for (const s of current.steps) handlers.set(s.code,()=>{ throw Error('Unexpected owner call'); });
    handlers.set(end.code,({ state,event })=>{
        if (!pending.delete(fp(event))) throw Error('No grant');
        return { nextState:state,emittedEvents:[],traceContributions:[],outputs:[unsigned(event.eventId)] };
    });
    const original = route.passages;
    const spy = vi.spyOn(route,'passages').mockImplementation((...args)=>{
        const live = direct(original(...args),new Map([['reward',{ pending,info }]]),m);
        return { ...live,advance(s,parent,child) {
            if (s.index === 1) {
                if (mode === 'observer') child = { ...child,payload:payload(bodyId(1000,'observer/other')) };
                if (mode === 'payload') child = { ...child,payload:payload(observer,7) };
                if (mode === 'phase') child = { ...child,phase:14n };
                if (mode === 'parent') child = { ...child,causalParentEventIds:[1n] };
                if (mode === 'lane') child = { ...child,eventTypeId:bodyId(1001,'event/assembled-reward-123') };
                if (mode === 'skipped') s.index++;
            }
            const more = live.advance(s,parent,child);
            if (mode === 'duplicate') live.advance(s,parent,child);
            return more;
        } };
    });
    let closed = 0, committed = false;
    try {
        const sim = instant({ handlers,initialQueue:[source],initialState:new State([]),
            initialAllocators:{ nextEventId:10n,nextEventSequence:20n,nextRuntimeId:40n },
            stateAdapter:{ clone:s=>new State(s.entries()),validate(){},canonicalValue:s=>s.canonicalValue() },
            maxSettlementWorkPerSimulationInstant:mode === 'earlyLimit' ? 1n : mode === 'limit' ? 5n : 12n,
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
        if (mode === 'ordered') {
            const result = await sim.settleNextInstant();
            expect(result.executedEvents.map(e=>Number(e.eventId))).toEqual([1,10,11,12,13,14,15,16,17,18]);
            expect(result.outputs).toEqual([unsigned(40),unsigned(17),unsigned(18)]);
            expect(m).toMatchObject({ reports:2,issued:2,transferred:2,current:6,decoded:6 });
            expect(committed).toBe(true);
        } else {
            await expect(sim.settleNextInstant()).rejects.toBeInstanceOf(SchedulerContractError);
            expect(sim.status).toBe('Failed');
            expect(snapshot()).toEqual(before);
            expect(committed).toBe(false);
            const f = sim.failureDiagnostic!;
            if (mode === 'earlyLimit' || mode === 'unbound') {
                expect([f.currentEventId,f.causalChain]).toEqual([10n,[1n,10n]]);
                if (mode === 'earlyLimit') expect(f.code).toBe('CASCADE_LIMIT_EXCEEDED');
                else expect([f.code,f.message]).toEqual(['INPUT_NOT_ADMITTED','Unbound first child']);
            } else if (mode === 'limit') expect([f.code,f.currentEventId,f.causalChain]).toEqual(['CASCADE_LIMIT_EXCEEDED',14n,[1n,12n,14n]]);
            else if (mode === 'late') expect([f.code,f.currentEventId,f.causalChain]).toEqual(['INPUT_NOT_ADMITTED',18n,[1n,12n,14n,16n,18n]]);
            else expect(f.message).toBe(mode === 'observer' || mode === 'payload' ? 'Changed observation' :
                mode === 'duplicate' || mode === 'skipped' ?
                    'Out of order delivery' : 'Observation transfer mismatch');
        }
        expect([closed,pending.size]).toEqual([1,0]);
        return { mode,committed,at:Number(sim.failureDiagnostic?.currentEventId ?? 0n),reason:sim.failureDiagnostic?.message ?? '',m };
    } finally { spy.mockRestore(); }
}
export async function controls() {
    const cases = [];
    for (const mode of tests) cases.push(await probe(mode));
    return cases;
}
