import {chartPoints,numericValue} from '../ui/inspection';
import { inspectRecord } from '../ui/archive';
import { it, expect } from 'vitest';
import { compareInspection, pairedDraws, type InspectionRun } from '../ui/inspection';
import { runBreadthArm, readBreadthManifest, compareBreadth } from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import reference from '../ui/breadthBaseline.json';
import { recordRun } from '../ui/execution';
import { defaultSetup } from '../ui/setup';
// @ts-expect-error Node-only selection of one fixed test group.
import process from 'node:process';
const sample = (): InspectionRun => ({ label: 'test', implementation: 'test adapter', schedule: [], seed: 'same', frames: [{ at: 1, evidence: [], events: [], estimate: null, reports: 0, cooperations: 0, decisions: [], inspection: { version: 'inspection/1', stateLayout: 'x', fields: [{ key: 'x', group: 'Memory', label: 'Known quantity', value: '0', status: 'known' }], state: [], trace: [], draws: [{ algorithm:'test-rng',key: 'k', address: 'a', purpose: 'reason', result: '0', span: '2' }], stateBytes: 1, outputBytes: 1, traceBytes: 1 } }] });
it('UI13 semantic matching rejects missing checkpoints, unsupported/duplicate fields and unverified draws', () => {
    const a = sample(), b = structuredClone(a);
    b.implementation = 'different layout';
    b.frames[0].inspection!.stateLayout = 'different';
    b.frames[0].inspection!.cost = { settleMs: 99, projectMs: 88 };
    expect(compareInspection(a, b).complete).toBe(true);
    b.frames[0].inspection!.fields[0].status = 'unknown';
    expect(compareInspection(a, b).first?.status).toBe('different');
    b.frames[0].inspection!.fields = [];
    expect(compareInspection(a, b).first?.status).toBe('missing');
    b.frames = [];
    expect(compareInspection(a, b).first?.key).toBe('checkpoint');
    b.frames = structuredClone(a.frames);
    b.frames[0].inspection!.fields[0].status = 'unsupported';
    expect(compareInspection(a, b).first?.status).toBe('unsupported');
    b.frames[0].inspection!.fields.push({ ...b.frames[0].inspection!.fields[0] });
    expect(compareInspection(a, b).first?.key).toBe('keys');
    expect(pairedDraws(a, a, 1).matched).toBe(1);
    const otherAlgorithm=structuredClone(a);otherAlgorithm.frames[0].inspection!.draws[0].algorithm='other';expect(pairedDraws(a,otherAlgorithm,1).matched).toBe(0);
    expect(pairedDraws(a, { ...a, seed: 'other' }, 1).matched).toBe(0);
    const changed = structuredClone(a);
    changed.frames[0].inspection!.draws[0].span = '3';
    expect(pairedDraws(a, changed, 1).matched).toBe(0);
});
const m = readBreadthManifest(manifest);
for (const id of (process.env.UI13_CASES ?? 'need,identity,attachment').split(','))
    it('UI13 unchanged native ' + id + ' pair remains inspectable', async () => {
        const c = m.cases.find(c => c.id === id)!;
        for (const arm of [0, 1]) {
            const { result } = await runBreadthArm(m, c, arm);
            expect(compareBreadth(result, { ...reference, format: 'characterlab-breadth-baseline/1' })).toBe('Exact reference match');
            expect(result.frames?.length).toBe(result.checkpoints.length);
            expect(result.frames?.every(f => !!f.inspection?.fields.length && f.inspection.stateBytes > 0)).toBe(true);
            expect(result.frames!.every(f=>new Set(f.inspection!.fields.map(v=>v.key)).size===f.inspection!.fields.length)).toBe(true);
            expect(compareInspection({label:'native',implementation:'full',schedule:[],frames:result.frames!},{label:'native',implementation:'full',schedule:[],frames:result.frames!}).complete).toBe(true);
            expect(result.schedule?.length).toBeGreaterThan(0);
            expect(result.frames!.at(-1)!.inspection!.state.length).toBeGreaterThan(0);
            console.info('UI13 preserved ' + id + '/' + arm);
        }
    }, 590000);
it('UI13 ordinary Control uses the same inspection contract', async () => {
    const r = await recordRun(defaultSetup, undefined, { seed: '0', steps: 1 });
    expect(r.record.frames[0].inspection?.version).toBe('inspection/1');
    expect(r.record.frames[0].inspection?.trace.length).toBeGreaterThan(0);
    expect(r.record.schedule!.length).toBeGreaterThan(0);
    expect(r.record.seedIdentity).toMatch(/^[a-f0-9]{64}$/);
    expect(inspectRecord(r.record).frames[0].inspection?.cost?.settleMs).toBeGreaterThan(0);
    expect(inspectRecord({ ...r.record, measurement: undefined }).frames[0].inspection?.cost).toBeUndefined();
}, 120000);

it('UI15 charts keep missing/unknown gaps and exact values',()=>{const r=sample();r.frames[0].inspection!.fields[0].value='1/3';expect(chartPoints(r,'x',[1,2])).toEqual([{at:1,exact:'1/3',value:1/3},{at:2,exact:undefined,value:undefined}]);r.frames[0].inspection!.fields[0].status='unknown';expect(chartPoints(r,'x')[0].value).toBeUndefined();expect(numericValue('0')).toBe(0);expect(numericValue('Unknown')).toBeUndefined();expect(numericValue('1/0')).toBeUndefined();});
it('UI15 recorded arbitration and draws remain inspectable',async()=>{const r=await recordRun(defaultSetup,undefined,{seed:'0',steps:4});const f=r.record.frames.at(-1)!;expect(f.responses![0].nuclei!.length).toBeGreaterThan(0);expect(f.responses![0].nuclei!.every(n=>n.distribution.includes('/'))).toBe(true);expect(f.inspection!.draws.length).toBeGreaterThan(0);expect(pairedDraws(inspectRecord(r.record),inspectRecord(r.record),4).status).toBe('All recorded draws paired');},180000);
