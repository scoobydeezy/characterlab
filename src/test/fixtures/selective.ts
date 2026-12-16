import { vi } from 'vitest';
import * as runtime from '../../assembled/runtime';
import * as person from '../../assembled/personInferenceExecution';
import * as position from '../../assembled/positionExecution';
import * as performance from '../../assembled/performanceExecution';
import * as strategy from '../../assembled/strategyExecution';
import * as horizon from '../../assembled/horizonExecution';
import * as causal from '../../assembled/causalAttribution';
import * as reward from '../../assembled/rewardExperience';
import * as items from '../../assembled/itemWorld';
import * as work from '../../assembled/workMaintenance';
import { minimum,version as mvc } from './minimum';
import { gate,meter,type Meter } from './selectiveGate';
import { directory,installPages,itemAccess } from './selectivePages';

export const version = 'characterlab/selective/1', decoder = 'selectiveDecoder/1';

// Bind only constructors whose per-instant state starts empty and
// whose quiescence conditions are vacuous without calls or due sources.
// Body, stress and episodic delivery retain their cross-instant checks.
function local(log:Meter) {
    const { createPersonInference } = person, { createPositionExecution } = position;
    const { createPerformanceExecution } = performance, { createStrategyExecution } = strategy;
    const { createHorizonExecution } = horizon, { createCausalExecution } = causal;
    const { createRewardExecution } = reward, { createItemWorld } = items, { createWorkMaintenance } = work;
    vi.spyOn(person,'createPersonInference').mockImplementation((...a) =>
        gate('person',createPersonInference(...a),a[3],log));
    vi.spyOn(position,'createPositionExecution').mockImplementation((...a) =>
        gate('position',createPositionExecution(...a),a[1],log));
    vi.spyOn(performance,'createPerformanceExecution').mockImplementation((...a) =>
        gate('performance',createPerformanceExecution(...a),a[3],log));
    vi.spyOn(strategy,'createStrategyExecution').mockImplementation((...a) =>
        gate('strategy',createStrategyExecution(...a),a[3],log));
    vi.spyOn(horizon,'createHorizonExecution').mockImplementation((...a) =>
        gate('horizon',createHorizonExecution(...a),a[3],log));
    vi.spyOn(causal,'createCausalExecution').mockImplementation((...a) =>
        gate('causal',createCausalExecution(...a),a[3],log));
    vi.spyOn(reward,'createRewardExecution').mockImplementation((...a) =>
        gate('reward',createRewardExecution(...a),a[3],log));
    vi.spyOn(work,'createWorkMaintenance').mockImplementation((...a) =>
        gate('maintenance',createWorkMaintenance(...a),a[4],log));
    vi.spyOn(items,'createItemWorld').mockImplementation((...a) => {
        a[2] = itemAccess(a[2],log);
        const owner = createItemWorld(...a);
        return gate('item',{ ...owner,
            effect(...args) { log.current().itemChecks++; return owner.effect(...args); },
            execution(...args) { log.current().itemChecks++; return owner.execution(...args); }
        },a[3],log);
    });
}

// The selection is fixed once. No trace, expected state, scenario name
// or unconsumed future event selects a branch.
export function selective(mode:typeof version,through:number) {
    if (mode !== version) throw Error('Unknown activation profile');
    const base = minimum(mvc,through), log = meter();
    const dispatch = vi.mocked(runtime.createCharacterRuntime), create = dispatch.getMockImplementation()!;
    let index:ReturnType<typeof directory>|undefined;
    dispatch.mockImplementation((model,component,input,state) => {
        if (index || !model.memory) throw Error('Requires one episodic owner');
        const dir = directory(state,log);
        index = dir;
        local(log);
        installPages(log,dir);
        const original = component.stateModel;
        const stateModel:typeof original = { ...original,applyPatch(...args) {
            const result = original.applyPatch(...args);
            dir.note(result.diffs);
            return result;
        } };
        const live = create(model,{ ...component,stateModel },input,state);
        return { ...live,async settleNextInstant() {
            try {
                const settled = await live.settleNextInstant();
                if (settled) dir.commit();
                return settled;
            } finally { dir.close(); }
        } };
    });
    return { ...base, bootstrap:() => index!.bootstrap, drain() {
        const frame = base.drain(), activation = log.drain();
        if (activation.length !== frame.steps.length || activation.some((x,i) =>
            x.at !== frame.steps[i].at || x.full !== Object.keys(x.opens).length+x.idle.length))
            throw Error('Incomplete activation accounting');
        return { ...frame,activation };
    } };
}
