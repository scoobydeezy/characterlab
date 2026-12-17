// R14. Evidence-only reader. Join the actual attempt to its plan,
// decision and frozen expression before interpreting any world outcome.
import {expect} from 'vitest';
// @ts-expect-error Native evidence IO.
import {readFileSync} from 'node:fs';
// @ts-expect-error Native evidence IO.
import {inflateSync,inflateRawSync} from 'node:zlib';
import {ACTION_BODY,ACTION_BODY_RECEIPT} from '../../assembled/actionBody';
import {decodeCognitive,receivingRecord as rec} from '../../assembled/codecs';
import {chosenData} from '../../assembled/choice';
import {dataItems,dataField as f,dataKey as key,dataUnsigned as uint,dataText} from '../../campaign2/canonicalData';
import {canonicalEncode as enc,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {hash,path,pin,read} from './researchReceipt';

export const files=['519_ROUTE','539'].map(i=>'docs/planning/ASSEMBLED_CHARACTER_M'+i+'_EVIDENCE.json');
const rows=(v:V)=>dataItems(v,'list');
function records(os:V[],schema:bigint){
    return os.filter(v=>typeof v==='object'&&v.kind==='record'&&v.schema.typeId===schema);
}
function labelled(os:V[],name:string){
    return os.filter(v=>typeof v==='object'&&v.kind==='list'&&v.items.length&&
        typeof v.items[0]==='object'&&v.items[0].kind==='text'&&v.items[0].value===name).map(rows);
}
const h=(v:V)=>hash(enc(v));
function unpack(data:string,length:number,sha:string,raw=false){
    const bytes=new Uint8Array((raw?inflateRawSync:inflateSync)(Uint8Array.from(atob(data),c=>c.charCodeAt(0))));
    expect([bytes.length,hash(bytes)]).toEqual([length,sha]);
    return decodeCognitive(bytes);
}
function chain(os:V[]){
    const effects=labelled(os,ACTION_BODY),delivered=labelled(os,ACTION_BODY_RECEIPT);
    const attempts=records(os,433n).map(v=>{
        const world=rec(v,433n),attempt=rec(f(world,2n),432n),plan=rec(f(attempt,2n),431n);
        const intent=rec(f(plan,2n),425n),decision=rec(f(intent,2n),409n);
        const chosen=rec(f(chosenData(decision),1n),395n),action=f(chosen,2n),at=f(decision,2n);
        if(typeof at==='boolean'||at.kind!=='signed')throw Error('decision time');
        for(const record of [decision,intent,plan,attempt]){
            expect(records(os,record.schema.typeId).filter(x=>key(x)===key(record))).toHaveLength(1);
        }
        const expression=records(os,426n).filter(x=>key(f(rec(x,426n),2n))===key(intent));
        expect(expression).toHaveLength(1);
        const [effect,...rest]=effects.filter(x=>key(x[1])===key(f(world,1n)));
        expect(rest).toHaveLength(0);
        expect([key(effect[2]),key(effect[3])]).toEqual([key(f(attempt,1n)),key(action)]);
        const deliveries=delivered.filter(x=>key(x[1])===key(f(world,1n))).length;
        return {at:Number(at.value),action:h(action),choice:h(decision),expression:h(expression[0]),intent:h(intent),
            plan:h(plan),attempt:h(attempt),requested:Number(uint(f(plan,3n))),protocol:Number(uint(f(world,3n))),
            status:dataText(effect[5]),deliveries};
    });
    expect(new Set(attempts.map(t=>t.intent)).size).toBe(attempts.length);
    return attempts;
}
type Row={at:number;goal:number;route:number;success:boolean;destination:boolean;feedback:boolean[];criterion:boolean[]};
type Action={status:string;attempt:{requested:number;completed:number}|null};
export function nativeAuthority(){
    expect(files.map(pin)).toEqual(['1b188e8273572dd3443f64a4bc09ea450733d620a45eb24033ab45de03278cfc',
        '8a6f85a3427b5675710ef1c9d15ae03db6c82dd81f5844ae5ba8b4cb8f17cafc']);
    expect(hash(readFileSync(path('CONTROLS')))).toBe('a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349');
    const controls=read('CONTROLS').arms as {points:{actions:Action[]}[]}[];
    expect(controls).toHaveLength(30);
    const counts:Record<string,number>={};
    for(const a of controls.flatMap(a=>a.points.flatMap(p=>p.actions))){
        const id=[a.status,a.attempt?.requested??0,a.attempt?.completed??0].join('/');
        counts[id]=(counts[id]??0)+1;
    }
    const [route,loss]=files.map(name=>JSON.parse(readFileSync(name,'utf8')));
    const ids=new Map<number,string>();
    const cases=['main','noOutcome','hiddenSuccess','expiry','denied','noDisplay','duplicate','noAdoption'].map(name=>{
        const entry=route[name],pack=entry.outputs;
        expect(entry.noDraws).toBe(true);
        const attempts=chain([...rows(unpack(pack.deflate,pack.bytes,pack.hash))]);
        const ticks:Row[]=entry.rows.map(({row,expected}:{row:Row;expected:Row})=>{
            expect(row).toEqual(expected);
            const here=attempts.filter(t=>t.at===row.at);
            expect(here).toHaveLength(row.route?1:0);
            if(row.route){
                const a=here[0];
                expect(a.status==='Applied').toBe(row.success);
                if(!ids.has(row.route))ids.set(row.route,a.action);
                expect(a.action).toBe(ids.get(row.route));
            }
            return row;
        });
        expect(ticks.filter(t=>t.route)).toHaveLength(attempts.length);
        return {name,ticks,attempts};
    });
    expect(new Set(ids.values()).size).toBe(2);
    expect(route.privacy).toMatchObject({deniedAbsentFullState:true,deniedAbsentPermittedOutputs:true,
        hiddenSuccessProtectedState:true,hiddenSuccessPermittedOutputs:true});
    const delayed=[0,1].map(i=>{
        const record=loss['finalOpportunity opportunity loss blocks queue creation but not a prior committed delayed receipt-'+i];
        expect(record.passed).toBe(true);
        const p=record.terminal,save=rec(unpack(p.deflateBase64,p.length,p.sha256,true),132n);
        const actions=chain([...rows(f(save,12n))]).filter(t=>t.at===10);
        expect(actions).toHaveLength(1);
        return actions[0];
    });
    const [{status:s,deliveries:d,...a},{status:t,deliveries:e,...b}]=delayed;
    expect([s,d,t,e]).toEqual(['Queued',1,'Blocked',0]);
    expect(a).toEqual(b);
    return {counts,cases,delayed};
}
