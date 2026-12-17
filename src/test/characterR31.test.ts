import {it,expect} from 'vitest';
import {hash,read,receipt} from './fixtures/researchReceipt';
import {loadBreadthArm,readBreadthManifest} from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import {cognitiveRecord as r,decodeCognitive,receivingRecord as rec} from '../assembled/codecs';
import {AuthoritativeState,restoreAuthoritativeState,statePathValue,type StatePath} from '../substrate/state';
import {taskDeadlineValue} from '../assembled/taskSettlement';
import {PRIORITY_ADOPTION,factoredPriority,importanceValue} from '../assembled/priority';
import {dataField as f,dataKey as key} from '../campaign2/canonicalData';
import {list,signed,text,rational,unsigned as u,typedIdentifier as id,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {ExactRational as Q} from '../substrate/exactMath';
// @ts-expect-error Stored state snapshots only.
import {inflateSync} from 'node:zlib';

type Leaf={path:StatePath;value:V};
const address=(p:StatePath)=>key(statePathValue(p));
const base=(e:Leaf)=>e.path.rootStateTypeId===373n&&[1n,2n].includes(e.path.fieldId);
const importance=(e:Leaf)=>e.path.rootStateTypeId===373n&&e.path.fieldId===3n;
const same=(a?:V,b?:V)=>a===undefined?b===undefined:b!==undefined&&key(a)===key(b);
const signature=(leaves:readonly Leaf[])=>hash(key(new AuthoritativeState(leaves).canonicalValue()));
// One immutable pair of defaults for each exact task key. Presence of
// each complete pair is private. Incomplete pairs are always literal.
function roster(seed:Leaf[]){
    const entries=[...new Map(seed.map(e=>[address(e.path),e])).values()];
    const defaults=entries.filter(e=>e.path.fieldId===1n).map(s=>[s,
        entries.find(e=>address(e.path)===address({...s.path,fieldId:2n}))!]);
    function pack(leaves:readonly Leaf[]){
        const rest=new Map(leaves.map(e=>[address(e.path),e]));
        let present=0n;
        defaults.forEach((pair,i)=>{
            if(!pair.every(e=>rest.has(address(e.path))))return;
            present|=1n<<BigInt(i);
            for(const e of pair){
                const k=address(e.path);
                if(same(e.value,rest.get(k)!.value))rest.delete(k);
            }
        });
        return {present,rest:[...rest.values()]};
    }
    function decode({present,rest}:ReturnType<typeof pack>){
        const rows=new Map<string,Leaf>();
        defaults.forEach((pair,i)=>{
            if(present&(1n<<BigInt(i)))for(const e of pair)rows.set(address(e.path),e);
        });
        for(const e of rest)rows.set(address(e.path),e);
        return [...rows.values()];
    }
    return {defaults,pack,decode};
}
function census(){
    const c={points:0,rows:0,maxExceptions:0,importance:0};
    for(const arm of read('CONTROLS').arms){
        let edits=0;
        for(const p of arm.points){
            c.points++;
            for(const k of ['373/1','373/2']){
                expect(p.fields[k]).toBe(3);
                c.rows+=p.fields[k];edits+=p.mutations[k]??0;
            }
            c.maxExceptions+=Math.min(6,edits);
            c.importance+=p.fields['373/3']??0;
        }
    }
    return c;
}
it('R31 sparse task status with live priority',async()=>{
    const data={path:'task-roster/1',census:census(),states:[] as {source:string;hash:string;mask:string;before:number;exceptions:number;importance:number}[],
        probes:[] as {mask:string;exceptions:number;deadline:boolean;pressure:string[]}[]};
    await receipt('R31',['src/test/characterR31.test.ts','src/assembled/priority.ts','src/assembled/taskSettlement.ts',
        'src/assembled/commitment.ts'],data,async()=>{
        const m=readBreadthManifest(manifest),states=[];
        for(const c of m.cases)for(const arm of [0,1]){
            const {input}=await loadBreadthArm(m,c,arm);
            states.push({source:c.id+'/'+arm,state:restoreAuthoritativeState(decodeCognitive(input.initialState))});
        }
        const selected=roster(states.flatMap(s=>s.state.entries().filter(base)));
        expect(selected.defaults.length).toBe(3);
        for(const [i,t] of read('S6').runs.entries())for(const p of t.points){
            const bytes=new Uint8Array(inflateSync(Uint8Array.from(atob(p.save),c=>c.charCodeAt(0))));
            states.push({source:'S6/'+i+'/'+p.at,state:restoreAuthoritativeState(f(rec(decodeCognitive(bytes),132n),5n))});
        }
        for(const {source,state} of states){
            const original=state.entries(),packed=selected.pack(original),decoded=selected.decode(packed);
            const h=signature(decoded);expect(h).toBe(signature(original));
            data.states.push({source,hash:h,mask:String(packed.present),before:original.filter(base).length,
                exceptions:packed.rest.filter(base).length,importance:packed.rest.filter(importance).length});
        }
        const [status,instruction]=selected.defaults[0];
        const adopted={path:{...status.path,fieldId:3n},value:list([text(PRIORITY_ADOPTION),rational(1,2),id(1164,u(7)),u(4)])};
        const changed={...instruction,value:r(390,[id(1027,text('test/revised'))])};
        const cancelled={...status,value:r(372,[u(4),signed(5),u(9)],2)};
        const timedOut={...status,value:taskDeadlineValue(status.value)!};
        for(const rows of [[],[status],[status,instruction],[status,instruction,adopted],[status,changed,adopted],
            [cancelled,changed,adopted],[timedOut,instruction]]){
            const p=selected.pack(rows),decoded=selected.decode(p);
            expect(signature(decoded)).toBe(signature(rows));
            const deadline=(entries:Leaf[])=>taskDeadlineValue(entries.find(e=>e.path.fieldId===1n)?.value);
            expect(same(deadline(rows),deadline(decoded))).toBe(true);
            const pressure=(entries:Leaf[])=>{
                const evidence=entries.find(importance),value=evidence&&importanceValue(evidence.value).I;
                return [undefined,Q.of(0n),Q.of(1n)].map(urgency=>{
                    const result=factoredPriority(value,urgency);return result.numerator+'/'+result.denominator;
                });
            };
            expect(pressure(decoded)).toEqual(pressure(rows));
            data.probes.push({mask:String(p.present),exceptions:p.rest.filter(base).length,
                deadline:!!deadline(decoded),pressure:pressure(decoded)});
        }
        expect(data.probes.map(t=>t.deadline)).toEqual([false,true,true,true,true,false,false]);
    },out=>{
        expect(out.states).toHaveLength(42);
        expect(out.states.slice(0,30).every(t=>!t.exceptions)).toBe(true);
        expect(out.probes[3].pressure).toEqual(['0/1','1/4','1/2']);
        expect(out.census).toEqual(data.census);
    });
},90000);
