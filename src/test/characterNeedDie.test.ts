import { expect, it, vi } from 'vitest';
// @ts-expect-error Node-only evidence.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Node-only evidence.
import { inflateSync, gzipSync, gunzipSync, deflateSync } from 'node:zlib';
// @ts-expect-error Node-only evidence.
import { Buffer } from 'node:buffer';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { restorePreparedCharacterRun } from '../assembled/character';
import { decisionHistoryView } from '../assembled/decisionView';
import { decodeCognitive as decode, receivingRecord as rec } from '../assembled/codecs';
import { dataItems, dataKey, dataField as f, dataText, dataIdentity, dataUnsigned } from '../campaign2/canonicalData';
import { readQ } from '../campaign2/cognitiveMath';
import { ExactRational as Q } from '../substrate/exactMath';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { canonicalEncode as enc, typedIdentifier, text, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { sha } from './fixtures/pressureAlternative';
import { calibration, decoder, directDie, installDirect, scopeChecks, version } from './fixtures/needDie';

const collect=process.env.CHARACTER_S7==='restore';
// Only load the M517 graph during name-filtered collection.
const fixture=collect ? await import('./fixtures/pressureCompetition') : undefined;
type Arm='A'|'B';
type Setup=Awaited<ReturnType<NonNullable<typeof fixture>['preparePair']>>[Arm];
const file='docs/planning/CHARACTER_REDUCTION_S7.json.gz';
const control=readFileSync(file.replace('S7','S6'));
const original='docs/planning/ASSEMBLED_CHARACTER_M517_NEED_EVIDENCE.json';
const read=(p:string):string=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const pin=(p:string)=>[p,sha(new TextEncoder().encode(read(p)))];
const preflight=readFileSync(file.replace('.json.gz','_FAILURE.json.gz'));
const first=readFileSync(file.replace('.json.gz','_FAILURE2.json.gz'));
const dataBytes=readFileSync(file);
const continuation=file.replace('.json.gz','_RESTORE.json.gz');
const header={primary:sha(dataBytes),first:sha(first),preflight:sha(preflight),reference:'205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',s6:sha(control),
    version,decoder,rng:RANDOM_ALGORITHM_VERSION,
    sources:['src/test/characterNeedDie.test.ts','src/test/fixtures/needDie.ts'].map(pin)};
type Point={at:number; save:string; digest:string; state:string; outputs:string; trace:string; history:string};
type Full=Point & { fields:Record<string,number>; outputAdds:number; costs:{events:Record<string,number>;
    draws:unknown[]; otherDrawRecords:number; episodeAdds:number; episodeRemovals:number} };
type Reference={mode:string; ids:Setup['ids']; run:string; points:Full[]};
function references() {
    expect(header.s6).toBe('05e0654bc6db11aab4bc5837e7c5e646f8274f71bff7a0253ebbfe4345f3106f');
    const s=JSON.parse(gunzipSync(control));
    expect([s.header.reference,s.header.rng]).toEqual([header.reference,header.rng]);
    for (const pair of s.header.sources) expect(pin(pair[0])).toEqual(pair);
    const [A,B]:Reference[]=s.runs;
    expect([A.mode,A.ids.name,B.mode,B.ids.name]).toEqual(['full','A','full','B']);
    return {A,B};
}
const rows=(v:V)=>dataItems(v,'list');
const name=(v:V)=>dataText(dataIdentity(v).payload);
const action=(v:V)=>name(f(rec(v,395n),2n));
const unpack=(s:string):Uint8Array=>new Uint8Array(inflateSync(Buffer.from(s,'base64')));
const same=(a:Uint8Array,b:Uint8Array)=>a.length===b.length && a.every((v,i)=>b[i]===v);
const total=(x:Record<string,number>)=>Object.values(x).reduce((a,b)=>a+b,0);
const empty={admissions:0,bindings:0,pressure:0,paths:[],unused:false};
type Work=ReturnType<ReturnType<typeof installDirect>>;
type Candidate=Point & {work:Work; counts?:ReturnType<typeof counts>};
type Trial={mode:'candidate'|'repeat'|'restore'; ids:Setup['ids']; run?:string; setup?:Work; points:Candidate[]};
const report={header,starts:[] as Trial[], guards:undefined as ReturnType<typeof scopeChecks>|undefined,
    dice:'', failure:'', pending:undefined as Work|undefined};
const task='definition/protocol-contact-one', refill='definition/protocol-contact-two';

// Byte equality licenses reusing the full trace census, including draw addresses.
function counts(p:Full) {
    return {fields:total(p.fields),events:total(p.costs.events),wakes:1,draws:p.costs.draws.length,
        otherDrawRecords:p.costs.otherDrawRecords,outputsAdded:p.outputAdds,
        episodesAdded:p.costs.episodeAdds,episodesRemoved:p.costs.episodeRemovals};
}
function probes() {
    const t=Q.of(60n);
    expect([19n,20n,21n,0n,60n,61n,-1n].map(n=>directDie(Q.of(n),t)))
        .toEqual([6n,6n,4n,6n,undefined,undefined,undefined]);
    expect(directDie(Q.of(1n,3n),Q.of(1n))).toBe(6n);
    expect(directDie(undefined,t)).toBeUndefined();
    expect(directDie(Q.of(0n),Q.of(0n))).toBeUndefined();
}

function exposure(arm:Arm,work:Work,outputs:readonly V[]) {
    const a=arm==='A', die=a?4:6;
    expect(work.paths).toHaveLength(1);
    const path=work.paths[0];
    if (path.path!==version) throw Error('Missing direct compilation');
    expect(work).toMatchObject({pressure:3,admissions:1,bindings:1,unused:false});
    expect(path).toMatchObject({decoder,die,upper:a?'21/1':'20/1',threshold:'60/1',otherDescriptions:2});
    const decisions=outputs.filter(v=>typeof v!=='boolean' && v.kind==='record' && v.schema.typeId===409n &&
        Number((f(rec(v,409n),2n) as {value:bigint}).value)===3);
    expect(decisions).toHaveLength(1);
    const decision=rec(decisions[0],409n), ctx=rec(f(decision,3n),408n);
    const hit=rows(f(ctx,3n)).filter(n=>sha(enc(n))===path.nucleus);
    expect(hit).toHaveLength(1);
    const nucleus=rec(hit[0],407n), identity=rec(f(nucleus,1n),404n);
    expect([action(f(identity,1n)),name(f(identity,2n)),Number(dataUnsigned(f(nucleus,4n)))])
        .toEqual([refill,'EmbodiedFuelDeficit',die]);
    expect(outputs.some(v=>sha(enc(v))===path.report)).toBe(true);
    const result=rec(f(rec(f(decision,4n),419n),2n),420n);
    expect(action(f(result,1n))).toBe(refill);
    const odds=rows(f(result,2n)).map(v=>{
        const p=rec(v,421n), x=readQ(f(p,2n));
        return [action(f(p,1n)),x.numerator+'/'+x.denominator];
    });
    expect(odds.sort()).toEqual([[task,a?'2/3':'1/2'],[refill,a?'1/3':'1/2']]);
}

function checkPoint(arm:Arm,p:Candidate,full:Full,prior?:Candidate) {
    const bytes=unpack(p.save), baseline=unpack(full.save);
    expect([p.at,p.digest,p.state,p.outputs,p.trace,p.history])
        .toEqual([full.at,full.digest,full.state,full.outputs,full.trace,full.history]);
    expect(sha(bytes)).toBe(p.digest);
    expect(same(bytes,baseline)).toBe(true);
    if (prior) {
        expect(same(bytes,unpack(prior.save))).toBe(true);
        expect(p.work).toEqual(prior.work);
    }
    if (p.at===1) expect(p.work).toEqual(empty);
    if (p.at===2) expect(p.work).toEqual({...empty,admissions:1,paths:[{path:'full',bound:false}]});
    if (p.at===3) exposure(arm,p.work,rows(f(rec(decode(bytes),132n),12n)));
}

function checkSaved(data:typeof report,refs:ReturnType<typeof references>) {
    expect(sha(dataBytes)).toBe('4a885b090e55a8ace22993d1d178ea7508fd890bc0e1c986d5f6347fa8392f6d');
    // Original collector differs only on the harness side. Pin its whole
    // receipt above and compare the alternative, decoder and inputs here.
    const {primary,...previous}=header;
    expect({...data.header,sources:data.header.sources.slice(1)}).toEqual({...previous,sources:header.sources.slice(1)});
    expect(data.starts[0]).toEqual(JSON.parse(gunzipSync(first)).starts[0]);
    expect(data.failure).toContain('admissions: 1');
    expect(data.starts.map(r=>[r.ids.name,r.mode])).toEqual([
        ['A','candidate'],['B','candidate'],['B','repeat'],['B','restore']]);
    expect(data.guards).toBeDefined();
    expect(Object.values(data.guards!)).toEqual(Array(12).fill(true));
    expect(data.dice).toMatch(/^[0-9a-f]{64}$/);
    for (const [i,r] of data.starts.entries()) {
        const arm=r.ids.name, full=refs[arm];
        expect(r.ids).toEqual(full.ids);
        expect(r.run).toBe(full.run);
        expect(r.setup).toEqual(i===3?data.starts[1].points[1].work:empty);
        expect(r.points.map(p=>p.at)).toEqual(i===3?[]:[1,2,3]);
        for (const p of r.points) {
            const ref=full.points[p.at-1];
            checkPoint(arm,p,ref,i>1?data.starts[1].points[p.at-1]:undefined);
            expect(p.counts).toEqual(counts(ref));
        }
    }
}

async function execute(setup:Setup,dice:V,full:Reference,mode:'restore',prior:Trial) {
    const {ids,model,input}=setup;
    expect(ids).toEqual(full.ids);
    const resume=unpack(prior.points[1].save);
    if (report.starts.length || mode!=='restore' || !resume) throw Error('One restore only');
    const drain=installDirect(dice);
    const r:Trial={ids,mode,points:[]};
    report.starts.push(r);
    console.info('S7 start',ids.name,mode);
    try {
        const run=await restorePreparedCharacterRun(model,
            {initialState:input.initialState,orderedInputs:input.orderedInputs,save:resume});
        r.run=sha(run.runIdentity());
        r.setup=drain();
        expect(r.run).toBe(full.run);
        // Restore replays both earlier instants. Only 2 had an admission.
        expect(r.setup).toEqual(prior!.points[1].work);
        expect(same(run.save(),resume)).toBe(true);
        {
            const at=3;
            expect(await run.settleNextInstant()).toBe(true);
            const bytes=run.save(), work=drain(), snap=run.snapshot(), history=run.decisionHistory();
            const p:Candidate={at,work,digest:sha(bytes),state:sha(snap.state),outputs:sha(snap.outputs),
                trace:sha(snap.trace),history:sha(history),save:deflateSync(bytes).toString('base64')};
            r.points.push(p);
            const ref=full.points[at-1];
            checkPoint(ids.name,p,ref,prior?.points[at-1]);
            const s=rec(decode(unpack(ref.save)),132n);
            for (const [i,channel] of [[5n,snap.state],[11n,snap.trace],[12n,snap.outputs]] as const)
                expect(same(channel,enc(f(s,i)))).toBe(true);
            expect(same(history,enc(decisionHistoryView(rows(f(s,12n)),rows(f(s,11n)))))).toBe(true);
            p.counts=counts(ref);
            console.info('S7 exact',ids.name,at,work.paths[0]?.path);
        }
        return r;
    } catch (err) {
        report.pending=drain();
        throw err;
    } finally { vi.restoreAllMocks(); }
}

function persist(path:string) {
    const bytes=gzipSync(JSON.stringify(report),{level:9});
    if (bytes.length+preflight.length+first.length+dataBytes.length>5*1024*1024) throw Error('S7 receipt cap');
    writeFileSync(path,bytes,{flag:'wx'});
}

it('S7 direct hunger die',async()=>{
    expect(header.preflight).toBe('2635c58d6fe931ae3bbfd6d85890f22ce8044bec1e979454bf97888b7700dd79');
    expect(JSON.parse(gunzipSync(preflight)).starts).toEqual([]);
    probes();
    const refs=references();
    // Arm A completed before a detached probe constructed an illegal label.
    // Reuse those bytes, pinning the running alternative separately from probes.
    expect(header.first).toBe('1afc36cb2618f63691add0a48b6d27ef0b0a35cb33735b6d4e2234b45be28164');
    const body=read('src/test/fixtures/needDie.ts').split('// Detached probes')[0];
    expect(sha(new TextEncoder().encode(body))).toBe('d3176b12b0fa89319f18b82dcebce6b807c8d0703657f844630d346beabffba3');
    const partial:typeof report=JSON.parse(gunzipSync(first));
    expect(partial.starts).toHaveLength(1);
    const [a]=partial.starts;
    expect(a.ids).toEqual(refs.A.ids);
    expect(a.run).toBe(refs.A.run);
    expect(a.setup).toEqual(empty);
    expect(a.points.map(p=>p.at)).toEqual([1,2,3]);
    for (const p of a.points) checkPoint('A',p,refs.A.points[p.at-1]);
    const primary:typeof report=JSON.parse(gunzipSync(dataBytes));
    checkSaved(primary,refs);
    const b=primary.starts[1];
    function checkContinuation(data:typeof report) {
        expect(data.header).toEqual(header);
        expect(data.dice).toBe(primary.dice);
        expect(data.failure).toBe('');
        expect(data.starts).toHaveLength(1);
        const [restored]=data.starts;
        expect(restored.mode).toBe('restore');
        expect(restored.ids).toEqual(b.ids);
        expect(restored.run).toBe(b.run);
        expect(restored.setup).toEqual(b.points[1].work);
        expect(restored.points.map(p=>p.at)).toEqual([3]);
        checkPoint('B',restored.points[0],refs.B.points[2],b.points[2]);
        expect(restored.points[0].counts).toEqual(b.points[2].counts);
    }
    if (!collect) return checkContinuation(JSON.parse(gunzipSync(readFileSync(continuation))));
    if (existsSync(continuation)) throw Error('S7 restore receipt already present');
    try {
        const pair=await fixture!.preparePair(JSON.parse(read(original)).joint);
        // Pin the entire declared dice calibration, including modifier units,
        // from the same input fixture, independently of either decision.
        const {fixture:base}=await import('./fixtures/assembledNeedCurrent');
        const {lift}=await import('./fixtures/assembledActivationNative');
        const registry=lift(base({goals:true})).s.registry;
        const diceId=dataKey(typedIdentifier(1027,text('definition/task-reason-dice')));
        const def=dataItems(rows(decode(registry))[0],'set').find(v=>typeof v!=='boolean' &&
            v.kind==='record' && v.schema.typeId===171n && dataKey(f(rec(v,171n),1n))===diceId);
        const dice=f(rec(def!,171n),4n);
        expect(calibration(dice)).toBeDefined();
        report.dice=sha(enc(dice));
        expect(report.dice).toBe(partial.dice);
        expect(pair.A.ids).toEqual(a.ids);
        expect(report.dice).toBe(primary.dice);
        await execute(pair.B,dice,refs.B,'restore',b);
        checkContinuation(JSON.parse(JSON.stringify(report)));
        persist(continuation);
    } catch (error) {
        report.failure=String(error).slice(0,1600);
        persist(continuation);
        throw error;
    }
},540000);
