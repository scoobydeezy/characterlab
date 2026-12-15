// Test-only S7 alternative. No reference outcomes, physical reserve or scheduler access.
import { vi } from 'vitest';
import * as need from '../../assembled/need';
import * as reasons from '../../assembled/reasons';
import * as math from '../../campaign3/embodiedMath';
import { standingDistribution } from '../../assembled/standingRounding';
import { receivingRecord as rec, cognitiveRecord as r } from '../../assembled/codecs';
import { dataItems, dataField as f, dataKey as key, dataUnsigned as uint } from '../../campaign2/canonicalData';
import { bounded, readQ, qValue, distributionValue, ZERO, ONE } from '../../campaign2/cognitiveMath';
import { ExactRational as Q } from '../../substrate/exactMath';
import { canonicalEncode as enc, type CanonicalValue as V, unsigned, signed, list, text } from '../../substrate/canonicalEncoding';
import { sha } from './pressureAlternative';

export const version = 'characterlab/needDie/1', decoder = 'needDieDecoder/1';
const rows = (v:V) => dataItems(v,'list');
const ratio = (q:Q) => q.numerator + '/' + q.denominator;
const three = Q.of(3n);

export function directDie(u:Q|undefined,t:Q) {
    if (!u || t.compare(ZERO)<=0 || u.compare(ZERO)<0 || u.compare(t)>=0) return undefined;
    return u.multiply(three).compare(t)<=0 ? 6n : 4n;
}

export function calibration(dice:V) {
    const d = rec(dice,437n), bands = rec(f(d,1n),438n);
    if (!readQ(f(d,2n)).equals(ZERO) ||
        ![1n,2n,3n,4n,5n].every(i => readQ(f(bands,i)).equals(Q.of(i,5n)))) return undefined;
    for (const i of [3n,4n]) {
        const mod = rec(f(d,i),439n);
        if (readQ(f(mod,1n)).compare(ZERO)<=0 || uint(f(mod,2n))>3n) return undefined;
    }
    return key(dice);
}

type Admission = Parameters<typeof need.needRaw>;
type Compile = Parameters<typeof reasons.compileDescribedReasons>;
function bind([,responses,e,at,t]:Admission, raw:V) {
    if (responses.length!==1 || !e?.sample || !e.selection || !e.experience ||
        e.settledEvent.phase!==20n || e.settledEvent.dueAt!==at) return;
    const ds = rows(f(rec(raw,403n),7n));
    if (ds.length!==1) return;
    const u = readQ(f(rec(f(rec(e.sample,461n),5n),462n),2n));
    // Bind the WHOLE description returned by needRaw, including its basis,
    // strength and actor. descriptionIdentity alone would omit the first two.
    return { u,t,description:key(ds[0]) };
}
type Binding = ReturnType<typeof bind>;

function eligible(binding:Binding, expected:string|undefined, args:Compile) {
    if (!binding || !expected) return;
    const [value,dice,limit=3,law,context,rounding] = args;
    if (law!=='SourceCoverage' || !context || !rounding || key(dice)!==expected) return;
    const raw = rec(value,403n);
    if (raw.schema.schemaVersion!==4n) return;
    const ds = rows(f(raw,7n)), others = rows(f(raw,6n));
    if (ds.length!==1 || key(ds[0])!==binding.description) return;
    const [route,motive,v] = rows(ds[0]);
    const signal = rec(v,402n), src = rec(f(signal,1n),401n);
    const basis = f(rec(f(signal,3n),400n),1n);
    if (key(route)!==key(text('bodyPressure')) || key(motive)!==key(need.NEED_MOTIVE) ||
        src.schema.schemaVersion!==3n || key(f(src,2n))!==key(need.NEED_CRITERION) ||
        uint(f(src,3n))!==1n || typeof basis==='boolean' || basis.kind!=='map' ||
        basis.entries.length!==1 || !readQ(basis.entries[0][1]).equals(ONE)) return;
    const strength = f(signal,2n), p = readQ(strength);
    if (p.compare(ZERO)<=0 || p.compare(ONE)>0) return;
    // Removing one group must neither split a shared group nor conceal an
    // action or group overflow. Leave task validation to the full compiler.
    if (others.length>limit*limit) return;
    const actions = new Set([key(f(src,1n))]);
    for (const other of others) {
        const [,m,s] = rows(other), source = rec(f(rec(s,402n),1n),401n);
        if (source.schema.schemaVersion===3n || key(m)===key(motive)) return;
        actions.add(key(f(source,1n)));
    }
    if (actions.size>limit) return;
    const die = directDie(binding.u,binding.t);
    if (die) return { raw,description:ds[0],src,signal,strength,p,motive,die,otherCount:others.length };
}

function decodeNeed({description,src,signal,strength,p,motive,die}:NonNullable<ReturnType<typeof eligible>>) {
    const z=qValue(ZERO), one=qValue(ONE), pos=unsigned(1), nil=signed(0);
    const score=qValue(bounded(p));
    const trace=r(405,[src,strength,z,one,strength]);
    const roles=r(406,[score,z,z,list([trace]),z],2);
    const nk=r(404,[f(src,1n),motive,f(src,2n),pos],3);
    const dist=distributionValue(standingDistribution(die,1n,0n,0n,{base:0n,upper:0n,threshold:0n}));
    const nucleus=r(407,[nk,roles,score,unsigned(die),nil,nil,dist,nil,nil,unsigned(0)],3);
    const coverage=list([reasons.descriptionIdentity(description),pos,signed(1),strength,z,one,strength,f(signal,3n)]);
    return { nucleus, reportRow:list([nk,text('Active'),score,list([coverage])]), order:key(nk) };
}

function insert(sorted:readonly V[],v:V,order:string,identity:(v:V)=>V) {
    let comparisons=0;
    const i=sorted.findIndex(x=>{ comparisons++; return key(identity(x))>order; });
    const result=[...sorted];
    result.splice(i<0?result.length:i,0,v);
    return { result, comparisons };
}

type Path = { path:'full'; bound:boolean } | {
    path:typeof version; decoder:typeof decoder; upper:string; threshold:string; die:number;
    nucleus:string; report:string; otherDescriptions:number; mergeComparisons:number;
};

export function installDirect(dice:V) {
    const expected=calibration(dice);
    const { needRaw }=need, { compileDescribedReasons:full }=reasons, { deficitPressure }=math;
    let binding:Binding, admissions=0, bindings=0, pressure=0;
    const paths:Path[]=[];
    vi.spyOn(math,'deficitPressure').mockImplementation((u,t)=>{ pressure++; return deficitPressure(u,t); });
    vi.spyOn(need,'needRaw').mockImplementation((...args)=>{
        binding=undefined;
        admissions++;
        const raw=needRaw(...args);
        binding=bind(args,raw);
        if (binding) bindings++;
        return raw;
    });
    vi.spyOn(reasons,'compileDescribedReasons').mockImplementation((...args)=>{
        const current=binding;
        binding=undefined;
        const direct=eligible(current,expected,args);
        if (!direct || !current) {
            paths.push({path:'full',bound:!!current});
            return full(...args);
        }
        const {raw,die,otherCount}=direct;
        const without=r(403,[...Array.from({length:6},(_,i)=>f(raw,BigInt(i+1))),list([])],4);
        const [,taskDice,...options]=args;
        const rest=full(without,taskDice,...options);
        const decoded=decodeNeed(direct), rep=rows(rest.report);
        const nuclei=insert(rest.nuclei,decoded.nucleus,decoded.order,x=>f(rec(x,407n),1n));
        const reports=insert(rows(rep[1]),decoded.reportRow,decoded.order,x=>rows(x)[0]);
        const report=list([rep[0],list(reports.result),...rep.slice(2)]);
        paths.push({path:version,decoder,upper:ratio(current.u),threshold:ratio(current.t),die:Number(die),
            nucleus:sha(enc(decoded.nucleus)),report:sha(enc(report)),otherDescriptions:otherCount,
            mergeComparisons:nuclei.comparisons+reports.comparisons});
        return {nuclei:nuclei.result,report};
    });
    return ()=>{
        const result={admissions,bindings,pressure,paths:paths.splice(0),unused:!!binding};
        admissions=bindings=pressure=0;
        binding=undefined;
        return result;
    };
}

// Detached probes on the candidate's own calls. No compiler, settlement or draw.
export function scopeChecks() {
    const raw=vi.mocked(need.needRaw), compile=vi.mocked(reasons.compileDescribedReasons);
    const a=raw.mock.calls.at(-1)!, result=raw.mock.results.at(-1)!.value;
    const c=compile.mock.calls.at(-1)!, [input,dice,limit,law,context,rounding]=c;
    const [v,responses,e,at,t]=a, ticket=bind(a,result), pin=calibration(dice);
    const original=rec(input,403n), ds=rows(f(original,7n));
    const replace=(d:readonly V[])=>r(403,[...Array.from({length:6},(_,i)=>f(original,BigInt(i+1))),list([...d])],4);
    const [route,motive,entry]=rows(ds[0]), signal=rec(entry,402n);
    const changed=list([route,motive,r(402,[f(signal,1n),qValue(Q.of(1n,2n)),f(signal,3n)])]);
    const def=rec(dice,437n), altered=r(437,[f(def,1n),qValue(ONE),f(def,3n),f(def,4n)]);
    return {
        admitted:!!eligible(ticket,pin,c),
        missing:!bind([v,responses,undefined,at,t],result),
        stale:!bind([v,responses,e,at+1n,t],result),
        noResponse:!bind([v,[],e,at,t],result),
        multiple:!bind([v,[...responses,...responses],e,at,t],result),
        unbound:!eligible(undefined,pin,c),
        calibration:!calibration(altered) && !eligible(ticket,pin,[input,altered,limit,law,context,rounding]),
        changed:!eligible(ticket,pin,[replace([changed]),dice,limit,law,context,rounding]),
        removed:!eligible(ticket,pin,[replace([]),dice,limit,law,context,rounding]),
        domain:!eligible(ticket,pin,[input,dice,1,law,context,rounding]),
        coverage:!eligible(ticket,pin,[input,dice,limit,'Jaccard',context,rounding]),
        rounding:!eligible(ticket,pin,[input,dice,limit,law,context,false])
    };
}
