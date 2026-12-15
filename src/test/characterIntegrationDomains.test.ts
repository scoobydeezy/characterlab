import { expect, it, vi } from 'vitest';
// @ts-expect-error Native research evidence.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Lossless evidence.
import { gunzipSync, gzipSync, inflateRawSync } from 'node:zlib';
// @ts-expect-error Explicit collection.
import process from 'node:process';
import { prepareCharacterModel, characterModelIdentity, createCharacterRun, restorePreparedCharacterRun }
    from '../assembled/character';
import { decodeCognitive as decode } from '../assembled/codecs';
import { dataField as field, dataKey, dataRecord, dataItems } from '../campaign2/canonicalData';
import { text, typedIdentifier } from '../substrate/canonicalEncoding';
import { sha } from './fixtures/pressureAlternative';
import { jobs, setup, type Job } from './fixtures/integratedInputs';
import { integrate, wake, reasons, additions, version, decoder } from './fixtures/integratedDomains';
import { probes } from './fixtures/integratedProbes';

const path = (name: string) => 'docs/planning/CHARACTER_REDUCTION_' + name + '.json.gz';
const read = (name: string) => JSON.parse(gunzipSync(readFileSync(path(name))).toString('utf8'));
const file = path('I2');
const collecting = process.env.CHARACTER_DOMAINS === 'collect';
const header = { version, decoder, additions, sources: ['characterIntegrationDomains.test',
    'fixtures/integratedDomains','fixtures/integratedInputs','fixtures/integratedProbes'].map(n => [n,
        sha(readFileSync('src/test/' + n + '.ts','utf8').replaceAll('\r\n','\n'))]),
    controls: ['I1','D2','C1','H5','S14','S13'].map(n => sha(readFileSync(path(n)))) };
const previous = existsSync(file) ? read('I2') : undefined;
// Some fixture modules register historical tests. Import before collection
// and select only this named test in the isolated collector.
const inputs = new Map<Job,Awaited<ReturnType<typeof setup>>>();
if (collecting) for (const job of jobs.slice(previous?.runs.length ?? 0)) inputs.set(job, await setup(job));
type Pin = { at:number; save:string; state:string; outputs:string; trace:string;
    history?:string; decisions?:string; player?:string };
function control(job: Job): { model:string; run:string; points:Pin[] } {
    if (job === 'linked') {
        const r = read('S13').starts[0];
        return { ...r.ids, points:r.points };
    }
    if (job === 'correction') return read('S14').starts[2];
    if (job === 'evicted') return read('H5').runs[1];
    if (job === 'sleep118' || job === 'sleep119') {
        const r = read('C1').starts[job === 'sleep118' ? 0 : 1];
        return { ...r, model:r.ids.model };
    }
    const r = read('D2').starts[job === 'wakeA' ? 0 : 1];
    return { model:r.ids.model, run:r.run, points:r.points.filter((p: Pin) => p.at >= 6) };
}
function check(actual: Pin, p: Pin) {
    expect([actual.at,actual.save,actual.state,actual.outputs,actual.trace,actual.history]).toEqual(
        [p.at,p.save,p.state,p.outputs,p.trace,p.history ?? p.decisions]);
    if (p.player) expect(actual.player).toBe(p.player);
}
let stage = '', partial: unknown[] = [];
async function execute(job: Job) {
    const ref = control(job), b = inputs.get(job)!;
    stage = 'prepare';
    partial = [];
    expect(b.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    const model = await prepareCharacterModel(b.s);
    const identity = sha(characterModelIdentity(model));
    expect(identity).toBe(ref.model);
    let save: Uint8Array | undefined;
    if (b.tier) {
        const d = read('D2'), arm = job === 'wakeA' ? 0 : 1;
        const bytes = new Uint8Array(inflateRawSync(Uint8Array.from(atob(d.split[arm ? 'B' : 'A']), c => c.charCodeAt(0))));
        const active = wake({ ...b.tier, model:identity },ref.run,{ bytes,digest:d.probes[arm].seal },6n);
        expect(active.count).toBe(2);
        expect(sha(active.bytes)).toBe(ref.points[0].save);
        save = active.bytes;
    }
    try {
        stage = 'create';
        const adapter = integrate(version,ref.points.at(-1)!.at,b.appearance);
        const run = save ? await restorePreparedCharacterRun(model,{ save,initialState:b.d.initialState,
            orderedInputs:b.d.orderedInputs }) : await createCharacterRun(model,b.d);
        expect(sha(run.runIdentity())).toBe(ref.run);
        const replay = adapter.drain(), drain = adapter.begin();
        const points = [];
        for (const p of ref.points) {
            stage = 'instant ' + p.at;
            if (p.at > Number(run.snapshot().clock)) expect(await run.settleNextInstant()).toBe(true);
            const s = run.snapshot();
            const point = { at:Number(s.clock), save:sha(run.save()), state:sha(s.state),
                outputs:sha(s.outputs), trace:sha(s.trace), history:sha(run.decisionHistory()),
                player:sha(run.decisionPresentation()), ...drain() };
            partial.push(point);
            check(point,p);
            points.push(point);
        }
        stage = 'views';
        const end = run.snapshot(), views = adapter.views(ref.run,end.state), terminal = run.save();
        expect([sha(views.history.bytes),sha(views.player.bytes)]).toEqual(
            [points.at(-1)!.history,points.at(-1)!.player]);
        stage = 'detached';
        const detached = job === 'wakeA' ? probes(adapter) : undefined;
        vi.restoreAllMocks();
        stage = 'reason archive';
        let archive;
        if (job === 'correction' || job === 'linked') {
            const id = dataKey(typedIdentifier(1027,text('definition/task-reason-dice')));
            const definitions = dataItems(dataItems(decode(b.s.registry),'list')[0],'set');
            const def = definitions.find(v => typeof v !== 'boolean' && v.kind === 'record' &&
                v.schema.typeId === 171n && dataKey(field(v,1n)) === id)!;
            const law = { model:identity, dice:field(dataRecord(def,171n),4n) };
            const decoded = reasons(terminal,law);
            expect(sha(decoded.restored)).toBe(points.at(-1)!.save);
            archive = decoded.work;
        }
        return { job, model:identity, run:ref.run, replay, points, detached, archive };
    } finally { vi.restoreAllMocks(); }
}
type Result = Awaited<ReturnType<typeof execute>>;
function verify(r: Result, i: number) {
    expect(r.job).toBe(jobs[i]);
    const ref = control(r.job);
    expect([r.model,r.run,r.points.length]).toEqual([ref.model,ref.run,ref.points.length]);
    r.points.forEach((p,j) => check(p,ref.points[j]));
    const calls = (key:string) => r.points.reduce((n,p) => n + (p.work[key] ?? 0),0);
    if (r.job === 'wakeA' || r.job === 'wakeB') {
        expect(calls('S17.path.characterlab/liveReasons/1')).toBeGreaterThan(0);
        if (r.job === 'wakeA') expect(r.detached?.H8.contested).toBe(3);
    } else if (r.job === 'sleep118' || r.job === 'sleep119') {
        expect(r.points.flatMap(p => p.gaps).length).toBeGreaterThan(0);
        expect(calls('S4.deliveries')).toBeGreaterThan(0);
    } else if (r.job === 'evicted') {
        const changes = r.points.flatMap(p => p.changes);
        expect(changes.reduce((n,x) => n+x.reads,0)).toBe(8);
        expect(changes.some(x => x.update?.evicted)).toBe(true);
    } else {
        expect(r.archive?.compiled).toBeGreaterThan(0);
        if (r.job === 'correction') expect(calls('S14.decoder.needProjectionDecoder/1')).toBe(2);
        else expect(calls('S13.calls') + calls('S15.calls')).toBeGreaterThan(0);
    }
}

it('I2 integrated domains', async () => {
    expect(header.controls).toEqual([
        '0cb38733caa653d0243124ad766054218fca1a71e3acc968ee9e7a87e65ea4fb',
        '7d688f993def4774490e3f8e9b53af5abc90404bcac14ae356e10fb65b06e225',
        'b54d9275cf208863bf46803066c16e69383ace1754fae642aa403942200fbed1',
        '3f012d919db850ea3cf4210d0191f00293be5bcc328c963f4383f4dd3d600109',
        '90b91392b0d7783e1c9dc0993fd85d0a898afb6135a00964994d7f5dd12dd6a3',
        '76a52e74c114c8ab2f891b864adc93c06f812b7adb11c5253eee409d84ec84c5'
    ]);
    const runs: Result[] = previous?.runs ?? [];
    if (previous) expect(previous.header).toEqual(header);
    runs.forEach(verify);
    if (collecting) for (const job of jobs.slice(runs.length)) {
        try {
            const result = await execute(job);
            stage = 'verification';
            verify(result,runs.length);
            runs.push(result);
            writeFileSync(file,gzipSync(JSON.stringify({ header,runs })));
            console.info('I2',job,result.points.length);
        } catch (error) {
            const destination = Array.from({length:6},(_,i) => path('I2_failure'+(i+1))).find(p => !existsSync(p));
            if (destination) writeFileSync(destination,gzipSync(JSON.stringify({ header,job,stage,partial,
                error:String(error), stack:(error as Error).stack })));
            throw error;
        }
    }
    expect(runs).toHaveLength(jobs.length);
},3600000);
