// S17. Pure live operand and decision math. No trace, audit compiler,
// score maps, random session, save, world or previously compiled reason.
import {cognitiveRecord as r,receivingRecord as rec} from '../../assembled/codecs';
import {standingPlan,ROUNDING_SPAN as span} from '../../assembled/standingRounding';
import {absolute,bounded,readQ,ZERO,ONE} from '../../campaign2/cognitiveMath';
import {dataField as f,dataItems,dataKey as key,dataUnsigned as uint} from '../../campaign2/canonicalData';
import {ExactRational as Q} from '../../substrate/exactMath';
import {list,text,typedIdentifier,unsigned as u,type CanonicalValue as V} from '../../substrate/canonicalEncoding';

export type Reason={id:V;sides:bigint;shift:bigint;residual:bigint};
export type Live={actions:V[];reasons:Reason[]};
const rows=(v:V)=>dataItems(v,'list');
const valueKey=key(typedIdentifier(1040,text('Value')));
const compare=(a:string,b:string)=>a<b?-1:a>b?1:0;
const direction=(d:Reason)=>uint(f(rec(d.id,404n),4n))===1n?1n:-1n;
const slot=(a:V[],d:Reason)=>a.findIndex(x=>key(x)===key(f(rec(d.id,404n),1n)));

type Calibration={minimum:Q;cuts:Q[];standing:{unit:Q;cap:bigint};other:{unit:Q;cap:bigint}};
const unit={unit:ONE,cap:3n};
const valueLaw:Calibration={minimum:ZERO,cuts:[Q.of(1n,10n),Q.of(1n,5n),Q.of(3n,5n),
    Q.of(4n,5n),Q.of(9n,10n)],standing:unit,other:unit};

function law(dice:V):Calibration {
    const d=rec(dice,437n),bands=rec(f(d,1n),438n);
    const modifier=(field:bigint)=>{
        const m=rec(f(d,field),439n);
        return {unit:readQ(f(m,1n)),cap:uint(f(m,2n))};
    };
    return {minimum:readQ(f(d,2n)),cuts:[1n,2n,3n,4n,5n].map(i=>readQ(f(bands,i))),
        standing:modifier(3n),other:modifier(4n)};
}
type Signal={id:string;strength:Q;atoms:string[]};
// SourceCoverage counts only new unit support. Preserve separate roles,
// opposing signs, strongest-first order and the empty-basis rule.
function net(signals:Signal[]) {
    let sum=ZERO;
    signals.sort((a,b)=>absolute(b.strength).compare(absolute(a.strength))||compare(a.id,b.id));
    const positive=new Set<string>(),negative=new Set<string>();
    for (const {strength,atoms} of signals) {
        const seen=strength.numerator>0n?positive:negative,prior=seen.size;
        for (const atom of atoms) seen.add(atom);
        sum=sum.add(atoms.length?strength.multiply(Q.of(BigInt(seen.size-prior),BigInt(atoms.length))):strength);
    }
    return bounded(sum);
}

// Only for authenticated, already admitted descriptions in the 0.186 profile.
export function project(input:V,dice:V):Live|undefined {
    const raw=rec(input,403n);
    if (raw.schema.schemaVersion!==4n) return;
    const actions=rows(f(rec(f(raw,2n),398n),3n)).map(o=>f(rec(o,397n),1n));
    if (!actions.length||actions.length>2||new Set(actions.map(key)).size!==actions.length) return;
    type Group={action:V;motive:V;subject:V;need:boolean;roles:Signal[][]};
    const groups=new Map<string,Group>();
    for (const d of [...rows(f(raw,6n)),...rows(f(raw,7n))]) {
        const [label,motive,v]=rows(d),s=rec(v,402n),source=rec(f(s,1n),401n);
        const action=f(source,1n),need=source.schema.schemaVersion===3n;
        const subject=need?f(source,2n):f(rec(f(source,2n),371n),2n);
        const role=Number(uint(f(source,3n)))-1;
        if (role<0||role>3) return;
        const k=key(list([action,motive,subject]));
        const group:Group=groups.get(k)??{action,motive,subject,need,roles:[[],[],[],[]]};
        if (group.need!==need) return;
        const basis=f(rec(f(s,3n),400n),1n),strength=readQ(f(s,2n));
        if (typeof basis==='boolean'||basis.kind!=='map'||basis.entries.some(([,w])=>!readQ(w).equals(ONE))) return;
        if (strength.numerator) group.roles[role].push({id:key(list([label,motive,source])),
            strength,atoms:basis.entries.map(([atom])=>key(atom))});
        groups.set(k,group);
    }
    const taskLaw=law(dice),reasons:Reason[]=[];
    for (const {action,motive,subject,need,roles} of groups.values()) {
        const base=net(roles[0]);
        if (!base.numerator) continue;
        const value=key(motive)===valueKey,cal=value?valueLaw:taskLaw;
        const x=net(roles[1]),h=net(roles[2]),c=net(roles[3]),magnitude=absolute(base);
        if (magnitude.add(absolute(h)).add(absolute(x)).add(absolute(c)).compare(cal.minimum)<0) continue;
        let sides=4n;
        cal.cuts.forEach((cut,i)=>{if (magnitude.compare(cut)>=0) sides=BigInt(4+2*i);});
        const offset=(n:Q)=>{
            const z=n.divide(cal.other.unit),whole=z.numerator/z.denominator,cap=cal.other.cap;
            return whole>cap?cap:whole< -cap?-cap:whole;
        };
        const p=standingPlan(h,cal.standing.unit,cal.standing.cap);
        const id=r(404,[action,motive,subject,u(base.numerator>0n?1:2)],need?3:value?2:1);
        reasons.push({id,sides,shift:p.base+offset(x)+offset(c),residual:(p.upper-p.base)*p.threshold});
    }
    if (!reasons.length||reasons.length>3||reasons.some(d=>slot(actions,d)<0)) return;
    reasons.sort((a,b)=>compare(key(a.id),key(b.id)));
    return {actions,reasons};
}

// Twice the strict wins plus ties. For k dice, sum unrestricted nonnegative
// compositions at limits t and t-1, excluding all upper-bound violations.
function wins(t:bigint,k:number) {
    if (t<0n) return 0n;
    if (k===1) return 2n*t+1n;
    if (k===2) return (t+1n)**2n;
    return (t+1n)*(t+2n)*(2n*t+3n)/6n;
}

export function analyze({actions,reasons}:Live) {
    if (reasons.length<1||reasons.length>3||actions.length<1||actions.length>2) throw Error('Decision domain');
    if (actions.length===1) return {odds:[ONE],metrics:[ONE,ZERO,ZERO,ZERO,ZERO],terms:0,branches:0};
    let max=0n,denominator=2n;
    const masses=[ZERO,ZERO];
    // Only the sum of fractional steps matters for odds. All possible
    // sums are consecutive, with at most k+1 integer weights.
    let weights=[1n];
    for (const d of reasons) {
        const side=slot(actions,d),sign=direction(d)*(side===0?1n:-1n);
        const mean=Q.of(2n*d.shift+d.sides+1n,2n).add(Q.of(d.residual,span));
        masses[side]=masses[side].add(absolute(mean));
        max+=sign>0n?d.sides+d.shift:-1n-d.shift;
        denominator*=d.sides;
        if (!d.residual) continue;
        const delta=sign*d.residual;
        if (delta<0n) max--;
        const up=delta>0n?delta:span+delta;
        const next=Array<bigint>(weights.length+1).fill(0n);
        for (let i=0;i<weights.length;i++) {
            next[i]+=weights[i]*(span-up);
            next[i+1]+=weights[i]*up;
        }
        denominator*=span;
        weights=next;
    }
    let numerator=0n,terms=0;
    for (let mask=0;mask<(1<<reasons.length);mask++) {
        let t=max,sign=1n;
        for (let i=0;i<reasons.length;i++) if (mask&(1<<i)) {
            t-=reasons[i].sides;
            sign=-sign;
        }
        for (let j=0;j<weights.length;j++) {
            numerator+=sign*weights[j]*wins(t+BigInt(j),reasons.length);
            terms++;
        }
    }
    if (numerator<0n||numerator>denominator) throw Error('Invalid chance');
    const p=Q.of(numerator,denominator),other=ONE.subtract(p);
    const margin=absolute(p.subtract(other)),contest=ONE.subtract(margin);
    const conflict=masses[0].compare(masses[1])<0?masses[0]:masses[1],stake=bounded(conflict);
    return {odds:[p,other],metrics:[margin,contest,conflict,stake,stake.multiply(contest)],terms,branches:weights.length};
}

export function modeFor(a:ReturnType<typeof analyze>,definition:V) {
    const d=rec(definition,440n),roll=readQ(f(d,1n)),player=readQ(f(d,2n));
    if (roll.compare(ZERO)<=0||roll.compare(ONE)>0||player.compare(ZERO)<0||player.compare(ONE)>0)
        throw Error('Threshold domain');
    return a.metrics[1].compare(roll)<0?1:a.metrics[4].compare(player)>=0?3:2;
}

// Addressed draws stay with their owner. The compact operation receives
// only their numeric outcomes, in the authenticated order.
export type Draws={face:(index:number)=>Promise<bigint>;word:(index:number)=>Promise<bigint>;
    tie:(leaders:V[])=>Promise<bigint>};
export async function settle(live:Live,a:ReturnType<typeof analyze>,mode:number,draws:Draws) {
    const {actions,reasons}=live,scores=[0n,0n];
    const rolls:{face:bigint;extra:bigint;score:bigint}[]=[];
    if (mode!==1) for (const [i,d] of reasons.entries()) {
        const face=await draws.face(i);
        if (face<1n||face>d.sides) throw Error('Face range');
        let extra=0n;
        if (d.residual) {
            const word=await draws.word(i);
            if (word<0n||word>=span) throw Error('Rounding range');
            if (word<(d.residual>0n?d.residual:-d.residual)) extra=d.residual>0n?1n:-1n;
        }
        const score=direction(d)*(face+d.shift+extra);
        scores[slot(actions,d)]+=score;
        rolls.push({face,extra,score});
    }
    const delta=mode===1?a.odds[0].compare(a.odds[1]??ZERO):
        scores[0]===scores[1]?0:scores[0]>scores[1]?1:-1;
    const leaders=delta?[]:[...actions].sort((x,y)=>compare(key(x),key(y)));
    const index=!delta&&mode!==1?Number(await draws.tie(leaders)):0;
    const chosen=delta?actions[delta>0?0:1]:leaders[index];
    if (!chosen) throw Error('Tie range');
    return {chosen,rolls,leaders};
}
