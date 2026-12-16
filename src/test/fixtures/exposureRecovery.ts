import { biologicalConfig,createBiologicalRun,restoreBiologicalRun,type BiologicalFrame }
    from '../../campaign3/biologicalIntegration';
import { emptyPhysicalInput,initialBiology } from '../../campaign3/biologicalDynamics';
import { expect } from 'vitest';
// @ts-expect-error Native receipt only.
import { createHash } from 'node:crypto';

export const sha = (value:string|Uint8Array):string=>createHash('sha256').update(value).digest('hex');
const digest = (x:unknown)=>sha(JSON.stringify(x));
const timing = { A:[1,2,6],B:[1,5,6],C:[2,5,6] };
type History = keyof typeof timing;
export type Profile = { t:number; s:number; gain:number; displacement:number; denied:boolean };
const base:Profile = { t:200,s:40,gain:1000,displacement:0,denied:false };
export const seed = 7, split = 7;

export const cases:{ history:History; profile:Profile }[] = [];
for (const t of [200,40]) for (const s of [40,200])
    for (const history of ['A','B','C'] as const) cases.push({ history,profile:{ ...base,t,s } });
cases.push({ history:'B',profile:{ ...base,gain:500 } });
for (const displacement of [20,100]) cases.push({ history:'B',profile:{ ...base,displacement } });
for (const history of ['A','B','C'] as const) cases.push({ history,profile:{ ...base,denied:true } });

function setup({ history,profile:p }:typeof cases[number]) {
    const config = biologicalConfig();
    // Reset current reward before the next sample. Keep changes to
    // the acquired target out of the two single-coordinate contrasts.
    Object.assign(config.constitution.channels.reward,{
        baseline:0,decay:1000,toleranceGain:p.gain,sensitizationGain:1000,
        toleranceRecovery:p.t,sensitizationRecovery:p.s,satiationGain:0,
        displacementGain:p.displacement ? 500 : 0,displacementRecovery:p.displacement
    });
    config.initial = initialBiology(config.constitution);
    config.catalog.alternative.stimuli[0].dose = 500;
    const frames = Array.from({ length:12 },(_,i):BiologicalFrame=>{
        const at = i+1, external = emptyPhysicalInput();
        if (timing[history].includes(at))
            external.stimuli.push({ channel:'reward',exposure:'alternative',dose:at === 6 ? 200 : 400,direction:1 });
        return { external,cue:false,load:0,interference:false,adoptProtection:false,
            available:at < 8 ? [] : at === 8 ? ['alternative'] : ['alternative','work'],
            practice:at === 8 ? 'alternative' : null,adoptWork:at === 9,reminder:at >= 9,
            support:false,receipt:at >= 8,sensor:{ resolution:1,denied:p.denied ? ['reward','pleasure'] : [] } };
    });
    return { config,frames };
}

export async function collect(input:typeof cases[number],saved?:Uint8Array) {
    const { config,frames } = setup(input);
    const run = saved ? await restoreBiologicalRun('Full',frames,saved,config,seed)
        : createBiologicalRun('Full',frames,config,seed);
    if (!saved) for (let i=0;i<split;i++) expect(await run.step()).toBe(true);
    const checkpoint = run.save(), prior = run.snapshot();
    if (saved) expect(checkpoint.every((v,i)=>v===saved[i]) && checkpoint.length===saved.length).toBe(true);
    const events = frames.slice(0,split).flatMap((f,i)=>f.external.stimuli.map(x=>({ at:i+1,dose:x.dose })));
    const reward = prior.state.channels.reward;
    const rest = structuredClone(prior.state);
    delete rest.channels.reward.tolerance.alternative;
    delete rest.channels.reward.sensitization.alternative;
    rest.channels.reward.displacement = 0;
    const summary = { at:prior.at,count:events.length,total:events.reduce((s,x)=>s+x.dose,0),
        last:events.at(-1),level:reward.level,satiation:reward.satiation };
    const before = digest(run.observerView());
    while (await run.step()) { /* Same continuing subject through tick 12. */ }
    const { rows,world,history } = run.snapshot();
    const probe = rows[7], choice = rows[8];
    const terminal = run.save();
    const result = {
        ...input,config:digest(config),inputs:digest(frames),events,summary,before,otherState:digest(rest),
        stateAt7:{ t:reward.tolerance.alternative ?? 0,s:reward.sensitization.alternative ?? 0,
            displacement:reward.displacement },
        path:world.slice(0,8).map(({ state })=>{
            const r = state.channels.reward;
            return [r.tolerance.alternative ?? 0,r.sensitization.alternative ?? 0,r.displacement,r.level];
        }),
        at8:{ pleasureBefore:probe.before.pleasure,observedBefore:probe.before.withdrawalReward,intent:probe.intent,executed:world[7].executed,
            actual:world[7].state.channels.reward.level,sensed:probe.after?.pleasure,learned:probe.receipt?.pleasure,
            relief:probe.receipt?.withdrawal },
        at9:{ belief:choice.beliefs.alternative.pleasure,grounds:choice.grounds,
            mode:choice.choice.mode,odds:choice.choice.probabilities,intent:choice.intent,executed:world[8].executed,
            draws:choice.choice.draws.map(d=>({ ...d,address:sha(d.address) })) },
        actions:rows.slice(8).map((r,i)=>[r.intent,world[i+8].executed]),
        counts:{ ticks:rows.length,draws:rows.reduce((n,r)=>n+r.choice.draws.length,0),samples:history.length },
        checkpoint:sha(checkpoint),save:sha(terminal),observer:digest(run.observerView()),world:digest(world)
    };
    return { result,checkpoint,terminal };
}
export type Result = Awaited<ReturnType<typeof collect>>['result'];
