import {expect,it,vi} from 'vitest';
// @ts-expect-error Native evidence only.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
// @ts-expect-error Native evidence only.
import {gzipSync,gunzipSync} from 'node:zlib';
// @ts-expect-error Native evidence only.
import {createHash} from 'node:crypto';
import {characterModelIdentity,createCharacterRun,prepareCharacterModel,restorePreparedCharacterRun} from '../assembled/character';
import {decodeCognitive as decode} from '../assembled/codecs';
import {SLEEP_SOURCE} from '../assembled/sleepControl';
import * as stress from '../assembled/regulatoryStress';
import {compileReward,rewardAnchor,rewardTransition,rewardValue} from '../assembled/rewardExperience';
import {dataKey as key} from '../campaign2/canonicalData';
import {AuthoritativeState,restoreAuthoritativeState} from '../substrate/state';
import {canonicalEncode as encode,list,signed,unsigned,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {roundEven,ExactRational as Q} from '../substrate/exactMath';
import {RANDOM_ALGORITHM_VERSION} from '../substrate/random';
import {manifestHash} from '../ui/breadthRunner';
import {base,origin,rows,bodyReading} from './fixtures/sleepPair';
import {sensePair,decodeStress,receiptCount} from './fixtures/stressSense';
import {fields,observeInstant,traceCosts} from './fixtures/reductionObservation';
import {advance,bandLength,decoder,quantization,version} from './fixtures/decayGap';

const file='docs/planning/CHARACTER_REDUCTION_C1.json.gz',failure=file.replace('.json.gz','_FAILURE.json.gz');
const sha=(b:string|Uint8Array):string=>createHash('sha256').update(b).digest('hex');
const pin=(path:string)=>[path,sha(readFileSync(path,'utf8').replaceAll('\r\n','\n'))];
const header={reference:'205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',version,decoder,seed:0,
    rng:RANDOM_ALGORITHM_VERSION,origin:origin.input,through:11,split:2,
    manifest:'e93e0359d922e9050e11767fe9332e0a3daff479ba0d48aa689b139a2f931956',
    sources:['test/characterDecayGap.test','test/fixtures/decayGap','test/fixtures/sleepPair',
        'test/fixtures/stressSense','test/fixtures/reductionObservation','assembled/character','assembled/state',
        'assembled/inputs','assembled/runtime','assembled/controlExecution','assembled/regulatoryStress',
        'assembled/regulatoryProfile','assembled/sleepControl','assembled/rewardExperience','campaign3/biologicalDynamics',
        'substrate/scheduler','substrate/state','substrate/persistence','substrate/exactMath','ui/breadthRunner']
        .map(p=>pin('src/'+p+'.ts'))};
const round=(x:number,r:number)=>Number(roundEven(BigInt(x*r),1000n));
function finite() {
    let fixed=0,multiple=0,max=0;
    for (let r=0;r<=1000;r++) for (let x=0;x<=1000;x++) {
        const step=round(x,r),n=bandLength(x,r,step);
        if (step!==-round(-x,r)||step<0||step>x) throw Error('Sign or overshoot '+[r,x]);
        if (!step) {
            if (n!==Infinity) throw Error('Fixed point '+[r,x]);
            fixed++;
        } else {
            if (!Number.isInteger(n)||n<1||x-step*n<0||
                round(x-step*(n-1),r)!==step||round(x-step*n,r)>=step)
                throw Error('Nonmaximal run '+[r,x,n]);
            if (n>1) multiple++;
            max=Math.max(n,max);
        }
    }
    return {pairs:1001**2,fixed,multiple,max};
}

async function fixture(level:number) {
    const original=await sensePair(0),{input,source}=original;
    const registry=[...rows(decode(source.registry))],settings=[...rows(registry[54])];
    settings[2]=unsigned(0);
    settings[3]=unsigned(10);
    registry[54]=list(settings);
    const law=stress.compileStress(registry[54]),reward=compileReward(registry[57],true,true,true,true,true,true,true);
    expect(law.enabled&&!law.profile).toBe(true);
    const state=restoreAuthoritativeState(decode(input.initialState)).entries();
    let replaced=0;
    const start=new AuthoritativeState(state.map(e=>{
        if (e.path.rootStateTypeId!==455n||e.path.fieldId!==2n) return e;
        replaced++;
        return {...e,value:stress.stressValue(0n,level)};
    }));
    expect(replaced).toBe(1);
    const extra=[...rows(original.events.find(v=>key(rows(v)[2])===key(SLEEP_SOURCE))!)];
    extra[0]=signed(4);
    extra[3]=list([rows(extra[3])[0],false,list([true,true,true,true]),
        list([signed(0),signed(0),signed(0),signed(0)]),unsigned(0)]);
    const events=[...original.events,list(extra)];
    const inputs={...input,initialState:encode(start.canonicalValue()),
        orderedInputs:encode(list([rows(decode(input.orderedInputs))[0],...events]))};
    const src={...source,registry:encode(list(registry))};
    expect(src.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
    expect(sha(input.runSeed)).toBe(sha(new Uint8Array(32)));
    const model=await prepareCharacterModel(src);
    return {law,reward,model,inputs,events,level,ids:{model:sha(characterModelIdentity(model)),
        initial:sha(inputs.initialState),inputs:sha(inputs.orderedInputs),seed:sha(inputs.runSeed),
        registry:sha(src.registry),parameters:sha(src.parameters),content:sha(src.content)}};
}
type Fixture=Awaited<ReturnType<typeof fixture>>;
const probes=[
    // start, baseline, rate, gap, inclusive level, dose at endpoint
    [118,0,10,9,109,0],[119,0,10,9,109,0],[882,1000,10,9,891,0],
    [1000,0,1,1000000,499,0],[0,1000,1,1000000,500,0],
    [3,0,500,9,1,0],[5,0,500,2,2,0],[0,7,500,3,5,0],
    [998,0,0,50,997,20],[2,1000,1000,4,999,2],[600,100,25,0,600,0],
    [967,109,13,1000,250,0],[75,700,227,43,691,0]
] as const;
function local({law,reward}:Fixture) {
    const check=(start:number,baseline:number,rate:number,gap:number,target:number,dose:number)=>{
        const quant:V[]=[];
        const a=advance(start,baseline,rate,gap,b=>quantization(b,baseline,rate,quant),target);
        expect(advance(start,baseline,rate,gap,undefined,target)).toEqual(a);
        const end=BigInt(gap),s={...law,baseline,decay:rate},r={...reward,profile:undefined,baseline,decay:rate,dose};
        const threat=dose?Q.of(BigInt(dose),500n):undefined;
        const full=stress.stressTransition(stress.stressValue(0n,start),end,threat,s);
        const other=rewardTransition(rewardValue(0n,start),end,r,dose>0);
        const after=Math.min(1000,a.level+dose);
        expect([stress.stressAnchor(full.value).level,rewardAnchor(other.value).level]).toEqual([after,after]);
        expect(key(list(quant))).toBe(key(list(other.quant)));
        expect(key(list(quant))).toBe(key(list(full.quant.slice(0,full.quant.length-(dose?2:0)))));
        let crossing:number|null=start===target?0:null;
        for (const v of other.terms) {
            const [tag,time,before,,next]=rows(v);
            if (typeof tag==='boolean'||tag.kind!=='text'||tag.value!=='elapsed') continue;
            const n=(v:V)=>Number((v as {value:bigint}).value);
            if (crossing===null&&(target-n(before))*(target-n(next))<=0) crossing=n(time);
        }
        expect(a.crossing).toBe(crossing);
        const split=BigInt(Math.floor(gap/2));
        const saved=encode(stress.stressValue(split,advance(start,baseline,rate,Number(split)).level));
        const ref=stress.stressTransition(stress.stressValue(0n,start),split,undefined,s);
        expect(sha(saved)).toBe(sha(encode(ref.value)));
        const p=stress.stressAnchor(decode(saved));
        const second=advance(p.level,baseline,rate,Number(end-p.at));
        expect(second.level).toBe(a.level);
        return {start,baseline,rate,gap,target,dose,after,...a,rows:quant.length,save:sha(saved)};
    };
    const cases=probes.map(([x,b,r,g,t,d])=>check(x,b,r,g,t,d));
    const impulse=check(118,0,10,8,109,2);
    const changed=check(impulse.after,0,10,3,109,0);
    expect([cases[0].crossing,impulse.level,impulse.after,changed.crossing]).toEqual([9,110,112,3]);
    return {cases,impulse,changed};
}

type Mode='full'|'jump'|'repeat'|'restore';
type Work={prior:number;at:number;level:number;rounds:number;spans:number;rows:number;path:string};
function install(work:Work[]) {
    vi.spyOn(stress,'stressTransition').mockImplementation((v,at,threat,d)=>{
        const p=stress.stressAnchor(v),quant:V[]=[];
        if (p.satiation!==undefined||d.profile||threat!==undefined||at>1000000n) throw Error('C1 sensor domain');
        const a=advance(p.level,d.baseline,d.decay,Number(at-p.at),b=>quantization(b,d.baseline,d.decay,quant));
        work.push({prior:Number(p.at),at:Number(at),level:a.level,rounds:a.rounds,spans:a.spans,rows:quant.length,path:version});
        return {value:stress.stressValue(at,a.level),terms:[],quant,dose:0n,threat:undefined};
    });
}
type Point={at:number;save:string;state:string;outputs:string;trace:string;history:string;player:string;
    work:Work[];body:ReturnType<typeof bodyReading>;receipts:number;fields:ReturnType<typeof fields>;
    added:number;actions:ReturnType<typeof observeInstant>['actions']};
type Run={mode:Mode;ids:Fixture['ids'];run:string;level:number;decoder:string;points:Point[];
    exposure?:ReturnType<ReturnType<typeof decodeStress>>[];costs?:unknown[]};
type Report={header:typeof header;finite?:ReturnType<typeof finite>;local?:ReturnType<typeof local>;
    starts:Run[];failure?:string;failedSave?:number[]};
const report:Report={header,starts:[]};
const aligned=({work,...p}:Point)=>p;
function witness(t:Run) {
    const get=(n:number)=>t.points.find(p=>p.at===n)!;
    const low=t.level===118;
    expect(t.points.map(p=>p.at)).toEqual(Array.from({length:t.mode==='restore'?9:12},(_,i)=>i+(t.mode==='restore'?3:0)));
    expect(get(9).body.samples).toEqual([[200,low?100:110,0,400]]);
    expect(get(9).body.controls).toMatchObject([{load:0,maintained:true,capacity:low?800:795,inhibited:low}]);
    expect(get(9).actions).toMatchObject([{status:low?'Withheld':'Applied'}]);
    expect(get(10).body.motors).toEqual([{burden:600,challenge:300,competence:300,allowed:false}]);
    expect(get(11).body.samples[0][1]).toBeNull();
    for (const [i,p] of t.points.entries()) {
        const a=t.exposure![i],observed=p.at===4||p.at>=8,permit=observed&&p.at!==11;
        expect([p.receipts,a.sensors.length,p.work.length]).toEqual([+observed,+observed,+(permit&&t.mode!=='full')]);
        if (permit) {
            const s=a.sensors[0];
            const prior=p.at===4?0:p.at===8?7:8;
            expect([s.reads,s.truth,s.ticks]).toEqual([[{at:prior,level:t.level-prior}],t.level-p.at,p.at-prior]);
            if (t.mode!=='full') expect(p.work).toEqual([{prior,at:p.at,level:s.truth,
                rounds:1,spans:Number(p.at-prior>1),rows:s.ticks,path:version}]);
        }
        if (p.at===11) expect(a.sensors[0]).toMatchObject({reads:[],truth:null,sensed:null,ticks:0});
        for (const app of a.applications) expect([app.dose,app.after.level]).toEqual([0,t.level-p.at]);
    }
}
async function execute(f:Fixture,mode:Mode,save?:Uint8Array) {
    const {ids,model,inputs,events,level}=f,work:Work[]=[],start=Date.now();
    if (report.starts.length>=6) throw Error('C1 start cap');
    const trial:Run={mode,ids,level,run:'',decoder:mode==='full'?'identity':decoder,points:[]};
    const control=report.starts.find(t=>t.mode==='full'&&t.level===level);
    const first=report.starts.find(t=>t.mode==='jump'&&t.level===level);
    report.starts.push(trial);
    console.info('C1 start',mode,level);
    let checkpoint:Uint8Array|undefined,latest:Uint8Array|undefined;
    try {
        if (mode!=='full') install(work);
        const run=save?await restorePreparedCharacterRun(model,{initialState:inputs.initialState,
            orderedInputs:inputs.orderedInputs,save}):await createCharacterRun(model,inputs);
        trial.run=sha(run.runIdentity());
        if (control) expect(trial.run).toBe(control.run);
        if (save) {
            expect([sha(run.save()),sha(save),Number(run.snapshot().clock)])
                .toEqual([first!.points[2].save,control!.points[2].save,2]);
        }
        expect(work).toEqual([]);
        let offset=save?rows(decode(run.snapshot().outputs)).length:0;
        for (let at=save?3:0;at<=11;at++) {
            if (at) expect(await run.settleNextInstant()).toBe(true);
            const s=run.snapshot(),bytes=run.save();
            latest=bytes;
            expect(Number(s.clock)).toBe(at);
            if (mode==='jump'&&at===2) checkpoint=bytes;
            const os=rows(decode(s.outputs)),fresh=os.slice(offset);
            offset=os.length;
            const point:Point={at,save:sha(bytes),state:sha(s.state),outputs:sha(s.outputs),trace:sha(s.trace),
                history:sha(run.decisionHistory()),player:sha(run.decisionPresentation()),work:work.splice(0),
                body:bodyReading(s.state,fresh),receipts:receiptCount(fresh),fields:fields(s.state),added:fresh.length,
                actions:observeInstant(fresh,events,at).actions};
            trial.points.push(point);
            if (control) expect(aligned(point)).toEqual(aligned(control.points[at]));
            if (first) expect(point).toEqual(first.points[at]);
            if (Date.now()-start>600000) throw Error('C1 trajectory cap');
        }
        expect(run.diagnostic()).toBeUndefined();
        const trace=run.snapshot().trace,exposure=decodeStress(trace),costs=await traceCosts(trace);
        trial.exposure=trial.points.map(p=>exposure(p.at));
        trial.costs=trial.points.map(p=>costs.get(p.at)??null);
        witness(trial);
        console.info('C1 matched',mode,level);
        return checkpoint;
    } catch(e) {
        if (latest) report.failedSave=Array.from(gzipSync(latest));
        throw e;
    } finally { vi.restoreAllMocks(); }
}
function verify(r:Report) {
    expect(r.header).toEqual(header);
    expect(r.failure).toBeUndefined();
    expect(r.finite?.pairs).toBe(1002001);
    expect(r.local!.cases.map(c=>[c.start,c.baseline,c.rate,c.gap,c.target,c.dose])).toEqual(probes);
    expect([r.local!.cases[0].crossing,r.local!.impulse.after,r.local!.changed.crossing]).toEqual([9,112,3]);
    expect(r.starts.map(t=>[t.mode,t.level])).toEqual([
        ['full',118],['full',119],['jump',118],['jump',119],['repeat',118],['restore',118]]);
    for (const t of r.starts) {
        witness(t);
        const full=r.starts[t.level-118],offset=t.mode==='restore'?3:0;
        expect([t.ids,t.run,t.decoder]).toEqual([full.ids,full.run,t.mode==='full'?'identity':decoder]);
        expect(t.points.map(aligned)).toEqual(full.points.slice(offset).map(aligned));
        expect(t.exposure).toEqual(full.exposure!.slice(offset));
        expect(t.costs).toEqual(full.costs!.slice(offset));
        if (t.mode==='repeat'||t.mode==='restore') expect(t.points).toEqual(r.starts[2].points.slice(offset));
    }
}
function write(path:string) {
    const b=gzipSync(JSON.stringify(report),{level:9});
    if (b.length>5*1024*1024) throw Error('C1 evidence cap');
    writeFileSync(path,b,{flag:'wx'});
}
it('C1 rounded gaps',async()=>{
    if (process.env.CHARACTER_C1!=='collect') return verify(JSON.parse(gunzipSync(readFileSync(file))));
    if (existsSync(file)||existsSync(failure)) throw Error('C1 receipt already exists');
    try {
        expect(await manifestHash(base)).toBe(header.manifest);
        const a=await fixture(118),b=await fixture(119);
        expect({...a.ids,initial:b.ids.initial}).toEqual(b.ids);
        expect(a.ids.initial).not.toBe(b.ids.initial);
        report.finite=finite();
        report.local=local(a);
        await execute(a,'full');
        await execute(b,'full');
        const split=await execute(a,'jump');
        await execute(b,'jump');
        await execute(a,'repeat');
        await execute(a,'restore',split);
        verify(JSON.parse(JSON.stringify(report)));
        write(file);
    } catch(e) {
        report.failure=String(e).slice(0,1800);
        write(failure);
        throw e;
    }
},1350000);
