import {expect,it} from 'vitest';
// @ts-expect-error Node evidence.
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
// @ts-expect-error Node evidence.
import {gzipSync,gunzipSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error Node evidence.
import {Buffer} from 'node:buffer';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import {decisionHistoryView,decisionPresentationView} from '../assembled/decisionView';
import {decodeCognitive} from '../assembled/codecs';
import {GOAL_EXPIRE,GOAL_ADOPT,compileGoalMeaning,readGoalValue} from '../assembled/goalMeaning';
import {EXTENDED_TIME_LIMIT} from '../assembled/timeDomain';
import {qualifyGoalOutcome} from '../campaign3/goalOutcomeQualification';
import {ExactRational as Q} from '../substrate/exactMath';
import {restoreAuthoritativeState,AuthoritativeState} from '../substrate/state';
import {canonicalEncode as enc,list,record,text,unsigned,signed,typedIdentifier,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {dataRecord as rec,dataField as f,dataItems,dataText,dataKey as key,type RecordValue} from '../campaign2/canonicalData';
import {sha} from './fixtures/pressureAlternative';
import {version,decoder,enter,expand,goalsAt,pack,resume} from './fixtures/quietExpiry';

const root='docs/planning/CHARACTER_REDUCTION_',file=root+'C2.json.gz',failure=root+'C2_FAILURE.json.gz';
const bytes=readFileSync(root+'S17_FAILURE.json.gz');
const digest='f5ae35c879a5bd313c989ab8073bec473edd687779d2749420ed17a1beb5ac33';
const rows=(v:V)=>dataItems(v,'list');
function identical(a:V,b:V) {
    const x=enc(a),y=enc(b);
    return x.length===y.length&&x.every((n,i)=>n===y[i]);
}
const hash=(v:V)=>sha(enc(v));
const pin=(n:string)=>{
    const path='src/'+n+'.ts';
    return [path,sha(new TextEncoder().encode(readFileSync(path,'utf8').replaceAll('\r\n','\n')))];
};
const header={reference:'205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',version,decoder,digest,seed:0,
    sources:['test/characterQuietExpiry.test','test/fixtures/quietExpiry','test/fixtures/pressureAlternative',
        'assembled/goalMeaning','assembled/decisionView','assembled/timeDomain','assembled/inputs','assembled/skill',
        'campaign3/bodilyMaintenanceGoal','campaign3/goalOutcomeQualification','campaign3/goalDistanceRelation',
        'substrate/trace','substrate/persistence','substrate/state'].map(pin)};
type Point={at:number;state:string;outputs:string;trace:string;history:string;save:string};
type Arm={terminal:string;points:Point[];model:string;run:string;registry:string;inputs:string;initial:string};
const names=['standing','pressure'] as const;
type Name=typeof names[number];
const controls=()=>{
    expect(sha(bytes)).toBe(digest);
    return JSON.parse(gunzipSync(bytes)).controls as Record<Name,Arm>;
};
function put(v:RecordValue,n:bigint,value:V) {return rec(record(v.schema,new Map(v.fields).set(n,value)),v.schema.typeId);}
const event=(row:V)=>rec(f(rec(row,160n),4n),130n);
const tag=(e:RecordValue)=>key(f(e,5n));
function compare(s:RecordValue,p:Point) {
    const trace=rows(f(s,11n)),out=rows(f(s,12n));
    expect([key(f(s,4n)),hash(s),hash(f(s,5n)),hash(f(s,11n)),hash(f(s,12n)),hash(decisionHistoryView(out,trace))])
        .toEqual([key(signed(p.at)),p.save,p.state,p.trace,p.outputs,p.history]);
    return hash(decisionPresentationView(out));
}
// Recover the pre-existing fixture only. Its original, independent whole-save
// hash must hold before this checkpoint is offered to the alternative.
function prepare(c:Arm) {
    const terminal=rec(decodeCognitive(new Uint8Array(inflateRawSync(Buffer.from(c.terminal,'base64')))),132n);
    const [before,after]=c.points.slice(-2);
    expect([before.at,after.at,hash(f(terminal,2n)),hash(f(terminal,3n))]).toEqual([40,101,c.model,c.run]);
    const presentation=compare(terminal,after);
    const history=rows(f(terminal,11n)),prefix=history.slice(0,-2),tail=history.slice(-2);
    const old=prefix.filter(v=>tag(event(v))===key(GOAL_ADOPT)).map(v=>rows(f(rec(v,160n),13n))[0]);
    expect(old).toHaveLength(2);
    for (const row of tail) {
        const r=rec(row,160n),e=event(row);
        expect([tag(e),key(f(e,2n)),key(f(e,3n)),rows(f(r,14n)).length,rows(f(r,17n)).length,rows(f(r,18n)).length])
            .toEqual([key(GOAL_EXPIRE),key(signed(101)),key(unsigned(140)),0,1,0]);
    }
    const prior=restoreAuthoritativeState(f(terminal,5n)).entries().map(x=>{
        const {rootStateTypeId:t,fieldId:k}=x.path;
        return t===373n&&(k===5n||k===6n)?{path:x.path,value:old[Number(k)-5]}:x;
    });
    const fields=new Map(terminal.fields).set(4n,signed(40)).set(5n,new AuthoritativeState(prior).canonicalValue())
        .set(7n,list(tail.map(event))).set(11n,list(prefix));
    const start=rec(record(terminal.schema,fields),132n);
    expect(compare(start,before)).toBe(presentation);
    return {start,terminal,presentation,before,after};
}

function assessment(goal:V,now:bigint) {
    const a=rows(goal),tag=dataText(a[0]),spatial=tag.includes('spatial');
    const config=compileGoalMeaning(list([a[0],list(a.slice(2,4)),a[5],text('BothDirections'),
        ...(spatial?[unsigned(7)]:[]),a[6]]),Q.of(spatial?7n:100n),tag,true,EXTENDED_TIME_LIMIT);
    const g=readGoalValue(goal,a[1],config);
    const before={lower:Q.of(0n),upper:Q.of(0n)};
    const result=qualifyGoalOutcome({state:[g],character:g.character,goal:g.goal,signal:g.signal,now,before,
        after:g.desired,domains:new Map([[g.signal,{kind:'MetricInterval',bounds:config.bounds}]])});
    return result.kind==='Qualifies'?result.direction:result.assessment.kind==='Unavailable'
        ?result.assessment.reason:result.kind;
}
function rejects(start:RecordValue) {
    const [a,b]=rows(f(start,7n)).map(e=>rec(e,130n));
    const foreign=put(a,5n,typedIdentifier(1001,text('event/deliberation-opportunity')));
    const withQueue=(...events:V[])=>put(start,7n,list(events));
    const es=restoreAuthoritativeState(f(start,5n)).entries().map(e=>e.path.rootStateTypeId===373n&&e.path.fieldId===5n
        ?{path:e.path,value:list([...rows(e.value).slice(0,7),text('Withdrawn'),unsigned(39)])}:e);
    const altered=rows(f(start,11n)).map(v=>{
        if (tag(event(v))!==key(GOAL_ADOPT)) return v;
        const t=rec(v,160n),diff=rec(rows(f(t,17n))[0],148n);
        return put(t,17n,list([put(diff,6n,typedIdentifier(1025,text('other')))]));
    });
    const cases={early:withQueue(put(foreign,2n,signed(100)),a,b),collision:withQueue(a,b,foreign),
        order:withQueue(b,a),identity:withQueue(put(a,1n,unsigned(99)),b),
        replacement:withQueue(foreign,b),withdrawn:put(start,5n,new AuthoritativeState(es).canonicalValue()),
        authority:put(start,11n,list(altered))};
    for (const v of Object.values(cases)) expect(()=>enter(v)).toThrow('Full scheduling required');
    return Object.keys(cases);
}
function trial(name:Name,c:Arm,ref:ReturnType<typeof prepare>) {
    const {start,terminal,before,after,presentation}=ref;
    const q=enter(start),rejected=rejects(start);
    const early=goalsAt(q,100n),packet=pack(q),seal=sha(packet);
    const altered=packet.slice();
    altered[altered.length-1]^=1;
    expect(()=>resume(altered,seal)).toThrow('Full scheduling required');
    // Simulate an independent later reader from the same saved dormant state.
    const paths=[q,enter(start),resume(packet,seal)];
    const checks=paths.map((state,i)=>{
        expect(sha(pack(state))).toBe(seal);
        const pre=expand(state,100n),post=expand(state,101n);
        expect(compare(pre,before)).toBe(presentation);
        expect(compare(post,after)).toBe(presentation);
        expect(identical(pre,start)).toBe(true);
        expect(identical(post,terminal)).toBe(true);
        const reads=[100n,101n,101n,102n].map(at=>{
            const goals=goalsAt(state,at);
            const expected=at<101n?early:rows(f(terminal,11n)).slice(-2).map(t=>rows(f(rec(t,160n),13n))[0]);
            expect(key(list(goals))).toBe(key(list(expected)));
            const answers=goals.map(g=>assessment(g,at));
            expect(answers).toEqual(Array(2).fill(at<101n?'MovingCloser':'Expired'));
            return {at:Number(at),answers,values:goals.map(hash)};
        });
        expect(sha(pack(state))).toBe(seal);
        return {mode:['direct','repeat','restore'][i],before:before.save,after:after.save,reads};
    });
    return {name,model:c.model,run:c.run,registry:c.registry,initial:c.initial,inputs:c.inputs,version,decoder,
        presentation,checks,rejected,seal,visited:q.visited,traceRows:rows(f(start,11n)).length,
        fields:restoreAuthoritativeState(f(start,5n)).entries().length,originalQueue:rows(f(start,7n)).length,
        sleepingQueue:rows(f(q.base,7n)).length,deadline:Number(q.deadline)};
}
const report={header,preflight:'TS2345 during type check. Narrow record builder results via the schema readers before use.',trials:[] as ReturnType<typeof trial>[],failure:''};
function verify(r:typeof report,refs:Record<Name,Arm>) {
    expect(r.header).toEqual(header);
    expect(r.failure).toBe('');
    expect(r.trials.map(t=>t.name)).toEqual(names);
    for (const t of r.trials) {
        const ref=refs[t.name];
        expect([t.model,t.run,t.registry,t.initial,t.inputs,t.version,t.decoder])
            .toEqual([ref.model,ref.run,ref.registry,ref.initial,ref.inputs,version,decoder]);
        expect([t.originalQueue,t.sleepingQueue,t.deadline,t.rejected.length]).toEqual([2,0,101,7]);
        expect(t.checks.map(c=>c.mode)).toEqual(['direct','repeat','restore']);
        for (const c of t.checks) {
            expect([c.before,c.after]).toEqual(ref.points.slice(-2).map(p=>p.save));
            expect(c.reads).toEqual(t.checks[0].reads);
            expect(c.reads.map(row=>[row.at,...row.answers])).toEqual([[100,'MovingCloser','MovingCloser'],
                [101,'Expired','Expired'],[101,'Expired','Expired'],[102,'Expired','Expired']]);
        }
    }
}
function write(path:string) {
    const b=gzipSync(JSON.stringify(report),{level:9});
    if (b.length>5*1024*1024) throw Error('C2 evidence cap');
    writeFileSync(path,b,{flag:'wx'});
}
it('C2 quiet expiry',()=>{
    const refs=controls();
    if (process.env.CHARACTER_C2!=='collect') return verify(JSON.parse(gunzipSync(readFileSync(file))),refs);
    if (existsSync(file)||existsSync(failure)) throw Error('C2 receipt already exists');
    try {
        const a=prepare(refs.standing),b=prepare(refs.pressure);
        expect(refs.standing.points.at(-1)!.history).not.toBe(refs.pressure.points.at(-1)!.history);
        console.info('C2 both checkpoint pairs qualified');
        report.trials.push(trial('standing',refs.standing,a));
        report.trials.push(trial('pressure',refs.pressure,b));
        verify(JSON.parse(JSON.stringify(report)),refs);
        write(file);
    } catch(e) {
        report.failure=String(e).slice(0,1800);
        write(failure);
        throw e;
    }
},600000);
