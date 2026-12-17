import {it,expect} from 'vitest';
import {receipt} from './fixtures/researchReceipt';
import {sparse,social} from './fixtures/sparseSocial';
import {appendRelationship,relationshipHistory,relationshipDetailSource,REL} from '../assembled/relationship';
import {personHistory,personConfidence,personUpdate,SOCIAL} from '../assembled/social';
import {dataItems,dataKey as key} from '../campaign2/canonicalData';
import {list,signed,text,typedIdentifier,unsigned as u,type CanonicalValue as V} from '../substrate/canonicalEncoding';

const observer=text('holder'),target=text('recognized'),opt=(x?:V)=>list(x===undefined?[]:[x]);
const fields=(v:V)=>dataItems(v,'list');
const cue=list([text('cue'),u(9),observer,target,signed(9),opt(false),opt(true),opt(u(1))]);
type View={own?:V;person?:V};
type Side=keyof View;
type Event={id:V;at:V;own?:readonly V[];person?:readonly V[]};
type Pair={who:V;whom:V;events:Event[]};
const empty=():Pair=>({who:observer,whom:target,events:[]});
const wrap=(side:Side,rows:readonly V[])=>rows.length?list([text(side==='own'?REL:SOCIAL),list(rows)]):undefined;
function decode(pair:Pair,side:Side){
    return wrap(side,pair.events.flatMap(e=>e[side]?[list([e.id,pair.who,pair.whom,e.at,...e[side]])]:[]));
}
// Only already admitted private observations enter this representation.
// The union has one append order. A second facet may join only at birth.
function append(pair:Pair,views:View){
    let row:Event|undefined;
    for(const side of ['own','person'] as const){
        const v=views[side];if(!v)continue;
        const a=fields(v);
        if(key(a[1])!==key(pair.who)||key(a[2])!==key(pair.whom))throw Error('direction');
        if(row&&(key(a[0])!==key(row.id)||key(a[3])!==key(row.at)))throw Error('occurrence');
        if(pair.events.some(e=>key(e.id)===key(a[0])))throw Error('duplicate');
        row??={id:a[0],at:a[3]};
        row[side]=a.slice(4);
    }
    if(row)pair.events.push(row);
}
function remove(pair:Pair,side:Side,id:V){
    for(const e of pair.events)if(key(e.id)===key(id))delete e[side];
    pair.events=pair.events.filter(e=>e.own||e.person);
}
function encounter(i:number,at:number,receipt:number,participant=true,visible=true){
    const yes=opt(true),no=opt(false),none=opt(),first=i===1;
    const incident=list([true,true,true,true,true,opt(u(1)),first?none:yes,yes,first?yes:none,
        first?none:yes,yes,yes,no,true]);
    const detail=relationshipDetailSource(list([u(0),true,false,u(1),true,first,true,first,true,incident,
        list([u(0),u(0),u(first?2:0),u(first?0:2),true,true])]),true,true);
    const header=[typedIdentifier(1115,u(i)),observer,target,signed(at)];
    return {own:list([...header,visible,visible&&participant,u(visible?1:0),visible?list([u(1),true,true,true]):none,visible?detail.own:none]),
        person:list([...header,u(1),u(visible?receipt:0),visible?opt(i!==5):none,visible?yes:none,
            visible?opt(u(first?2:0)):none,list([none,none,none]),visible?detail.person:none])};
}
function canonical(v?:V){return v===undefined?'absent':key(v);}
function judge(pair:Pair,full:View){
    const own=decode(pair,'own'),person=decode(pair,'person');
    expect(canonical(own)).toBe(canonical(full.own));
    expect(canonical(person)).toBe(canonical(full.person));
    expect(personConfidence(person)).toEqual(personConfidence(full.person));
    const app=sparse(relationshipHistory(own),personHistory(person),cue);
    expect(app.value).toEqual(social(relationshipHistory(full.own),personHistory(full.person),cue));
    const a=relationshipHistory(own).length,b=personHistory(person).length;
    const q=app.value.incident.values.betrayal;
    return {a,b,events:pair.events.length,betrayal:q===undefined?'unknown':String(q.numerator),
        support:personHistory(person).filter(v=>fields(fields(v)[6]).length).length,
        fullFields:9*a+11*b,packedFields:2+3*pair.events.length+5*a+7*b};
}
function learn(pair:Pair,full:View,e:Required<View>){
    const own=decode(pair,'own'),person=decode(pair,'person');
    append(pair,{own:appendRelationship(own,e.own)!==own?e.own:undefined,
        person:personUpdate(person,e.person)!==person?e.person:undefined});
    full.own=appendRelationship(full.own,e.own);
    full.person=personUpdate(full.person,e.person);
    return judge(pair,full);
}
it('R29 private encounter union with independent retention',async()=>{
    const data={path:'encounter-union/1',prefix:[] as ReturnType<typeof judge>[],branches:[] as ReturnType<typeof judge>[],
        continuations:[] as ReturnType<typeof judge>[],rejects:0};
    await receipt('R29',['src/test/characterR29.test.ts','src/test/fixtures/sparseSocial.ts','src/assembled/social.ts',
        'src/assembled/relationship.ts','src/assembled/relationshipExecution.ts','src/assembled/socialExecution.ts'],data,async()=>{
        const p=empty(),full:View={};
        const stream=[encounter(1,1,1),encounter(2,2,2),encounter(3,2,2),encounter(4,3,3,false),encounter(5,4,4,true,false)];
        for(const e of stream)data.prefix.push(learn(p,full,e));
        // Remove any subset of the six admitted facets, then challenge
        // receipt admission and belief using the same later disclosure.
        const initial=p.events.flatMap(e=>(['own','person'] as const).filter(side=>e[side]).map(side=>({side,id:e.id})));
        expect(initial.length).toBe(6);
        for(let mask=0;mask<2**initial.length;mask++){
            const copy=structuredClone(p),ref={...full};
            initial.forEach(({side,id},i)=>{
                if(mask&(1<<i)){
                    remove(copy,side,id);
                    const rows=side==='own'?relationshipHistory(ref.own):personHistory(ref.person);
                    ref[side]=wrap(side,rows.filter(v=>key(fields(v)[0])!==key(id)));
                }
            });
            data.branches.push(judge(copy,ref));
            data.continuations.push(learn(copy,ref,encounter(5,5,2)));
        }
        const first=stream[0],bad=[...fields(first.person)];bad[1]=target;
        for(const [pair,v] of [[empty(),{person:list(bad)}],[empty(),{own:first.own,person:stream[1].person}],
            [p,first]] as [Pair,View][]){expect(()=>append(pair,v)).toThrow(/direction|occurrence|duplicate/);data.rejects++;}
    },x=>{
        expect(x.prefix.map(k=>k.events)).toEqual([1,2,3,4,4]);
        expect(x.prefix[1].betrayal).toBe('1');
        expect(x.branches).toHaveLength(64);
        expect(x.continuations).toHaveLength(64);
        expect(x.rejects).toBe(3);
    });
},90000);
