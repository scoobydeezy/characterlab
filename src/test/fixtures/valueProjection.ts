// S13. The owner still validates history, timing and the cached preference.
// Only the receiving side of that single, synchronous handoff changes.
import {expect,vi} from 'vitest';
import * as values from '../../assembled/values';
import * as receiving from '../../assembled/valueReceiving';
import {LEGACY_TIME_LIMIT} from '../../assembled/timeDomain';
import {cognitiveRecord as r,receivingRecord as rec} from '../../assembled/codecs';
import {dataField as f,dataKey as key,dataItems,dataUnsigned as uint} from '../../campaign2/canonicalData';
import {readQ} from '../../campaign2/cognitiveMath';
import {canonicalEncode as enc,type CanonicalValue as V,list,set,text,rational as q,
    unsigned as u,map,typedIdentifier} from '../../substrate/canonicalEncoding';
import {sha} from './pressureAlternative';

export const version='characterlab/valueProjection/1',decoder='valueProjectionDecoder/1';
const owner=values.createValuesExecution,fullMotive=receiving.valueMotive,fullRaw=receiving.valueRaw;
const rows=(v:V)=>dataItems(v,'list');
const hash=(v:V)=>sha(enc(v));
type Source={report:V;support:readonly V[];config:values.Values};

function project({report,support,config}:Source) {
    const a=rows(report),task=config.task;
    const action=config.routes.find(r=>key(r.task)===key(task))!.plans[Number(config.route)].actionId;
    return {config,task,action,strength:a[3]===true?a[5]:q(0,1),report,support};
}
type Link=ReturnType<typeof project>;

// The audit projection is still emitted at the original motive event.
function decodeMotive(p:Link) {
    const a=rows(p.report);
    return list([text(receiving.VALUE_MOTIVE_PROVENANCE),p.task,p.action,a[3],a[5],list([]),
        p.strength,p.report,list(p.support)]);
}
function emit(input:V,p:Link) {
    const raw=rec(input,403n),signals:V[]=[];
    if (readQ(p.strength).numerator!==0n) {
        for (const entry of rows(f(rec(f(raw,2n),398n),3n))) {
            const option=rec(entry,397n),candidate=rec(f(option,1n),395n);
            if (key(f(candidate,2n))!==key(p.action) ||
                !dataItems(f(option,2n),'set').some(o=>key(f(rec(o,396n),1n))===key(p.task))) continue;
            if (signals.length) throw Error('Value source multiplicity');
            const evidence=p.support.map(s=>rows(rows(s)[0])[1]);
            const basis=r(400,[map(evidence.map(id=>[r(399,[u(3),id],2),q(1,1)]))]);
            signals.push(r(402,[r(401,[candidate,p.task,u(1)]),p.strength,basis]));
        }
    }
    return r(403,[f(raw,1n),f(raw,2n),f(raw,3n),f(raw,4n),set(signals)],2);
}

function bind(source:Source|undefined,report:V,config:values.Values,support?:readonly V[]) {
    if (!source || source.report!==report || source.config!==config || source.support!==support) return;
    if (uint(rows(report)[2])>LEGACY_TIME_LIMIT) return;
    return project(source);
}
function receive(source:Source|undefined,report:V,config:values.Values,support?:readonly V[]) {
    const link=bind(source,report,config,support);
    return {link,motive:link?decodeMotive(link):fullMotive(report,config,support)};
}
export function installProjection() {
    let source:Source|undefined,live:{link:Link;motive:V}|undefined;
    const work:{at:number;path:string;decoder:string;support:string[];motive:string;raw:string;
        signals:number;options:number;scanned:number;strength:string}[]=[];
    let example:{src:Source;input:V}|undefined;
    vi.spyOn(values,'createValuesExecution').mockImplementation((...args)=>{
        const actual=owner(...args);
        return Object.freeze({...actual,
            begin(at:bigint){source=live=undefined;actual.begin(at);},
            appraise(...params:Parameters<typeof actual.appraise>){
                const result=actual.appraise(...params);
                source={report:result.report,support:result.support,config:args[1]};
                return result;
            },
            close(){source=live=undefined;actual.close();}
        });
    });
    vi.spyOn(receiving,'valueMotive').mockImplementation((report,config,support)=>{
        const {link,motive}=receive(source,report,config,support);
        source=undefined;
        live=link?{link,motive}:undefined;
        return motive;
    });
    vi.spyOn(receiving,'valueRaw').mockImplementation((input,motive)=>{
        const link=live?.motive===motive?live.link:undefined;
        live=undefined;
        const output=link?emit(input,link):fullRaw(input,motive);
        const m=rows(motive),a=rows(m[7]),x=readQ(m[6]);
        const options=rows(f(rec(f(rec(input,403n),2n),398n),3n)).length;
        work.push({at:Number(uint(a[2])),path:link?version:'full',decoder:link?decoder:'full',
            support:m[8]?rows(m[8]).map(hash):[],motive:hash(motive),raw:hash(output),
            signals:dataItems(f(rec(output,403n),5n),'set').length,options,
            scanned:link&&!x.numerator?0:options,strength:x.numerator+'/'+x.denominator});
        if (link&&link.support.length===1) example={src:link,input};
        return output;
    });
    return {drain:()=>work.splice(0),example:()=>example};
}

// Boundary operands are isolated from the character. Keep the actual route
// and candidate origins, varying receipt identity, sign, count and access.
export function detached({src,input}:NonNullable<ReturnType<ReturnType<typeof installProjection>['example']>>) {
    const a=rows(src.report),o=rows(rows(src.support[0])[0]),config=src.config;
    const cases=[
        {name:'single',hits:[true],on:true},
        {name:'five',hits:[true,true,true,true,false],on:true},
        {name:'negative',hits:[false],on:true},
        {name:'off',hits:[true],on:false},
        {name:'unbound',hits:[true],on:true}
    ];
    const checks=cases.map(({name,hits,on})=>{
        const support=hits.map((success,i)=>list([list([o[0],typedIdentifier(1164,u(i+1)),u(i+1),
            ...o.slice(3,6),success,o[7]]),true]));
        const sum=hits.reduce((n,s)=>n+(s?1:-1),0);
        const fields=[...a];
        fields[3]=on;
        fields[5]=q(sum,hits.length+1);
        fields[11]=u(hits.length);
        const report=list(fields),source={config,report,support};
        const {link:bound,motive}=receive(source,report,config,name==='unbound'?[...support]:support);
        const output=bound?emit(input,bound):fullRaw(input,motive);
        const control=fullMotive(report,config,support);
        expect(key(motive)).toBe(key(control));
        expect(key(output)).toBe(key(fullRaw(input,control)));
        const signals=dataItems(f(rec(output,403n),5n),'set');
        expect(signals.length).toBe(on?1:0);
        if (on) expect(key(f(rec(signals[0],402n),2n))).toBe(key(fields[5]));
        return {name,path:bound?version:'full',raw:hash(output),signals:signals.length};
    });
    expect(checks[0].raw).not.toBe(checks[1].raw);
    return checks;
}
