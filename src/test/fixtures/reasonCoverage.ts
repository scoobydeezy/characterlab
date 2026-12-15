// S10. Only authenticated compiler operands are visible to this test adapter.
// Weighted calls and other grammars go directly to the unchanged compiler.
import { vi } from 'vitest';
import * as reasons from '../../assembled/reasons';
import { cognitiveRecord as r, receivingRecord as rec, cloneCognitive } from '../../assembled/codecs';
import { standingPlan, standingDistribution } from '../../assembled/standingRounding';
import { dataItems, dataField as f, dataKey as key, dataUnsigned as uint,
    dataText } from '../../campaign2/canonicalData';
import { absolute, bounded, readQ, qValue, distributionValue, ZERO, ONE } from '../../campaign2/cognitiveMath';
import { ExactRational as Q } from '../../substrate/exactMath';
import { canonicalEncode as enc, type CanonicalValue as V, unsigned, signed,
    list, set, text, typedIdentifier, map } from '../../substrate/canonicalEncoding';
import { sha } from './pressureAlternative';


export const version='characterlab/reasonCoverage/1', decoder='reasonCoverageDecoder/1';
const full=reasons.compileDescribedReasons;
type Args=Parameters<typeof full>;
type Result=ReturnType<typeof full>;
const rows=(v:V)=>dataItems(v,'list');
const hash=(v:V)=>sha(enc(v));
const ratio=(x:Q)=>x.numerator+'/'+x.denominator;
const commitment=key(typedIdentifier(1040,text('Commitment')));

type Source={id:V;source:V;basis:V;role:bigint;strength:Q;weights:Map<string,Q>};
type Group={candidate:V;motive:V;referent:V;members:Source[]};

function groupsFor(args:Args,pin:string) {
    const [input,dice,limit=3,law,context,rounding]=args;
    if (law!=='SourceCoverage' || !context || !rounding || key(dice)!==pin) return;
    const raw=rec(cloneCognitive(input),403n);
    if (raw.schema.schemaVersion!==4n || rows(f(raw,7n)).length || dataItems(f(raw,5n),'set').length) return;
    const actions=new Set<string>(), tasks=new Set<string>(), groups=new Map<string,Group>();
    for (const description of rows(f(raw,6n))) {
        const [,motive,v]=rows(description);
        if (key(motive)!==commitment) return;
        const signal=rec(v,402n), source=rec(f(signal,1n),401n), role=uint(f(source,3n));
        const strength=readQ(f(signal,2n));
        if (role<1n || role>4n || strength.equals(ZERO)) return;
        const candidate=rec(f(source,1n),395n), task=rec(f(source,2n),371n), referent=f(task,2n);
        if (key(f(candidate,1n))!==key(f(task,1n))) return;
        actions.add(key(candidate));
        tasks.add(key(task));
        const basis=f(signal,3n), atoms=f(rec(basis,400n),1n);
        if (typeof atoms==='boolean' || atoms.kind!=='map' || atoms.entries.length>64) return;
        const weights=new Map<string,Q>();
        for (const [atom,w] of atoms.entries) {
            const weight=readQ(w);
            if (weight.compare(ZERO)<=0) return;
            weights.set(key(atom),weight);
        }
        const k=key(list([candidate,motive,referent]));
        const group:Group=groups.get(k)??{candidate,motive,referent,members:[]};
        group.members.push({id:reasons.descriptionIdentity(description),source,basis,role,strength,weights});
        if (group.members.length>6) return;
        groups.set(k,group);
    }
    if (actions.size>limit || tasks.size>limit || groups.size>limit*limit+3) return;
    return groups;
}

// All basis keys are unique inside one row. Delay writes until the row's
// intersection is known. A fully covered row still has a complete report.
function unitCoverage(part:Source[],used:Set<string>) {
    const seen=new Set<string>();
    return part.map((row,i)=>{
        used.add(key(row.id));
        let hits=0;
        if (i) for (const atom of row.weights.keys()) if (seen.has(atom)) hits++;
        if (i+1<part.length) for (const atom of row.weights.keys()) seen.add(atom);
        if (!hits) return ZERO; // Includes the empty basis.
        return hits===row.weights.size?ONE:Q.of(BigInt(hits),BigInt(row.weights.size));
    });
}

// Preserve the general 0.186 arithmetic on the other partitions in a
// mixed group. This experiment changes only repeated unit-weight coverage.
function generalCoverage(part:Source[]) {
    const prior=new Map<string,Q>();
    return part.map(({weights})=>{
        let intersection=ZERO,union=ZERO;
        for (const k of new Set([...prior.keys(),...weights.keys()])) {
            const a=prior.get(k)??ZERO, b=weights.get(k)??ZERO;
            intersection=intersection.add(a.compare(b)<0?a:b);
            union=union.add(a.compare(b)>0?a:b);
        }
        const mass=[...weights.values()].reduce((a,b)=>a.add(b),ZERO);
        for (const [k,w] of weights) {
            const old=prior.get(k)??ZERO;
            prior.set(k,old.compare(w)>0?old:w);
        }
        return mass.equals(ZERO)?ZERO:intersection.divide(mass);
    });
}

type Partition={role:bigint;sign:number;part:Source[];useSet:boolean};
function partitions(group:Group) {
    const bins:Partition[]=[];
    for (const role of [1n,3n,2n,4n]) for (const sign of [1,-1]) {
        const part=group.members.filter(m=>m.role===role && m.strength.compare(ZERO)===sign);
        if (!part.length) continue;
        part.sort((a,b)=>absolute(b.strength).compare(absolute(a.strength)) || (key(a.id)<key(b.id)?-1:1));
        bins.push({role,sign,part,useSet:part.length>1});
    }
    return bins;
}

function decodeGroup(g:Group,bins:Partition[],dice:V,used:Set<string>) {
    const totals=[ZERO,ZERO,ZERO,ZERO,ZERO], traces:V[]=[],coverage:V[]=[];
    for (const {part,role,sign,useSet} of bins) {
        const overlaps=useSet?unitCoverage(part,used):generalCoverage(part);
        part.forEach((row,i)=>{
            const magnitude=absolute(row.strength), overlap=overlaps[i], independent=ONE.subtract(overlap);
            const effective=magnitude.multiply(independent);
            totals[Number(role)]=totals[Number(role)].add(effective.multiply(Q.of(BigInt(sign))));
            const factors=[magnitude,overlap,independent,effective].map(qValue);
            traces.push(r(405,[row.source,...factors]));
            coverage.push(list([row.id,unsigned(role),signed(sign),...factors,row.basis]));
        });
    }
    const [base,x,h,c]=totals.slice(1).map(bounded);
    const relevance=absolute(base).add(absolute(h)).add(absolute(x)).add(absolute(c));
    const direction=base.compare(ZERO)<0?-1n:1n;
    const nk=r(404,[g.candidate,g.motive,g.referent,unsigned(direction<0n?2:1)],1);
    const def=rec(dice,437n),bands=rec(f(def,1n),438n),threshold=readQ(f(def,2n));
    const status=base.equals(ZERO)?'ZeroBase':relevance.compare(threshold)<0?'BelowThreshold':'Active';
    const report=list([nk,text(status),qValue(relevance),list(coverage)]);
    if (status!=='Active') return {report};
    let die=4n;
    for (let i=1n;i<=5n;i++) if (absolute(base).compare(readQ(f(bands,i)))>=0) die=2n+2n*i;
    const standing=rec(f(def,3n),439n),situation=rec(f(def,4n),439n);
    function scale(v:Q,m:ReturnType<typeof rec>) {
        const scaled=v.divide(readQ(f(m,1n))), cap=uint(f(m,2n)), n=scaled.numerator/scaled.denominator;
        return n>cap?cap:n< -cap?-cap:n;
    }
    const hv=scale(h,standing), xv=scale(x,situation), cv=scale(c,situation);
    const plan=standingPlan(h,readQ(f(standing,1n)),uint(f(standing,2n)));
    const dist=distributionValue(standingDistribution(die,direction,xv,cv,plan));
    const roles=r(406,[qValue(base),qValue(h),qValue(x),list(traces),qValue(c)],2);
    return {report,nucleus:r(407,[nk,roles,qValue(relevance),unsigned(die),signed(hv),
        signed(xv),dist,signed(cv),signed(plan.upper),unsigned(plan.threshold)],3)};
}

function alternative(args:Args,pin:string) {
    const used=new Set<string>();
    let checks=0;
    const fallback=()=>({result:full(...args),used,checks});
    const groups=groupsFor(args,pin);
    if (!groups) return fallback();
    const prepared=Array.from(groups.values(),g=>({g,bins:partitions(g)}));
    let repeated=false;
    for (const {bins} of prepared) for (const bin of bins) if (bin.useSet) {
        repeated=true;
        for (const s of bin.part) for (const w of s.weights.values()) {
            checks++;
            if (!w.equals(ONE)) return fallback();
        }
    }
    if (!repeated) return fallback();
    const reports:V[]=[],nuclei:V[]=[];
    for (const {g,bins} of prepared) {
        const {report,nucleus}=decodeGroup(g,bins,args[1],used);
        reports.push(report);
        if (nucleus) nuclei.push(nucleus);
    }
    nuclei.sort((a,b)=>key(f(rec(a,407n),1n))<key(f(rec(b,407n),1n))?-1:1);
    reports.sort((a,b)=>key(rows(a)[0])<key(rows(b)[0])?-1:1);
    const report=list([text(reasons.REASON_SOURCE_REPORT),list(reports),list([]),text('SourceCoverage')]);
    return {result:{nuclei,report},used,checks};
}

// The observer sees only completed output and execution markers. Derive
// operation counts from each ordered partition, including weighted controls.
function observe(args:Args,result:Result,used:Set<string>,checks:number) {
    const bins=rows(rows(result.report)[1]).flatMap(group=>{
        const [nk,,,coverage]=rows(group);
        const byRole=new Map<string,V[][]>();
        for (const v of rows(coverage)) {
            const row=[...rows(v)], k=key(list([row[1],row[2]]));
            const bin=byRole.get(k)??[];
            bin.push(row);
            byRole.set(k,bin);
        }
        return Array.from(byRole.values(),part=>{
            const direct=used.has(key(part[0][0])),seen=new Set<string>();
            let queries=0,inserts=0,unions=0,divisions=0,peak=0;
            const sources=part.map(([id,,,m,o,,e,b],i)=>{
                if (used.has(key(id))!==direct) throw Error('Partial partition');
                const w=f(rec(b,400n),1n);
                if (typeof w==='boolean'||w.kind!=='map') throw Error('Expected basis');
                const n=w.entries.length, overlap=readQ(o);
                if (direct && i) queries+=n;
                if (!direct || i+1<part.length) {
                    inserts+=n;
                    for (const [atom] of w.entries) seen.add(key(atom));
                    peak=Math.max(peak,seen.size);
                }
                if (!direct) unions+=seen.size;
                if (direct?!overlap.equals(ZERO)&&!overlap.equals(ONE):n>0) divisions++;
                return {id:hash(id),label:dataText(rows(id)[0]),basis:hash(b),atoms:n,
                    magnitude:ratio(readQ(m)),overlap:ratio(overlap),effective:ratio(readQ(e))};
            });
            return {group:hash(nk),role:Number(uint(part[0][1])),sign:key(part[0][2])===key(signed(1))?1:-1,
                path:direct?version:used.size?'general':'full',sources,queries,inserts,unions,divisions,peak};
        });
    });
    return {input:hash(args[0]),dice:hash(args[1]),nuclei:hash(list(result.nuclei)),report:hash(result.report),
        decoder:used.size?decoder:'full',checks,bins};
}

export function installCoverage(dice:V,candidate:boolean) {
    const calls:ReturnType<typeof observe>[]=[],pin=key(dice);
    vi.spyOn(reasons,'compileDescribedReasons').mockImplementation((...args)=>{
        const {result,used,checks}=candidate?alternative(args,pin):{result:full(...args),used:new Set<string>(),checks:0};
        calls.push(observe(args,result,used,checks));
        return result;
    });
    return ()=>calls.splice(0);
}

export type Probe={name:string;input:string;output:string;path:string;checks:number};
export function detached(input:V,dice:V,taskB:V,checks:Probe[]) {
    const raw=rec(input,403n),ds=rows(f(raw,6n));
    const lookup=(label:string)=>ds.find(d=>dataText(rows(d)[0])===label)!;
    const a=lookup('reading1'),b=lookup('reading2'),c=lookup('combined');
    const signal=(d:V)=>rec(rows(d)[2],402n);
    const source=(d:V)=>rec(f(signal(d),1n),401n);
    function basis(d:V) {
        const m=f(rec(f(signal(d),3n),400n),1n);
        if (typeof m==='boolean'||m.kind!=='map') throw Error('Detached basis');
        return m.entries;
    }
    const x=basis(a)[0][0],y=basis(b)[0][0];
    const primary=ds.find(d=>dataText(rows(d)[0])==='primary' && key(f(source(d),1n))===key(f(source(a),1n))
        && uint(f(source(d),3n))===1n)!;
    const z=basis(primary)[0][0];
    if (new Set([key(x),key(y),key(z)]).size!==3 || key(f(source(a),2n))===key(taskB))
        throw Error('Need distinct keys');
    function edit(d:V,atoms:readonly (readonly [V,V])[],strength=f(signal(d),2n),task=f(source(d),2n)) {
        const [label,motive]=rows(d),s=source(d);
        return list([label,motive,r(402,[r(401,[f(s,1n),task,f(s,3n)],1),strength,r(400,[map(atoms)])])]);
    }
    function probe(name:string,descriptions:readonly V[],fast=true) {
        const unique=new Map(descriptions.map(d=>[key(rows(d)[2]),rows(d)[2]]));
        const v=r(403,[f(raw,1n),f(raw,2n),set([...unique.values()]),f(raw,4n),set([]),
            list(descriptions),list([])],4);
        const args:Args=[v,dice,3,'SourceCoverage',true,true];
        const reference=full(...args), {result,used,checks:guard}=alternative(args,key(dice));
        const payload=(x:Result)=>list([list(x.nuclei),x.report]);
        if (key(payload(result))!==key(payload(reference)) || !!used.size!==fast)
            throw Error('Detached mismatch '+name);
        checks.push({name,input:hash(v),output:hash(payload(result)),path:used.size?version:'full',checks:guard});
        return result;
    }
    const reversed=probe('permutation',[...ds].reverse());
    const original=full(input,dice,3,'SourceCoverage',true,true);
    if (key(reversed.report)!==key(original.report) || key(list(reversed.nuclei))!==key(list(original.nuclei)))
        throw Error('Permutation changed results');
    probe('tie',[edit(b,basis(b),f(signal(a),2n)),a,c]);
    probe('empty',[a,edit(b,[]),c]);
    probe('opposite signs',[a,b,edit(c,basis(a),qValue(Q.of(-1n,4n)))]);
    const split=probe('split referent',[a,b,edit(c,basis(c),f(signal(c),2n),taskB)]);
    if (split.nuclei.length!==2) throw Error('Split referent');
    const one=qValue(ONE),two=qValue(Q.of(2n));
    const weighted=probe('M86 weighted',[edit(a,[[x,two]]),edit(b,[[x,one],[y,one]]),
        edit(c,[[x,one],[y,one],[z,two]])],false);
    const coverage=rows(rows(rows(weighted.report)[1])[0])[3];
    if (rows(coverage).map(v=>ratio(readQ(rows(v)[6]))).join()!=='3/4,1/3,1/8') throw Error('Weighted control');
}
