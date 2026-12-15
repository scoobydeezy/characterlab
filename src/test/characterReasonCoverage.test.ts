import { expect, it, vi } from 'vitest';
// @ts-expect-error Node-only evidence.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Node-only evidence.
import { deflateRawSync, inflateRawSync, gzipSync, gunzipSync } from 'node:zlib';
// @ts-expect-error Node-only evidence.
import { Buffer } from 'node:buffer';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { createCharacterRun, restorePreparedCharacterRun, prepareCharacterModel,
    characterModelIdentity } from '../assembled/character';
import { decodeCognitive as decode, receivingRecord as rec } from '../assembled/codecs';
import { REASON_EVIDENCE, REASON_PRODUCED } from '../assembled/reasonEvidence';
import { REASON_SOURCE_REPORT } from '../assembled/reasons';
import { dataField as f, dataItems, dataKey as key, dataText, dataUnsigned as uint } from '../campaign2/canonicalData';
import { readQ } from '../campaign2/cognitiveMath';
import { canonicalEncode as enc, list, text, unsigned as u, set, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { fields, traceCosts } from './fixtures/reductionObservation';
import { sha } from './fixtures/pressureAlternative';
import { version, decoder, installCoverage, detached, type Probe } from './fixtures/reasonCoverage';

const collect=process.env.CHARACTER_S10==='collect';
// Receipt inspection never loads the character scenarios.
const modules=collect ? {
    evidence:await import('./fixtures/assembledReasonEvidence'),
    reference:await import('./fixtures/assembledReasonReference'),
    tasks:await import('./fixtures/assembledDecisionRegimes'),
    current:await import('./fixtures/assembledAttentionRolesFinal')
} : undefined;
const file='docs/planning/CHARACTER_REDUCTION_S10.json.gz';
const source=(p:string):string=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const pin=(p:string)=>[p,sha(new TextEncoder().encode(source(p)))];
const header={reference:'205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',version,decoder,rng:RANDOM_ALGORITHM_VERSION,
    sources:['src/test/characterReasonCoverage.test.ts','src/test/assembledReasonFinalReplay.test.ts',
        ...['reasonCoverage','assembledReasonSources','assembledReasonReference','assembledAttentionRolesFinal',
            'assembledReasonEvidence','assembledDecisionRegimes','assembledReasonCorrespondence',
            'assembledFinalCandidate','assembledSkillCarry','pressureAlternative','reductionObservation']
            .map(n=>'src/test/fixtures/'+n+'.ts'),
        ...['reasons','reasonEvidence','standingRounding','character','execution','codecs']
            .map(n=>'src/assembled/'+n+'.ts')].map(pin)};
type Arm='original'|'shared';
type Mode='full'|'candidate'|'repeat'|'restore';
const rows=(v:V)=>dataItems(v,'list');
const hash=(v:V)=>sha(enc(v));
const same=(a:Uint8Array,b:Uint8Array)=>a.length===b.length && a.every((v,i)=>v===b[i]);
const pack=(bytes:Uint8Array):string=>deflateRawSync(bytes).toString('base64');
const unpack=(s:string)=>new Uint8Array(inflateRawSync(Buffer.from(s,'base64')));
const ratio=(v:V)=>{const q=readQ(v);return q.numerator+'/'+q.denominator;};
const is=(v:V,t:bigint)=>typeof v!=='boolean' && v.kind==='record' && v.schema.typeId===t;

// M432. Two permitted physical readings at 10. B alone changes the
// second declaration's channel. No edits to ordered inputs or signals.
async function prepare(arm:Arm) {
    const {evidence,reference,current}=modules!;
    const parent=evidence.fixture(3);
    const slots=[...rows(decode(parent.s.registry))], last=rows(slots[slots.length-1]);
    expect(last[0]).toEqual(text(REASON_EVIDENCE));
    const descriptions=[...rows(last[1])], second=[...rows(descriptions[1])];
    expect([second[0],second[4]]).toEqual([text('reading2'),set([u(2)])]);
    if (arm==='shared') {
        second[4]=set([u(1)]);
        descriptions[1]=list(second);
        slots[slots.length-1]=list([last[0],list(descriptions)]);
    }
    const registry=enc(list(slots));
    if (arm==='original') expect(same(parent.s.registry,registry)).toBe(true);
    const {s,d}=current.receiveRoles(reference.promote({...parent,s:{...parent.s,registry}}));
    expect(s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    expect(Array.from(d.runSeed)).toEqual(Array(32).fill(0));
    const model=await prepareCharacterModel(s), dice=reference.definition(s);
    const ids={arm,rules:s.rulesVersion,registry:sha(s.registry),content:sha(s.content),parameters:sha(s.parameters),
        initial:sha(d.initialState),inputs:sha(d.orderedInputs),seed:Array.from(d.runSeed),
        model:sha(characterModelIdentity(model)),dice:hash(dice),declarations:hash(list(descriptions))};
    return {ids,dice,d,model};
}
type Setup=Awaited<ReturnType<typeof prepare>>;
type Work=ReturnType<ReturnType<typeof installCoverage>>;
type Point={at:number;state:string;trace:string;outputs:string;history:string;save:string;added:number;
    fields:ReturnType<typeof fields>;work:Work;decision?:ReturnType<typeof witness>};
type Run={ids:Setup['ids'];mode:Mode;implementation:string;decoder:string;run:string;setup:Work;
    points:Point[];costs:[number,unknown][];terminal?:string};
const report={header,runs:[] as Run[],checks:[] as Probe[],failure:'',failedSave:'',pending:[] as Work,split:''};
const named=(v:V,label:string)=>typeof v!=='boolean' && v.kind==='list' &&
    v.items.length && key(v.items[0])===key(text(label));

function witness(fresh:readonly V[],work:Work,ids:Setup['ids']) {
    const decisions=fresh.filter(v=>is(v,409n)), reports=fresh.filter(v=>named(v,REASON_SOURCE_REPORT));
    expect([work.length,decisions.length,reports.length]).toEqual([1,1,1]);
    const d=rec(decisions[0],409n),ctx=rec(f(d,3n),408n), raw=rec(f(ctx,2n),403n);
    const nuclei=rows(f(ctx,3n)),choice=rec(f(rec(f(d,4n),419n),2n),420n);
    expect([hash(raw),hash(f(ctx,3n)),hash(reports[0]),ids.dice])
        .toEqual([work[0].input,work[0].nuclei,work[0].report,work[0].dice]);
    expect(fresh.some(v=>is(v,433n) &&
        key(f(rec(f(rec(f(rec(f(rec(v,433n),2n),432n),2n),431n),2n),425n),2n))===key(d))).toBe(true);

    const produced=rows(fresh.find(v=>named(v,REASON_PRODUCED))!);
    const samples=rows(rows(produced[2])[2]), entries=rows(produced[3]).map(rows);
    expect([samples.length,entries.length,rows(produced[4]).length]).toEqual([2,3,0]);
    expect(hash(list(entries.map(e=>e[0])))).toBe(ids.declarations);
    const supports:Record<string,number[]>={};
    for (const [,desc,admitted] of entries) {
        const [label,,signal]=rows(desc);
        expect(rows(f(raw,6n)).some(x=>key(x)===key(desc))).toBe(true);
        const basis=f(rec(f(rec(signal,402n),3n),400n),1n);
        if (typeof basis==='boolean'||basis.kind!=='map') throw Error('Missing evidence');
        const observationIds=basis.entries.map(([atom,w])=>{
            expect(ratio(w)).toBe('1/1');
            return key(f(rec(f(rec(atom,399n),2n),237n),2n));
        });
        expect(observationIds.sort()).toEqual(rows(admitted).map(s=>key(rows(s)[1])).sort());
        supports[dataText(label)]=rows(admitted).map(s=>{
            expect(samples.some(sample=>key(sample)===key(s))).toBe(true);
            expect(ratio(rows(s)[5])).toBe('1/1');
            return Number(uint(rows(s)[4]));
        }).sort();
    }
    const a=rec(rows(entries.find(e=>dataText(rows(e[1])[0])==='reading1')![1])[2],402n);
    const src=rec(f(a,1n),401n), action=f(src,1n),referent=f(rec(f(src,2n),371n),2n);
    const n=rec(nuclei.find(v=>{
        const nk=rec(f(rec(v,407n),1n),404n);
        return key(f(nk,1n))===key(action) && key(f(nk,3n))===key(referent);
    })!,407n);
    const odds=rows(f(choice,2n)).map(v=>rec(v,421n)).find(v=>key(f(v,1n))===key(action))!;
    return {supports,samples:hash(list(samples)),action:hash(action),group:hash(f(n,1n)),
        base:ratio(f(rec(f(n,2n),406n),1n)),die:Number(uint(f(n,4n))),odds:ratio(f(odds,2n)),
        chosen:hash(f(choice,1n)),mode:Number(uint(f(choice,8n)))};
}

function exposure(run:Run) {
    const shared=run.ids.arm==='shared',candidate=run.mode!=='full';
    const p=run.points.find(point=>point.at===10)!;
    const d=p.decision!,call=p.work[0];
    const bin=call.bins.find(b=>b.group===d.group && b.role===1 && b.sign===1)!;
    expect(d.supports).toEqual({reading1:[1],reading2:[shared?1:2],combined:[1,2]});
    expect(bin.sources.map(s=>[s.label,s.magnitude,s.overlap,s.effective])).toEqual([
        ['reading1','3/4','0/1','3/4'],['reading2','2/3',shared?'1/1':'0/1',shared?'0/1':'2/3'],
        ['primary','3/5','0/1','3/5'],['combined','1/4',shared?'1/2':'1/1',shared?'1/8':'0/1']]);
    expect([d.base,d.die]).toEqual(shared?['59/99',6]:['121/181',8]);
    if (shared) expect(d.odds).not.toBe('55/64');
    else expect(d.odds).toBe('55/64');
    expect([bin.path,call.decoder]).toEqual(candidate?[version,decoder]:['full','full']);
    return d;
}

type Channel={save:Uint8Array;state:Uint8Array;trace:Uint8Array;outputs:Uint8Array;history:Uint8Array};
type Prior={record:Run;channels:Map<number,Channel>};
async function execute(setup:Setup,mode:Mode,control?:Prior,own?:Prior):Promise<Prior> {
    if (report.runs.length>=6) throw Error('Start cap');
    const {ids,dice,model,d}=setup, candidate=mode!=='full';
    const resume=mode==='restore'?unpack(report.split):undefined;
    const record:Run={ids,mode,implementation:candidate?version:'0.186',decoder:candidate?decoder:'0.186',
        setup:[],points:[],costs:[],run:''};
    const channels=new Map<number,Channel>();
    const drain=installCoverage(dice,candidate);
    report.runs.push(record);
    let latest:Uint8Array|undefined;
    console.info('S10 start',ids.arm,mode);
    try {
        const run=resume?await restorePreparedCharacterRun(model,
            {initialState:d.initialState,orderedInputs:d.orderedInputs,save:resume}):await createCharacterRun(model,d);
        record.setup=drain();
        record.run=sha(run.runIdentity());
        if (control) expect(record.run).toBe(control.record.run);
        let offset=0;
        if (resume) {
            expect(same(resume,own!.channels.get(9)!.save) && same(run.save(),resume)).toBe(true);
            expect(record.setup).toEqual(own!.record.points.filter(p=>p.at<=9).flatMap(p=>p.work));
            offset=rows(decode(run.snapshot().outputs)).length;
        } else expect(record.setup).toEqual([]);
        for (let i=0;i<33;i++) {
            if ((resume || i>0) && !await run.settleNextInstant()) break;
            const save=run.save(), work=drain();
            latest=save;
            const {clock,state,outputs,trace}=run.snapshot(), at=Number(clock), history=run.decisionHistory();
            const current={save,state,outputs,trace,history};
            if (channels.has(at)) throw Error('Duplicate instant '+at);
            channels.set(at,current);
            const os=rows(decode(outputs)), fresh=os.slice(offset);
            const p:Point={at,work,added:fresh.length,save:sha(save),state:sha(state),trace:sha(trace),
                outputs:sha(outputs),history:sha(history),fields:fields(state)};
            record.points.push(p);
            for (const prior of [control,own]) if (prior) {
                const expected=prior.channels.get(at);
                if (!expected) throw Error('Unmatched instant '+at);
                for (const name of ['save','state','outputs','trace','history'] as const)
                    if (!same(current[name],expected[name])) throw Error(ids.arm+' at '+at+' mismatch '+name);
            }
            if (at===9 && mode==='candidate' && ids.arm==='shared') report.split=pack(save);
            if (at===10) {
                p.decision=witness(fresh,work,ids);
                const {base,die,odds}=p.decision;
                console.info('S10 at 10',ids.arm,mode,{base,die,odds},work[0].decoder);
                exposure(record);
            }
            offset=os.length;
        }
        expect(record.points.at(-1)?.at).toBe(101);
        expect(run.diagnostic()).toBeUndefined();
        if (control) expect([...channels.keys()]).toEqual(control.record.points.map(p=>p.at).filter(t=>!resume || t>9));
        if (!candidate) {
            record.terminal=pack(channels.get(101)!.save);
            record.costs=[...await traceCosts(channels.get(101)!.trace)];
        }
        exposure(record);
        console.info('S10 through 101',ids.arm,mode,record.points.length);
        return {record,channels};
    } catch (error) {
        report.pending=drain();
        if (latest) report.failedSave=pack(latest);
        throw error;
    } finally { vi.restoreAllMocks(); }
}

function checkSaved(data:typeof report) {
    expect(data.header).toEqual(header);
    expect(data.failure).toBe('');
    expect(data.runs.map(r=>[r.ids.arm,r.mode])).toEqual([['original','full'],['shared','full'],
        ['original','candidate'],['shared','candidate'],['shared','repeat'],['shared','restore']]);
    const [a,b,,y]=data.runs;
    expect(data.checks.map(c=>[c.name,c.path])).toEqual([['permutation',version],['tie',version],['empty',version],
        ['opposite signs',version],['split referent',version],['M86 weighted','full']]);
    expect(sha(unpack(data.split))).toBe(y.points.find(p=>p.at===9)!.save);
    for (const r of data.runs) {
        const ref=r.ids.arm==='shared'?b:a, resume=r.mode==='restore';
        exposure(r);
        expect(r.ids).toEqual(ref.ids);
        expect(r.run).toBe(ref.run);
        expect(r.points.at(-1)?.at).toBe(101);
        expect(r.setup).toEqual(resume?y.points.filter(p=>p.at<=9).flatMap(p=>p.work):[]);
        if (r.mode==='full') {
            expect(sha(unpack(r.terminal!))).toBe(r.points.at(-1)!.save);
            expect(r.costs.length).toBeGreaterThan(0);
            continue;
        }
        expect([r.implementation,r.decoder]).toEqual([version,decoder]);
        const checkpoints=ref.points.filter(p=>!resume || p.at>9);
        expect(r.points.map(p=>p.at)).toEqual(checkpoints.map(p=>p.at));
        for (const [i,p] of r.points.entries()) {
            const {work,...bytes}=p,{work:original,...expected}=checkpoints[i];
            expect(bytes).toEqual(expected);
            const actual=(calls:Work)=>calls.map(c=>[c.input,c.dice,c.nuclei,c.report,c.bins.map(b=>b.sources)]);
            expect(actual(work)).toEqual(actual(original));
            if (r.mode!=='candidate') expect(p).toEqual(y.points.find(v=>v.at===p.at));
        }
    }
}

async function collectPair() {
    const a=await prepare('original'),b=await prepare('shared');
    const common=({arm,model,registry,declarations,...ids}:Setup['ids'])=>ids;
    expect(common(a.ids)).toEqual(common(b.ids));
    expect(a.ids.registry).not.toBe(b.ids.registry);
    expect(a.ids.model).not.toBe(b.ids.model);
    const left=await execute(a,'full'),right=await execute(b,'full');
    const p=exposure(left.record),q=exposure(right.record);
    expect([p.action,p.samples]).toEqual([q.action,q.samples]);
    console.info('S10 both full controls qualified');
    const decision=rows(decode(left.channels.get(10)!.outputs)).filter(v=>is(v,409n)).at(-1)!;
    const raw=f(rec(f(rec(decision,409n),3n),408n),2n);
    detached(raw,a.dice,modules!.tasks.taskB,report.checks);
    console.info('S10 detached checks',report.checks.map(c=>c.name));
    await execute(a,'candidate',left);
    const shared=await execute(b,'candidate',right);
    await execute(b,'repeat',right,shared);
    await execute(b,'restore',right,shared);
}

function persist(path:string) {
    const bytes=gzipSync(JSON.stringify(report),{level:9});
    if (bytes.length>5*1024*1024) throw Error('S10 evidence cap');
    writeFileSync(path,bytes,{flag:'wx'});
}
const failure=file.replace('.json.gz','_FAILURE.json.gz');

it('S10 unit coverage',async()=>{
    if (!collect) return checkSaved(JSON.parse(gunzipSync(readFileSync(file))));
    if (existsSync(file)||existsSync(failure)) throw Error('S10 evidence already present');
    try {
        await collectPair();
        checkSaved(JSON.parse(JSON.stringify(report)));
        persist(file);
    } catch (error) {
        report.failure=String(error).slice(0,1800);
        persist(failure);
        throw error;
    }
},540000);
