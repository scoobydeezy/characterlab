import { expect, it, vi } from 'vitest';
// @ts-expect-error Node-only evidence.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Node-only evidence.
import { inflateRawSync, deflateRawSync, gzipSync, gunzipSync } from 'node:zlib';
// @ts-expect-error Node-only evidence.
import { Buffer } from 'node:buffer';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { createCharacterRun, restorePreparedCharacterRun, prepareCharacterModel,
    characterModelIdentity } from '../assembled/character';
import { decodeCognitive as decode, receivingRecord as rec } from '../assembled/codecs';
import { decisionHistoryView,decisionPresentationView } from '../assembled/decisionView';
import { REASON_SOURCE_REPORT } from '../assembled/reasons';
import { dataField as f, dataKey as key, dataItems, dataText, dataIdentity, dataUnsigned } from '../campaign2/canonicalData';
import { readQ } from '../campaign2/cognitiveMath';
import { canonicalEncode as enc, type CanonicalValue as V, list, text, typedIdentifier } from '../substrate/canonicalEncoding';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { fields, traceCosts } from './fixtures/reductionObservation';
import { sha } from './fixtures/pressureAlternative';
import { version, decoder, installProjection } from './fixtures/needProjection';

const collect=process.env.CHARACTER_S14==='collect';
// The historical fixture graph registers unrelated tests. Load only in
// the isolated name-filtered collector. Normal test runs verify the receipt.
const modules=collect ? {
    craving:await import('./fixtures/assembledCraving'),
    final:await import('./fixtures/assembledHabitFinal')
} : undefined;
const dir='docs/planning/', file=dir+'CHARACTER_REDUCTION_S14.json.gz';
const archive=(n:number)=>dir+'ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json';
const source=(p:string):string=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const pin=(p:string)=>[p,sha(new TextEncoder().encode(source(p)))];
const header={reference:'205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',version,decoder,rng:RANDOM_ALGORITHM_VERSION,
    sources:[archive(470),archive(471),'src/test/characterNeedProjection.test.ts','src/test/cravingFixtures.ts',
        ...['needProjection','assembledCraving','assembledHabitFinal','assembledGeneralHabit','pressureAlternative',
            'reductionObservation'].map(n=>'src/test/fixtures/'+n+'.ts'),
        ...['need','relief','reasons','standingRounding','character','execution','runtime','body','codecs'].map(n=>'src/assembled/'+n+'.ts')].map(pin)};
const names=['mixed','restrained','correction'] as const;
type Arm=typeof names[number];
type Mode='candidate'|'repeat'|'restore';
type Packed={sha256:string;length:number;deflateBase64:string};
type Control={registry:string;priorRegistry:string;initial:string;inputs:string;header:string;
    prefixes:{at:string;save:string}[];terminal:Packed;save2:Packed;state:Packed;
    probes:{at:number;urge:string|null;pressure:string|null;expectation:string|null;eligible:boolean;
        choice:number|null;pA:string;appraisal:Packed;history:number;draws:{span:string;result:string}[]}[]};
const clocks=[0,1,2,3,4,5,23,24,30,101];
const rows=(v:V)=>dataItems(v,'list');
const is=(v:V,t:bigint)=>typeof v!=='boolean' && v.kind==='record' && v.schema.typeId===t;
const same=(a:Uint8Array,b:Uint8Array)=>a.length===b.length && a.every((x,i)=>x===b[i]);
function unpack(p:Packed) {
    const bytes=new Uint8Array(inflateRawSync(Buffer.from(p.deflateBase64,'base64')));
    expect([bytes.length,sha(bytes)]).toEqual([p.length,p.sha256]);
    return bytes;
}
const pack=(bytes:Uint8Array):Packed=>({length:bytes.length,sha256:sha(bytes),
    deflateBase64:deflateRawSync(bytes).toString('base64')});
function controls():Record<Arm,Control> {
    expect(header.sources.slice(0,2).map(x=>x[1])).toEqual([
        '7b9f84abf690fb8179d397aa94010d485c1a77a7673bb66359b96ef5c44f7ae1',
        'b40911517b9285a1d8875d8095ceafe278ac8460e12facc753f314b9cedf5692']);
    const a=JSON.parse(source(archive(470))), b=JSON.parse(source(archive(471)));
    return {mixed:a.m370.mixed,restrained:b.m371.restrained,correction:b.m371.correction};
}

type Work=ReturnType<ReturnType<typeof installProjection>>;
type Costs=NonNullable<ReturnType<Awaited<ReturnType<typeof traceCosts>>['get']>>;
type Point={at:number;save:string;state:string;outputs:string;trace:string;history:string;player:string;
    work:Work;fields:ReturnType<typeof fields>;added:number;costs?:Costs};
type Trial={arm:Arm;mode:Mode;model:string;run:string;dice:string;setup:Work;points:Point[]};
const report={header,starts:[] as Trial[],
    split:undefined as Packed|undefined,failedSave:undefined as Packed|undefined,
    failure:'',pending:[] as Work};
const total=(counts:Record<string,number>)=>Object.values(counts).reduce((n,v)=>n+v,0);
const contacts=['definition/protocol-contact-one','definition/protocol-contact-two'];
const action=(v:V)=>dataText(dataIdentity(f(rec(v,395n),2n)).payload);
const ratio=(v:V)=>{const q=readQ(v);return q.numerator+'/'+q.denominator;};
const tagged=(v:V,tag:string)=>typeof v!=='boolean' && v.kind==='list' &&
    v.items.length>0 && key(v.items[0])===key(text(tag));

// Check the actual consuming decision and emitted report, independently
// of save equality. The two routes share a sample but have different bases.
function exposure(arm:Arm,p:Point,fresh:readonly V[],control:Control) {
    const {at,work}=p;
    if (at<1 || at>4) return expect(work).toEqual([]);
    const probe=control.probes[at-1];
    expect(probe.at).toBe(at);
    const reports=fresh.filter(x=>tagged(x,REASON_SOURCE_REPORT));
    const decisions=fresh.filter(x=>is(x,409n));
    expect([work.length,reports.length,decisions.length]).toEqual([1,1,1]);
    const path=work[0];
    expect([path.at,path.eligible,path.appraisal]).toEqual([at,probe.eligible,probe.appraisal.sha256]);
    for (const h of [path.offerReport,path.reasonReport]) expect(fresh.some(x=>sha(enc(x))===h)).toBe(true);
    const d=rec(decisions[0],409n), ctx=rec(f(d,3n),408n);
    const ns=rows(f(ctx,3n)), raw=rec(f(ctx,2n),403n);
    expect(rows(f(raw,6n))).toHaveLength(0);
    const ds=rows(f(raw,7n));
    const expected=at<3?0:arm==='restrained'?1:2;
    expect(path.signals).toEqual(ds.map(v=>sha(enc(v))));
    expect([ns.length,ds.length]).toEqual([expected,expected]);
    expect(fresh.some(x=>sha(enc(x))===probe.appraisal.sha256)).toBe(true);
    if (at<3) return expect([path.offer,path.reason,path.assessed]).toEqual(['full','full',0]);
    expect([path.offer,path.reason,path.decoder,path.assessed]).toEqual([version,version,decoder,1]);
    const direct=at===3?6:4;
    const basis:string[][]=[];
    for (const [i,n] of ns.entries()) {
        const nucleus=rec(n,407n), candidate=f(rec(f(nucleus,1n),404n),1n);
        const index=contacts.indexOf(action(candidate));
        expect(index).toBeGreaterThanOrEqual(0);
        const signal=ds.map(v=>rec(rows(v)[2],402n)).find(s=>
            key(f(rec(f(s,1n),401n),1n))===key(candidate))!;
        const evidence=f(signal,3n), weights=f(rec(evidence,400n),1n);
        if (typeof weights==='boolean'||weights.kind!=='map') throw Error('Missing support');
        basis[index]=weights.entries.map(([atom])=>key(atom));
        expect([Number(dataUnsigned(f(nucleus,4n))),ratio(f(signal,2n))]).toEqual(index===0?
            [4,probe.urge]:[direct,probe.pressure]);
    }
    expect(basis[1]).toHaveLength(1);
    if (arm==='restrained') expect(basis[0]).toBeUndefined();
    else {
        expect(basis[0]).toContain(basis[1][0]);
        expect(basis[0]).toHaveLength(arm==='correction' && at===4?4:3);
    }
    const choice=rec(f(rec(f(d,4n),419n),2n),420n);
    const odds=rows(f(choice,2n)).map(v=>rec(v,421n));
    const first=odds.find(x=>action(f(x,1n))===contacts[0]);
    expect([odds.length,first?ratio(f(first,2n)):'0/1',probe.pA,action(f(choice,1n))])
        .toEqual([expected,probe.pA,arm==='restrained'?'0/1':at===3?'1/3':'1/2',contacts[probe.choice!]]);
    expect(p.costs!.draws.map(d=>[d.span,d.result])).toEqual(probe.draws.map(d=>[d.span,d.result]));
}

function checkSaved(data:typeof report,refs:Record<Arm,Control>) {
    expect(data.header).toEqual(header);
    expect(data.failure).toBe('');
    expect(data.starts.map(x=>[x.arm,x.mode])).toEqual([...names.map(n=>[n,'candidate']),
        ['correction','repeat'],['correction','restore']]);
    const original=data.starts[2];
    expect(sha(unpack(data.split!))).toBe(original.points[3].save);
    for (const r of data.starts) {
        const c=refs[r.arm], resume=r.mode==='restore';
        expect(r.points.map(p=>p.at)).toEqual(resume?clocks.slice(4):clocks);
        expect(r.setup).toEqual(resume?original.points.slice(0,4).flatMap(p=>p.work):[]);
        expect([r.model,r.run,r.dice].every(x=>/^[0-9a-f]{64}$/.test(x))).toBe(true);
        if (r.mode!=='candidate') expect([r.model,r.run,r.dice]).toEqual([original.model,original.run,original.dice]);
        for (const p of r.points) {
            const i=clocks.indexOf(p.at);
            expect(p.save).toBe(c.prefixes[i].save);
            if (r.mode!=='candidate') expect(p).toEqual(original.points[i]);
            if (p.at===3 || p.at===4) {
                const path=p.work[0];
                const n=r.arm==='restrained'?1:2;
                expect([path.offer,path.reason,path.decoder,path.options,path.visits,path.fullVisits,
                    path.assessed,path.signals.length,path.fallbackChecks])
                    .toEqual([version,version,decoder,n,n,n+1,1,n,[true,true]]);
            } else expect(p.work.map(x=>x.offer)).toEqual([1,2].includes(p.at)?['full']:[]);
        }
    }
}

async function prepare(arm:Arm,c:Control) {
    const {final,craving}=modules!;
    const {s,d,header:coupling,prior}=final.finalRelief(craving.fixture(arm));
    expect([sha(s.registry),sha(prior.registry),sha(d.initialState),sha(d.orderedInputs),sha(enc(coupling))])
        .toEqual([c.registry,c.priorRegistry,c.initial,c.inputs,c.header]);
    expect(Array.from(d.runSeed)).toEqual(Array(32).fill(0));
    const id=key(typedIdentifier(1027,text('definition/task-reason-dice')));
    const def=dataItems(rows(decode(s.registry))[0],'set').find(v=>
        is(v,171n) && key(f(rec(v,171n),1n))===id);
    const dice=f(rec(def!,171n),4n);
    expect(s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    const model=await prepareCharacterModel(s);
    const terminal=unpack(c.terminal), two=unpack(c.save2), saved=rec(decode(terminal),132n);
    expect(c.prefixes.map(x=>Number(x.at))).toEqual(clocks);
    expect([sha(two),sha(terminal)]).toEqual([c.prefixes[2].save,c.prefixes.at(-1)!.save]);
    expect(same(characterModelIdentity(model),enc(f(saved,2n)))).toBe(true);
    const outputs=rows(f(saved,12n)), trace=rows(f(saved,11n));
    expect(c.probes.map(p=>[p.at,p.pressure,p.urge,p.eligible,p.pA])).toEqual([
        [1,null,null,false,'0/1'],[2,null,null,false,'0/1'],
        [3,'2/3','1/3',arm!=='restrained',arm==='restrained'?'0/1':'1/3'],
        [4,'1/3',arm==='correction'?'1/9':'1/6',arm!=='restrained',arm==='restrained'?'0/1':'1/2']]);
    const decisions=outputs.filter(v=>is(v,409n)).map(v=>rec(v,409n));
    expect(decisions.map(d=>rows(f(rec(f(d,3n),408n),3n)).length)).toEqual(
        arm==='restrained'?[0,0,1,1]:[0,0,2,2]);
    for (const p of c.probes) expect(outputs.some(v=>sha(enc(v))===p.appraisal.sha256)).toBe(true);
    const costs=await traceCosts(enc(f(saved,11n)));
    const timeline=trace.map(t=>Number((f(rec(f(rec(t,160n),4n),130n),2n) as {value:bigint}).value));
    return {arm,dice,model,d,c,two,terminal,outputs,trace,timeline,costs,runId:enc(f(saved,3n))};
}

async function execute(setup:Awaited<ReturnType<typeof prepare>>,mode:Mode,prior?:Uint8Array[]) {
    const {arm,dice,model,d,c,outputs,trace,timeline,costs}=setup;
    if (report.starts.length>=5) throw Error('S14 start cap');
    const resume=mode==='restore'?unpack(report.split!):undefined;
    const r:Trial={arm,mode,model:sha(characterModelIdentity(model)),run:'',dice:sha(enc(dice)),setup:[],points:[]};
    const drain=installProjection();
    const saved:Uint8Array[]=[];
    let latest:Uint8Array|undefined;
    report.starts.push(r);
    console.info('S14 start',arm,mode);
    try {
        const run=resume?await restorePreparedCharacterRun(model,
            {initialState:d.initialState,orderedInputs:d.orderedInputs,save:resume}):await createCharacterRun(model,d);
        r.setup=drain();
        r.run=sha(run.runIdentity());
        expect(same(run.runIdentity(),setup.runId)).toBe(true);
        let offset=0;
        if (resume) {
            expect(same(run.save(),resume) && same(resume,prior![3])).toBe(true);
            expect(r.setup).toEqual(report.starts[2].points.slice(0,4).flatMap(p=>p.work));
            offset=rows(f(rec(decode(resume),132n),12n)).length;
        } else expect(r.setup).toEqual([]);
        for (let i=resume?4:0;i<clocks.length;i++) {
            const at=clocks[i];
            if (i) expect(await run.settleNextInstant()).toBe(true);
            const bytes=run.save();
            latest=bytes;
            const snap=run.snapshot(), history=run.decisionHistory(), work=drain();
            const os=rows(decode(snap.outputs)), fresh=os.slice(offset);
            const p:Point={at,save:sha(bytes),state:sha(snap.state),trace:sha(snap.trace),outputs:sha(snap.outputs),
                history:sha(history),player:sha(run.decisionPresentation()),added:fresh.length,fields:fields(snap.state),costs:costs.get(at),work};
            r.points.push(p);
            expect(Number(snap.clock)).toBe(at);
            expect(p.save,arm+' at '+at).toBe(c.prefixes[i].save);
            if (at===2) expect(same(bytes,setup.two)).toBe(true);
            if (at===101) expect(same(bytes,setup.terminal)).toBe(true);
            if (prior) {
                expect(same(bytes,prior[i])).toBe(true);
                expect(p).toEqual(report.starts[2].points[i]);
            }
            // Prefix hashes independently pin output count. Compare the actual
            // channels to the corresponding bytes from the original terminal.
            const referenceOutputs=outputs.slice(0,os.length);
            const referenceTrace=trace.filter((_,j)=>timeline[j]<=at);
            expect(same(snap.outputs,enc(list(referenceOutputs)))).toBe(true);
            expect(same(snap.trace,enc(list(referenceTrace)))).toBe(true);
            expect(same(history,enc(decisionHistoryView(referenceOutputs,referenceTrace)))).toBe(true);
            expect(same(run.decisionPresentation(),enc(decisionPresentationView(referenceOutputs)))).toBe(true);
            if (at) expect(p.costs).toBeDefined();
            exposure(arm,p,fresh,c);
            if (at===3 || at===4) console.info('S14 exact',arm,at,c.probes[at-1].pA);
            if (arm==='correction' && mode==='candidate') {
                saved.push(bytes);
                if (at===3) report.split=pack(bytes);
            }
            offset=os.length;
        }
        expect(run.diagnostic()).toBeUndefined();
        console.info('S14 through 101',arm,mode,r.points.length,'checkpoints',
            r.points.reduce((n,p)=>n+total(p.costs?.events??{}),0),'events');
        return saved;
    } catch (error) {
        report.pending=drain();
        if (latest) report.failedSave=pack(latest);
        throw error;
    } finally { vi.restoreAllMocks(); }
}

function persist(path:string) {
    const bytes=gzipSync(JSON.stringify(report),{level:9});
    if (bytes.length>5*1024*1024) throw Error('S14 evidence cap');
    writeFileSync(path,bytes,{flag:'wx'});
}
it('S14 Need projection',async()=>{
    const refs=controls();
    if (!collect) return checkSaved(JSON.parse(gunzipSync(readFileSync(file))),refs);
    const failure=file.replace('.json.gz','_FAILURE.json.gz');
    if (existsSync(file)||existsSync(failure)) throw Error('S14 receipt already present');
    try {
        const [mixed,restrained,correction]=names;
        const a=await prepare(mixed,refs.mixed), b=await prepare(restrained,refs.restrained);
        const c=await prepare(correction,refs.correction);
        await execute(a,'candidate');
        await execute(b,'candidate');
        const own=await execute(c,'candidate');
        await execute(c,'repeat',own);
        await execute(c,'restore',own);
        checkSaved(JSON.parse(JSON.stringify(report)),refs);
        persist(file);
    } catch (error) {
        report.failure=String(error).slice(0,1800);
        persist(failure);
        throw error;
    }
},540000);
