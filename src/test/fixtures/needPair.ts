// S8. The only model inputs are the declared dice and the authenticated
// compiler arguments. No sample cache, belief lookup, scenario or save access.
import { vi } from 'vitest';
import * as reasons from '../../assembled/reasons';
import { NEED_CRITERION, NEED_MOTIVE } from '../../assembled/need';
import { standingDistribution } from '../../assembled/standingRounding';
import { cloneCognitive, receivingRecord as rec, cognitiveRecord as r } from '../../assembled/codecs';
import { dataItems, dataField as f, dataKey as key, dataUnsigned as uint } from '../../campaign2/canonicalData';
import { bounded, readQ, qValue, distributionValue, ZERO, ONE } from '../../campaign2/cognitiveMath';
import { ExactRational as Q } from '../../substrate/exactMath';
import { canonicalEncode as enc, type CanonicalValue as V, unsigned, signed, list, text } from '../../substrate/canonicalEncoding';
import { sha } from './pressureAlternative';

export const version = 'characterlab/needPair/1', decoder = 'needPairDecoder/1';
const rows = (v:V) => dataItems(v,'list');
const ratio = (q:Q) => q.numerator + '/' + q.denominator;
const cutoff = Q.of(2n,5n);
type Args = Parameters<typeof reasons.compileDescribedReasons>;

function calibration(dice:V) {
    const d=rec(dice,437n), bands=rec(f(d,1n),438n);
    if (!readQ(f(d,2n)).equals(ZERO) ||
        ![1n,2n,3n,4n,5n].every(i=>readQ(f(bands,i)).equals(Q.of(i,5n)))) return;
    for (const i of [3n,4n]) {
        const mod=rec(f(d,i),439n);
        if (readQ(f(mod,1n)).compare(ZERO)<=0 || uint(f(mod,2n))>3n) return;
    }
    return key(dice);
}

function signalFor(description:V) {
    const [route,motive,entry]=rows(description), signal=rec(entry,402n);
    const source=rec(f(signal,1n),401n), candidate=rec(f(source,1n),395n);
    if (source.schema.schemaVersion!==3n || key(route)!==key(text('bodyPressure')) ||
        key(motive)!==key(NEED_MOTIVE) || key(f(source,2n))!==key(NEED_CRITERION)) return;
    const basis=f(rec(f(signal,3n),400n),1n);
    if (typeof basis==='boolean' || basis.kind!=='map' || !basis.entries.length ||
        basis.entries.length>64 || !basis.entries.every(([,w])=>readQ(w).equals(ONE))) return;
    const strength=f(signal,2n), x=readQ(strength);
    if (x.compare(ZERO)<=0 || x.compare(ONE)>0) return;
    return {description,motive,signal,source,candidate,strength,x,support:basis.entries.length,
        role:uint(f(source,3n)),actor:key(f(candidate,1n)),action:key(f(candidate,2n))};
}
type Signal=NonNullable<ReturnType<typeof signalFor>>;
type Group=Pick<Signal,'role'|'actor'|'action'>;
// Both motive and referent are fixed above, so different actions suffice
// to separate the two groups even when the basis maps share observations.
function independent(a:Group,b:Group) {
    return a.role===1n && b.role===1n && a.actor===b.actor && a.action!==b.action;
}
function select(args:Args,pin:string|undefined) {
    const [input,dice,limit=3,law,context,rounding]=args;
    if (!pin || law!=='SourceCoverage' || !context || !rounding || limit<2) return;
    const raw=rec(input,403n);
    if (raw.schema.schemaVersion!==4n || rows(f(raw,6n)).length || rows(f(raw,7n)).length!==2 ||
        key(dice)!==pin) return;
    // Retain the reference grammar validation, including source uniqueness.
    const checked=rec(cloneCognitive(input),403n);
    const [a,b]=rows(f(checked,7n)).map(signalFor);
    if (a && b && independent(a,b)) return [a,b] as const;
}

function compileOne(row:Signal) {
    const score=bounded(row.x);
    return {row, score, die:score.compare(cutoff)>=0 ? 6n : 4n};
}

function decodeOne({row,score,die}:ReturnType<typeof compileOne>) {
    const {description,motive,signal,source,candidate,strength}=row;
    const zero=qValue(ZERO), one=qValue(ONE), pos=unsigned(1), nil=signed(0), base=qValue(score);
    const trace=r(405,[source,strength,zero,one,strength]);
    const roles=r(406,[base,zero,zero,list([trace]),zero],2);
    const nk=r(404,[candidate,motive,f(source,2n),pos],3);
    const dist=distributionValue(standingDistribution(die,1n,0n,0n,{base:0n,upper:0n,threshold:0n}));
    const nucleus=r(407,[nk,roles,base,unsigned(die),nil,nil,dist,nil,nil,unsigned(0)],3);
    const coverage=list([reasons.descriptionIdentity(description),pos,signed(1),strength,zero,one,strength,f(signal,3n)]);
    return {nucleus,reportRow:list([nk,text('Active'),base,list([coverage])]),order:key(nk),
        witness:{strength:ratio(row.x),base:ratio(score),support:row.support,die:Number(die),
            basis:sha(enc(f(signal,3n))),nucleus:sha(enc(nucleus))}};
}

type Path={path:'full';report:string}|{path:typeof version;decoder:typeof decoder;report:string;
    groups:ReturnType<typeof decodeOne>['witness'][]};

export function installPair(dice:V) {
    const pin=calibration(dice), full=reasons.compileDescribedReasons;
    const log:Path[]=[];
    vi.spyOn(reasons,'compileDescribedReasons').mockImplementation((...args)=>{
        const pair=select(args,pin);
        if (!pair) {
            const result=full(...args);
            log.push({path:'full',report:sha(enc(result.report))});
            return result;
        }
        const a=decodeOne(compileOne(pair[0])), b=decodeOne(compileOne(pair[1]));
        const sorted=a.order<b.order?[a,b]:[b,a];
        const report=list([text(reasons.REASON_SOURCE_REPORT),list(sorted.map(v=>v.reportRow)),
            list([]),text('SourceCoverage')]);
        log.push({path:version,decoder,report:sha(enc(report)),groups:sorted.map(v=>v.witness)});
        return {nuclei:sorted.map(v=>v.nucleus),report};
    });
    return ()=>log.splice(0);
}

// Detached checks on the predicates used by the live compiler. Probe
// inadmissible roles and duplicate keys before the record grammar rejects them.
export function guardChecks(dice:V) {
    const a={actor:'same',action:'a',role:1n}, b={...a,action:'b'};
    const d=rec(dice,437n), bands=rec(f(d,1n),438n);
    const changed=r(438,[f(bands,1n),qValue(Q.of(1n,2n)),f(bands,3n),f(bands,4n),f(bands,5n)]);
    const other=r(437,[changed,f(d,2n),f(d,3n),f(d,4n)]);
    return {admitted:!!calibration(dice) && independent(a,b),
        changedCutoff:!calibration(other),duplicate:!independent(a,a),
        role:![2n,3n,4n].some(role=>independent(a,{...b,role})),
        actor:!independent(a,{...b,actor:'different'})};
}
