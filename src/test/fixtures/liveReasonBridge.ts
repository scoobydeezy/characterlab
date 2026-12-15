// Test adapter. Every CharacterLab decision must still supply the audit
// compiler's trace, original authenticated roll subjects and complete history.
import {vi,expect} from 'vitest';
import * as compiler from '../../assembled/reasons';
import * as arbitration from '../../assembled/arbitration';
import {createAssembledRandomSession,type StandingDraws} from '../../assembled/random';
import {ROUNDING_SPAN} from '../../assembled/standingRounding';
import {cognitiveRecord as r,receivingRecord as rec,randomDrawRecord} from '../../assembled/codecs';
import {canonicalEncode as enc,list,set,signed,unsigned as u,record,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {dataField as f,dataItems,dataKey as key,dataUnsigned as uint} from '../../campaign2/canonicalData';
import {qValue,ONE,ZERO,readQ} from '../../campaign2/cognitiveMath';
import {project,analyze,modeFor,settle,type Live} from './liveReasons';
import {sha} from './pressureAlternative';

export const version='characterlab/liveReasons/1',decoder='liveReasonsDecoder/1';
const compile=compiler.compileDescribedReasons,full=arbitration.arbitrationOutput;
type Compile=Parameters<typeof compile>;
type Resolve=Parameters<typeof full>;
const hash=(x:V)=>sha(enc(x));
const rows=(x:V)=>dataItems(x,'list');
const scalar=(x:V)=>{
    if (typeof x==='boolean'||x.kind!=='signed') throw Error('Expected signed amount');
    return x.value;
};

function prepare(args:Compile) {
    const [raw,dice,limit,law,context,rounding]=args;
    if (limit!==5||law!=='SourceCoverage'||!context||!rounding) return;
    const live=project(raw,dice);
    if (!live) return;
    // Finish calculating odds and all five metrics before audit expansion.
    return {live,analysis:analyze(live),raw:hash(raw)};
}
type Prepared=NonNullable<ReturnType<typeof prepare>>;

function bind(live:Live,ns:readonly V[]) {
    if (ns.length!==live.reasons.length) throw Error('Active reason count');
    for (const [i,d] of live.reasons.entries()) {
        const n=rec(ns[i],407n),base=scalar(f(n,5n)),threshold=uint(f(n,10n));
        if (n.schema.schemaVersion!==3n||key(d.id)!==key(f(n,1n))||d.sides!==uint(f(n,4n))||
            d.shift!==base+scalar(f(n,6n))+scalar(f(n,8n))||
            d.residual!==(scalar(f(n,9n))-base)*threshold) throw Error('Reason binding');
    }
}

async function decodeChoice(p:Prepared,args:Resolve,ns:readonly V[]) {
    const [root,at,ctx,definition,draws]=args,{live,analysis:a}=p;
    bind(live,ns);
    const mode=modeFor(a,definition);
    const faces:V[]=[],words:V[][]=[];
    let tieDraw:V|undefined;
    const result=await settle(live,a,mode,{
        async face(i) {
            const draw=randomDrawRecord(await draws.reason(ns[i]));
            if (uint(f(draw,4n))!==live.reasons[i].sides) throw Error('Face span');
            faces[i]=draw;
            words[i]=[];
            return uint(f(draw,3n))+1n;
        },
        async word(i) {
            const draw=randomDrawRecord(await draws.rounding!(ns[i]));
            if (uint(f(draw,4n))!==ROUNDING_SPAN) throw Error('Standing span');
            words[i].push(draw);
            return uint(f(draw,3n));
        },
        async tie(leaders) {
            const draw=randomDrawRecord(await draws.tie(leaders));
            tieDraw=draw;
            return uint(f(draw,3n));
        }
    });
    const transcript=result.rolls.map(({face,score,extra},i)=>{
        const n=rec(ns[i],407n),h=f(n,5n);
        return r(422,[f(n,1n),f(n,4n),h,f(n,6n),faces[i],u(face),signed(score),f(n,8n),
            list(words[i]),signed(scalar(h)+extra)],3);
    });
    const tie=tieDraw?r(423,[u(2),list(result.leaders),tieDraw,result.chosen]):r(423,[u(1)]);
    const data=r(420,[result.chosen,list(live.actions.map((v,i)=>r(421,[v,qValue(a.odds[i])]))),
        ...a.metrics.map(qValue),u(mode),list(transcript),tie]);
    return r(409,[root,signed(at),ctx,r(419,[u(3),data])]);
}

async function resolve(p:Prepared|undefined,args:Resolve) {
    const ctx=rec(args[2],408n),raw=rec(f(ctx,2n),403n),ns=rows(f(ctx,3n));
    if (p&&(p.raw!==hash(raw)||args[1]<=0n||p.live.actions.length>(args[5]??2))) throw Error('Stale live plan');
    const output=p?await decodeChoice(p,args,ns):await full(...args);
    // Accounting only, after resolving. Support is contiguous even when
    // fractional standing adds one score at an endpoint.
    const actions=rows(f(rec(f(raw,2n),398n),3n)).map(o=>f(rec(o,397n),1n));
    let products=0,entries=0;
    const widths=actions.map(action=>{
        let width=1;
        for (const x of ns) {
            const n=rec(x,407n);
            if (key(f(rec(f(n,1n),404n),1n))!==key(action)) continue;
            const support=f(rec(f(n,7n),424n),1n);
            if (typeof support==='boolean'||support.kind!=='map') throw Error('Distribution');
            const size=support.entries.length;
            entries+=size;
            products+=size*width;
            width+=size-1;
        }
        return width;
    });
    const joint=ns.length?widths.reduce((a,b)=>a*b,1):0;
    const work={path:p?version:'full',decoder:p?decoder:'full',at:Number(args[1]),
        raw:hash(raw),definition:hash(args[3]),context:hash(ctx),output:hash(output),
        dice:p?.live.reasons.map(d=>[hash(d.id),Number(d.sides),Number(d.shift),Number(d.residual)])??[],
        auditReasons:ns.length,entries,products,joint,terms:p?.analysis.terms??0,branches:p?.analysis.branches??0};
    return {output,work};
}
export function installLive() {
    const log:Awaited<ReturnType<typeof resolve>>['work'][]=[];
    let pending:Prepared|undefined;
    vi.spyOn(compiler,'compileDescribedReasons').mockImplementation((...args)=>{
        if (pending) throw Error('Overlapping live decisions');
        pending=prepare(args);
        // Mandatory decoder request in this reference environment.
        return compile(...args);
    });
    vi.spyOn(arbitration,'arbitrationOutput').mockImplementation(async(...args)=>{
        const p=pending;
        pending=undefined;
        const {output,work}=await resolve(p,args);
        log.push(work);
        return output;
    });
    return ()=>log.splice(0);
}

// Detached probes change only local inputs. No imposed word enters a run.
function replace(v:V,k:bigint,x:V) {
    if (typeof v==='boolean'||v.kind!=='record') throw Error('Record required');
    return record(v.schema,new Map(v.fields).set(k,x));
}
function token(value:V,n:bigint) {
    const draw=randomDrawRecord(value),attempt=rows(f(draw,7n))[0];
    const accepted=replace(replace(replace(attempt,1n,u(0)),2n,u(n)),3n,false);
    return replace(replace(draw,3n,u(n)),7n,list([accepted]));
}
export type Probe={name:string;path:string;requests:string[];output:string;chosen:string;mode:number};
export async function boundaries(standing:V,dice:V,checks:Probe[],ties:Probe[]) {
    const ctxOf=(d:V)=>rec(f(rec(d,409n),3n),408n);
    const input=(d:V)=>rec(f(ctxOf(d),2n),403n);
    async function probe(name:string,d:V,raw:V,cal:V,tie=0n,below=false,def?:V) {
        const decision=rec(d,409n),at=scalar(f(decision,2n)),root=f(decision,1n);
        const args:Compile=[raw,cal,5,'SourceCoverage',true,true];
        const p=prepare(args),ns=compile(...args).nuclei;
        const ctx=replace(replace(ctxOf(d),2n,raw),3n,list(ns));
        const threshold=def??r(440,[qValue(ONE),qValue(ZERO)]);
        async function run(candidate:boolean) {
            const session=createAssembledRandomSession(new Uint8Array(32),undefined,5,true,true,undefined,true);
            session.begin(at);
            const source=session.forResolution(root,ctx),requests:string[]=[];
            const draws:StandingDraws={
                async reason(n){requests.push('face '+hash(n));return token(await source.reason(n),0n);},
                async rounding(n){
                    const t=uint(f(rec(n,407n),10n)),word=t-(below?1n:0n);
                    requests.push('round '+word+' '+hash(n));
                    return token(await source.rounding!(n),word);
                },
                async tie(leaders){requests.push('tie '+tie);return token(await source.tie(leaders),tie);}
            };
            try {
                const a:Resolve=[root,at,ctx,threshold,draws,5];
                const {output,work}=candidate?await resolve(p,a):{output:await full(...a),work:{path:'full'}};
                const status=rec(f(rec(output,409n),4n),419n);
                const data=uint(f(status,1n))===3n?rec(f(status,2n),420n):undefined;
                return {name,path:work.path,requests,output:hash(output),chosen:data?hash(f(data,1n)):'',
                    mode:data?Number(uint(f(data,8n))):0};
            } finally {session.close();}
        }
        const a=await run(false),b=await run(true);
        expect([b.output,b.requests,b.path]).toEqual([a.output,a.requests,name==='no base'?'full':version]);
        checks.push(b);
    }
    const prior=input(standing),data=rec(f(rec(f(rec(standing,409n),4n),419n),2n),420n);
    const rolling=r(440,[f(data,4n),qValue(ONE)]);
    await probe('below rounding',standing,prior,dice,0n,true,rolling);
    await probe('at rounding',standing,prior,dice,0n,false,rolling);
    // Ties on the original joint operands already passed before the
    // invalid negative Need probe. Keep those two exact results.
    expect(ties.map(t=>t.name)).toEqual(['tie first','tie second']);
    checks.push(...ties);

    const taskRows=rows(f(prior,6n)),base=taskRows.find(row=>
        uint(f(rec(f(rec(rows(row)[2],402n),1n),401n),3n))===1n)!;
    const original=rec(rows(base)[2],402n);
    const invert=(v:V)=>key(v)===key(original)?replace(v,2n,qValue(ZERO.subtract(readQ(f(original,2n))))):v;
    const neg=taskRows.map(row=>list([rows(row)[0],rows(row)[1],invert(rows(row)[2])]));
    const signals=dataItems(f(prior,3n),'set');
    const opposing=replace(replace(prior,6n,list(neg)),3n,set(signals.map(invert)));
    expect(project(opposing,dice)!.reasons.some(d=>uint(f(rec(d.id,404n),4n))===2n)).toBe(true);
    await probe('opposed direction',standing,opposing,dice);
    const filtered=taskRows.filter(v=>uint(f(rec(f(rec(rows(v)[2],402n),1n),401n),3n))!==1n);
    const left=dataItems(f(prior,3n),'set').filter(v=>uint(f(rec(f(rec(v,402n),1n),401n),3n))!==1n);
    await probe('no base',standing,replace(replace(prior,6n,list(filtered)),3n,set(left)),dice);
    await probe('threshold equality',standing,input(standing),dice,0n,false,r(440,[f(data,4n),f(data,7n)]));
}
