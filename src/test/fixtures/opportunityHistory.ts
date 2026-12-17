// Read the original evidence. No character is advanced by this fixture.
import {expect} from 'vitest';
// @ts-expect-error Native evidence IO.
import {readFileSync} from 'node:fs';
// @ts-expect-error Native evidence IO.
import {inflateRawSync} from 'node:zlib';
import {decodeCognitive,receivingRecord as rec} from '../../assembled/codecs';
import {dataItems,dataField as f,dataUnsigned as uint,dataKey as key} from '../../campaign2/canonicalData';
import {readQ} from '../../campaign2/cognitiveMath';
import {signed,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {read,hash,path} from './researchReceipt';
import {ratio} from './opportunity';

type Point={at:number;events:Record<string,number>;draws:{purpose:[number,string]}[];
    actions:{attempt?:unknown}[]};
type Arm={id:string;arm:number;points:Point[]};
type Packed={length:number;sha256:string;deflateBase64:string};
const rows=(v:V)=>dataItems(v,'list');
function decision(b:Packed){
    const bytes=new Uint8Array(inflateRawSync(Uint8Array.from(atob(b.deflateBase64),c=>c.charCodeAt(0))));
    expect([bytes.length,hash(bytes)]).toEqual([b.length,b.sha256]);
    const d=rows(decodeCognitive(bytes)).filter(v=>key(f(rec(v,409n),2n))===key(signed(4)));
    expect(d.length).toBe(1);
    const result=rec(f(rec(d[0],409n),4n),419n);
    expect(uint(f(result,1n))).toBe(3n);
    const choice=rec(f(result,2n),420n),mode=Number(uint(f(choice,8n)));
    const options=rows(f(choice,2n)).map(o=>rec(o,421n));
    const actions=options.map(o=>key(f(o,1n)));
    const winner=actions.indexOf(key(f(choice,1n)));
    expect(winner).toBeGreaterThanOrEqual(0);
    const odds=options.map(o=>ratio(readQ(f(o,2n))));
    // M541 compares effective odds. A settled preference may carry
    // nonzero theoretical opposition without sampling it.
    const effective=mode===1?actions.map((_,i)=>i===winner?'1/1':'0/1'):odds;
    return {actions,winner,odds,effective,mode,faces:rows(f(choice,9n)).length};
}
export function history(){
    const controls='a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349';
    const a12=read('A12');
    expect(hash(readFileSync(path('CONTROLS')))).toBe(controls);
    expect(hash(readFileSync(path('A12')))).toBe('b75d1c4bc0f2c77dcf54f5d7327692b0e0d8f256d10eb9647728da3aecd26366');
    expect(a12.controlHash).toBe(controls);
    const arms:Arm[]=read('CONTROLS').arms;
    const event=JSON.stringify([1001,'event/deliberation-opportunity']);
    const counts={settled:0,gates:0,noRecord:0,attempts:0,other:0,rolling:0,draws:0,faces:0};
    for(const {points} of arms)for(const p of points){
        counts.settled++;
        const n=p.events[event]??0;
        expect(n).toBeLessThanOrEqual(1);
        expect(p.actions.length).toBeLessThanOrEqual(n);
        if(!n){expect(p.draws).toHaveLength(0);continue;}
        counts.gates++;
        if(!p.actions.length)counts.noRecord++;
        else if(p.actions[0].attempt)counts.attempts++;
        else counts.other++;
        if(p.draws.length)counts.rolling++;
        counts.draws+=p.draws.length;
        counts.faces+=p.draws.filter(d=>d.purpose[1]==='purpose/task-reason-face').length;
    }
    const identity=arms.filter(a=>a.id==='identity').map(a=>{
        const b:Arm=a12.arms.find((x:Arm)=>x.id===a.id&&x.arm===a.arm);
        const view=(arm:Arm)=>arm.points.filter(p=>p.events[event]).map(p=>
            ({at:p.at,actions:p.actions,draws:p.draws.length}));
        const full=view(a),ablated=view(b);
        expect(full.map(p=>[p.at,p.actions])).toEqual(ablated.map(p=>[p.at,p.actions]));
        return {arm:a.arm,at:full.map(p=>p.at),full:full.map(p=>p.draws),ablated:ablated.map(p=>p.draws)};
    });
    const source=readFileSync('docs/planning/ASSEMBLED_CHARACTER_M541_EVIDENCE.json','utf8');
    const archived=JSON.parse(source);
    const cohorts=Array.from({length:8},(_,seed)=>{
        const [a,b]=['full','partial'].map(k=>archived['cohort-'+seed+'-'+k]);
        expect(a.known&&b.known&&a.pass&&b.pass).toBe(true);
        expect([a.before.sha256,a.acquired.sha256]).toEqual([b.before.sha256,b.acquired.sha256]);
        const {actions,...full}=decision(a.decisions),{actions:other,...partial}=decision(b.decisions);
        expect(actions).toEqual(other);
        const changed=full.effective.some((x,i)=>x!==partial.effective[i]);
        expect(changed).toBe(archived.beliefCause.pairs[seed].different);
        if(changed)expect(a.mean).not.toEqual(b.mean);
        return {seed,mean:[a.mean,b.mean],full,partial,changed};
    });
    return {counts,identity,cohorts};
}
