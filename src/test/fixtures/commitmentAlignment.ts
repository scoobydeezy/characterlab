import {vi} from 'vitest';
import * as formation from '../../assembled/formation';
import * as choice from '../../assembled/choice';
import {ELIGIBILITY,frozenIdentityExpression,qualifyIdentity} from '../../assembled/identityEligibility';
import {descriptionIdentity} from '../../assembled/reasons';
import {cognitiveNamed as named,cognitiveRecord as r,receivingRecord as rec} from '../../assembled/codecs';
import {bounded,ONE,ZERO,qValue,readQ} from '../../campaign2/cognitiveMath';
import {dataItems,dataField as f,dataKey as key,dataText} from '../../campaign2/canonicalData';
import {ExactRational as Q} from '../../substrate/exactMath';
import {list,map,record,set,text,typedIdentifier,unsigned as u,type CanonicalValue as V} from '../../substrate/canonicalEncoding';

export const version='characterlab/pairAlignment/1',decoder='pairAlignmentDecoder/1';
const fullFormation=formation.finalFormationSignals,fullExpression=choice.expressionOutput;
type Args=Parameters<typeof fullFormation>;
const rows=(v:V)=>dataItems(v,'list');
const options=(raw:V)=>rows(f(rec(f(rec(raw,403n),2n),398n),3n)).map(v=>rec(v,397n));
const ratio=(q:Q)=>q.numerator+'/'+q.denominator;
const negate=(q:Q)=>Q.of(-q.numerator,q.denominator);
const identity=(d:V)=>key(descriptionIdentity(d));
const commitment=typedIdentifier(1040,text('Commitment'));
const fidelity=typedIdentifier(1041,text('CommitmentFidelity'));

// The order and occurrence already belong to the decision. Only these two
// values have to survive between the standing calculation and expression.
type Contrast={first:Q;touched:boolean};
function contrast(a:Q,b:Q):Contrast {
    return {first:bounded(a.subtract(b)),touched:!a.equals(ZERO)||!b.equals(ZERO)};
}
const signed=(q:Q,i:number)=>i===0?q:negate(q);
function project([raw,prior,enabled=true,timeLimit,distinct=false,rate]:Args) {
    const source=rec(raw,403n),opts=options(source),meaning=f(source,4n);
    if (source.schema.schemaVersion!==4n||opts.length!==2||
        typeof meaning==='boolean'||meaning.kind!=='map'||meaning.entries.length!==2) return;
    const values=new Map(meaning.entries.map(([k,v])=>[key(k),readQ(v)]));
    const ids=opts.map(o=>key(f(o,1n))),a=values.get(ids[0]),b=values.get(ids[1]);
    if (!a||!b||ids[0]===ids[1]) return;
    const pair=contrast(a,b),history=formation.formationValue(prior,timeLimit,rate);
    const product=enabled&&!history.P.equals(ZERO)&&!pair.first.equals(ZERO);
    const strength=product?history.P.multiply(pair.first):ZERO;
    const qualifications=history.entries.map(v=>rows(v)[0]);
    const basis=r(400,[map(qualifications.map(q=>[
        named(399,{VariantTag:u(2),QualificationOccurrenceId:q}),qValue(ONE)]))]);
    const added:V[]=[];
    const directions=opts.map((o,i)=>{
        const action=f(o,1n),s=signed(strength,i);
        if (product) for (const origin of dataItems(f(o,2n),'set')) {
            const id=r(401,[action,f(rec(origin,396n),1n),u(3)]);
            added.push(r(402,[id,qValue(s),basis]));
        }
        return list([action,qValue(signed(pair.first,i)),qValue(s)]);
    });
    const descriptions=[...rows(f(source,6n))],used=new Set(descriptions.map(identity));
    for (const signal of added) {
        const ordinary=list([text('primary'),commitment,signal]);
        descriptions.push(distinct&&used.has(identity(ordinary))
            ?list([text('dispositionalStanding'),commitment,signal]):ordinary);
    }
    descriptions.sort((a,b)=>identity(a)<identity(b)?-1:identity(a)>identity(b)?1:0);
    const fields=new Map(source.fields).set(3n,set([...dataItems(f(source,3n),'set'),...added]))
        .set(6n,list(descriptions));
    const output=record(source.schema,fields);
    const report=list([text(formation.FORMATION_REASONS),qValue(history.P),enabled,list(directions),list(qualifications)]);
    return {pair,result:{output,report},product};
}
type Projection=NonNullable<ReturnType<typeof project>>;
function express(p:Projection,occurrence:V,intent:V) {
    const resolution=rec(f(rec(intent,425n),2n),409n);
    const raw=rec(f(rec(f(resolution,3n),408n),2n),403n);
    const original=rec(p.result.output,403n);
    // Check occurrence, option order and meanings across the canonical copy.
    if (raw.schema.schemaVersion!==4n||[1n,2n,4n].some(n=>key(f(raw,n))!==key(f(original,n)))) return;
    const winner=key(f(choice.chosenData(resolution),1n));
    const index=options(raw).findIndex(o=>key(f(o,1n))===winner);
    if (index<0) return;
    const channels=p.pair.touched?[r(427,[fidelity,qValue(signed(p.pair.first,index))])]:[];
    const output=r(426,[occurrence,intent,list(channels),r(428,[
        text('task-identity-evidence/0.1-candidate'),u(1),u(1),u(1)])]);
    return {output,index};
}
type Work={path:string;expression:string;options:number;prior:string;first?:string;touched?:boolean;
    winner?:number;strength?:string;channel?:string|null;fullBounds:number;bounds:number;fullProducts:number;products:number};
type Example={args:Args;occurrence:V;intent:V};
export function installAlignment() {
    let events:Work[]=[],pending:{args:Args;p:Projection|undefined;work:Work}|undefined,sample:Example|undefined;
    vi.spyOn(formation,'finalFormationSignals').mockImplementation((...args)=>{
        const p=project(args),result=p?.result??fullFormation(...args);
        const [,prior,enabled,directions]=rows(result.report),n=rows(directions).length;
        const work:Work={path:p?version:'full',expression:'none',options:n,prior:ratio(readQ(prior)),
            fullBounds:n,bounds:p?1:n,fullProducts:enabled?n:0,products:p?Number(p.product):enabled?n:0};
        if (p) Object.assign(work,{first:ratio(p.pair.first),touched:p.pair.touched,
            strength:ratio(readQ(rows(rows(directions)[0])[2]))});
        pending={args,p,work};
        events.push(work);
        return result;
    });
    vi.spyOn(choice,'expressionOutput').mockImplementation((occurrence,intent)=>{
        const current=pending;
        pending=undefined;
        if (!current) throw Error('Missing formation record in S18 witness');
        const {args,p,work}=current;
        const decoded=p&&express(p,occurrence,intent),output=decoded?.output??fullExpression(occurrence,intent);
        work.expression=decoded?decoder:'full';
        if (decoded) {
            work.winner=decoded.index;
            sample={args,occurrence,intent};
        }
        const channels=rows(f(rec(output,426n),3n));
        work.channel=channels.length?ratio(readQ(f(rec(channels[0],427n),2n))):null;
        if (channels.length) {
            work.fullBounds++;
            if (!decoded) work.bounds++;
        }
        return output;
    });
    return {drain(){const out=events;events=[];pending=undefined;return out;},example:()=>sample};
}

// Local seam comparisons only. No modified decision enters a trajectory.
function replace(v:V,id:bigint,n:bigint,value:V) {
    const x=rec(v,id);
    return record(x.schema,new Map(x.fields).set(n,value));
}
export type Probe={name:string;status:string;channel:string|null;winner:number;stale:boolean};
export function detached({args,occurrence,intent}:Example,checks:Probe[]) {
    const source=rec(args[0],403n),opts=options(source),[a,b]=opts.map(o=>f(o,1n));
    const resolution=rec(f(rec(intent,425n),2n),409n),ctx=f(resolution,3n);
    const context=list([text(ELIGIBILITY),qValue(ONE),qValue(ZERO),false]);
    const qualify=(e:V)=>qualifyIdentity(typedIdentifier(1138,u(1)),frozenIdentityExpression(e,1n,context));
    const previous=project(args)!;
    for (const [name,x,y,reverse] of [
        ['untouched',ZERO,ZERO,false],['equal',Q.of(1n,3n),Q.of(1n,3n),false],
        ['opposed',ZERO,ONE,false],['reordered',ONE,ZERO,true]
    ] as const) {
        const changed=replace(source,403n,4n,map([[a,qValue(x)],[b,qValue(y)]]));
        const raw=reverse?replace(changed,403n,2n,replace(f(source,2n),398n,3n,list([...opts].reverse()))):changed;
        const modified:Args=[...args];
        modified[0]=raw;
        const p=project(modified)!,ref=fullFormation(...modified);
        if (key(p.result.output)!==key(ref.output)||key(p.result.report)!==key(ref.report))
            throw Error('S18 standing mismatch '+name);
        const next=replace(intent,425n,2n,replace(resolution,409n,3n,replace(ctx,408n,2n,ref.output)));
        const match=express(p,occurrence,next)!,full=fullExpression(occurrence,next);
        const stale=express(previous,occurrence,next)===undefined;
        const q=qualify(match.output);
        if (!stale||key(match.output)!==key(full)||key(q)!==key(qualify(full)))
            throw Error('S18 expression mismatch '+name);
        const channels=rows(f(rec(match.output,426n),3n));
        checks.push({name,status:dataText(rows(q)[3]),winner:match.index,stale,
            channel:channels.length?ratio(readQ(f(rec(channels[0],427n),2n))):null});
    }
}
