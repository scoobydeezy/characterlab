import {dataItems,dataKey as key} from '../../campaign2/canonicalData';
import {list,text,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {HABIT,INFORMED_REWARD,informedExpectation,OBSERVED_OBS} from '../../assembled/habit';
import {EXTENDED_TIME_LIMIT} from '../../assembled/timeDomain';
import type {Packet} from './minimumState';

type Word=Packet[number];
type Entry=Extract<Word,{path:unknown}>;
type Archive={kind:'informed';path:Entry['path'];observations:readonly V[];practiceAt?:number};
export type Reduced=readonly (Word|Archive)[];
const rows=(v:V)=>dataItems(v,'list');
const tag=(v:V,t:string)=>typeof v==='object'&&v.kind==='list'&&typeof v.items[0]==='object'
    &&v.items[0].kind==='text'&&v.items[0].value===t;
function subject(w:Entry){
    const s=w.path.selectors[0];
    return w.path.fieldId===1n&&w.path.selectors.length===1&&s.kind==='mapKey'?key(s.key):undefined;
}
function acted(xs:readonly V[]){
    return xs.filter(x=>rows(x)[4]===true&&rows(rows(x)[3]).length===1);
}
const journal=(h:V[])=>list([text(HABIT),list(h)]);
export function encodeArchive(packet:Packet){
    const index=new Map<string,number>(),skip=new Set<number>(),replace=new Map<number,Archive>();
    const cost={before:packet.length,after:packet.length,probes:0,pairs:0,ledgers:0,exceptions:0,
        samples:0,practices:0,standalone:0,checked:0};
    for(const [i,w] of packet.entries()){
        if('path' in w&&w.path.rootStateTypeId===821n){
            const k=subject(w);
            if(k!==undefined)index.set(k,i);
        }
    }
    for(const [i,w] of packet.entries()){
        if(!('path' in w)||w.path.rootStateTypeId!==823n)continue;
        cost.probes++;
        const k=subject(w);
        if(k===undefined||!tag(w.value,INFORMED_REWARD)){cost.exceptions++;continue;}
        const xs=rows(rows(w.value)[6]);
        if(!xs.length||!xs.every(x=>tag(x,OBSERVED_OBS))){cost.exceptions++;continue;}
        // This adapter only sees validated packets. Recheck equality, including
        // support IDs, order and all the fields used by later learning.
        cost.checked+=xs.length;
        if(key(informedExpectation(xs,EXTENDED_TIME_LIMIT))!==key(w.value)){cost.exceptions++;continue;}
        const practiceAt=index.get(k),h=acted(xs);
        if(practiceAt!==undefined){
            const p=packet[practiceAt] as Entry;
            if(!h.length||key(journal(h))!==key(p.value)){cost.exceptions++;continue;}
            skip.add(practiceAt);
            cost.pairs++;
            cost.practices+=h.length;
        }else if(h.length){cost.exceptions++;continue;}
        cost.samples+=xs.length;
        cost.ledgers++;
        replace.set(i,{kind:'informed',path:w.path,observations:xs,practiceAt});
    }
    const out:(Word|Archive)[]=[];
    for(const [i,w] of packet.entries())if(!skip.has(i))out.push(replace.get(i)??w);
    cost.after=out.length;
    cost.standalone=index.size-skip.size;
    return {packet:out,cost};
}
export function decodeArchive(packet:Reduced){
    const out:Word[]=[],insert:{at:number;entry:Entry}[]=[];
    let visits=0,means=0,practices=0;
    for(const w of packet){
        if(!('kind' in w)||w.kind!=='informed'){out.push(w);continue;}
        const xs=w.observations;
        visits+=xs.length;
        means++;
        out.push({path:w.path,value:informedExpectation(xs,EXTENDED_TIME_LIMIT)});
        if(w.practiceAt!==undefined){
            const h=acted(xs);
            visits+=xs.length;practices+=h.length;
            insert.push({at:w.practiceAt,entry:{path:{...w.path,rootStateTypeId:821n},value:journal(h)}});
        }
    }
    for(const {at,entry} of insert.sort((x,y)=>x.at-y.at)){
        if(!Number.isInteger(at)||at<0||at>out.length)throw Error('R7 practice position');
        out.splice(at,0,entry);
    }
    return {packet:out,visits,means,practices};
}
