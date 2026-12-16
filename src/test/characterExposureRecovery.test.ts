import { expect,it } from 'vitest';
// @ts-expect-error Native receipt only.
import { readFileSync,writeFileSync,existsSync } from 'node:fs';
// @ts-expect-error Native receipt only.
import { gzipSync,gunzipSync } from 'node:zlib';
// @ts-expect-error Opt-in evidence collection.
import { env } from 'node:process';
import { cases,collect,seed,sha,split,type Result } from './fixtures/exposureRecovery';
import { BIOLOGY_VERSION } from '../campaign3/biologicalDynamics';
import { BIOLOGICAL_CHOICE_VERSION } from '../campaign3/biologicalChoice';
import { INTEGRATION_VERSION } from '../campaign3/biologicalIntegration';

const file = 'docs/planning/CHARACTER_REDUCTION_R1b.json.gz';
const sources = ['src/test/fixtures/exposureRecovery.ts', ...['Dynamics','Integration','Choice']
    .map(part=>'src/campaign3/biological'+part+'.ts')];
const header = { comparison:'character-optimization/exact-v1',law:'Full',seed,split,
    contracts:[BIOLOGY_VERSION,INTEGRATION_VERSION,BIOLOGICAL_CHOICE_VERSION],
    hashes:Object.fromEntries(sources.map(p=>[p,sha(readFileSync(p,'utf8').replaceAll('\r\n','\n'))])) };
const same = (a:Uint8Array,b:Uint8Array)=>a.length===b.length && a.every((v,i)=>v===b[i]);

// The budget applies only to collection. Routine CI checks the recorded comparisons.
async function record() {
    expect(existsSync(file)).toBe(false);
    expect(cases).toHaveLength(18);
    const runs:Result[] = [];
    let control:Awaited<ReturnType<typeof collect>>|undefined;
    try {
        for (const input of cases) {
            const trial = await collect(input);
            runs.push(trial.result);
            if (input===cases[1]) control=trial;
        }
        const repeat = await collect(cases[1]);
        runs.push(repeat.result);
        const restore = await collect(cases[1],repeat.checkpoint);
        runs.push(restore.result);
        const identical = [repeat,restore].map(r=>same(r.checkpoint,control!.checkpoint)
            && same(r.terminal,control!.terminal));
        writeFileSync(file,gzipSync(JSON.stringify({ header,runs,identical })),{ flag:'wx' });
    } catch (err) {
        writeFileSync(file.replace('.json.gz','_failure1.json.gz'),
            gzipSync(JSON.stringify({ header,runs,error:String(err) })),{ flag:'wx' });
        throw err;
    }
}

it('R1b separates recovery, reward evidence and learned competition at a shared exposure total',async ()=>{
    if (env.CHARACTER_EXPOSURE_RECOVERY==='collect') await record();
    const bytes = readFileSync(file);
    expect(bytes.length).toBeLessThan(5*1024*1024);
    const evidence = JSON.parse(gunzipSync(bytes).toString('utf8'));
    expect(sha(JSON.stringify(evidence))).toBe('bf2cb8ee9093ce9ea5ab126ed62a645b3fd0fda7fa965edf91123eac95097fe4');
    expect(evidence.header).toEqual(header);
    const runs:Result[] = evidence.runs;
    expect(runs).toHaveLength(20);
    expect(evidence.identical).toEqual([true,true]);
    expect(runs.slice(18)).toEqual([runs[1],runs[1]]);
    const trials = runs.slice(0,18);
    expect(trials.map(({ history,profile })=>({ history,profile }))).toEqual(cases);
    const seen = trials.slice(0,15), denied = trials.slice(15);
    for (const r of trials) {
        expect(r.summary).toEqual({ at:7,count:3,total:1000,last:{ at:6,dose:200 },level:0,satiation:0 });
        expect(r.otherState).toBe(trials[0].otherState);
        expect(r.counts).toMatchObject({ ticks:12,samples:5 });
        expect(r.at8).toMatchObject({ intent:'alternative',executed:'alternative' });
        expect(r.at9.intent).toBe(r.at9.executed);
        expect(r.at9.draws.every(d=>d.result>=0 && d.result<d.span)).toBe(true);
        expect(r.path.flat().every(n=>Number.isInteger(n) && n>=0 && n<=1000)).toBe(true);
    }
    for (const r of seen.slice(0,13)) expect(r.before).toBe(seen[0].before);
    for (const r of seen) {
        expect(r.inputs).toBe(seen.find(x=>x.history===r.history)!.inputs);
        expect(r.at8.pleasureBefore).toBe(0);
        expect(r.at8.sensed).toBe(r.at8.learned);
        expect(r.at9.belief).toBe(r.at8.learned);
        expect(r.at9.grounds).toContainEqual({ option:'alternative',domain:'pleasure',strength:r.at9.belief });
        expect(r.at9.grounds).toContainEqual({ option:'work',domain:'work-goal',strength:400 });
    }

    // Each triplet fixes the person. Columns fix the entire sequence of opportunities.
    for (let i=0;i<12;i+=3) {
        const group = seen.slice(i,i+3);
        expect(new Set(group.map(r=>r.config)).size).toBe(1);
        expect(new Set(group.map(r=>r.inputs)).size).toBe(3);
    }
    expect(seen.slice(0,3).map(r=>r.stateAt7)).toEqual([
        { t:200,s:840,displacement:0 },{ t:400,s:840,displacement:0 },{ t:400,s:880,displacement:0 }
    ]);
    expect(seen.slice(0,12).map(r=>r.at8.actual)).toEqual([
        767,657,671, 500,500,500, 500,500,500, 326,380,372
    ]);
    for (const r of seen.slice(0,13)) expect(r.at8.actual).toBe(r.at8.sensed);
    for (const r of seen.slice(3,9)) expect(r.stateAt7.t).toBe(r.stateAt7.s);
    // Equal first responses with identical inputs can still precede different recoveries.
    for (const i of [1,4,7,10]) expect(seen[i].path[0]).toEqual([400,400,0,400]);
    expect(seen[12].stateAt7).toEqual({ t:100,s:840,displacement:0 });
    expect(seen[12].at8.learned).not.toBe(seen[1].at8.learned);

    // Recorded outcomes. A different die size at the same address can change the sampled winner.
    const odds = (r:Result)=>r.at9.odds.find(x=>x.name==='alternative')?.probability;
    const main = seen.slice(0,3);
    expect(main.map(odds)).toEqual(['2/3','3/5','2/3']);
    expect(main.map(r=>r.at9.executed)).toEqual(['work','alternative','work']);
    for (const r of main) {
        expect(r.at9.mode).toBe('PlayerFacingRoll');
        expect(r.at9.draws.map(d=>d.address)).toEqual(main[0].at9.draws.map(d=>d.address));
    }
    expect(main.map(r=>r.at9.draws.map(d=>d.span))).toEqual([[8,12],[8,10],[8,12]]);
    expect([1,4,7,10].map(i=>odds(seen[i]))).toEqual(['3/5','3/5','3/5','1/2']);

    // Different acquired targets at the same physical response separate pleasure from relief.
    expect(seen.slice(13).map(r=>r.stateAt7)).toEqual([
        { t:400,s:840,displacement:420 },{ t:400,s:840,displacement:200 }
    ]);
    expect(seen.slice(13).map(({ at8:x })=>[x.actual,x.observedBefore,x.learned,x.relief]))
        .toEqual([[657,420,237,420],[657,200,457,200]]);
    expect(seen.slice(13).map(odds)).toEqual(['629/768','257/320']);
    expect(seen.slice(13).map(r=>r.at9.executed)).toEqual(['work','alternative']);
    expect(new Set(denied.map(r=>r.observer)).size).toBe(1);
    for (const [i,r] of denied.entries()) {
        expect(r.path).toEqual(seen[i].path);
        expect(r.at8).toMatchObject({ sensed:null,learned:null });
        expect(r.at9.belief).toBeNull();
        expect(r.at9.grounds).toEqual([{ option:'work',domain:'work-goal',strength:400 }]);
        expect(r.at9.executed).toBe('work');
    }
},60000);
