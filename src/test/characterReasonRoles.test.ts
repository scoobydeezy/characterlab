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
import { ADAPT_CAPACITY_RULES, ADAPT_CAPACITY_REGISTRY } from '../assembled/model';
import { REL, REL_DIMENSIONS } from '../assembled/relationship';
import { SOCIAL_SOURCE } from '../assembled/social';
import { ATTACHMENT, ATTACHMENT_CUE } from '../assembled/attachment';
import { REASON_SOURCE_REPORT } from '../assembled/reasons';
import { dataField as f, dataItems, dataKey as key } from '../campaign2/canonicalData';
import { readQ } from '../campaign2/cognitiveMath';
import { canonicalEncode as enc, list, text, unsigned as u, signed, typedIdentifier, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { fields, traceCosts } from './fixtures/reductionObservation';
import { sha } from './fixtures/pressureAlternative';
import { version, decoder, installRoles, detached } from './fixtures/reasonRoles';

const collect=process.env.CHARACTER_S9==='collect';
// Load the original fixture chain only in the isolated, name-filtered collector.
const modules=collect ? {
    attributed:await import('./fixtures/assembledAttributedKnowledge'),
    values:await import('./fixtures/assembledValueProvenance'),
    reference:await import('./fixtures/assembledReasonReference'),
    current:await import('./fixtures/assembledAttentionRolesFinal')
} : undefined;
const file='docs/planning/CHARACTER_REDUCTION_S9.json.gz';
const source=(p:string):string=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const pin=(p:string)=>[p,sha(new TextEncoder().encode(source(p)))];
const giftFile='docs/planning/ASSEMBLED_CHARACTER_M489_EVIDENCE.json';
const archived=file.replace('.json.gz','_FAILURE.json.gz');
const previous=readFileSync(archived);
const header={controls:sha(previous),gift:pin(giftFile),receiver:pin('src/test/assembledRelationshipDimensionsFinal.test.ts'),
    parent:pin('src/test/fixtures/assembledAttributedKnowledge.ts'),reference:'205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',version,decoder,rng:RANDOM_ALGORITHM_VERSION,
    sources:['src/test/characterReasonRoles.test.ts',
        ...['reasonRoles','assembledValueProvenance','assembledReasonReference','assembledAttentionRolesFinal',
            'assembledReasonEvidence','assembledFinalCandidate','assembledSkillCarry','pressureAlternative',
            'reductionObservation'].map(n=>'src/test/fixtures/'+n+'.ts'),
        ...['reasons','valueReceiving','standingRounding','character','execution','codecs'].map(n=>'src/assembled/'+n+'.ts')].map(pin)};
type Arm='linked'|'unlinked'|'giftGone';
type Mode='full'|'candidate'|'repeat'|'restore';
const rows=(v:V)=>dataItems(v,'list');
const hash=(v:V)=>sha(enc(v));
const same=(a:Uint8Array,b:Uint8Array)=>a.length===b.length && a.every((v,i)=>v===b[i]);
const pack=(bytes:Uint8Array):string=>deflateRawSync(bytes).toString('base64');
const unpack=(s:string)=>new Uint8Array(inflateRawSync(Buffer.from(s,'base64')));
const ratio=(v:V)=>{const q=readQ(v);return q.numerator+'/'+q.denominator;};
const is=(v:V,t:bigint)=>typeof v!=='boolean' && v.kind==='record' && v.schema.typeId===t;

// M489's local fixture393('giftGone') through its 0.186 version-only
// receiver. Use the same M391 parent and just this case's declared inputs.
// Neither the archived state nor its outputs supply character inputs.
function giftGone() {
    const parent=modules!.attributed.fixture('unknown');
    const slots=[...rows(decode(parent.s.registry))];
    const action=(n:string)=>typedIdentifier(1027,text('definition/protocol-contact-'+n));
    const channels=list([list([text('affection'),action('one')]),list([text('respect'),action('two')])]);
    const targets=rows(rows(slots[20])[1]).map(t=>{
        const parts=rows(t);
        return list([...parts,key(parts[0])===key(parent.target)?channels:list([])]);
    });
    slots[20]=list([text(REL_DIMENSIONS),list(targets)]);
    const inputs:V[]=[];
    for (const event of rows(decode(parent.d.orderedInputs))) {
        const parts=[...rows(event)];
        if (key(parts[2])===key(ATTACHMENT_CUE)) continue;
        if (key(parts[2])===key(SOCIAL_SOURCE)) {
            const payload=[...rows(parts[3])];
            const at=Number((parts[0] as {value:bigint}).value);
            payload[6]=list([text(REL),u(3),true,true,u(3)]);
            payload.push(list([u(2),false,true,u(0),true,false,true,true,at<=2]));
            parts[3]=list(payload);
        }
        inputs.push(list(parts));
    }
    const cue=list([text(ATTACHMENT),parent.target,true,true,false,true,false,list([true,true,true])]);
    for (let at=1;at<=4;at++) inputs.push(list([signed(at),u(10),ATTACHMENT_CUE,cue,list([])]));
    return {s:{...parent.s,registry:enc(list(slots)),rulesVersion:ADAPT_CAPACITY_RULES,
        registrySchemaVersion:ADAPT_CAPACITY_REGISTRY},d:{...parent.d,orderedInputs:enc(list(inputs))}};
}

const giftDigest='4b460d76dbb2639d247b767c588dab3c909b6dd7d4a9a47ee62ef9bebbe64b79';
function giftArchive() {
    const archive=JSON.parse(source(giftFile)).giftGone.terminal;
    const bytes=unpack(archive.deflateBase64);
    expect([bytes.length,sha(bytes),archive.sha256]).toEqual([archive.length,giftDigest,giftDigest]);
    return bytes;
}

// The standing contribution is observed on the actual reason and probability
// for contact one, independently of the position of either group.
function standingWitness(fresh:readonly V[],work:Work,mode:Mode) {
    const decision=rec(fresh.find(v=>is(v,409n))!,409n);
    const ctx=rec(f(decision,3n),408n);
    const contact=key(typedIdentifier(1027,text('definition/protocol-contact-one')));
    const first=(candidate:V)=>key(f(rec(candidate,395n),2n))===contact;
    const ns=rows(f(ctx,3n)).map(v=>rec(v,407n));
    const n=ns.find(v=>first(f(rec(f(v,1n),404n),1n)))!;
    const candidate=f(rec(f(n,1n),404n),1n), roles=rec(f(n,2n),406n);
    const task=work[0].groups.find(g=>g.motive==='Commitment' && g.action===hash(candidate))!;
    expect([task.path,task.exception,task.die]).toEqual([mode==='full'?'full':version,undefined,4]);
    expect(task.sources.map(s=>[s.role,s.strength]).sort()).toEqual([[1,'1/5'],[3,'-1/1']]);
    const d=rec(f(rec(f(decision,4n),419n),2n),420n);
    const probability=rows(f(d,2n)).map(v=>rec(v,421n)).find(p=>first(f(p,1n)))!;
    expect(f(n,5n)).toEqual(signed(-2));
    const witness={action:task.action,base:ratio(f(roles,1n)),standing:ratio(f(roles,2n)),
        modifier:-2,die:task.die,odds:ratio(f(probability,2n))};
    expect(witness).toMatchObject({base:'1/6',standing:'-1/2',odds:'1/3'});
    return witness;
}

async function prepare(arm:Arm) {
    const {values,reference,current}=modules!;
    const {s,d}=arm==='giftGone'?giftGone():current.receiveRoles(reference.promote(values.fixture(arm==='linked')));
    expect(s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    expect(Array.from(d.runSeed)).toEqual(Array(32).fill(0));
    const model=await prepareCharacterModel(s), dice=reference.definition(s);
    const ids={arm,rules:s.rulesVersion,registry:sha(s.registry),content:sha(s.content),parameters:sha(s.parameters),
        initial:sha(d.initialState),inputs:sha(d.orderedInputs),seed:Array.from(d.runSeed),
        model:sha(characterModelIdentity(model)),dice:hash(dice)};
    if (arm==='giftGone') {
        expect(ids.model).toBe('3ff9aee1d7e3c160434770222cdb7b759e9734fe1a684bdbeea671e6489a4192');
    }
    return {ids,dice,d,model};
}
type Setup=Awaited<ReturnType<typeof prepare>>;
type Work=ReturnType<ReturnType<typeof installRoles>>;
type Point={at:number;state:string;trace:string;outputs:string;history:string;save:string;added:number;
    gift?:ReturnType<typeof standingWitness>;fields:ReturnType<typeof fields>;work:Work;decisions:ReturnType<typeof observe>};
type Run={ids:Setup['ids'];mode:Mode;implementation:string;decoder:string;run:string;setup:Work;
    points:Point[];costs:[number,unknown][];terminal?:string};
const report={header,runs:[] as Run[],checks:[] as string[],failure:'',failedSave:'',pending:[] as Work,split:''};

function observe(fresh:readonly V[],work:Work) {
    const decisions=fresh.filter(v=>is(v,409n));
    const reports=fresh.filter(v=>typeof v!=='boolean' && v.kind==='list' &&
        v.items.length && key(v.items[0])===key(text(REASON_SOURCE_REPORT)));
    expect([decisions.length,reports.length]).toEqual([work.length,work.length]);
    return decisions.map((v,i)=>{
        const d=rec(v,409n), ctx=rec(f(d,3n),408n), raw=rec(f(ctx,2n),403n);
        const result=rec(f(d,4n),419n), choice=result.fields.get(2n)??list([]);
        const witness=work[i];
        // Bind both compilers' actual input, ordered nuclei and emitted report
        // to the consuming decision, including evidence and standing traces.
        expect([hash(raw),hash(f(ctx,3n)),hash(reports[i])])
            .toEqual([witness.input,witness.nuclei,witness.report]);
        const odds=is(choice,420n)?rows(f(rec(choice,420n),2n)).map(x=>ratio(f(rec(x,421n),2n))):[];
        const chosen=is(choice,420n)?hash(f(rec(choice,420n),1n)):null;
        return {odds,chosen,nonValue:hash(f(raw,3n)),values:dataItems(f(raw,5n),'set').length,
            nonValueDescriptions:hash(list(rows(f(raw,6n)).filter(x=>
                key(rows(x)[1])!==key(typedIdentifier(1040,text('Value'))))))};
    });
}

function exposure(run:Run) {
    const at=(t:number)=>run.points.find(p=>p.at===t)!;
    const after=at(12), linked=run.ids.arm==='linked', candidate=run.mode!=='full';
    if (run.mode!=='restore') expect(at(10).decisions.map(d=>d.values)).toEqual([0]);
    expect(after.decisions).toHaveLength(1);
    const d=after.decisions[0], call=after.work[0];
    expect(d.odds).toEqual(linked?['379/384','5/384']:['55/64','9/64']);
    expect(d.values).toBe(linked?1:0);
    const value=call.groups.filter(g=>g.motive==='Value');
    expect(value).toHaveLength(d.values);
    if (linked) {
        const v=value[0];
        expect(v.sources).toEqual([{role:1,strength:'1/2',support:1}]);
        expect(v.die).toBe(6);
        expect(v.path).toBe(candidate?version:'full');
        expect(call.groups.some(g=>g.motive==='Commitment' && g.action===v.action && g.task===v.task)).toBe(true);
    }
    return d;
}

function qualify(unlinked:Run,linked:Run,gift:Run) {
    const a=exposure(unlinked), b=exposure(linked);
    expect([a.nonValue,a.nonValueDescriptions]).toEqual([b.nonValue,b.nonValueDescriptions]);
    const point=gift.points.find(p=>p.at===2)!;
    expect(point.gift).toMatchObject({base:'1/6',standing:'-1/2',modifier:-2,die:4,odds:'1/3'});
    expect(point.work[0].groups.some(g=>g.action===point.gift!.action &&
        g.path===(gift.mode==='full'?'full':version) && !g.exception && g.die===4)).toBe(true);
    const calls=[unlinked,linked,gift].flatMap(r=>r.points.flatMap(p=>p.work));
    expect(calls.length>0 && calls.every(c=>c.eligibleInput)).toBe(true);
    const groups=calls.flatMap(c=>c.groups), candidate=linked.mode!=='full';
    const active=groups.some(g=>g.motive==='Commitment' && !g.exception && g.die!==null &&
        g.sources.some(s=>s.role!==1) && g.path===(candidate?version:'full'));
    const fallback=groups.some(g=>g.exception==='repeated role' && g.path==='full');
    expect({active,fallback}).toEqual({active:true,fallback:true});
    for (const g of groups) expect(g.path).toBe(candidate && !g.exception?version:'full');
    for (const call of calls) expect(call.decoder).toBe(call.groups.some(g=>g.path===version)?decoder:'full');
}

type Channel={save:Uint8Array;state:Uint8Array;trace:Uint8Array;outputs:Uint8Array;history:Uint8Array};
type Prior={record:Run;channels:Map<number,Channel>};
async function execute(setup:Setup,mode:Mode,control?:Prior,own?:Prior):Promise<Prior> {
    if (report.runs.length>=8) throw Error('Start cap');
    const {ids,dice,model,d}=setup, candidate=mode!=='full';
    const resume=mode==='restore'?unpack(report.split):undefined;
    const record:Run={ids,mode,implementation:candidate?version:'0.186',decoder:candidate?decoder:'0.186',
        setup:[],points:[],costs:[],run:''};
    const channels=new Map<number,Channel>();
    const drain=installRoles(dice,candidate);
    report.runs.push(record);
    let latest:Uint8Array|undefined;
    console.info('S9 start',ids.arm,mode);
    try {
        const run=resume?await restorePreparedCharacterRun(model,
            {initialState:d.initialState,orderedInputs:d.orderedInputs,save:resume}):await createCharacterRun(model,d);
        record.setup=drain();
        record.run=sha(run.runIdentity());
        if (control) expect(record.run).toBe(control.record.run);
        if (ids.arm==='giftGone') expect(record.run).toBe('9b8ec6cbf039f7ae44501ab18b0a9671ba4a08bbfa14b1b7f4517f9cec844ea4');
        let offset=0;
        if (resume) {
            expect(same(resume,own!.channels.get(10)!.save) && same(run.save(),resume)).toBe(true);
            expect(record.setup).toEqual(own!.record.points.filter(p=>p.at<=10).flatMap(p=>p.work));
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
            for (const prior of [control,own]) if (prior) {
                const point=prior.record.points.find(p=>p.at===at);
                if (!point) throw Error('Unmatched instant '+at);
                const expected=prior.channels.get(at);
                for (const name of ['save','state','outputs','trace','history'] as const) {
                    if (expected) {
                        if (!same(current[name],expected[name])) throw Error(ids.arm+' at '+at+' mismatch '+name);
                    } else {
                        // Only the two original M433 controls have hash-only points.
                        if (prior.record.mode!=='full' || ids.arm==='giftGone' || sha(current[name])!==point[name])
                            throw Error(ids.arm+' at '+at+' mismatch '+name);
                    }
                }
                if (at===101 && prior.record.terminal) expect(same(save,unpack(prior.record.terminal))).toBe(true);
            }
            const os=rows(decode(outputs)), fresh=os.slice(offset);
            const p:Point={at,work,added:fresh.length,save:sha(save),state:sha(state),trace:sha(trace),
                outputs:sha(outputs),history:sha(history),fields:fields(state),decisions:observe(fresh,work)};
            if (ids.arm==='giftGone' && at===2) {
                p.gift=standingWitness(fresh,work,mode);
                console.info('S9 giftGone at 2',mode,p.gift);
            }
            record.points.push(p);
            offset=os.length;
            if (at===10 || at===12) console.info('S9',at,p.decisions[0]?.odds,
                work.flatMap(c=>c.groups.map(g=>[g.motive,g.sources.map(s=>s.role),g.exception??g.path,g.die])));
            if (at===10 && mode==='candidate' && ids.arm==='linked') report.split=pack(save);
        }
        expect(record.points.at(-1)?.at).toBe(101);
        expect(run.diagnostic()).toBeUndefined();
        if (control) expect([...channels.keys()]).toEqual(control.record.points.map(p=>p.at).filter(t=>!resume || t>10));
        if (!candidate) {
            const terminal=channels.get(101)!.save;
            record.terminal=pack(terminal);
            expect(same(terminal,giftArchive())).toBe(true);
            record.costs=[...await traceCosts(channels.get(101)!.trace)];
        }
        console.info('S9 through 101',ids.arm,mode,record.points.length);
        if (ids.arm!=='giftGone') exposure(record);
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
    expect(data.runs.map(r=>[r.ids.arm,r.mode])).toEqual([['unlinked','full'],['linked','full'],
        ['giftGone','full'],['giftGone','candidate'],['unlinked','candidate'],['linked','candidate'],
        ['linked','repeat'],['linked','restore']]);
    expect(data.runs.slice(0,2)).toEqual(originalControls());
    const [a,b,g,h,x,y]=data.runs;
    expect(g.points.at(-1)!.save).toBe(giftDigest);
    qualify(a,b,g);
    qualify(x,y,h);
    expect(data.checks).toHaveLength(10);
    expect(sha(unpack(data.split))).toBe(y.points.find(p=>p.at===10)!.save);
    for (const r of data.runs) {
        const ref=r.ids.arm==='giftGone'?g:r.ids.arm==='linked'?b:a, resume=r.mode==='restore';
        expect(r.ids).toEqual(ref.ids);
        expect(r.run).toBe(ref.run);
        expect(r.points.at(-1)?.at).toBe(101);
        expect(r.setup).toEqual(resume?y.points.filter(p=>p.at<=10).flatMap(p=>p.work):[]);
        if (r.mode==='full') {
            expect(sha(unpack(r.terminal!))).toBe(r.points.at(-1)!.save);
            expect(r.costs.length).toBeGreaterThan(0);
            continue;
        }
        expect([r.implementation,r.decoder]).toEqual([version,decoder]);
        const checkpoints=ref.points.filter(p=>!resume || p.at>10);
        expect(r.points.map(p=>p.at)).toEqual(checkpoints.map(p=>p.at));
        for (const [i,p] of r.points.entries()) {
            const {work,...bytes}=p,{work:original,...expected}=checkpoints[i];
            expect(bytes).toEqual(expected);
            const actual=(calls:Work)=>calls.map(c=>[c.input,c.nuclei,c.report]);
            expect(actual(work)).toEqual(actual(original));
            if (r.mode!=='candidate') expect(p).toEqual(y.points.find(v=>v.at===p.at));
        }
    }
}

async function collectPair() {
    const [a,b]=originalControls().map(record=>({record,channels:new Map<number,Channel>()}));
    report.runs.push(a.record,b.record);
    const left=await prepare('unlinked'), right=await prepare('linked'), gift=await prepare('giftGone');
    expect(left.ids).toEqual(a.record.ids);
    expect(right.ids).toEqual(b.record.ids);
    const g=await execute(gift,'full');
    qualify(a.record,b.record,g.record);
    console.info('S9 all three full controls qualified');
    // Detached grammar probes use only the original raw compiler input.
    const outputs=rows(f(rec(decode(unpack(b.record.terminal!)),132n),12n));
    const decision=outputs.filter(v=>is(v,409n)).at(-1)!;
    report.checks=detached(f(rec(f(rec(decision,409n),3n),408n),2n),right.dice);
    console.info('S9 detached checks',report.checks);
    const h=await execute(gift,'candidate',g);
    const x=await execute(left,'candidate',a);
    const y=await execute(right,'candidate',b);
    qualify(x.record,y.record,h.record);
    await execute(right,'repeat',b,y);
    await execute(right,'restore',b,y);
}

function persist(path:string) {
    const bytes=gzipSync(JSON.stringify(report),{level:9});
    if (bytes.length+previous.length>5*1024*1024) throw Error('S9 evidence cap');
    writeFileSync(path,bytes,{flag:'wx'});
}
const failure=file.replace('.json.gz','_FAILURE2.json.gz');

// Preserve the two original controls, including the reason for stopping.
function originalControls() {
    const bytes=previous;
    expect(sha(bytes)).toBe('67f09d0eda9c74d3a2ce9b514d92a6e50fceda1d11d8549bdf9820b5d58a07f0');
    const data:typeof report=JSON.parse(gunzipSync(bytes));
    const {controls,gift,receiver,parent,...common}=header;
    expect(gift[1]).toBe('5395db31b27058b3d8aa293d94668784470db26de7a3b7513965178baca9f2ec');
    expect({...data.header,sources:data.header.sources.slice(1)}).toEqual({...common,sources:common.sources.slice(1)});
    expect(data.runs.map(r=>[r.ids.arm,r.mode])).toEqual([['unlinked','full'],['linked','full']]);
    expect(data.checks).toEqual([]);
    expect(data.split).toBe('');
    expect(data.failure).toContain('active: false');
    const [u,l]=data.runs.map(run=>{
        expect(run.points.at(-1)?.at).toBe(101);
        expect(sha(unpack(run.terminal!))).toBe(run.points.at(-1)!.save);
        const calls=run.points.flatMap(p=>p.work);
        expect(calls).toHaveLength(2);
        for (const call of calls) {
            expect(call.eligibleInput).toBe(true);
            const tasks=call.groups.filter(g=>g.motive==='Commitment');
            expect(tasks).toHaveLength(2);
            const repeated=tasks.find(g=>g.exception==='repeated role')!;
            expect(repeated.sources.map(s=>s.role).sort()).toEqual([1,1,1,2]);
            expect(repeated.die).toBe(8);
            expect(tasks.find(g=>!g.exception)!.sources.map(s=>s.role)).toEqual([1]);
            expect(call.groups.every(g=>g.path==='full')).toBe(true);
        }
        return exposure(run);
    });
    expect([u.nonValue,u.nonValueDescriptions]).toEqual([l.nonValue,l.nonValueDescriptions]);
    return data.runs;
}

it('S9 one source per role',async()=>{
    if (!collect) return checkSaved(JSON.parse(gunzipSync(readFileSync(file))));
    if (existsSync(file)||existsSync(failure)) throw Error('S9 evidence already present');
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
