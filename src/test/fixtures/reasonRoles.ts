// S9 test adapter. Only compiler operands and the declared task calibration
// are visible to the shortcut. No character state or reference results.
import { vi } from 'vitest';
import * as reasons from '../../assembled/reasons';
import { cognitiveRecord as r, receivingRecord as rec, cloneCognitive } from '../../assembled/codecs';
import { standingPlan, standingDistribution } from '../../assembled/standingRounding';
import { dataItems, dataField as f, dataKey as key, dataUnsigned as uint,
    dataText, dataIdentity } from '../../campaign2/canonicalData';
import { absolute, bounded, readQ, qValue, distributionValue, ZERO, ONE } from '../../campaign2/cognitiveMath';
import { ExactRational as Q } from '../../substrate/exactMath';
import { canonicalEncode as enc, type CanonicalValue as V, unsigned, signed,
    list, set, text, typedIdentifier, map } from '../../substrate/canonicalEncoding';
import { sha } from './pressureAlternative';

export const version='characterlab/reasonRoles/1', decoder='reasonRolesDecoder/1';
const rows=(v:V)=>dataItems(v,'list');
const hash=(v:V)=>sha(enc(v));
const ratio=(x:Q)=>x.numerator+'/'+x.denominator;
const full=reasons.compileDescribedReasons;
type Args=Parameters<typeof full>;
type Compiled=ReturnType<typeof full>;
const order=[1n,3n,2n,4n]; // Base, standing, situation, context (also the trace order).

function modifier(v:V) {
    const m=rec(v,439n);
    return {unit:readQ(f(m,1n)),cap:uint(f(m,2n))};
}
function calibration(dice:V) {
    const d=rec(dice,437n), bands=rec(f(d,1n),438n);
    const standing=modifier(f(d,3n)), situation=modifier(f(d,4n));
    if (!readQ(f(d,2n)).equals(ZERO) ||
        ![1n,2n,3n,4n,5n].every(i=>readQ(f(bands,i)).equals(Q.of(i,5n))) ||
        [standing,situation].some(m=>m.unit.compare(ZERO)<=0 || m.cap>3n)) return;
    return {pin:key(dice),standing,situation,cutoff:Q.of(2n,5n)};
}
const valueModifier={unit:ONE,cap:3n};
const valueLaw={standing:valueModifier,situation:valueModifier,cutoff:Q.of(1n,5n)};
type Law=ReturnType<typeof calibration>;

function readSignal(description:V) {
    const [,motive,v]=rows(description), signal=rec(v,402n), source=rec(f(signal,1n),401n);
    const candidate=rec(f(source,1n),395n), task=rec(f(source,2n),371n), referent=f(task,2n);
    const basis=f(signal,3n), weights=f(rec(basis,400n),1n);
    if (typeof weights==='boolean' || weights.kind!=='map' || weights.entries.length>64 ||
        weights.entries.some(([,w])=>readQ(w).compare(ZERO)<=0) ||
        key(f(candidate,1n))!==key(f(task,1n))) return;
    const id=list([candidate,motive,referent]);
    return {description,motive,signal,source,candidate,task,referent,basis,id,group:key(id),
        name:dataText(dataIdentity(motive).payload),role:uint(f(source,3n)),
        x:readQ(f(signal,2n)),support:weights.entries.length};
}
type Signal=NonNullable<ReturnType<typeof readSignal>>;
type Group={members:Signal[];slots:Map<bigint,Signal>;reason?:string};

function partition(args:Args,law:Law) {
    const [input,dice,limit=3,coverage,context,rounding]=args;
    if (!law || key(dice)!==law.pin || coverage!=='SourceCoverage' || !context || !rounding) return;
    const raw=rec(cloneCognitive(input),403n);
    if (raw.schema.schemaVersion!==4n || rows(f(raw,7n)).length) return;
    const groups=new Map<string,Group>(), actions=new Set<string>(), tasks=new Set<string>();
    const signals:Signal[]=[];
    for (const description of rows(f(raw,6n))) {
        const s=readSignal(description);
        if (!s) return;
        actions.add(key(s.candidate));
        tasks.add(key(s.task));
        signals.push(s);
        const g:Group=groups.get(s.group)??{members:[],slots:new Map()};
        if (g.members.length>=6) return;
        g.members.push(s);
        if (g.slots.has(s.role)) g.reason='repeated role';
        else if (!order.includes(s.role) || s.x.equals(ZERO) ||
            (s.role===1n && (s.x.compare(ZERO)<0 || s.x.compare(ONE)>0))) g.reason??='outside domain';
        g.slots.set(s.role,s);
        groups.set(s.group,g);
    }
    // Enforce combined limits before projecting any residual groups.
    if (actions.size>limit || tasks.size>limit || groups.size>limit*limit+3) return;
    return {groups,signals,raw,law};
}
type Partition=NonNullable<ReturnType<typeof partition>>;

// Project both signal sets together with their descriptions, preserving
// duplicates by label but counting each signal only once in the sets.
function project(raw:ReturnType<typeof rec>,descriptions:V[]) {
    const distinct=(name:string)=>{
        const bySignal=new Map<string,V>();
        for (const d of descriptions) {
            const [,m,s]=rows(d);
            if (dataText(dataIdentity(m).payload)===name) bySignal.set(key(s),s);
        }
        return set([...bySignal.values()]);
    };
    return r(403,[f(raw,1n),f(raw,2n),distinct('Commitment'),f(raw,4n),
        distinct('Value'),list(descriptions),list([])],4);
}

function single(g:Group,taskLaw:NonNullable<Law>) {
    const isValue=g.members[0].name==='Value', law=isValue?valueLaw:taskLaw;
    const nets=order.map(role=>{
        const s=g.slots.get(role);
        return s?bounded(s.x):ZERO;
    });
    const [base,standing,situation,context]=nets;
    const relevance=absolute(base).add(absolute(standing)).add(absolute(situation)).add(absolute(context));
    return {g,isValue,base,standing,situation,context,relevance,law,
        die:!g.slots.has(1n)?undefined:base.compare(law.cutoff)>=0?6n:4n};
}
function scale(value:Q,m:ReturnType<typeof modifier>) {
    if (value.equals(ZERO)) return 0n;
    const q=value.divide(m.unit), n=q.numerator/q.denominator;
    return n>m.cap?m.cap:n< -m.cap?-m.cap:n;
}
function decodeGroup({g,isValue,base,standing,situation,context,relevance,law,die}:ReturnType<typeof single>) {
    const first=g.members[0], positive=unsigned(1), zero=qValue(ZERO), one=qValue(ONE);
    const nk=r(404,[first.candidate,first.motive,first.referent,positive],isValue?2:1);
    const traces:V[]=[], coverage:V[]=[];
    for (const role of order) {
        const s=g.slots.get(role);
        if (!s) continue;
        const magnitude=qValue(absolute(s.x));
        traces.push(r(405,[s.source,magnitude,zero,one,magnitude]));
        coverage.push(list([reasons.descriptionIdentity(s.description),unsigned(role),
            signed(s.x.compare(ZERO)),magnitude,zero,one,magnitude,s.basis]));
    }
    const report=list([nk,text(die?'Active':'ZeroBase'),qValue(relevance),list(coverage)]);
    if (!die) return {report,nucleus:undefined};
    // The standing plan's truncated, capped base is also the integer modifier.
    const plan=standingPlan(standing,law.standing.unit,law.standing.cap);
    const x=scale(situation,law.situation), c=scale(context,law.situation);
    const dist=distributionValue(standingDistribution(die,1n,x,c,plan));
    const roles=r(406,[qValue(base),qValue(standing),qValue(situation),list(traces),qValue(context)],2);
    const nucleus=r(407,[nk,roles,qValue(relevance),unsigned(die),signed(plan.base),signed(x),
        dist,signed(c),signed(plan.upper),unsigned(plan.threshold)],3);
    return {report,nucleus};
}

function compile(args:Args,p:Partition|undefined) {
    const used=new Set<string>();
    let comparisons=0;
    const nuclei:V[]=[], reports:V[]=[];
    if (p) for (const [id,g] of p.groups) {
        if (g.reason) continue;
        const result=decodeGroup(single(g,p.law));
        used.add(id);
        reports.push(result.report);
        if (result.nucleus) nuclei.push(result.nucleus);
    }
    if (!p || !used.size) return {result:full(...args),used,comparisons,residual:false};
    const leftover=p.signals.filter(s=>!used.has(s.group)).map(s=>s.description);
    let zeros=list([]);
    if (leftover.length) {
        const [,dice,...options]=args;
        const rest=full(project(p.raw,leftover),dice,...options);
        nuclei.push(...rest.nuclei);
        const rep=rows(rest.report);
        reports.push(...rows(rep[1]));
        zeros=rep[2]; // Every zero-strength description took the full route.
    }
    function compare(a:V,b:V) { comparisons++; return key(a)<key(b)?-1:1; }
    nuclei.sort((a,b)=>compare(f(rec(a,407n),1n),f(rec(b,407n),1n)));
    reports.sort((a,b)=>compare(rows(a)[0],rows(b)[0]));
    const report=list([text(reasons.REASON_SOURCE_REPORT),list(reports),zeros,text('SourceCoverage')]);
    return {result:{nuclei,report},used,comparisons,residual:!!leftover.length};
}

// Diagnostics are outside the candidate. The control invokes only the
// original compiler. Classify its inputs after the original call returns.
function observe(input:V,p:Partition|undefined,result:Compiled,used:Set<string>,comparisons:number,residual:boolean) {
    const groups=Array.from(p?.groups??[],([id,g])=>{
        const first=g.members[0];
        const n=result.nuclei.find(v=>{
            const k=rec(f(rec(v,407n),1n),404n);
            return key(list([f(k,1n),f(k,2n),f(k,3n)]))===id;
        });
        return {id:hash(first.id),action:hash(first.candidate),task:hash(first.referent),
            motive:first.name,path:used.has(id)?version:'full',exception:g.reason,
            sources:g.members.map(s=>({role:Number(s.role),strength:ratio(s.x),support:s.support})),
            die:n?Number(uint(f(rec(n,407n),4n))):null};
    });
    return {input:hash(input),nuclei:hash(list(result.nuclei)),report:hash(result.report),
        decoder:used.size?decoder:'full',groups,comparisons,residual,eligibleInput:!!p};
}
type Call=ReturnType<typeof observe>;
export function installRoles(dice:V,candidate:boolean) {
    const calls:Call[]=[];
    const law=calibration(dice);
    vi.spyOn(reasons,'compileDescribedReasons').mockImplementation((...args)=>{
        if (!candidate) {
            const result=full(...args);
            calls.push(observe(args[0],partition(args,law),result,new Set(),0,false));
            return result;
        }
        const p=partition(args,law);
        const {result,used,comparisons,residual}=compile(args,p);
        calls.push(observe(args[0],p,result,used,comparisons,residual));
        return result;
    });
    return ()=>calls.splice(0);
}

// Only the raw compiler input supplies identities and schema for detached
// checks. No result, synthetic description or diagnostic is put into a run.
export function detached(template:V,dice:V) {
    const raw=rec(template,403n), first=rows(f(raw,6n))[0];
    const src=rec(f(rec(rows(first)[2],402n),1n),401n);
    const law=calibration(dice);
    const checks:string[]=[];
    function signal(name:string,role:number,x:Q,label='primary') {
        const source=r(401,[f(src,1n),f(src,2n),unsigned(role)],1);
        const entry=r(402,[source,qValue(x),r(400,[map([])])]);
        return list([text(label),typedIdentifier(1040,text(name)),entry]);
    }
    function check(name:string,ds:V[],expected:number|null,d=dice,fast=true) {
        const args:Args=[project(raw,ds),d,3,'SourceCoverage',true,true];
        const {result,used}=compile(args,partition(args,law));
        const control=full(...args);
        const bytes=(x:Compiled)=>key(list([list(x.nuclei),x.report]));
        const die=result.nuclei.length?Number(uint(f(rec(result.nuclei[0],407n),4n))):null;
        if (bytes(result)!==bytes(control) || !!used.size!==fast || die!==expected)
            throw Error('Detached comparison failed: '+name);
        checks.push(name);
    }
    for (const [name,cut] of [['Value',3n],['Commitment',8n]] as const)
        for (const delta of [-1n,0n,1n]) check(name+' '+delta,[signal(name,1,Q.of(cut+delta,12n))],delta<0n?4:6);
    const base=signal('Commitment',1,ONE), negative=signal('Commitment',3,Q.of(-1n,3n));
    check('modifier only',[negative],null);
    check('negative standing and empty support',[base,negative],6);
    check('repeated role',[base,signal('Commitment',1,ONE,'restated')],8,dice,false);
    const d=rec(dice,437n);
    const changed=r(437,[f(d,1n),qValue(Q.of(1n,10n)),f(d,3n),f(d,4n)]);
    check('other calibration',[base],6,changed,false);
    return checks;
}
