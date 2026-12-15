import { expect, it, vi } from 'vitest';
// @ts-expect-error Node-only receipt I/O.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Node-only lossless evidence.
import { deflateSync, inflateSync, gzipSync, gunzipSync } from 'node:zlib';
// @ts-expect-error Node-only evidence.
import { Buffer } from 'node:buffer';
// @ts-expect-error Collection must be explicitly selected.
import process from 'node:process';
import { createCharacterRun, restorePreparedCharacterRun } from '../assembled/character';
import { receivingRecord as rec, decodeCognitive as decode } from '../assembled/codecs';
import { ACTION_BODY } from '../assembled/actionBody';
import { CHANNELS } from '../assembled/identityEligibility';
import { JOINT_APPRAISAL } from '../assembled/appraisal';
import { NEED } from '../assembled/need';
import { dataItems, dataField as f, dataKey as key, dataText as txt, dataIdentity as id } from '../campaign2/canonicalData';
import { readQ } from '../campaign2/cognitiveMath';
import { ExactRational as Q } from '../substrate/exactMath';
import { canonicalEncode as enc, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { RANDOM_ALGORITHM_VERSION } from '../substrate/random';
import { sha } from './fixtures/pressureAlternative';
import { version, decoder, ratio, installBands } from './fixtures/pressureBands';
import { fields, observeInstant, traceCosts } from './fixtures/reductionObservation';

const collect = process.env.CHARACTER_S6 === 'collect';
// Load M517 only for the isolated, name-filtered test. Its fixture graph
// registers unrelated research tests, which must never run for S6.
const fixture = collect ? await import('./fixtures/pressureCompetition') : undefined;
type Arm = 'A'|'B';
type Setup = Awaited<ReturnType<NonNullable<typeof fixture>['preparePair']>>[Arm];
type Mode = 'full'|'candidate'|'repeat'|'restore';
const original = 'docs/planning/ASSEMBLED_CHARACTER_M517_NEED_EVIDENCE.json';
const file = 'docs/planning/CHARACTER_REDUCTION_S6.json.gz';
const source = (name:string):string => readFileSync(name,'utf8').replaceAll('\r\n','\n');
const paths = [original,'src/test/characterPressureCompetition.test.ts',
    ...['pressureCompetition','pressureBands','pressureAlternative','reductionObservation','assembledNeedCurrent',
        'assembledActivationNative','assembledHabitFinal'].map(s => 'src/test/fixtures/' + s + '.ts')];
const preflight = readFileSync(file.replace('.json.gz','_FAILURE.json.gz'));
const header = { preflight:sha(preflight), reference:'205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963', version, decoder,
    rng:RANDOM_ALGORITHM_VERSION, sources:paths.map(p => [p,sha(new TextEncoder().encode(source(p)))]) };
const rows = (x:V) => dataItems(x,'list');
const is = (x:V,n:number) => typeof x !== 'boolean' && x.kind === 'record' && x.schema.typeId === BigInt(n);
const tag = (v:V) => {
    if (typeof v === 'boolean' || v.kind !== 'list') return '';
    const h = v.items[0];
    return typeof h !== 'boolean' && h?.kind === 'text' ? h.value : '';
};
const fraction = (x:V) => ratio(readQ(x));
const number = (x:V) => {
    if (typeof x === 'boolean' || (x.kind !== 'signed' && x.kind !== 'unsigned')) throw Error('Expected integer');
    return Number(x.value);
};
const task = 'definition/protocol-contact-one', refill = 'definition/protocol-contact-two';
const name = (v:V) => txt(id(v).payload);
const action = (v:V) => name(f(rec(v,395n),2n));
const q = (x:string) => { const [a,b] = x.split('/'); return Q.of(BigInt(a),BigInt(b)); };
const zero = Q.of(0n), one = Q.of(1n);
type Odds = Record<string,string>;
function distance(a:Odds, b:Odds, minusA:Odds = {}, minusB:Odds = {}) {
    const shifts:Odds = {}, baseline:Odds = {}, trial:Odds = {};
    let max = zero, sum = zero, direction = true;
    for (const k of new Set([a,b,minusA,minusB].flatMap(x => Object.keys(x)))) {
        const x = q(a[k] ?? '0/1').subtract(q(minusA[k] ?? '0/1'));
        const y = q(b[k] ?? '0/1').subtract(q(minusB[k] ?? '0/1'));
        const delta = y.subtract(x), abs = delta.compare(zero)<0 ? zero.subtract(delta) : delta;
        direction &&= x.compare(zero) === y.compare(zero);
        baseline[k] = ratio(x); trial[k] = ratio(y); shifts[k] = ratio(delta);
        if (abs.compare(max)>0) max = abs;
        sum = sum.add(abs);
    }
    const tv = sum.divide(Q.of(2n)), flag = Q.of(1n,100n);
    return { baseline,trial,shifts,direction,max:ratio(max),tv:ratio(tv),
        flagged:max.compare(flag)>0 || tv.compare(flag)>0 };
}

function decision(v:V) {
    const d = rec(v,409n), context = rec(f(d,3n),408n), raw = rec(f(context,2n),403n);
    const candidates = rows(f(rec(f(raw,2n),398n),3n)).map(x => f(rec(x,397n),1n));
    const options = candidates.map(action);
    const grounds = [...rows(f(raw,6n)),...rows(f(raw,7n))].map(v => {
        const [route,motive,entry] = rows(v), signal = rec(entry,402n), src = rec(f(signal,1n),401n);
        return { action:action(f(src,1n)), motive:name(motive), route:txt(route), role:number(f(src,3n)),
            strength:fraction(f(signal,2n)), source:key(src), evidence:key(f(signal,3n)) };
    });
    const reasons = rows(f(context,3n)).map(v => {
        const n = rec(v,407n), k = rec(f(n,1n),404n), roles = rec(f(n,2n),406n);
        return { action:action(f(k,1n)), motive:name(f(k,2n)), referent:key(f(k,3n)), direction:number(f(k,4n)),
            base:fraction(f(roles,1n)), standing:fraction(f(roles,2n)), situation:fraction(f(roles,3n)),
            context:fraction(f(roles,5n)), relevance:fraction(f(n,3n)), die:number(f(n,4n)),
            modifiers:[5n,6n,8n,9n,10n].map(i => number(f(n,i))) };
    });
    const outcome = rec(f(d,4n),419n), status = number(f(outcome,1n));
    const data = status === 3 ? rec(f(outcome,2n),420n) : undefined;
    const odds:Odds = {};
    if (data) for (const r of rows(f(data,2n))) {
        const p = rec(r,421n), k = action(f(p,1n));
        if (k in odds || !options.includes(k)) throw Error('Ambiguous choice');
        odds[k] = fraction(f(p,2n));
    }
    if (data) {
        expect(Object.keys(odds).sort()).toEqual([...options].sort());
        expect(Object.values(odds).reduce((s,x) => s.add(q(x)),zero).equals(one)).toBe(true);
    }
    return { at:number(f(d,2n)), occurrence:key(f(d,1n)), actors:candidates.map(x => key(f(rec(x,395n),1n))),
        status,options,grounds,reasons,odds,mode:data && number(f(data,8n)),authorship:data && fraction(f(data,7n)),
        selected:data && action(f(data,1n)) };
}

function observe(save:Uint8Array) {
    const s = rec(decode(save),132n), at = number(f(s,4n));
    const os = rows(f(s,12n)), ds = os.filter(v => is(v,409)).map(decision);
    const fresh = ds.filter(d => d.at === at);
    if (fresh.length > 1) throw Error('Ambiguous opportunity');
    const readings = os.filter(v => tag(v) === NEED && number(rows(v)[1]) === at).map(v => {
        const a = rows(v);
        return { status:txt(a[2]),responses:rows(a[7]).map(x => rows(x).map(name)) };
    });
    const evidence = os.filter(v => is(v,461) && number(f(rec(v,461n),4n)) === at)
        .map(v => { const interval = rec(f(rec(v,461n),5n),462n);
            return { lower:fraction(f(interval,1n)), upper:fraction(f(interval,2n)), sample:sha(enc(v)) }; });
    const physical = os.filter(x => tag(x) === ACTION_BODY).map(x => {
        const b = rows(x), r = b[6];
        return { action:name(b[3]),requested:fraction(b[4]),result:txt(b[5]),
            actual:is(r,479) ? [1n,2n,3n,4n,5n].map(n => fraction(f(rec(r,479n),n))) : [] };
    });
    const identity = os.filter(x => tag(x) === CHANNELS).flatMap(x => rows(x).slice(1).map(y => {
        const a = rows(y);
        return { channel:name(a[5]),status:txt(a[3]),contribution:fraction(a[4]) };
    }));
    return {at,opportunity:fresh[0],readings,evidence,physical,identity,fields:fields(enc(f(s,5n))),
        digest:sha(save),state:sha(enc(f(s,5n))),trace:sha(enc(f(s,11n))),outputs:sha(enc(f(s,12n))),
        outputCount:os.length,queue:sha(enc(f(s,7n)))};
}

// Audit the whole save including pending work, state, delivered observations,
// trace, addresses and support. Only private numerical descendants of the
// current pressure are allowed to move. Never mask a die or an identity write.
const formation = 'assembled-formation/0.1/reasons';
const compilation = 'assembled-reason-sources/0.1/compilation';
const privateSlots = new Set([
    JOINT_APPRAISAL + '[4][][2]', JOINT_APPRAISAL + '[4][][3]', JOINT_APPRAISAL + '[4][][4]',
    NEED + '[3]', '386.2','402.2','403.4.value','405.2','405.5','406.1','406.3','407.3',
    formation + '[3][][1]', compilation + '[1][][2]', compilation + '[1][][3][][3]',
    compilation + '[1][][3][][6]', '421.2', '420.3', '420.4', '420.5', '420.6'
]);
function differences(a:V,b:V,zeroFeedback:boolean) {
    const changes = new Map<string,{field:string;from:string;to:string;copies:number;first:string}>();
    const other = new Set<string>();
    function visit(x:V,y:V,slot:string,path:string) {
        if (x === y) return;
        if (typeof x === 'boolean' || typeof y === 'boolean' || x.kind !== y.kind) {
            other.add(path); return;
        }
        if (x.kind === 'record' && y.kind === 'record') {
            if (x.schema.typeId !== y.schema.typeId || x.schema.schemaVersion !== y.schema.schemaVersion ||
                x.fields.size !== y.fields.size) { other.add(path); return; }
            for (const [i,v] of x.fields) {
                const k = x.schema.typeId + '.' + i;
                if (!y.fields.has(i)) other.add(path+'/'+k);
                else visit(v,y.fields.get(i)!,k,path+'/'+k);
            }
        } else if ((x.kind === 'list' || x.kind === 'set') && (y.kind === 'list' || y.kind === 'set')) {
            if (x.items.length !== y.items.length) { other.add(path+'/count'); return; }
            const owner = tag(x).startsWith('assembled-') ? tag(x) : slot;
            const many = [JOINT_APPRAISAL+'[4]',formation+'[3]',compilation+'[1]',compilation+'[1][][3]'].includes(owner);
            x.items.forEach((v,i) => visit(v,y.items[i],owner+(many?'[]':'['+i+']'),path+'['+i+']'));
        } else if (x.kind === 'map' && y.kind === 'map') {
            if (x.entries.length !== y.entries.length) { other.add(path+'/size'); return; }
            x.entries.forEach(([k,v],i) => {
                if (key(k)!==key(y.entries[i][0])) other.add(path+'/key');
                visit(v,y.entries[i][1],slot+'.value',path+'/value'+i);
            });
        } else if (x.kind === 'rational' && y.kind === 'rational') {
            if (x.numerator === y.numerator && x.denominator === y.denominator) return;
            const from = fraction(x), to = fraction(y), k = [slot,from,to].join('|');
            const old = changes.get(k);
            if (old) old.copies++;
            else changes.set(k,{field:slot,from,to,copies:1,first:path});
        } else if (key(x)!==key(y)) other.add(path);
    }
    visit(a,b,'','');
    for (const {field,from,to,first} of changes.values()) {
        if (privateSlots.has(field)) continue;
        if (field === '427.2' && zeroFeedback && changes.has([formation+'[3][][1]',from,to].join('|'))) continue;
        other.add(first);
    }
    return { changes:[...changes.values()], otherCount:other.size, unexpected:[...other].slice(0,12) };
}

const unpack = (s:string):Uint8Array => new Uint8Array(inflateSync(Buffer.from(s,'base64')));
function checkpoint(save:Uint8Array, setup:Setup, offset:number, drain:ReturnType<typeof installBands>,
    decisions:Uint8Array) {
    const p = observe(save);
    const s = rec(decode(save),132n);
    const fresh = rows(f(s,12n)).slice(offset);
    return { ...p, ...observeInstant(fresh,setup.events,p.at), outputAdds:fresh.length,
        pressure:drain(), history:sha(decisions), save:deflateSync(save).toString('base64') as string };
}
type Point = ReturnType<typeof checkpoint> & {costs:NonNullable<Awaited<ReturnType<typeof traceCosts>> extends
    Map<number,infer T> ? T : never>};
type Run = { ids:Setup['ids']; mode:Mode; path:string; decoder:string; run:string;
    setup:Point['pressure']; points:Point[] };
const equal = (a:unknown,b:unknown) => JSON.stringify(a) === JSON.stringify(b);
const last = (r:Run) => r.points.at(-1)!;
const choice = (r:Run) => last(r).opportunity;
function competition(r:Run) {
    const p = last(r), d = p.opportunity;
    const reason = (m:string,a:string) => d?.reasons.find(x => x.motive === m && x.action === a);
    const goal = reason('Commitment',task), need = reason('EmbodiedFuelDeficit',refill);
    const before = r.points.filter(x => x.at<3);
    const reads = p.pressure.rows;
    const ready = p.at===3 && before.every(x => !x.actions.length && !x.evidence.length &&
        x.pressure.evaluations===0 && !x.opportunity?.selected) && d?.status===3 &&
        d.options.length===2 && d.reasons.length===2 && !!goal && !!need &&
        d.actors[0]===d.actors[1] && [goal,need].every(x => x.direction===1 && q(x.base).compare(zero)>0) &&
        [task,refill].every(a => a in d.odds && q(d.odds[a]).compare(zero)>0) &&
        p.evidence.length===1 && p.readings.length===1 && p.readings[0].status==='Positive' &&
        equal(p.readings[0].responses,[['definition/task-instruction-two',refill]]) &&
        equal(reads.map(x => x.reader),['context','offer','reason']) &&
        reads.every(x => x.sample===p.evidence[0].sample && x.selection && x.experience &&
            x.event===reads[0].event && x.pressure===reads[0].pressure && x.at===3 &&
            x.path===(r.mode==='full'?'full':'bands')) &&
        p.actions.length===1 && p.actions[0].available===true && !p.diagnostics.unjoined;
    return {ready,goal,need};
}
function exposure(a:Run,b:Run) {
    const x = competition(a), y = competition(b);
    if (!x.ready || !y.ready) return 'missing live conflict or exposure';
    const prefix = (r:Run) => r.points.slice(0,-1).map(p => [p.at,p.state,p.outputs,p.history,p.actions]);
    if (!equal(prefix(a),prefix(b))) return 'different prior opportunities or state';
    const common = (r:Run) => choice(r).grounds.filter(g => g.motive==='Commitment')
        .map(({strength,...g}) => [g,g.role===1 ? strength : null]);
    if (!equal(common(a),common(b)) || x.goal!.base!==y.goal!.base) return 'changed commitment grounds';
    if (!equal([last(a).evidence[0].upper,last(b).evidence[0].upper],['21/1','20/1']) ||
        !equal([x.need!.base,y.need!.base,x.need!.die,y.need!.die],['13/33','2/5',4,6]))
        return 'unexposed reason threshold';
    if (q(choice(b).odds[refill]).compare(q(choice(a).odds[refill]))<=0) return 'no rise in refill odds';
    return undefined;
}
function comparison(full:Run, trial:Run) {
    const a = last(full), b = last(trial), x = a.opportunity, y = b.opportunity;
    const coupled = !equal(competition(full).goal?.modifiers,competition(trial).goal?.modifiers);
    const sameEligibility = equal(x.options,y.options) && equal(x.actors,y.actors) && x.status===y.status;
    const sameFeedback = equal(a.identity,b.identity) && a.identity.length===2 &&
        a.identity.every(v => v.contribution==='0/1');
    const diff = differences(decode(unpack(a.save)),decode(unpack(b.save)),sameFeedback);
    const sameDraws = equal(a.costs.draws,b.costs.draws) && !a.costs.otherDrawRecords && !b.costs.otherDrawRecords;
    const samePublic = equal([a.actions,a.physical,a.speech,a.diagnostics],[b.actions,b.physical,b.speech,b.diagnostics]);
    const aligned = competition(trial).ready && sameEligibility && equal(a.evidence,b.evidence) &&
        x.occurrence===y.occurrence && x.at===y.at;
    const odds = aligned ? distance(x.odds,y.odds) : undefined;
    const rank = (v:Odds) => q(v[task]).compare(q(v[refill]));
    const failures = [
        !aligned && 'unmatched competition',
        aligned && rank(x.odds)!==rank(y.odds) && 'choice ordering or tie changed',
        !sameDraws && 'required draw changed',
        !samePublic && 'public action or physical effect changed',
        !equal(a.identity,b.identity) && 'identity feedback changed',
        a.state!==b.state && 'authoritative state changed',
        diff.otherCount>0 && 'non-exempt save differences'
    ].filter(Boolean);
    return {arm:full.ids.name,odds,coupled,sameEligibility,sameDraws,samePublic,failures,...diff};
}

const report = { header, runs:[] as Run[], comparisons:[] as ReturnType<typeof comparison>[],
    contrast:undefined as ReturnType<typeof distance>|undefined, outcome:'pending', reason:'',
    commitmentModifierChanged:false };
function persist(path:string) {
    const bytes = gzipSync(JSON.stringify(report),{level:9});
    if (bytes.length > 5*1024*1024) throw Error('Receipt cap');
    writeFileSync(path,bytes,{flag:'wx'});
}

async function execute(setup:Setup,mode:Mode,match?:Run,resume?:Uint8Array) {
    if (report.runs.length >= 6) throw Error('Start limit');
    const path = mode==='full' ? 'full' : version;
    const drain = installBands(path,setup.threshold);
    const { ids,input,model } = setup;
    console.info('S6 start',ids.name,mode);
    try {
        const run = resume ? await restorePreparedCharacterRun(model,
            {initialState:input.initialState,orderedInputs:input.orderedInputs,save:resume})
            : await createCharacterRun(model,input);
        const r:Run = { ids,mode,path,decoder:mode==='full'?'0.186':decoder,run:sha(run.runIdentity()),
            setup:drain(),points:[] };
        report.runs.push(r);
        if (match) expect(r.run).toBe(match.run);
        let offset = 0;
        if (resume) {
            const s = rec(decode(resume),132n);
            expect(number(f(s,4n))).toBe(2);
            expect(key(decode(run.save()))===key(s)).toBe(true);
            offset = rows(f(s,12n)).length;
        }
        for (let clock=resume ? 3 : 1; clock<=3; clock++) {
            expect(await run.settleNextInstant()).toBe(true);
            const bytes = run.save();
            const p = checkpoint(bytes,setup,offset,drain,run.decisionHistory());
            const costs = (await traceCosts(enc(f(rec(decode(bytes),132n),11n)))).get(clock)!;
            r.points.push({...p,costs});
            offset = p.outputCount;
            expect(p.at).toBe(clock);
            if (match && (clock<3 || mode!=='candidate')) {
                const prior = match.points.find(x => x.at===clock)!;
                const saved = unpack(prior.save);
                expect(bytes.length===saved.length && bytes.every((v,i) => saved[i]===v)).toBe(true);
                expect(p.history).toBe(prior.history);
                if (mode!=='candidate') expect(p.pressure).toEqual(prior.pressure);
            }
        }
        const d = choice(r);
        console.info('S6 decision',ids.name,mode,JSON.stringify({pressure:last(r).pressure.rows[0]?.pressure,
            odds:d?.odds, reasons:d?.reasons.map(n => [n.motive,n.base,n.die,n.modifiers]), selected:d?.selected}));
        return r;
    } finally { vi.restoreAllMocks(); }
}
function stop(outcome:string,reason:string) {
    report.outcome = outcome;
    report.reason = reason;
    console.info('S6 result',outcome,reason);
}
async function collectPair() {
    const pair = await fixture!.preparePair(JSON.parse(source(original)).joint);
    const a = await execute(pair.A,'full'), b = await execute(pair.B,'full');
    const absent = exposure(a,b);
    if (absent) return stop('unresolved',absent);
    report.commitmentModifierChanged = !equal(competition(a).goal!.modifiers,competition(b).goal!.modifiers);
    const first = await execute(pair.A,'candidate',a);
    const ca = comparison(a,first);
    report.comparisons.push(ca);
    if (ca.failures.length) return stop('rejected','A: '+ca.failures.join(', '));
    const second = await execute(pair.B,'candidate',b);
    const cb = comparison(b,second);
    report.comparisons.push(cb);
    if (ca.odds && cb.odds) {
        report.contrast = distance(choice(b).odds,choice(second).odds,choice(a).odds,choice(first).odds);
        if (!report.contrast.direction) cb.failures.unshift('lost or reversed response to depletion');
    }
    if (cb.failures.length) return stop('rejected','B: '+cb.failures.join(', '));
    await execute(pair.B,'repeat',second);
    await execute(pair.B,'restore',second,unpack(second.points.find(p => p.at===2)!.save));
    const flagged = report.contrast?.flagged || report.comparisons.some(c => c.odds?.flagged);
    stop(flagged ? 'review' : 'local match',flagged ? 'one percentage point exceeded' : 'no hard breach');
}

// A counterexample is a completed screen. Infrastructure errors preserve a
// separate receipt and fail the test. Ordinary test discovery never simulates.
function checkSaved(data:typeof report) {
    expect(data.header).toEqual(header);
    expect(data.runs.length).toBeLessThanOrEqual(6);
    for (const r of data.runs) {
        expect(r.path).toBe(r.mode==='full'?'full':version);
        expect(r.decoder).toBe(r.mode==='full'?'0.186':decoder);
        expect(last(r).at).toBe(3);
        for (const p of r.points) {
            const bytes = unpack(p.save);
            expect(sha(bytes)).toBe(p.digest);
            const s = rec(decode(bytes),132n);
            expect(sha(enc(f(s,5n)))).toBe(p.state);
            const d = rows(f(s,12n)).filter(v => is(v,409)).map(decision).find(d => d.at===p.at);
            expect(d).toEqual(p.opportunity);
        }
    }
    const [a,b,x,y] = data.runs;
    expect([a.mode,b.mode,a.ids.name,b.ids.name]).toEqual(['full','full','A','B']);
    if (data.outcome==='unresolved') {
        expect(exposure(a,b)).toBe(data.reason);
        expect(data.runs.length).toBe(2);
        return;
    }
    expect(exposure(a,b)).toBeUndefined();
    const ca = comparison(a,x);
    expect(ca).toEqual(data.comparisons[0]);
    if (ca.failures.length) {
        expect(data.outcome).toBe('rejected');
        expect(data.runs.length).toBe(3);
        return;
    }
    const cb = comparison(b,y);
    if (ca.odds && cb.odds) {
        const gap = distance(choice(b).odds,choice(y).odds,choice(a).odds,choice(x).odds);
        expect(gap).toEqual(data.contrast);
        if (!gap.direction) cb.failures.unshift('lost or reversed response to depletion');
    }
    expect(cb).toEqual(data.comparisons[1]);
    if (cb.failures.length) {
        expect(data.outcome).toBe('rejected');
        expect(data.runs.length).toBe(4);
    } else {
        expect(data.runs.length).toBe(6);
        for (const r of data.runs.slice(4)) for (const p of r.points)
            expect(p.digest).toBe(y.points.find(x => x.at===p.at)!.digest);
    }
}

it('S6 hunger competes with commitment',async () => {
    if (!collect) {
        checkSaved(JSON.parse(gunzipSync(readFileSync(file))));
        return;
    }
    expect(header.preflight).toBe('9ffbb6e417a755c9a47f7115730a3342bc69927c6ef371bc1c54116aca7da26f');
    expect(JSON.parse(gunzipSync(preflight)).runs).toHaveLength(0);
    const failure = file.replace('.json.gz','_FAILURE2.json.gz');
    if (existsSync(file) || existsSync(failure)) throw Error('S6 evidence already exists');
    try {
        await collectPair();
        checkSaved(JSON.parse(JSON.stringify(report)));
        persist(file);
    } catch (error) {
        report.reason += ' '+String(error).slice(0,1600);
        persist(failure);
        throw error;
    }
},550000);
