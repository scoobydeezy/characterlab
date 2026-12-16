import {expect,it,vi} from 'vitest';
// @ts-expect-error Frozen control bytes.
import {inflateSync} from 'node:zlib';
// @ts-expect-error Frozen control bytes.
import {Buffer} from 'node:buffer';
// @ts-expect-error Frozen control bytes.
import {readFileSync} from 'node:fs';
import {receipt,hash,read,pin,path,collecting} from './fixtures/researchReceipt';
import {createCharacterRun} from '../assembled/character';
import * as appraisal from '../assembled/appraisal';
import * as reasons from '../assembled/reasons';
import * as math from '../campaign3/embodiedMath';
import {compareAffectFactors} from '../campaign3/affectFactorComparison';
import {dataItems,dataKey as key,dataField as f,dataText,dataIdentity,dataUnsigned} from '../campaign2/canonicalData';
import {readQ,readDistribution,qValue,ONE,ZERO} from '../campaign2/cognitiveMath';
import {receivingRecord as rec,decodeCognitive as decode} from '../assembled/codecs';
import {canonicalEncode as enc,list,set,record,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {ExactRational as Q} from '../substrate/exactMath';
import {fields,traceCosts} from './fixtures/reductionObservation';

const fixture=collecting('R2')?await import('./fixtures/pressureCompetition'):undefined;
const original='docs/planning/ASSEMBLED_CHARACTER_M517_NEED_EVIDENCE.json';
const rows=(x:V)=>dataItems(x,'list');
const ratio=(x:Q)=>x.numerator+'/'+x.denominator;
const code=(u:Q,t:Q)=>{
    if (u.compare(ZERO)<0 || t.compare(ZERO)<=0) throw Error('invalid band');
    if (u.compare(t)>=0) return 0;
    if (u.equals(ZERO)) return 4;
    const triple=u.multiply(Q.of(3n));
    return triple.compare(t)<=0 ? 3 : triple.compare(t.add(t))<=0 ? 2 : 1;
};
const weights=[ZERO,Q.of(1n,6n),Q.of(1n,2n),Q.of(5n,6n),ONE];
function install(){
    const {contextAppraisal}=appraisal,{deficitPressure}=math;
    let active=false;
    const log:{u:string;t:string;band:number;used:string}[]=[];
    vi.spyOn(appraisal,'contextAppraisal').mockImplementation((...a)=>{
        const e=a[3];
        active=!!(e?.sample && e.experience && e.selection && e.settledEvent.phase===20n && e.settledEvent.dueAt===a[2]);
        try {return contextAppraisal(...a);} finally {active=false;}
    });
    vi.spyOn(math,'deficitPressure').mockImplementation((u,t)=>{
        if(!active) return deficitPressure(u,t);
        const band=code(u,t),v=weights[band];
        log.push({u:ratio(u),t:ratio(t),band,used:ratio(v)});
        return v;
    });
    const compiled=vi.spyOn(reasons,'compileDescribedReasons');
    return {log,compiled};
}

// Compare the whole save. Numeric changes in reason traces are reviewed separately
// from the frozen choice, active bases, delivered outcomes and identity contributions.
function compare(a:V,b:V){
    const changed=new Map<string,number>(),other:string[]=[];
    function visit(x:V,y:V,slot:string){
        if(x===y)return;
        if(typeof x!=='boolean' && typeof y!=='boolean'){
            if(x.kind==='record' && y.kind==='record' && x.schema.typeId===y.schema.typeId &&
                x.schema.schemaVersion===y.schema.schemaVersion && x.fields.size===y.fields.size){
                for(const [i,v] of x.fields) visit(v,y.fields.get(i)!,x.schema.typeId+'.'+i);
                return;
            }
            if((x.kind==='list'||x.kind==='set') && y.kind===x.kind && x.items.length===y.items.length){
                const h=x.items[0],owner=typeof h==='object'&&h.kind==='text'&&h.value.startsWith('assembled-')?h.value:slot;
                const grouped=['assembled-body-appraisal/0.1[4]','assembled-formation/0.1/reasons[3]',
                    'assembled-reason-sources/0.1/compilation[1]','assembled-reason-sources/0.1/compilation[1][][3]'];
                x.items.forEach((v,i)=>visit(v,y.items[i],owner+(grouped.includes(owner)?'[]':'['+i+']')));
                return;
            }
            if(x.kind==='map'&&y.kind==='map'&&x.entries.length===y.entries.length){
                x.entries.forEach(([k,v],i)=>{
                    if(key(k)!==key(y.entries[i][0]))other.push(slot+' key');
                    visit(v,y.entries[i][1],slot+'.value');
                });
                return;
            }
            if(x.kind==='rational'&&y.kind==='rational'&&key(x)!==key(y)){
                const k=[slot,ratio(readQ(x)),ratio(readQ(y))].join('|');
                changed.set(k,(changed.get(k)??0)+1);
                return;
            }
        }
        if(key(x)!==key(y))other.push(slot);
    }
    visit(a,b,'');
    return {changed:Object.fromEntries(changed),other:[...new Set(other)]};
}

type Args=Parameters<typeof reasons.compileDescribedReasons>;
const replace=(v:V,type:bigint,i:bigint,next:V)=>{
    const a=rec(v,type);
    return record(a.schema,new Map(a.fields).set(i,next));
};
function contest([raw,...rest]:Args,u:Q,t:Q,gain:Q,reduced:boolean){
    const def=rec(f(rec(rest[0],437n),4n),439n),unit=readQ(f(def,1n));
    expect(dataUnsigned(f(def,2n))).toBeGreaterThan(0n);
    const severity=unit.multiply(Q.of(6n,5n)).divide(ONE.subtract(unit));
    expect(severity.compare(ONE)).toBeLessThanOrEqual(0);
    const vulnerability=reduced?weights[code(u,t)]:math.deficitPressure(u,t);
    const factors=compareAffectFactors({likelihood:ONE,severity,vulnerability,control:ZERO},'SplitExposure');
    if(factors.status!=='Known')throw Error('inactive appraisal');
    const x=gain.multiply(factors.coordinates[1]);
    // Keep the observed commitment's evidence, identity and base. The direct
    // reason is independently exact for each authorized sample/threshold pair.
    let edits=0;
    const change=(v:V,i:bigint,role:bigint,value:Q)=>replace(v,403n,i,list(rows(f(rec(v,403n),i)).map(row=>{
        const [route,motive,entry]=rows(row);
        if(dataUnsigned(f(rec(f(rec(entry,402n),1n),401n),3n))!==role)return row;
        edits++;
        return list([route,motive,replace(entry,402n,2n,qValue(value))]);
    })));
    const changed=change(change(raw,6n,2n,x),7n,1n,math.deficitPressure(u,t));
    // Raw 403 stores the same commitment signals in its set and labeled list.
    const input=replace(changed,403n,3n,set(rows(f(rec(changed,403n),6n)).map(d=>rows(d)[2])));
    expect(edits).toBe(2);
    const ns=reasons.compileDescribedReasons(input,...rest).nuclei.map(v=>rec(v,407n));
    const find=(m:string)=>ns.find(n=>dataText(dataIdentity(f(rec(f(n,1n),404n),2n)).payload)===m)!;
    const goal=find('Commitment'),need=find('EmbodiedFuelDeficit');
    expect(ns.length).toBe(2);
    // Independent exact enumeration of the two compiled score distributions.
    let p=ZERO;
    for(const [a,pa] of readDistribution(f(need,7n)))for(const [b,pb] of readDistribution(f(goal,7n))){
        if(a>=b)p=p.add(pa.multiply(pb).divide(Q.of(a===b?2n:1n)));
    }
    return {unit:ratio(unit),severity:ratio(severity),weight:ratio(vulnerability),concern:ratio(x),
        goalModifier:Number((f(goal,6n) as {value:bigint}).value),needDie:Number(dataUnsigned(f(need,4n))),odds:ratio(p)};
}
const edge=(args:Args)=>[[20n,60n],[20n,72n],[24n,60n],[24n,72n]].flatMap(([a,b])=>
    [Q.of(35n,36n),ONE].map(g=>{
        const u=Q.of(a),t=Q.of(b);
        return {u:Number(a),t:Number(b),gain:ratio(g),full:contest(args,u,t,g,false),band:contest(args,u,t,g,true)};
    }));
const sources=['src/test/characterBackgroundHunger.test.ts','src/assembled/appraisal.ts',
    'src/assembled/reasons.ts','src/campaign3/embodiedMath.ts','src/campaign3/affectFactorComparison.ts'];
const s6=read('S6');
const data={control:hash(readFileSync(path('S6'))),path:'current-background/1',decoder:'thirds/1',
    starts:[] as {name:string;run:string;model:string;points:Awaited<ReturnType<typeof inspect>>[]}[],
    edge:[] as ReturnType<typeof edge>};
async function inspect(bytes:Uint8Array,full:typeof s6.runs[0]['points'][0],log:ReturnType<typeof install>['log']){
    const base=new Uint8Array(inflateSync(Buffer.from(full.save,'base64')));
    expect(hash(base)).toBe(full.digest);
    const current=decode(bytes),save=rec(current,132n),trace=f(save,11n);
    const costs=(await traceCosts(enc(trace))).get(full.at)!;
    const tally=(x:Record<string,number>)=>Object.values(x).reduce((a,b)=>a+b,0);
    const state=enc(f(save,5n));
    return {at:full.at,save:hash(bytes),state:hash(state),log:log.splice(0),...compare(decode(base),current),
        costs:{events:tally(costs.events),draws:costs.draws.length,add:costs.episodeAdds,remove:costs.episodeRemovals,
            fields:tally(fields(state)),outputs:rows(f(save,12n)).length},drawsMatch:JSON.stringify(costs.draws)===JSON.stringify(full.costs.draws)};
}
function check(r:typeof data){
    expect(r.control).toBe('05e0654bc6db11aab4bc5837e7c5e646f8274f71bff7a0253ebbfe4345f3106f');
    expect(r.starts.map(s=>s.name)).toEqual(['A','B']);
    for(const [i,s] of r.starts.entries()){
        const full=s6.runs[i];
        expect([s.model,s.run]).toEqual([full.ids.model,full.run]);
        expect(s.points).toHaveLength(3);
        for(const [j,p] of s.points.entries()){
            expect(p.other).toEqual([]);
            expect(p.drawsMatch).toBe(true);
            expect(p.state).toBe(full.points[j].state);
            if(j<2)expect(p.save).toBe(full.points[j].digest);
            for(const k of Object.keys(p.changed)){
                const [slot,from,to]=k.split('|');
                const formation='assembled-formation/0.1/reasons[3][][1]';
                if(slot==='427.2'){
                    expect(p.changed[formation+'|'+from+'|'+to]).toBeTruthy();
                    expect(full.points[j].identity.every((v:{contribution:string})=>v.contribution==='0/1')).toBe(true);
                }else expect(['386.2','402.2','403.4.value','405.2','405.5','406.3','407.3',formation,
                    ...[2,3,4].map(n=>'assembled-body-appraisal/0.1[4][]['+n+']'),
                    ...['[2]','[3][][3]','[3][][6]'].map(k=>'assembled-reason-sources/0.1/compilation[1][]'+k)
                ]).toContain(slot);
            }
        }
        expect(s.points[2].log).toEqual([{u:i?'20/1':'21/1',t:'60/1',band:i?3:2,used:i?'5/6':'1/2'}]);
        expect(Object.keys(s.points[2].changed).some(k=>k.startsWith('406.3|'))).toBe(true);
    }
    expect(r.edge).toHaveLength(8);
    const [low,high]=r.edge;
    expect(low.full.odds).not.toBe(high.full.odds);
    expect(low.band.odds).toBe(high.band.odds);
    expect(low.band.odds).not.toBe(low.full.odds);
}
it('R2 compares the hunger background against live commitments',async()=>{
    expect([0,1,20,21,40,41,60,61].map(n=>code(Q.of(BigInt(n)),Q.of(60n)))).toEqual([4,3,3,2,2,1,0,0]);
    await receipt('R2',sources,data,async()=>{
        expect(data.control).toBe('05e0654bc6db11aab4bc5837e7c5e646f8274f71bff7a0253ebbfe4345f3106f');
        for(const [k,h] of s6.header.sources)expect(pin(k)).toBe(h);
        // The first collection completed both assembled arms before the detached
        // probe rejected a stale duplicate projection. Continue from those arms.
        const prior=read('R2_failure1');
        expect(prior.error).toContain('description projection mismatch');
        expect(prior.digest).toBe(hash(JSON.stringify(prior.data)));
        data.starts=prior.data.starts;
        const {lift,definition}=await import('./fixtures/assembledActivationNative');
        const {fixture:base}=await import('./fixtures/assembledNeedCurrent');
        const dice=definition(lift(base({goals:true})).s);
        const saved=rec(decode(new Uint8Array(inflateSync(Buffer.from(s6.runs[1].points[2].save,'base64')))),132n);
        const decision=rows(f(saved,12n)).filter(v=>typeof v!=='boolean' && v.kind==='record' && v.schema.typeId===409n).at(-1)!;
        const ctx=rec(f(rec(decision,409n),3n),408n);
        const args:Args=[f(ctx,2n),dice,5,'SourceCoverage',true,true];
        expect(key(list(reasons.compileDescribedReasons(...args).nuclei))).toBe(key(f(ctx,3n)));
        data.edge=edge(args);
    },check);
},550000);

// Original assembled collection protocol, retained for replay in a clean evidence directory.
export async function collectArms(){
        const pair=await fixture!.preparePair(JSON.parse(readFileSync(original,'utf8')).joint);
        for(const [i,setup] of [pair.A,pair.B].entries()){
            const ref=s6.runs[i];
            expect(setup.ids).toEqual(ref.ids);
            const last=ref.points[2].opportunity;
            expect(last.odds['definition/protocol-contact-two']).toBe(i?'1/2':'1/3');
            expect(last.reasons.map((x:{motive:string})=>x.motive)).toEqual(['Commitment','EmbodiedFuelDeficit']);
            const {log,compiled}=install();
            try {
                const run=await createCharacterRun(setup.model,setup.input);
                const s:typeof data.starts[number]={name:setup.ids.name,model:setup.ids.model,run:hash(run.runIdentity()),points:[]};
                data.starts.push(s);
                for(const refPoint of ref.points){
                    expect(await run.settleNextInstant()).toBe(true);
                    const p=await inspect(run.save(),refPoint,log);
                    s.points.push(p);
                    if(p.other.length || !p.drawsMatch || p.state!==refPoint.state ||
                        Object.keys(p.changed).some(k=>k.startsWith('421.2|')))return;
                }
                if(i===1)data.edge=edge(compiled.mock.calls.at(-1)!);
            }finally{vi.restoreAllMocks();}
        }
}
