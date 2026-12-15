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
import {GOAL_MEANING,SPATIAL_MEANING,compileGoalMeaning} from '../assembled/goalMeaning';
import {dataItems,dataField as f,dataText,dataKey as key,dataUnsigned as uint,dataIdentity as id} from '../campaign2/canonicalData';
import {canonicalEncode as enc,record,list,text,signed,unsigned,rational as q,set,typedIdentifier,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {RANDOM_ALGORITHM_VERSION} from '../substrate/random';
import {sha} from './fixtures/pressureAlternative';
import {fields,traceCosts} from './fixtures/reductionObservation';
import {demote as previous,version as priorVersion} from './fixtures/detailTier';
import {version,decoder,demote,bindGoals,resume} from './fixtures/boundTier';
import {BODY_SAMPLE} from '../assembled/body';
import {ACTION_BODY} from '../assembled/actionBody';
import {NEED_RESPONSES} from '../assembled/need';
import {CHANNELS} from '../assembled/identityEligibility';
import {EXTENDED_TIME_LIMIT} from '../assembled/timeDomain';
import {readQ} from '../campaign2/cognitiveMath';
import {ExactRational as Q} from '../substrate/exactMath';

const collect=process.env.CHARACTER_D2==='collect';
const fixtures=collect?{historical:await import('./fixtures/assembledNeedCurrent'),
    lift:await import('./fixtures/assembledActivationNative'),final:await import('./fixtures/assembledHabitFinal')}:undefined;
const root='docs/planning/',file=root+'CHARACTER_REDUCTION_D2.json.gz',failure=file.replace('.json.gz','_FAILURE.json.gz');
const archive=root+'ASSEMBLED_CHARACTER_M517_NEED_EVIDENCE.json';
const source=(p:string):string=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const pin=(p:string)=>[p,sha(new TextEncoder().encode(source(p)))];
const header={reference:'205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',version,decoder,rng:RANDOM_ALGORITHM_VERSION,
    seed:7,priorVersion,six:sha(readFileSync(root+'CHARACTER_REDUCTION_S6.json.gz')),original:pin(archive)[1],sources:['test/characterTierContest.test','test/fixtures/boundTier','test/fixtures/detailTier',
        ...['assembledNeedCurrent','assembledActivationNative','assembledItemCompetence','assembledHabitFinal',
            'reductionObservation','pressureAlternative'].map(n=>'test/fixtures/'+n),
        ...['goalMeaning','character','runtime','decisionView','timeDomain','inputs','skill','priority',
            'model','arbitration','configurationMath','random','reasons','need','actionBody','body','actionMemory','regulatoryStress'].map(n=>'assembled/'+n),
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
type Arm='A'|'B';
type Mode='full'|'dormant'|'repeat'|'resume';
const label=(v:V)=>dataText(id(v).payload);
const ratio=(v:V)=>{const r=readQ(v);return r.numerator+'/'+r.denominator;};
const task='definition/protocol-contact-one',refill='definition/protocol-contact-two';

async function prepare(name:Arm) {
    const {lift,historical,final}=fixtures!;
    const base=lift.lift(historical.fixture({goals:true})),slots=rows(decode(base.s.registry));
    const b=final.finalHabit({...base,s:{...base.s,rulesVersion:GENERAL_HABIT_RULES,
        registrySchemaVersion:GENERAL_HABIT_REGISTRY,registry:enc(list([...slots,
            list([text(BENEFIT),list([])]),list([text(COUNT),list([])])]))}});
    const ref=JSON.parse(source(archive)).joint;
    expect([b.s.rulesVersion,sha(b.s.registry),sha(b.d.initialState),sha(b.d.orderedInputs),Array.from(b.d.runSeed)])
        .toEqual([ref.rules,ref.registry,ref.initial,ref.inputs,Array(32).fill(7)]);
    const next=[...rows(decode(b.s.registry))],body=[...rows(next[6])],effects=rows(next[10]);
    const response=rows(rows(next[58])[1])[1];
    expect(label(response)).toBe('definition/task-instruction-two');
    next[58]=list([text(NEED_RESPONSES),list([response])]);
    next[10]=list([effects[0],effects[1],set(dataItems(effects[2],'set').map(v=>{
        const action=rows(v)[0];
        return label(action)===refill?list([action,q(30,1),unsigned(0)]):v;
    }))]);
    const initialState=historical.fixture({goals:true,reserve:23}).d.initialState;
    const all=rows(decode(b.d.orderedInputs)).filter(v=>{
        const a=rows(v);
        return !(key(a[2])===key(BODY_SAMPLE)&&at(a[0])===2);
    });
    const six=JSON.parse(gunzipSync(readFileSync(root+'CHARACTER_REDUCTION_S6.json.gz'))).runs[name==='A'?0:1];
    const drain=name==='A'?3:4;
    body[2]=q(drain,3);
    next[6]=list(body);
    expect([six.mode,sha(enc(list(next))),sha(initialState),sha(enc(list(all)))])
        .toEqual(['full',six.ids.registry,six.ids.initial,six.ids.inputs]);
    body[2]=q(drain,7);
    next[6]=list(body);
    for (const [index,size,clock] of [[32,4,4],[37,5,6]]) {
        const a=rows(next[index]);
        next[index]=list([...a.slice(0,size),unsigned(clock)]);
    }
    const orderedInputs=enc(list(all.map(v=>{
        const a=rows(v),t=at(a[0]);
        return t===3||t===4?list([signed(t+4),...a.slice(1)]):v;
    })));
    const input={...b.d,initialState,orderedInputs},registry=enc(list(next));
    const model=await prepareCharacterModel({...b.s,registry});
    const ids={input:sha(orderedInputs),initial:sha(initialState),model:sha(characterModelIdentity(model)),
        registry:sha(registry),parameters:sha(b.s.parameters),content:sha(b.s.content),seed:sha(input.runSeed)};
    const config={model:ids.model,holder:historical.C,
        reserve:compileGoalMeaning(next[32],Q.of(100n),GOAL_MEANING,true,EXTENDED_TIME_LIMIT),
        spatial:compileGoalMeaning(next[37],Q.of(7n),SPATIAL_MEANING,true,EXTENDED_TIME_LIMIT)};
    return {name,model,input,ids,config};
}
function contest(v:V) {
    const d=rec(v,409n),context=rec(f(d,3n),408n),result=rec(f(d,4n),419n);
    const action=(v:V)=>label(f(rec(v,395n),2n));
    const reasons=rows(f(context,3n)).map(v=>{
        const n=rec(v,407n),k=rec(f(n,1n),404n);
        return {action:action(f(k,1n)),motive:label(f(k,2n)),sides:Number(uint(f(n,4n))),id:sha(enc(k))};
    });
    if (uint(f(result,1n))!==3n) return {reasons,chosen:null};
    const data=rec(f(result,2n),420n),odds:Record<string,string>={};
    for (const p of rows(f(data,2n))) {
        const pair=rec(p,421n);
        odds[action(f(pair,1n))]=ratio(f(pair,2n));
    }
    return {reasons,odds,chosen:action(f(data,1n)),mode:Number(uint(f(data,8n))),
        faces:rows(f(data,9n)).map(x=>Number(uint(f(rec(x,422n),6n)))),
        tie:uint(f(rec(f(data,10n),423n),1n))===2n,authorship:ratio(f(data,7n))};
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
    const sample=out.find(v=>is(v,461n)&&at(f(rec(v,461n),4n))===clock);
    const upper=sample?ratio(f(rec(f(rec(sample,461n),5n),462n),2n)):null;
    const tagged=(tag:string)=>out.filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&
        key(v.items[0])===key(text(tag))).map(rows);
    const effects=tagged(ACTION_BODY).map(a=>[label(a[3]),ratio(a[4]),dataText(a[5])]);
    const identity=tagged(CHANNELS).flatMap(a=>a.slice(1).map(rows).map(c=>[label(c[5]),dataText(c[3]),ratio(c[4])]));
    return {upper,effects,identity,choice:decisions.map(contest),at:clock,save:sha(bytes),trace:sha(enc(f(s,11n))),outputs:sha(enc(f(s,12n))),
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
const clocks=[1,2,3,4,6,7,8];
function exposure(p:Point,name:Arm) {
    const a=name==='A';
    if (p.at===7||p.at===8) {
        expect(p.decisions).toHaveLength(1);
        expect(p.goals.sort()).toEqual([GOAL_MEANING,SPATIAL_MEANING].map(g=>[g,'Expired']).sort());
        expect(p.upper).not.toBeNull();
    }
    if (p.at===7) {
        const c=p.choice[0];
        expect([p.level,p.upper]).toEqual(a?['20/1','21/1']:['19/1','20/1']);
        expect(c.reasons.map(x=>[x.action,x.motive,x.sides])).toEqual([
            [task,'Commitment',6],[refill,'EmbodiedFuelDeficit',a?4:6]]);
        expect([task,refill]).toContain(c.chosen);
        expect(c.faces).toHaveLength(2);
        expect(p.costs.draws).toHaveLength(c.tie?3:2);
        expect(p.costs.draws.slice(0,2).map(d=>d.span)).toEqual(['6',a?'4':'6']);
        expect(p.costs.episodeAdds).toBeGreaterThan(0);
        expect(p.effects.at(-1)).toEqual([c.chosen,c.chosen===refill?'30/1':'0/1','Applied']);
        expect(p.identity.length).toBeGreaterThan(0);
    }
    if (p.at===4||p.at===6) {
        expect(Object.values(p.costs.events)).toEqual([1]);
        expect(p.costs.events['[1001,"event/assembled-maintenance-expire"]']).toBe(1);
        expect(p.costs.mutations).toEqual({[p.at===4?'373/5':'373/6']:1});
        expect([p.costs.draws.length,p.costs.episodeAdds,p.decisions.length]).toEqual([0,0,0]);
    }
}
async function run(s:Setup,mode:Mode,ref?:Controls,save?:Uint8Array):Promise<Controls> {
    const {name,model,input,ids}=s,start=Date.now();
    if (report.starts.length>=6) throw Error('Start cap');
    const data:Trial={name,ids,mode,run:'',points:[],path:save?version:'full',decoder:save?decoder:'identity'};
    const saves=new Map<number,Uint8Array>();
    report.starts.push(data);
    console.info('D2 start',name,mode);
    let latest=save;
    try {
        const live=save?await restorePreparedCharacterRun(model,{initialState:input.initialState,
            orderedInputs:input.orderedInputs,save}):await createCharacterRun(model,input);
        data.run=sha(live.runIdentity());
        if (save&&ref) {
            expect(same(live.save(),save)).toBe(true);
            expect(data.run).toBe(ref.data.run);
            data.entry=sha(ref.saves.get(3)!);
            data.promoted=sha(save);
            data.restorePrefix=ref.data.points.find(p=>p.at===6)!.traceCount;
        }
        if (!save) saves.set(0,live.save());
        for (const expected of save?[7,8]:clocks) {
            expect(await live.settleNextInstant()).toBe(true);
            const clock=Number(live.snapshot().clock);
            expect(clock).toBe(expected);
            if (Date.now()-start>600000) throw Error('Trajectory cap');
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
        console.info('D2 matched',name,mode);
        return {data,saves};
    } catch(e) {
        if (latest) report.lastSave=pack(latest);
        throw e;
    }
}

function exercise(s:Setup,c:Controls) {
    const start=c.saves.get(3)!,entry=rec(decode(start),132n);
    const {binding,visits}=bindGoals(c.saves.get(0)!,s.config);
    const {name}=s,old=previous(start),now=demote(binding,start);
    expect([binding.run,old.gate.wake,old.gate.deferred,now.gate.wake,now.gate.count])
        .toEqual([c.data.run,7n,2,7n,2]);
    const priorEntry=old.gate.visited,prior=old.promote(6n);
    expect(same(prior.bytes,c.saves.get(6)!)).toBe(true);
    const packet=now.save(5n);
    report.split[name]=pack(packet.bytes);
    expect(()=>now.promote(6n,1)).toThrow('Interrupted before publication');
    expect(same(packet.bytes,now.save(5n).bytes)).toBe(true);
    const retry=now.promote(6n);
    expect([retry.count,same(retry.bytes,prior.bytes),now.promote(6n).count]).toEqual([2,true,0]);
    expect(()=>now.promote(7n)).toThrow('Full schedule required');
    const damaged=packet.bytes.slice();
    damaged[damaged.length-1]^=1;
    expect(()=>resume(s.config,binding.run,{...packet,bytes:damaged})).toThrow('Full schedule required');
    expect(()=>resume(s.config,'wrong-run',packet)).toThrow('Full schedule required');
    expect(()=>demote({...binding,firstId:binding.firstId+1n},start)).toThrow('Full schedule required');
    expect(()=>demote({...binding,firstSequence:binding.firstSequence+1n},start)).toThrow('Full schedule required');
    const stale={...s.config,reserve:{...s.config.reserve,expiresAt:5n}};
    expect(()=>demote({...binding,model:stale},start)).toThrow('Full schedule required');
    const queue=rows(f(entry,7n)),real=rec(queue[2],130n);
    const guards=[4,5,6].map(clock=>{
        const injected=record(real.schema,new Map(real.fields).set(2n,signed(clock)));
        const events=[...queue.slice(0,2),injected,...queue.slice(3)].sort((x,y)=>
            at(f(rec(x,130n),2n))-at(f(rec(y,130n),2n)));
        const changed=record(entry.schema,new Map(entry.fields).set(7n,list(events)));
        const probe=demote(binding,enc(changed));
        expect([Number(probe.gate.wake),probe.gate.count]).toEqual([clock,clock===4?0:1]);
        expect(()=>probe.promote(BigInt(clock))).toThrow('Full schedule required');
        return [clock,probe.gate.count];
    });
    let path=demote(binding,start);
    const cycle=[3,4,5,6].map(t=>{
        const clock=t===5?4:t,world=BigInt(t),ref=c.data.points.find(p=>p.at===clock)!;
        const left=path.present(world),right=path.present(world);
        expect(sha(left)).toBe(ref.player);
        left.fill(0);
        expect(sha(right)).toBe(ref.player);
        const step=path.promote(world);
        expect(same(step.bytes,c.saves.get(clock)!)).toBe(true);
        path=demote(binding,step.bytes,world);
        return {t,count:step.count,save:sha(step.bytes),player:sha(right)};
    });
    const restored=resume(s.config,binding.run,packet);
    expect(()=>restored.present(4n)).toThrow('Full schedule required');
    expect(same(restored.promote(6n).bytes,prior.bytes)).toBe(true);
    return {name,visits,firstId:String(binding.firstId),firstSequence:String(binding.firstSequence),
        priorEntry,priorReturn:prior.visited,entry:sha(start),wake:7,queue:queue.length,seal:packet.digest,
        priorSave:sha(prior.bytes),guards,cycle,retried:retry.count};
}

function verify(r:typeof report) {
    expect(r.header).toEqual(header);
    expect(r.failure).toBe('');
    expect(r.starts.map(t=>[t.name,t.mode])).toEqual([['A','full'],['B','full'],
        ['A','dormant'],['B','dormant'],['B','repeat'],['B','resume']]);
    for (const t of r.starts) {
        const ref=r.starts[t.name==='A'?0:1],full=t.mode==='full';
        expect([t.path,t.decoder,t.ids,t.run]).toEqual([full?'full':version,full?'identity':decoder,ref.ids,ref.run]);
        expect(t.points.map(p=>p.at)).toEqual(full?clocks:[7,8]);
        for (const p of t.points) exposure(p,t.name);
        if (!full) {
            expect(t.points).toEqual(ref.points.slice(-2));
            expect([t.entry,t.promoted]).toEqual([ref.points[2].save,ref.points[4].save]);
        }
    }
    expect(r.probes.map(p=>p.name)).toEqual(['A','B']);
    for (const [i,p] of r.probes.entries()) {
        const ref=r.starts[i];
        expect([p.entry,p.priorSave,p.retried]).toEqual([ref.points[2].save,ref.points[4].save,2]);
        expect(p.priorEntry).toBeGreaterThan(0);
        expect(p.priorReturn).toBe(p.priorEntry);
        expect(p.guards).toEqual([[4,0],[5,1],[6,1]]);
        expect(p.cycle.map(x=>x.count)).toEqual([0,1,0,1]);
        for (const x of p.cycle) {
            const expected=ref.points.find(row=>row.at===(x.t===5?4:x.t))!;
            expect([x.save,x.player]).toEqual([expected.save,expected.player]);
        }
    }
}
async function compare() {
    const a=await prepare('A'),b=await prepare('B');
    expect({...a.ids,model:b.ids.model,registry:b.ids.registry}).toEqual(b.ids);
    const first=await run(a,'full'),second=await run(b,'full');
    const odds=[first,second].map(c=>c.data.points[5].choice[0].odds![refill]);
    expect(odds[0]).not.toBe(odds[1]);
    console.info('D2 reference refill odds',odds);
    report.probes.push(exercise(a,first),exercise(b,second));
    console.info('D2 matched D1, observers, guards and interrupted promotion');
    async function promote(s:Setup,c:Controls,mode:Mode) {
        const {binding}=bindGoals(c.saves.get(0)!,s.config);
        const d=demote(binding,c.saves.get(3)!);
        const active=mode==='resume'?resume(s.config,binding.run,d.save(5n)):d;
        const lifted=active.promote(6n);
        expect([lifted.count,same(lifted.bytes,c.saves.get(6)!)]).toEqual([2,true]);
        await run(s,mode,c,lifted.bytes);
    }
    await promote(a,first,'dormant');
    await promote(b,second,'dormant');
    await promote(b,second,'repeat');
    await promote(b,second,'resume');
}
function write(path:string) {
    const b=gzipSync(JSON.stringify(report),{level:9});
    if (b.length>5*1024*1024) throw Error('D2 evidence cap');
    writeFileSync(path,b,{flag:'wx'});
}
it('D2 tier contest',async()=>{
    expect(header.original).toBe('ed955b54e3c06f6de3d6473db355d8d2dcb201d0d093eebdc2b2eab56478c0b5');
    expect(header.six).toBe('05e0654bc6db11aab4bc5837e7c5e646f8274f71bff7a0253ebbfe4345f3106f');
    if (!collect) return verify(JSON.parse(gunzipSync(readFileSync(file))));
    if (existsSync(file)||existsSync(failure)) throw Error('D2 receipt already exists');
    try {
        await compare();
        verify(JSON.parse(JSON.stringify(report)));
        write(file);
    } catch(e) {
        report.failure=String(e).slice(0,1800);
        write(failure);
        throw e;
    }
},1450000);
