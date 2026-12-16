import { vi } from 'vitest';
import * as runtime from '../../assembled/runtime';
import { forecastPath,HORIZON_EVAL } from '../../assembled/horizon';
import type { createHorizonExecution } from '../../assembled/horizonExecution';
import { sid,q } from '../../assembled/skill';
import { list,text,unsigned,type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { ExactRational as Q } from '../../substrate/exactMath';
import type { AuthoritativeState } from '../../substrate/state';
import { dataKey as key } from '../../campaign2/canonicalData';
import * as gates from './selectiveGate';
import { selective,version as previous } from './selective';

export const version = 'characterlab/selectiveAnswers/1', decoder = 'selectiveAnswersDecoder/1';
type Local = Parameters<typeof gates.gate>[1];
type Evaluate = ReturnType<typeof createHorizonExecution>['evaluate'];
const fresh = (at:bigint) => ({ at:Number(at), checks:0, context:0, mitigation:0, reward:0, parents:0,
    neutral:0, fullForecast:0, invalidated:0 });
type Work = ReturnType<typeof fresh>;
export function answers() {
    let frames:Work[] = [];
    return { begin(t:bigint) {
        if (frames.at(-1)?.at !== Number(t)) frames.push(fresh(t));
        return frames.at(-1)!;
    }, drain() { const result = frames; frames = []; return result; } };
}

// An unknown opening time is distinct from a known opening with factor
// one. Only the empty family has a derivable missing-source report.
// A new display invalidates the shortcut even when ultimately invisible.
export function forecasts(state:AuthoritativeState,tasks:readonly V[],law?:number) {
    const keys = new Set(tasks.map(key));
    let probes = 0;
    let empty = (law === undefined || law === 1 || law === 2) &&
        tasks.every(task => { probes++; return !state.read(forecastPath(task)).presence; });
    const opportunity = key(sid(1001,'event/task-motive'));
    return { probes, eligible:() => empty, invalidate() { empty = false; },
        evaluate(at:bigint,seen:Set<string>,[e,,task,base]:Parameters<Evaluate>):ReturnType<Evaluate> {
            const id = key(task);
            if (!empty || e.phase !== 60n || e.dueAt !== at || key(e.eventTypeId) !== opportunity ||
                !keys.has(id) || seen.has(id)) throw Error('Invalid dormant forecast');
            seen.add(id);
            return { value:base,support:undefined,
                read:{ accessorId:sid(1028,'accessor/goal-horizon'),path:forecastPath(task),
                    presence:false,value:undefined,derivedSources:[] },
                report:list([text(HORIZON_EVAL),unsigned(at),task,list([]),q(base),q(Q.of(1n)),q(base)]) };
        } };
}

// Gate registration is per owner, and the decision uses only calls
// already made in this instant. An empty answer does not consume a
// future source, register a parent, or establish lasting knowledge.
export function onDemand<T extends Local>(name:string,owner:T,log:ReturnType<typeof answers>,
    forecast:ReturnType<typeof forecasts>):T {
    if (!['position','causal','reward','horizon'].includes(name)) return owner;
    const methods:Record<string,unknown> = { ...owner };
    const seen = new Set<string>();
    let time:bigint|undefined, live = false, sealed = false, work:Work;
    for (const [k,method] of Object.entries(owner)) {
        if (typeof method !== 'function' || ['begin','prepareCommit','close','eventTypes','isLearning'].includes(k)) continue;
        methods[k] = (...args:unknown[]) => {
            if (time === undefined || sealed) throw Error('Outside answer window');
            work.checks++;
            if (!live) {
                if (name === 'position' && k === 'contextForBody') { work.context++; return undefined; }
                if (name === 'position' && k === 'mitigationEvidence') { work.mitigation++; return undefined; }
                if (name === 'causal' && k === 'parents') { work.parents++; return []; }
                if (name === 'reward' && k === 'current') {
                    work.reward++;
                    return { receipt:undefined,practice:false,practiceAction:undefined };
                }
                if (name === 'horizon' && k === 'evaluate' && forecast.eligible()) {
                    const result = forecast.evaluate(time,seen,args as Parameters<Evaluate>);
                    work.neutral++;
                    return result;
                }
            }
            if (name === 'horizon') {
                if (forecast.eligible()) { forecast.invalidate(); work.invalidated++; }
                if (k === 'evaluate') {
                    if (seen.has(key((args as Parameters<Evaluate>)[2]))) throw Error('Duplicate forecast');
                    work.fullForecast++;
                }
            }
            live = true;
            return Reflect.apply(method,owner,args);
        };
    }
    return Object.freeze({ ...methods,begin(at:bigint) {
        owner.begin(at);
        time = at;
        work = log.begin(at);
    },prepareCommit() { owner.prepareCommit(); sealed = true; },
    close() {
        try { owner.close(); }
        finally { seen.clear(); time = undefined; sealed = live = false; }
    } }) as unknown as T;
}

export function selectAnswers(mode:typeof version,through:number) {
    if (mode !== version) throw Error('Unknown answer profile');
    const base = selective(previous,through), log = answers();
    const dispatch = vi.mocked(runtime.createCharacterRuntime), create = dispatch.getMockImplementation()!;
    const original = gates.gate;
    let probes = 0;
    dispatch.mockImplementation((model,component,input,state) => {
        const f = forecasts(state,model.horizon ? component.tasks.map(t => t.key) : [],
            model.horizonPolicy ? model.horizonLaw : undefined);
        probes = f.probes;
        vi.spyOn(gates,'gate').mockImplementation((name,owner,sources,meter) =>
            onDemand(name,original(name,owner,sources,meter),log,f));
        return create(model,component,input,state);
    });
    return { ...base, probes:() => probes,drain() {
        const result = base.drain(), counts = log.drain();
        if (counts.length !== result.activation.length || counts.some((x,i) => x.at !== result.activation[i].at))
            throw Error('Unmeasured answer frame');
        return { ...result,counts };
    } };
}
