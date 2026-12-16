import {it,expect} from 'vitest';
// @ts-expect-error Local control files.
import {readFileSync} from 'node:fs';
// @ts-expect-error Archived native outputs.
import {inflateRawSync} from 'node:zlib';
// @ts-expect-error Archived native outputs.
import {Buffer} from 'node:buffer';
import {receipt,hash,digest} from './fixtures/researchReceipt';
import {decodeCognitive as decode,receivingRecord as rec} from '../assembled/codecs';
import {dataItems,dataField as f,dataKey as key,dataText as txt,dataUnsigned as uint} from '../campaign2/canonicalData';
import {canonicalEncode as enc,list,text,unsigned as u,signed,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {ExactRational as Q} from '../substrate/exactMath';
import {ONE,ZERO,qValue,readQ} from '../campaign2/cognitiveMath';
import {PERSON_INFERENCE as basic,PERSON_INFERENCE_RICH as rich,PERSON_INFERENCE_KNOWLEDGE as knowledge} from '../assembled/personInference';
import {SW_OBS,SW_PROBE,SW_UPDATE} from '../assembled/socialWitness';
import {SOCIAL} from '../assembled/social';

type Packed={sha256:string;length:number;deflateBase64:string};
const filename=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json';
const rows=(v:V)=>dataItems(v,'list');
const tag=(v:V)=>{
    const a=typeof v==='object'&&v.kind==='list'?v.items[0]:undefined;
    return typeof a==='object'&&a.kind==='text'?a.value:'';
};
const unpack=(x:Packed)=>{
    const b=new Uint8Array(inflateRawSync(Buffer.from(x.deflateBase64,'base64')));
    expect([hash(b),b.length]).toEqual([x.sha256,x.length]);
    return decode(b);
};
const equal=(x:V,y:V,what:string)=>{
    if(key(x)!==key(y))throw Error(what+' '+hash(enc(x))+' vs '+hash(enc(y)));
};
const ratio=(q:Q|undefined)=>q?q.numerator+'/'+q.denominator:'unknown';
const bit=(x:V|undefined)=>x===undefined?undefined:x===true?ONE:ZERO;
const optional=(q:Q|undefined)=>list(q?[qValue(q)]:[]);
const probability=(odds:Q|undefined)=>odds?.divide(ONE.add(odds));
const triple=(positive:boolean)=>positive?Q.of(3n):Q.of(1n,3n);
const names=['disposition','intention','wrongdoing','goal','reputation','explain','defer'];

// Only the holder's admitted, earlier records, the current permitted cue,
// the holder's own claim and the requested task definitions enter the reader.
function infer(history:readonly V[],current:V|undefined,own:boolean|undefined){
    const samples:V[]=[],latest=new Map<number,V>(),tickets=new Set<string>();
    let successes=0;
    for(const row of history){
        const obs=rows(row)[0],a=rows(obs),sample=rows(a[5]);
        if(sample.length){samples.push(obs);if(sample[0]===true)successes++;}
        for(let i=7;i<Math.min(16,a.length);i++){
            const field=rows(a[i]);
            if(!field.length)continue;
            if(i===13){
                const ticket=key(list(field.slice(0,2)));
                if(tickets.has(ticket))continue;
                tickets.add(ticket);
            }
            latest.set(i,obs);
        }
    }
    const value=(i:number)=>latest.has(i)?rows(rows(latest.get(i)!)[i])[0]:undefined;
    const cue=current?rows(rows(current)[6]):[];
    const disposition=samples.length?Q.of(BigInt(successes),BigInt(samples.length)):undefined;
    const intention=bit(cue[0]);
    const direct=bit(value(12)),hearsay=latest.has(13)?bit(rows(rows(latest.get(13)!)[13])[2]):undefined;
    const reputation=direct??hearsay;
    let wrongdoingOdds:Q|undefined,goalOdds:Q|undefined;
    if([7,8,9].some(i=>latest.has(i))){
        wrongdoingOdds=latest.has(7)?triple(value(7)===true):ONE;
        if(value(8)===true)wrongdoingOdds=wrongdoingOdds.divide(Q.of(5n));
        if(latest.has(9))wrongdoingOdds=wrongdoingOdds.multiply(value(9)===true?Q.of(5n):Q.of(1n,5n));
    }
    if(latest.has(10)||latest.has(11)){
        const route=latest.has(10)?uint(value(10)!):1n;
        goalOdds=route===1n?ONE:triple(route%2n===0n);
        if(latest.has(11))goalOdds=goalOdds.multiply(triple(uint(value(11)!)===1n));
    }
    const status=latest.has(15)?Number(uint(value(15)!)):0;
    const agrees=own===undefined||status===(own?3:2);
    const estimates:Record<string,Q|undefined>={disposition,intention,direct,hearsay,reputation,wrongdoingOdds,goalOdds,
        wrongdoing:probability(wrongdoingOdds),goal:probability(goalOdds),explain:agrees?ZERO:ONE,defer:agrees||!status?ONE:ZERO};
    // Source order follows first appearance of the dimension. Replacing a
    // value keeps its position. Repeated testimony is never a fresh source.
    const sources=(fields:number[])=>[...new Map([...latest].filter(([i])=>fields.includes(i)).map(([,v])=>[key(v),v])).values()];
    const attributed=sources([14,15]);
    const support:Record<string,V[]>={disposition:samples,intention:cue.length?[current!]:[],
        wrongdoing:sources([7,8,9]),goal:sources([10,11]),reputation:sources([direct===undefined?13:12]),
        explain:attributed,defer:attributed};
    return {estimates,support,status};
}

function render(label:string,at:bigint,holder:V,target:V,prior:V,current:V,known:V,tasks:readonly V[]){
    const history=rows(prior).length?rows(rows(prior)[1]):[];
    const own=rows(known)[0] as boolean|undefined;
    const {estimates,support,status}=infer(history,rows(current).length?current:undefined,own);
    const taskRows=tasks.map(v=>{
        const [id,kind,wanted]=rows(v),p=estimates[txt(kind)];
        return list([id,kind,wanted,optional(wanted===true&&p?ONE.subtract(p):p)]);
    });
    const columns=['wrongdoing','goal','reputation','direct','hearsay','wrongdoingOdds','goalOdds'];
    const report=list([text(label+'/appraisal'),u(at),holder,target,optional(estimates.disposition),
        optional(estimates.intention),list(taskRows),prior,current,
        ...(label===basic?[]:columns.map(k=>optional(estimates[k]))),
        ...(label===knowledge?[known,u(status)]:[])]);
    const active=names.slice(0,label===basic?2:label===rich?5:7);
    const factors=active.map(k=>{
        const relevant=taskRows.filter(v=>txt(rows(v)[1])===k).map(v=>{
            const [task,,desired,likelihood]=rows(v);return list([task,desired,likelihood]);
        });
        return list([text(label+'/factor'),signed(at),target,
            list(support[k].map(v=>list([rows(v)[1],v]))),optional(estimates[k]),list(relevant),report]);
    });
    return {factors,count:history.length,active,estimates,status,taskRows};
}
function social(p:Packed,label:string){
    const save=rec(unpack(p),132n);
    const outputs=rows(f(save,12n));
    const combined=outputs.filter(v=>tag(v)==='assembled-social-people/0.1/appraisal');
    const joint=outputs.filter(v=>tag(v)==='assembled-body-appraisal/0.1');
    const points=combined.map((v,i)=>{
        const factors=rows(v).filter(x=>tag(x)===label+'/factor');
        if(!factors.length)throw Error('no social reader '+label);
        const a=rows(rows(factors[0])[6]);
        const [prior,current]=[a[7],a[8]],known=a[16]??list([]);
        // Pass only the task definitions. The fourth field is the reference answer.
        const tasks=rows(a[6]).map(t=>list(rows(t).slice(0,3)));
        const saved=decode(enc(list([prior,current,known])));
        const [history,cue,own]=rows(saved);
        const x=render(label,uint(a[1]),a[2],a[3],history,cue,own,tasks);
        expect(x.factors.length).toBe(factors.length);
        for(const [j,want] of factors.entries())equal(x.factors[j],want,label+' '+i+' '+names[j]);
        const native=rows(rows(joint[i])[4]);
        const use=x.taskRows.map(t=>{
            const [task,kind,desired,weight]=rows(t);
            const row=native.map(rows).find(r=>key(r[0])===key(task));
            const q=rows(weight).length?readQ(rows(weight)[0]):undefined;
            if(row?.length===5){
                if(!q)throw Error('unknown likelihood supplied');
                const exposure=q.multiply(readQ(row[1])).multiply(ONE.add(readQ(row[2]))).divide(Q.of(2n));
                equal(qValue(exposure),row[3],'downstream exposure');
                equal(qValue(exposure),row[4],'downstream uncontrolled');
            }
            return {factor:txt(kind),desired:desired===true,weight:ratio(q),effect:row?.length===5?ratio(readQ(row[3])):null};
        });
        return {at:Number(uint(a[1])),n:x.count,source:hash(enc(saved)),factors:factors.length,
            decoded:hash(enc(list(x.factors))),status:x.status,use,
            estimates:Object.fromEntries(Object.entries(x.estimates).filter(([k])=>x.active.includes(k)).map(([k,v])=>[k,ratio(v)]))};
    });
    if(!points.length)throw Error('no appraisals');
    return {save:p.sha256,points};
}

// Reconstruct passive judgments solely from each witness's observed messages.
// Neither the other holder nor the actual underlying outcome is an input.
function passive(view:Packed){
    const messages=rows(rows(unpack(view))[3]);
    const ids=new Set<string>(),log:V[]=[],probes:string[]=[];
    let good=0,seen=0,updates=0;
    const history=()=>log.length?list([text(SOCIAL),list([...log])]):list([]);
    const mean=()=>log.length?Q.of(BigInt(good),BigInt(log.length)):undefined;
    let pending:V|undefined;
    for(const message of messages){
        const a=rows(message);
        if(tag(message)===SW_PROBE){
            equal(a[4],history(),'past evidence');
            equal(a[3],mean()?qValue(mean()!):list([]),'witness probability');
            probes.push(ratio(mean()));
        }else if(tag(message)===SW_OBS){
            pending=a[1];seen++;
        }else if(tag(message)===SW_UPDATE){
            if(!pending)throw Error('no visible source');
            equal(pending,a[1],'recipient observation');
            const v=rows(pending),ticket=key(list([v[4],v[5]])),outcome=rows(v[6]);
            if(outcome.length&&uint(v[5])&&!ids.has(ticket)){
                ids.add(ticket);log.push(pending);if(outcome[0]===true)good++;
            }
            equal(history(),a[2],'recipient update');
            pending=undefined;updates++;
        }
    }
    expect(seen).toBe(updates);
    return {view:view.sha256,seen,distinct:ids.size,probes,result:ratio(mean())};
}

const arms=[
    ['split-live','mixed-live','denied-live','failed-live','missing-live','hiddenTrue-live','hiddenFalse-live'],
    ['fear','goal','mirror','hub','hearsay','denied','hiddenTrue','hiddenFalse'],
    ['main-cued','changed-cued','ignorance','ownUnknown','ownFalse','denied','hiddenTruth','hiddenTarget','noNewReport'],
    ['goal']
];
const observers=['main','swapped','denied','false','duplicate','missing','silent','both','reverse','hidden'];
const data={path:'observer-history/1',decoder:'social-factors/1',
    trials:{} as Record<string,ReturnType<typeof social>>,views:{} as Record<string,ReturnType<typeof passive>[]>};
it('R6 reconstructs individual judgments from locally available history',async()=>{
    await receipt('R6',['src/test/characterSocialJudgments.test.ts','src/assembled/personInference.ts',
        'src/assembled/personInferenceExecution.ts','src/assembled/socialWitness.ts','src/assembled/social.ts',
        ...arms.map((_,i)=>filename(i+454))],data,async()=>{
        for(const [i,names] of arms.entries()){
            const control=JSON.parse(readFileSync(filename(i+454),'utf8'));
            for(const name of names)data.trials[(i+454)+'/'+name]=social(control[name].terminal,[basic,rich,knowledge,rich][i]);
            if(i===3)for(const name of observers){
                const pair:ReturnType<typeof passive>[]=control[name].views.map(passive);
                expect(pair.map(p=>p.result)).toEqual(control[name].result);
                data.views[name]=pair;
            }
        }
    },r=>{
        expect(Object.keys(r.trials)).toHaveLength(arms.flat().length);
        expect(Object.keys(r.views)).toEqual(observers);
        const series=(name:string)=>r.trials[name].points;
        expect(series('455/fear').map(x=>x.estimates.wrongdoing)).toEqual(['unknown','3/4','3/8','3/28']);
        expect(series('455/mirror')[2].estimates.goal).toBe('1/4');
        expect(series('455/goal')[2].estimates.goal).toBe('3/4');
        const effects=(k:string)=>series(k).flatMap(x=>x.use.filter(a=>a.factor==='goal'&&a.effect!==null).map(a=>a.effect));
        expect(effects('455/goal')).toEqual(['11/160','33/400']);
        expect(effects('457/goal')).toEqual(['11/480','11/1200']);
        expect(series('455/hiddenTrue')).toEqual(series('455/hiddenFalse'));
        expect(series('456/main-cued')).toEqual(series('456/hiddenTarget'));
        expect(r.views.main.map(p=>p.result)).toEqual(['2/3','0/1']);
        expect(r.views.swapped.map(p=>p.result)).toEqual(['0/1','2/3']);
        expect(r.views.duplicate[0].result).toBe('1/2');
        expect(r.views.main).toEqual(r.views.hidden);
        expect(digest(r.views.missing)).not.toBe(digest(r.views.main));
    });
},400000);
