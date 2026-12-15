import { vi } from 'vitest';
import * as runtime from '../../assembled/runtime';
import * as stress from '../../assembled/regulatoryStress';
import * as formation from '../../assembled/formation';
import * as choice from '../../assembled/choice';
import * as scheduler from '../../substrate/scheduler';
import { decodeCognitive } from '../../assembled/codecs';
import { restoreAuthoritativeState } from '../../substrate/state';
import * as E1 from './pressureAlternative';
import * as E2 from './personEstimate';
import * as E3 from './skillAge';
import * as E4 from './rewardRead';
import * as E5 from './exposure';
import * as E6 from './cueStrength';
import * as E7 from './routeSwitch';
import * as E8 from './relationshipRead';
import * as S2 from './motorGap';
import * as S3 from './stressSense';
import * as S4 from './sleepDelivery';
import * as S13 from './valueProjection';
import * as S14 from './needProjection';
import * as S15 from './sharedAction';
import * as S17 from './liveReasonBridge';
import * as S18 from './commitmentAlignment';
import * as H3 from './outputHistory';
import * as H4 from './selectiveHistory';
import * as H6 from './skillMemory';
import * as H7 from './habitRecall';
import { bindMemory, readers } from './integratedMemory';

export const version = 'characterlab/integrated/1', decoder = 'integratedDecoder/1';
const contracts = { E1: { version: E1.alternative, decoder: E1.decoder }, E2, E3, E4, E5, E6, E7, E8,
    S2, S3, S4, S13, S14, S15, S17, S18, H3, H4, H6, H7, ...readers };
export const registry = Object.entries(contracts).map(([key, c]) => [key, c.version, c.decoder]);

// Single-run research boundary. The caller must restore mocks in finally.
// Use the declared trial horizon, never future observations or a scenario ID.
export function select(mode: typeof version, horizon: number) {
    if (mode !== version || !Number.isSafeInteger(horizon) || horizon < 1) throw Error('Integration domain');
    const journal = H3.session();
    const original = scheduler.DeterministicScheduler;
    const make = vi.spyOn(scheduler, 'DeterministicScheduler');
    function build<S>(config: scheduler.SchedulerConfiguration<S>) {
        return H3.detached(original, config, journal);
    }
    make.mockImplementation(build as unknown as Parameters<typeof make.mockImplementation>[0]);

    const drains: (() => void)[] = [];
    let counts: Record<string, number> = {};
    function hit(key: string, n = 1) {
        if (n) counts[key] = (counts[key] ?? 0) + n;
    }
    // Only additive work counters and branch tags belong in the compact receipt.
    function watch<T extends object>(id: keyof typeof contracts, read: () => T[], metrics: string,
        tags = '', detail?: (x: T) => void) {
        drains.push(() => {
            for (const row of read()) {
                hit(id + '.calls');
                for (const [k,v] of Object.entries(row)) {
                    if (metrics.split(' ').includes(k) && typeof v === 'number') hit(id + '.' + k, v);
                    if (tags.split(' ').includes(k)) hit(id + '.' + k + '.' + String(v));
                }
                detail?.(row);
            }
        });
    }
    let policy: ReturnType<typeof H4.permissions> | undefined;
    const create = runtime.createCharacterRuntime;
    vi.spyOn(runtime, 'createCharacterRuntime').mockImplementation((model, component, input, state) => {
        if (policy) throw Error('Overlapping integrated runs');
        policy = H4.permissions(model, component);
        const populated = (...roots: bigint[]) => state.entries().some(e => roots.includes(e.path.rootStateTypeId));
        bindMemory(model, hit);
        watch('E5', E5.installExposure(), 'fullArithmetic arithmetic predicates', 'branch');
        if (model.body?.sleep?.intoxication) {
            if (model.body.sleep.motorCompetence !== undefined) watch('S2', S2.installMotor(true), '', 'branch');
            if (!model.body.stress?.profile) {
                const delivery = S4.installDelivery();
                watch('S4', () => [delivery()],
                    'seals markers binds consumes carrierChecks freezeReads decodedInputs decodedChildren deliveries');
            }
        }
        if (model.body?.stress) {
            const full = stress.stressTransition;
            watch('S3', S3.installSensor(true), 'ticks', 'branch');
            const sensor = vi.mocked(stress.stressTransition), reduced = sensor.getMockImplementation()!;
            sensor.mockImplementation((...args) => {
                if (args[2] === undefined && !args[3].profile) return reduced(...args);
                hit('S3.full');
                return full(...args);
            });
        }
        if (model.social && model.beliefConfidence) watch('E2', E2.installPersonEstimate(), '', '', row => {
            for (const r of row.readings) hit('E2.visits', r.result.visits);
        });
        watch('E7', E7.installRouteSwitch(), 'count visits probes fullProbes checks fullChecks');
        watch('E8', E8.installRelationshipRead(), 'incidentHits valenceHits incidentCalls valenceCalls mismatches');
        if (model.skill && model.procedures && model.skillInterference && model.skillDisuse &&
            !model.learning && horizon <= 100 && !populated(785n)) {
            watch('H6', H6.installSkillMemory(), 'reads rows', '', x => {
                if (x.attempt) hit('H6.write.' + x.attempt.write);
            });
        } else if (model.skill) watch('E3', E3.installSkillAge(), '', 'hit');
        if (model.habit && model.body?.reward?.information && model.body.reward.actions.length === 1 &&
            !populated(821n, 823n)) {
            watch('H7', H7.install(), 'reads journal', 'gate phase');
        } else {
            watch('E4', E4.installRewardRead(), '', 'hit');
            watch('E6', E6.installCueStrength(), 'fullVisits visits', 'live');
        }

        // Only one producer of needRaw and one producer of valueRaw.
        const values = model.values && model.valueReceiving;
        if (values && model.needResponses && !model.relief) {
            watch('S15', S15.installShared().drain, 'options origins responseTests valueMatches needMatches',
                'task value need pressure');
        } else {
            if (values) watch('S13', S13.installProjection().drain, 'signals scanned options', 'path decoder');
            if (model.relief) {
                watch('S14', S14.installProjection(), 'assessed options visits fullVisits', 'reason offer decoder');
            } else {
                const pressure = E1.installPressure(E1.alternative);
                drains.push(() => {
                    const { hits, fallbacks, evaluations, writes } = pressure.decode();
                    pressure.clear();
                    hit('E1.hits', hits);
                    hit('E1.fallbacks', fallbacks);
                    hit('E1.evaluations', evaluations);
                    hit('E1.writes', writes);
                });
            }
        }
        watch('S17', S17.installLive(), 'entries products joint terms branches dice auditReasons', 'path decoder');
        if (model.finalFormation && model.formationEnabled) {
            const full = choice.expressionOutput, alignment = S18.installAlignment();
            const signal = vi.mocked(formation.finalFormationSignals), output = vi.mocked(choice.expressionOutput);
            const decide = signal.getMockImplementation()!, express = output.getMockImplementation()!;
            let ready = false;
            signal.mockImplementation((...args) => {
                const result = decide(...args);
                ready = true;
                return result;
            });
            output.mockImplementation((...args) => {
                if (!ready) { hit('S18.unbound'); return full(...args); }
                ready = false;
                return express(...args);
            });
            watch('S18', () => { ready = false; return alignment.drain(); },
                'bounds fullBounds products fullProducts', 'path expression');
        }
        return create(model, component, input, state);
    });
    return {
        journal,
        drain() {
            if (!policy || journal.bindings !== 1) throw Error('Integration not bound');
            if ((journal.costs.at(-1)?.at ?? 0) > horizon) throw Error('Beyond declared horizon');
            for (const read of drains) read();
            const work = counts;
            counts = {};
            vi.clearAllMocks();
            return work;
        },
        // Publish to a private endpoint reader. No mid-prefix state queries
        // against the final state and no reuse across a restore.
        views(run: string, state: Uint8Array) {
            if (!policy) throw Error('Missing policy');
            const view = new H4.SelectiveHistory(policy, run);
            const end = restoreAuthoritativeState(decodeCognitive(state));
            const costs = journal.blocks.map((b,i) =>
                view.publish({ ...b, at: BigInt(journal.costs[i].at) }, end));
            return { costs, history: view.decision('history'), player: view.decision('player') };
        }
    };
}
