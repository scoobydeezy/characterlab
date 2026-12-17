// R32. A dictionary describes possible records. Only an exact, admitted
// path/value pair can set a bit. Positions belong to the order-sensitive
// reference decoder, and are charged separately from the mask.
import {dataItems,dataKey as key,dataUnsigned as uint,dataText} from '../../campaign2/canonicalData';
import {statePathValue,type AuthoritativeState,type StatePath} from '../../substrate/state';
import {list,text,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {readQ,qValue,ZERO} from '../../campaign2/cognitiveMath';
import {ExactRational as Q} from '../../substrate/exactMath';
import {FORMATION,formDisposition} from '../../assembled/formation';
import {REL} from '../../assembled/relationship';
import {SOCIAL} from '../../assembled/social';
import type {Reduced} from './diversePacket';

type Leaf=ReturnType<AuthoritativeState['entries']>[number];
type Group='seeds'|'goals';
type Mask={kind:Group;bits:bigint;positions:number[]};
type Event={id:V;at:V;own?:readonly V[];person?:readonly V[]};
type Union={kind:'union';path:StatePath;other:number;events:Event[]};
type Standing={kind:'standing';path:StatePath;facts:V[][]};
type Word=Reduced[number]|Mask|Union|Standing;
const xs=(v:V)=>dataItems(v,'list');
const tag=(v:V,s:string)=>typeof v==='object'&&v.kind==='list'&&typeof v.items[0]==='object'&&
    v.items[0].kind==='text'&&dataText(v.items[0])===s;
const group=(x:Leaf):Group|undefined=>{
    const {rootStateTypeId:r,fieldId:f}=x.path;
    if(r===373n&&(f===1n||f===2n))return 'goals';
    if((r===243n&&(f===1n||f===2n))||(r===268n&&f===1n))return 'seeds';
};
const slot=(e:Leaf)=>key(list([statePathValue(e.path),e.value]));
const pair=(p:StatePath)=>{
    const s=p.selectors[0];
    return p.fieldId===1n&&p.selectors.length===1&&s.kind==='mapKey'?s.key:undefined;
};
function unpackPair(w:Union){
    const names=xs(pair(w.path)!);
    function project(facet:'own'|'person',name:string){
        return list([text(name),list(w.events.flatMap(e=>e[facet]?[list([e.id,...names,e.at,...e[facet]])]:[]))]);
    }
    return {person:{path:w.path,value:project('person',SOCIAL)},
        own:{path:{...w.path,rootStateTypeId:848n},value:project('own',REL)}};
}
function joint(person:Leaf,own:Leaf,other:number){
    if(!tag(person.value,SOCIAL)||!tag(own.value,REL))return;
    const groups=new Map<string,Event>();
    let fields=0,shared=0;
    for(const side of ['person','own'] as const){
        const records=xs(xs(side==='person'?person.value:own.value)[1]);
        for(const v of records){
            const a=xs(v),k=key(a[0]),prev=groups.get(k);
            if(prev?.[side]||typeof a[3]==='boolean'||a[3].kind!=='signed')return;
            if(prev)shared++;
            const row=prev??{id:a[0],at:a[3]};
            row[side]=a.slice(4);
            fields+=a.length;
            groups.set(k,row);
        }
    }
    if(!shared)return;
    const time=(x:Event)=>(x.at as {value:bigint}).value;
    const events=[...groups.values()].sort((a,b)=>time(a)<time(b)?-1:time(a)>time(b)?1:0);
    const result:Union={kind:'union',path:person.path,other,events};
    const check=unpackPair(result);
    if(key(check.own.value)!==key(own.value)||key(check.person.value)!==key(person.value))return;
    // Two directional keys, one position, occurrence, time, membership and tails.
    const after=3+events.reduce((n,e)=>n+3+(e.person?.length??0)+(e.own?.length??0),0);
    if(after>=fields)return;
    return {result,shared,fields,after};
}
function rebuild(w:Standing,rate:Q):Leaf{
    let p=ZERO;
    const rows=w.facts.map(a=>{
        const step=formDisposition(p,readQ(a[2]),Number(uint(a[3])),rate);
        p=step.after;
        return list([...a,qValue(step.gain),qValue(step.delta)]);
    });
    return {path:w.path,value:list([text(FORMATION),list(rows),qValue(p)])};
}
export function dictionary(samples:readonly Leaf[]){
    const tables={goals:[] as Leaf[],seeds:[] as Leaf[]};
    const index=new Map<string,number>();
    for(const e of samples){
        const g=group(e);
        if(!g||index.has(slot(e)))continue;
        if(tables[g].length>=64)continue;
        index.set(slot(e),tables[g].length);
        tables[g].push(e);
    }
    function pack(packet:Reduced,rate:Q){
        const cost={before:packet.length,after:0,seeds:0,goals:0,positions:0,masks:0,exceptions:0,
            pairs:0,shared:0,socialFields:0,unionFields:0,unpaired:0,facts:0,standing:0,checked:0};
        const masks:Record<Group,Mask>={seeds:{kind:'seeds',bits:0n,positions:[]},goals:{kind:'goals',bits:0n,positions:[]}};
        const slots={goals:new Map<number,number>(),seeds:new Map<number,number>()};
        const people=new Map<string,number>(),own=new Map<string,number>();
        const changes=new Map<number,Word|null>();
        for(const [i,e] of packet.entries()){
            if('kind' in e)continue;
            const g=group(e);
            if(g){
                const bit=index.get(slot(e));
                if(bit===undefined){cost.exceptions++;continue;}
                slots[g].set(bit,i);
                continue;
            }
            const root=e.path.rootStateTypeId;
            if(root===810n||root===848n){
                const p=pair(e.path);
                if(p!==undefined)(root===810n?people:own).set(key(p),i);
            }
            if(root===1503n&&tag(e.value,FORMATION)){
                const facts=xs(xs(e.value)[1]).map(v=>xs(v).slice(0,4));
                const w:Standing={kind:'standing',path:e.path,facts};
                if(key(rebuild(w,rate).value)!==key(e.value))continue;
                changes.set(i,w);cost.facts+=facts.length;cost.standing++;
            }
        }
        for(const [k,i] of people){
            const j=own.get(k);
            if(j===undefined)continue;
            cost.checked++;
            const m=joint(packet[i] as Leaf,packet[j] as Leaf,j);
            if(!m)continue;
            changes.set(i,m.result);changes.set(j,null);
            cost.pairs++;cost.shared+=m.shared;cost.socialFields+=m.fields;cost.unionFields+=m.after;
            cost.positions++;
        }
        cost.unpaired=people.size+own.size-2*cost.pairs;
        const out:Word[]=[];
        for(const g of ['seeds','goals'] as const){
            if(slots[g].size<2)continue;
            const mask=masks[g];
            for(const [bit,pos] of [...slots[g]].sort(([a],[b])=>a-b)){
                changes.set(pos,null);mask.bits|=1n<<BigInt(bit);mask.positions.push(pos);
                cost[g]++;cost.positions++;
            }
            out.push(mask);cost.masks++;
        }
        for(const [i,e] of packet.entries()){
            const w=changes.has(i)?changes.get(i):e;
            if(w)out.push(w);
        }
        cost.after=out.length;
        return {packet:out,cost};
    }
    function expand(packet:readonly Word[],rate:Q):Reduced{
        const entries:Reduced[number][]=[],insert=new Map<number,Leaf>();
        for(const w of packet){
            if(!('kind' in w)){entries.push(w);continue;}
            switch(w.kind){
                case 'seeds': case 'goals':{
                    let n=0;
                    tables[w.kind].forEach((e,i)=>{
                        if(w.bits&(1n<<BigInt(i)))insert.set(w.positions[n++],e);
                    });
                    if(n!==w.positions.length)throw Error('R32 invalid private mask');
                    break;
                }
                case 'union':{
                    const p=unpackPair(w);
                    entries.push(p.person);insert.set(w.other,p.own);break;
                }
                case 'standing':entries.push(rebuild(w,rate));break;
                default:entries.push(w);
            }
        }
        for(const [at,row] of [...insert].sort(([a],[b])=>a-b)){
            if(!Number.isInteger(at)||at<0||at>entries.length)throw Error('R32 invalid order');
            entries.splice(at,0,row);
        }
        return entries;
    }
    return {pack,expand,slots:{seeds:tables.seeds.length,goals:tables.goals.length}};
}
export type Codebook=ReturnType<typeof dictionary>;
