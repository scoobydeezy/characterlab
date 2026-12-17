import {expect,it} from 'vitest';
import {receipt,digest} from './fixtures/researchReceipt';
import {rewards} from './fixtures/personalOffer';
import {sightings,samples,queries,replay,indexed,decoder} from './fixtures/unusualSightings';

type Answer=ReturnType<typeof sightings>;
type Report={methods:string[];offers?:ReturnType<typeof rewards>;examples:Record<string,Answer['decoded']>;
    walks:{name:string;result:string;scan:Answer['cost'];direct:Answer['cost'];split:number}[]};
const data:Report={methods:[replay,indexed,decoder],examples:{},walks:[]};
function verify(r:Report){
    expect(r.methods).toEqual([replay,indexed,decoder]);
    expect(r.offers).toHaveLength(64);
    const offers=r.offers!.filter(a=>a.known&&a.visible&&a.performed&&!a.correction);
    expect(offers.map(a=>a.signal)).toEqual([null,'1/1000','1/5','4/5']);
    expect(r.offers!.filter(a=>!a.visible||!a.known).every(a=>a.signal===null)).toBe(true);
    expect(r.walks.map(w=>w.name)).toEqual(queries().map(([name])=>name));
    const e=r.examples;
    for(const [name,x] of Object.entries(e)){
        expect(digest(x)).toBe(r.walks.find(w=>w.name===name)?.result);
    }
    expect(e.street.rows.map(x=>x.tail.length)).toEqual([3,1,0,0]);
    expect(e.street.first).toBe(3);
    expect(e.park.rows.map(x=>x.tail.length)).toEqual([4,4,4,2]);
    for(const x of [e.park,e.repeat,e.spread,e.masked,e.forgotten,e.familiar,e.variable,e.seenBefore])
        expect(x.first).toBeNull();
    expect(e.repeat.rows.map(x=>x.count)).toEqual([1,1,1,1]);
    expect(e.forgotten.rows.every(x=>x.unusual===null)).toBe(true);
    expect(e.familiar.rows[3].tail).toEqual([4]);
    expect(e.steady.first).toBe(3);
    expect(e.newBird.first).toBe(3);
    expect(e.newBird.rows[1].count).toBe(e.seenBefore.rows[1].count);
    expect(e.masked.rows[3].support).toEqual([['a',1],['d',4]]);
}
it('R15 personal relevance and pattern surprise',async()=>{
    await receipt('R15',['src/test/characterDisruption.test.ts','src/test/fixtures/personalOffer.ts',
        'src/test/fixtures/unusualSightings.ts','src/assembled/habit.ts','src/assembled/actionReward.ts',
        'src/assembled/rewardExperience.ts','src/test/characterSharedPractice.test.ts'],data,async()=>{
        data.offers=rewards();
        for(const [name,x] of queries()){
            const scan=sightings(replay,x),direct=sightings(indexed,x),split=Math.min(3,x.seen.length-1);
            if(Object.hasOwn(samples,name))data.examples[name]=scan.decoded;
            data.walks.push({name,result:digest(scan.decoded),scan:scan.cost,direct:direct.cost,split});
            expect(direct.decoded).toEqual(scan.decoded);
            expect(sightings(indexed,x,split).decoded).toEqual(scan.decoded);
        }
        expect(sightings(indexed,samples.street)).toEqual(sightings(indexed,samples.street));
        // A masked slot carries no identity. Forgetting a walk removes its
        // evidence from later comparisons without rewriting its old result.
        const {street,familiar}=samples;
        const prior=sightings(indexed,street);
        expect(sightings(indexed,{...familiar,past:familiar.past.slice(0,-1)})).toEqual(prior);
        expect(prior.decoded).toEqual(data.examples.street);
        verify(data);
    },verify);
},600000);
