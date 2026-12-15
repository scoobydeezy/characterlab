import {expect,it} from 'vitest';
// @ts-expect-error Node evidence only.
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
// @ts-expect-error Node evidence only.
import {gzipSync,gunzipSync,deflateRawSync} from 'node:zlib';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import {createCharacterRun,restorePreparedCharacterRun,prepareCharacterModel,characterModelIdentity} from '../assembled/character';
import {decodeCognitive as decode,receivingRecord as rec} from '../assembled/codecs';
import {GENERAL_HABIT_REGISTRY,GENERAL_HABIT_RULES} from '../assembled/model';
import {BENEFIT} from '../assembled/delayedBenefit';
import {COUNT} from '../assembled/countedGoal';
import {GOAL_MEANING,SPATIAL_MEANING,GOAL_EXPIRE} from '../assembled/goalMeaning';
import {dataItems,dataField as f,dataText,dataKey as key,dataUnsigned as uint} from '../campaign2/canonicalData';
import {canonicalEncode as enc,record,list,text,signed,unsigned,typedIdentifier,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {RANDOM_ALGORITHM_VERSION} from '../substrate/random';
import {sha} from './fixtures/pressureAlternative';
import {fields,traceCosts} from './fixtures/reductionObservation';
import {version,decoder,demote,restoreTier} from './fixtures/detailTier';

const collect=process.env.CHARACTER_D1==='collect';
const fixtures=collect?{historical:await import('./fixtures/assembledEmbodimentCurrent'),
    lift:await import('./fixtures/assembledActivationBody'),final:await import('./fixtures/assembledHabitFinal')}:undefined;
const root='docs/planning/',file=root+'CHARACTER_REDUCTION_D1.json.gz',failure=file.replace('.json.gz','_FAILURE.json.gz');
const archive=root+'ASSEMBLED_CHARACTER_M507_EVIDENCE.json';
const source=(p:string):string=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const pin=(p:string)=>[p,sha(new TextEncoder().encode(source(p)))];
const header={reference:'205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',version,decoder,rng:RANDOM_ALGORITHM_VERSION,
    seed:0,original:pin(archive)[1],sources:['test/characterDetailTier.test','test/fixtures/detailTier',
        ...['assembledEmbodimentCurrent','assembledActivationBody','assembledBodyTrajectory','assembledHabitFinal',
            'reductionObservation','pressureAlternative'].map(n=>'test/fixtures/'+n),
        ...['goalMeaning','character','runtime','decisionView','timeDomain','inputs','skill','priority',
            'model','body','actionMemory','regulatoryStress'].map(n=>'assembled/'+n),
        'campaign3/bodilyMaintenanceGoal','campaign3/goalOutcomeQualification','substrate/trace','substrate/persistence',
        'substrate/scheduler','substrate/state'].map(p=>pin('src/'+p+'.ts'))};
const rows=(v:V)=>dataItems(v,'list');
const is=(v:V,t:bigint)=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===t;
const at=(v:V)=>{
    if (typeof v==='boolean'||v.kind!=='signed') throw Error('Expected clock');
    return Number(v.value);
};
const same=(a:Uint8Array,b:Uint8Array)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const pack=(a:Uint8Array):string=>deflateRawSync(a).toString('base64');
type Arm='fast'|'no-delivery';
type Mode='full'|'dormant'|'repeat'|'resume';
async function prepare(name:Arm) {
    const {lift,historical,final}=fixtures!;
    const base=lift.candidate271(historical.reserve(name),true),slots=rows(decode(base.s.registry));
    const b=final.finalHabit({...base,s:{...base.s,rulesVersion:GENERAL_HABIT_RULES,
        registrySchemaVersion:GENERAL_HABIT_REGISTRY,registry:enc(list([...slots,
            list([text(BENEFIT),list([])]),list([text(COUNT),list([])])]))}});
    const ref=JSON.parse(source(archive))[name];
    const ids={input:sha(b.d.orderedInputs),initial:sha(b.d.initialState),seed:sha(b.d.runSeed),
        parameters:sha(b.s.parameters),content:sha(b.s.content)};
    expect([sha(b.s.registry),ids.input,ids.initial,ids.seed]).toEqual([ref.registry,ref.input,ref.initial,sha(new Uint8Array(32))]);
    expect(b.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    const next=[...rows(decode(b.s.registry))];
    for (const [index,size,clock] of [[32,4,35],[37,5,38]]) {
        const a=rows(next[index]);
        expect([dataText(a[0]),rows(a[1]).length]).toEqual([index===32?GOAL_MEANING:SPATIAL_MEANING,2]);
        next[index]=list([...a.slice(0,size),unsigned(clock)]);
    }
    const registry=enc(list(next)),model=await prepareCharacterModel({...b.s,registry});
    return {name,model,input:b.d,ids:{...ids,model:sha(characterModelIdentity(model)),registry:sha(registry)}};
}
type Setup=Awaited<ReturnType<typeof prepare>>;
type Live=Awaited<ReturnType<typeof createCharacterRun>>;
const keyGoal=key(typedIdentifier(1036,text('seam/assembled-goal-meaning')));
const event=(v:V)=>rec(f(rec(v,160n),4n),130n);
async function point(run:Live,bytes:Uint8Array) {
    const s=rec(decode(bytes),132n),clock=at(f(s,4n)),out=rows(f(s,12n)),trace=rows(f(s,11n));
    const ts=trace.filter(t=>at(f(event(t),2n))===clock);
    const costs=(await traceCosts(enc(list(ts)))).get(clock)!;
    const goals=ts.filter(t=>uint(f(event(t),3n))===50n&&
        key(f(rec(t,160n),5n))===keyGoal).map(t=>{
            const report=rows(rows(f(rec(t,160n),13n))[0]);
            return [dataText(report[0]),dataText(rows(report[2])[7])];
        });
    const quant=ts.flatMap(t=>rows(f(rec(t,160n),15n))).find(v=>is(v,484n));
    const level=quant?f(rec(quant,484n),1n):undefined;
    const decisions=out.filter(v=>is(v,409n)&&at(f(rec(v,409n),2n))===clock);
    return {at:clock,save:sha(bytes),trace:sha(enc(f(s,11n))),outputs:sha(enc(f(s,12n))),
        state:sha(enc(f(s,5n))),queue:sha(enc(f(s,7n))),history:sha(run.decisionHistory()),
        player:sha(run.decisionPresentation()),stored:fields(enc(f(s,5n))),costs,goals,
        level:typeof level!=='boolean'&&level?.kind==='rational'?level.numerator+'/'+level.denominator:null,
        decisions:decisions.map(v=>sha(enc(v))),outputCount:out.length,traceCount:trace.length};
}
type Point=Awaited<ReturnType<typeof point>>;
type Trial={name:Arm;mode:Mode;ids:Setup['ids'];run:string;points:Point[];path:string;decoder:string;
    entry?:string;promoted?:string;restorePrefix?:number};
type Controls={data:Trial;saves:Map<number,Uint8Array>};
const report={header,starts:[] as Trial[],probes:[] as ReturnType<typeof exercise>[],
    split:{} as Partial<Record<Arm,string>>,failure:'',lastSave:''};
const clocks=[31,32,35,38,41,42,61,62,101];
function exposure(p:Point,name:Arm) {
    if ([31,41,61].includes(p.at)) {
        const first=p.at===31;
        expect(p.decisions).toHaveLength(1);
        expect(p.level).toBe(first?'49/1':p.at===41?(name==='fast'?'69/1':'39/1'):name==='fast'?'49/1':'19/1');
        expect(p.goals.sort()).toEqual([GOAL_MEANING,SPATIAL_MEANING].map(g=>[g,first?'Open':'Expired']).sort());
        expect(p.costs.episodeAdds).toBeGreaterThan(0);
    }
    if (p.at===35||p.at===38) {
        expect(Object.values(p.costs.events)).toEqual([1]);
        expect(p.costs.events['[1001,"event/assembled-maintenance-expire"]']).toBe(1);
        expect(p.costs.mutations).toEqual({[p.at===35?'373/5':'373/6']:1});
        expect([p.costs.draws.length,p.costs.episodeAdds,p.decisions.length]).toEqual([0,0,0]);
    }
}
async function run(s:Setup,mode:Mode,ref?:Controls,save?:Uint8Array):Promise<Controls> {
    const {name,model,input,ids}=s,start=Date.now();
    if (report.starts.length>=6) throw Error('Start cap');
    const data:Trial={name,ids,mode,run:'',points:[],path:save?version:'full',decoder:save?decoder:'identity'};
    const saves=new Map<number,Uint8Array>();
    report.starts.push(data);
    console.info('D1 start',name,mode);
    let latest=save;
    try {
        const live=save?await restorePreparedCharacterRun(model,{initialState:input.initialState,
            orderedInputs:input.orderedInputs,save}):await createCharacterRun(model,input);
        data.run=sha(live.runIdentity());
        if (save&&ref) {
            expect(same(live.save(),save)).toBe(true);
            expect(data.run).toBe(ref.data.run);
            data.entry=sha(ref.saves.get(32)!);
            data.promoted=sha(save);
            data.restorePrefix=ref.data.points.find(p=>p.at===38)!.traceCount;
        }
        for (const expected of save?[41,42,61,62,101]:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,25,...clocks]) {
            expect(await live.settleNextInstant()).toBe(true);
            const clock=Number(live.snapshot().clock);
            expect(clock).toBe(expected);
            if (Date.now()-start>600000) throw Error('Trajectory cap');
            if (clock<31) continue;
            latest=live.save();
            const p=await point(live,latest);
            data.points.push(p);
            exposure(p,name);
            if (ref) {
                expect(same(latest,ref.saves.get(clock)!)).toBe(true);
                expect(p).toEqual(ref.data.points.find(v=>v.at===clock));
            } else saves.set(clock,latest);
        }
        expect(live.diagnostic()).toBeUndefined();
        console.info('D1 matched',name,mode);
        return {data,saves};
    } catch(e) {
        if (latest) report.lastSave=pack(latest);
        throw e;
    }
}

function exercise(c:Controls) {
    const name=c.data.name,start=c.saves.get(32)!,s=rec(decode(start),132n);
    const gate=demote(start).gate;
    expect([gate.deferred,gate.wake]).toEqual([2,41n]);
    const q=rows(f(s,7n));
    expect([0,1].every(i=>key(f(rec(q[i],130n),5n))===key(GOAL_EXPIRE))).toBe(true);
    const first=rec(q[2],130n);
    const guards=[34,35,36,38].map(t=>{
        // Detached schedule probes only, never injected into the character.
        const interrupt=record(first.schema,new Map(first.fields).set(2n,signed(t)));
        const events=[...q.slice(0,2),interrupt,...q.slice(3)].sort((a,b)=>
            at(f(rec(a,130n),2n))-at(f(rec(b,130n),2n)));
        const changed=record(s.schema,new Map(s.fields).set(7n,list(events)));
        const trial=demote(enc(changed));
        expect([Number(trial.gate.wake),trial.gate.deferred]).toEqual([t,t<=35?0:1]);
        expect(()=>trial.promote(BigInt(t))).toThrow('Full schedule required');
        return {at:t,deferred:trial.gate.deferred};
    });
    const dormant=demote(start);
    const packed=dormant.save(37n);
    report.split[name]=pack(packed.bytes);
    const changed=packed.bytes.slice();
    changed[changed.length-1]^=1;
    expect(()=>restoreTier({...packed,bytes:changed})).toThrow('Full schedule required');
    expect(()=>restoreTier(packed).present(36n)).toThrow('Full schedule required');
    expect(()=>dormant.promote(40n,1)).toThrow('Interrupted before publication');
    expect(same(dormant.save(37n).bytes,packed.bytes)).toBe(true);
    const retried=dormant.promote(40n);
    expect([retried.count,same(retried.bytes,c.saves.get(38)!)]).toEqual([2,true]);
    const repeated=dormant.promote(40n);
    expect([repeated.count,same(repeated.bytes,retried.bytes)]).toEqual([0,true]);
    expect(()=>dormant.promote(41n)).toThrow('Full schedule required');

    let state=demote(start);
    const cycle=[34,35,36,37,38,39,40].map(t=>{
        const world=BigInt(t),clock=t<35?32:t<38?35:38;
        const ref=c.data.points.find(p=>p.at===clock)!;
        // Two same-clock readers share a settled instant. Mutation by the
        // first reader must be invisible to the next reader and to promotion.
        const publicA=state.present(world),publicB=state.present(world);
        expect([sha(publicA),sha(publicB)]).toEqual([ref.player,ref.player]);
        publicA.fill(0);
        expect(sha(publicB)).toBe(ref.player);
        const full=state.promote(world);
        expect(same(full.bytes,c.saves.get(clock)!)).toBe(true);
        expect(full.count).toBe(Number(t===35||t===38));
        state=demote(full.bytes,world);
        return {at:t,clock,save:sha(full.bytes),player:sha(publicB),count:full.count,visited:full.visited};
    });
    return {name,entry:sha(start),wake:Number(gate.wake),queue:q.length,visits:gate.visited,guards,
        cycle,seal:packed.digest,interruptedAfter:1,retried:retried.count,duplicate:repeated.count};
}
function verify(r:typeof report) {
    expect(r.header).toEqual(header);
    expect(r.failure).toBe('');
    expect(r.starts.map(t=>[t.name,t.mode])).toEqual([['fast','full'],['no-delivery','full'],
        ['fast','dormant'],['no-delivery','dormant'],['no-delivery','repeat'],['no-delivery','resume']]);
    for (const t of r.starts) {
        const ref=r.starts[t.name==='fast'?0:1];
        const full=t.mode==='full';
        expect([t.path,t.decoder,t.ids,t.run]).toEqual([full?'full':version,full?'identity':decoder,ref.ids,ref.run]);
        expect(t.points.map(p=>p.at)).toEqual(full?clocks:clocks.slice(4));
        for (const p of t.points) exposure(p,t.name);
        if (!full) {
            expect(t.points).toEqual(ref.points.slice(4));
            expect([t.entry,t.promoted]).toEqual([ref.points[1].save,ref.points[3].save]);
        }
    }
    expect(r.probes.map(p=>p.name)).toEqual(['fast','no-delivery']);
    for (const [i,p] of r.probes.entries()) {
        expect([p.wake,p.interruptedAfter,p.retried,p.duplicate]).toEqual([41,1,2,0]);
        expect(p.guards.map(g=>[g.at,g.deferred])).toEqual([[34,0],[35,0],[36,1],[38,1]]);
        expect(p.cycle.map(x=>x.count)).toEqual([0,1,0,0,1,0,0]);
        for (const c of p.cycle) {
            const ref=r.starts[i].points.find(row=>row.at===c.clock)!;
            expect([c.save,c.player]).toEqual([ref.save,ref.player]);
        }
    }
}
async function compare() {
    const a=await prepare('fast'),b=await prepare('no-delivery');
    expect({...a.ids,input:b.ids.input}).toEqual(b.ids);
    expect(a.ids.input).not.toBe(b.ids.input);
    const fast=await run(a,'full'),miss=await run(b,'full');
    console.info('D1 controls qualified');
    for (const c of [fast,miss]) report.probes.push(exercise(c));
    console.info('D1 observers, interruption and collisions matched');
    async function promote(s:Setup,c:Controls,mode:Mode) {
        const d=demote(c.saves.get(32)!);
        const active=mode==='resume'?restoreTier(d.save(37n)):d;
        const lifted=active.promote(40n);
        expect([lifted.count,same(lifted.bytes,c.saves.get(38)!)]).toEqual([2,true]);
        await run(s,mode,c,lifted.bytes);
    }
    await promote(a,fast,'dormant');
    await promote(b,miss,'dormant');
    await promote(b,miss,'repeat');
    await promote(b,miss,'resume');
}
function write(path:string) {
    const b=gzipSync(JSON.stringify(report),{level:9});
    if (b.length>5*1024*1024) throw Error('D1 evidence cap');
    writeFileSync(path,b,{flag:'wx'});
}
it('D1 detail tiers',async()=>{
    expect(header.original).toBe('fea941062a47d7c91092dd9996dad1eca6870d1e08232b093855f3d373f258e2');
    if (!collect) return verify(JSON.parse(gunzipSync(readFileSync(file))));
    if (existsSync(file)||existsSync(failure)) throw Error('D1 receipt already exists');
    try {
        await compare();
        verify(JSON.parse(JSON.stringify(report)));
        write(file);
    } catch(e) {
        report.failure=String(e).slice(0,1800);
        write(failure);
        throw e;
    }
},1650000);
