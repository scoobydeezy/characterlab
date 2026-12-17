// R13 detached activity study. At t the t-th unit has finished. Model
// only paths still working on the initial goal, up to the first departure.
// Alerts here require a permissive activity. They are not 0.186 inputs.
import {ExactRational as Q} from '../../substrate/exactMath';
import {ONE,ZERO} from '../../campaign2/cognitiveMath';
import {text} from '../../substrate/canonicalEncoding';
import {analyzeOptions} from '../../assembled/configurationMath';
import {selectMaintained} from '../../assembled/workMaintenance';
import {band,priority,sides,windows} from './interruptBands';

export const scan='characterlab/opportunityScan/1',jump='characterlab/opportunityJump/1';
export const decoder='firstDeparture/1';
type Mode=typeof scan|typeof jump;
type Pressure=
    |{kind:'need';drainTwice:number;threshold:number;blind:number}
    |{kind:'task';support:boolean;slots:1|2;cue:boolean;expires:number};
export type Case={every:1|3|6|12;policy:'scheduled'|'responsive'|'alertOnly';high:boolean;
    pressure:Pressure;cancel:number};
const q=(n:number,d=1)=>Q.of(BigInt(n),BigInt(d));
export const ratio=(p:Q)=>p.numerator+'/'+p.denominator;
const parse=(s:string)=>{const [n,d]=s.split('/');return Q.of(BigInt(n),BigInt(d));};
function option(id:string,n:number){
    const distribution=new Map<bigint,Q>();
    for(let i=1;i<=n;i++)distribution.set(BigInt(i),q(1,n));
    return {key:text(id),distribution,reasonMass:q(n+1,2)};
}
// Checked against the two unshifted positive dice in R11/R12. The
// thresholds are fixed study parameters. No extrapolation to standing.
function odds(work:number,rival:number){
    if(!work&&!rival)throw Error('no selectable activity');
    if(!work||!rival)return {p:work?ZERO:ONE,mode:'Auto' as const};
    const a=analyzeOptions([option('work',work),option('rival',rival)],q(1,2),q(1,2));
    if(a.mode==='Auto')throw Error('unsupported contested automatic choice');
    return {p:a.probabilities[1].probability,mode:a.mode};
}
function need(p:Extract<Pressure,{kind:'need'}>,t:number){
    // Reserve 65, cap 100, no bias, unit bins. A denied reading
    // exposes no value, including at an underlying band transition.
    if(t===p.blind)return null;
    const upper=Math.floor(Math.max(0,130-p.drainTwice*t)/2)+1;
    return q(Math.max(0,p.threshold-upper),p.threshold);
}
function visible(p:Pressure,t:number){
    if(t<1)return 0;
    if(p.kind==='task')return t>=2&&t<p.expires?4:0;
    const x=need(p,t);
    return x?sides(x):0;
}
function inspect(c:Case,t:number){
    const p=c.pressure;
    let work=priority(c.high?ONE:q(1,2),ONE,ONE),rival=0;
    let evidence:string|null=null,access=[1];
    if(p.kind==='task'){
        // Task 1 is the maintained activity along the survivor path.
        // A live card can be visible without entering the workspace.
        const present=t>=2&&t<p.expires;
        const cards=[{id:1,priority:1}];
        if(present)cards.push({id:2,priority:3});
        access=selectMaintained(cards,[1],p.slots,p.support,p.cue).selected;
        evidence=present?'offered':'absent';
        if(!access.includes(1))work=0;
        if(access.includes(2))rival=priority(q(1,4),ONE,ONE);
    }else{
        const pressure=need(p,t);
        evidence=pressure?ratio(pressure):null;
        if(pressure)rival=sides(pressure);
    }
    return {work,rival,access,evidence,...odds(work,rival)};
}
type Review={at:number;scheduled:boolean;alert:boolean;work:number;rival:number;
    evidence:string|null;access:number[];mode:string;conditional:string;first:string};
type Save={mode:Mode;decoder:typeof decoder;config:string;at:number;remaining:string};
function run(mode:Mode,c:Case,to=12,saved?:string){
    const s:Save|undefined=saved?JSON.parse(saved):undefined;
    const config=JSON.stringify(c),start=s?.at??0;
    if((mode!==scan&&mode!==jump)||s&&(s.config!==config||s.decoder!==decoder||s.mode!==mode||
        start>=to||start>=12||start>=c.cancel||s.remaining==='0/1'))throw Error('invalid study continuation');
    const cost={visits:0,forecasts:0,alertsChecked:0,reviews:0,contests:0,terminal:0};
    const rows:Review[]=[];
    let mass=s?parse(s.remaining):ONE;
    const stop=Math.min(c.cancel,12);
    const dates=new Map<number,{scheduled:boolean;alert:boolean}>();
    function place(t:number,scheduled:boolean,alert:boolean){
        if(t<=start||t>to||t>=stop||!scheduled&&!alert)return;
        const old=dates.get(t);
        dates.set(t,{scheduled:scheduled||!!old?.scheduled,alert:alert||!!old?.alert});
    }
    if(mode===scan){
        for(let t=start+1;t<=Math.min(to,stop);t++){
            cost.visits++;
            if(t===stop)break;
            const scheduled=c.policy!=='alertOnly'&&t%c.every===0;
            const alert=c.policy!=='scheduled'&&visible(c.pressure,t)>visible(c.pressure,t-1);
            if(c.policy!=='scheduled')cost.alertsChecked++;
            place(t,scheduled,alert);
        }
    }else{
        if(c.policy!=='alertOnly'){
            for(let t=(Math.floor(start/c.every)+1)*c.every;t<stop&&t<=to;t+=c.every)
                place(t,true,false);
        }
        const p=c.pressure;
        if(c.policy!=='scheduled'){
            if(p.kind==='task')place(2,false,2<p.expires);
            else{
                cost.forecasts++;
                const w=windows({at:0n,reserve:q(65),rate:q(p.drainTwice,2),capacity:q(100),
                    width:ONE,threshold:q(p.threshold),bias:0n});
                // An initially positive sample is first disclosed at 1.
                // After a denied sample the next reading can re-open access.
                const level=(t:number)=>t<1||t===p.blind?0:band(w,BigInt(t));
                const candidates=new Set([1,p.blind+1,Number(w.active),Number(w.strong)]);
                for(const t of candidates)if(t>start&&t<stop&&t<=to){
                    cost.alertsChecked++;
                    place(t,false,level(t)>level(t-1));
                }
            }
        }
    }
    // Calendar construction is charged even if the character necessarily
    // leaves early. Only reachable reviews incur decision work.
    if(mode===jump)cost.visits=dates.size+Number(stop<=to);
    for(const [t,origin] of [...dates.entries()].sort(([a],[b])=>a-b)){
        if(!mass.numerator)break;
        const {p,...view}=inspect(c,t);
        cost.reviews++;
        if(view.mode!=='Auto')cost.contests++;
        const first=mass.multiply(p);
        rows.push({at:t,...origin,...view,conditional:ratio(p),first:ratio(first)});
        mass=mass.subtract(first);
    }
    const end=!mass.numerator?'left':to<stop?'open':c.cancel<=12?'cancel':'complete';
    cost.terminal=Number(end==='cancel'||end==='complete');
    const at=end==='left'?rows[rows.length-1].at:Math.min(stop,to);
    const state:Save={mode,decoder,config,at,remaining:ratio(mass)};
    return {rows,end,at,remaining:state.remaining,cost,save:JSON.stringify(state)};
}
export type Path=ReturnType<typeof run>;
export function study(mode:Mode,c:Case,to=12,saved?:string){return run(mode,c,to,saved);}
export function decode(path:Path){
    const {rows,end,at,remaining}=path;
    const total=rows.reduce((n,r)=>n.add(parse(r.first)),parse(remaining));
    if(!total.equals(ONE))throw Error('departure mass');
    return {rows,end,at,remaining};
}
export function cases(){
    const out:Case[]=[];
    const pressures:Pressure[]=[];
    for(const drainTwice of [0,2,5,10])for(const threshold of [55,60])
        for(const blind of [0,3,6])pressures.push({kind:'need',drainTwice,threshold,blind});
    for(const slots of [1,2] as const)for(const support of [false,true])
        for(const cue of [false,true])for(const expires of [4,12])
            pressures.push({kind:'task',support,slots,cue,expires});
    for(const high of [false,true])for(const pressure of pressures){
        for(const every of [1,3,6,12] as const)for(const policy of ['scheduled','responsive'] as const)
            out.push({every,policy,pressure,high,cancel:13});
        out.push({every:12,policy:'alertOnly',pressure,high,cancel:13});
        for(const cancel of [2,3,6,12])out.push({every:3,policy:'responsive',pressure,high,cancel});
    }
    return out;
}
