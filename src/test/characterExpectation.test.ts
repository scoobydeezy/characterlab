import {expect,it} from 'vitest';
// @ts-expect-error Frozen receipts
import {readFileSync} from 'node:fs';
// @ts-expect-error Original M447 bytes
import {gunzipSync} from 'node:zlib';
import {digest,hash,path,read,receipt} from './fixtures/researchReceipt';
import {monitorRoute} from '../assembled/performance';
import {samples,queries} from './fixtures/unusualSightings';
import {full,compact,decoder,window,learn,compareWalk,failureRank,type Limits,type Memory,type Feedback}
    from './fixtures/contextRank';

const memory=(seen:string,walk:number,place='street',observer='me')=>({observer,place,walk,seen});
function walks(){
    expect(digest(read('R15').data)).toBe('df8ad594a97053ae30f2ae20891b00e76c4a0569e3dbbd24d86080088de4d623');
    const results:Record<string,ReturnType<typeof compareWalk>['result']>={};
    const costs={runs:0,reads:0,build:0,lookups:0};
    function compare(name:string,past:Memory[],now:Memory){
        const a=compareWalk(full,past,now),b=compareWalk(compact,past,now);
        expect(b.result).toEqual(a.result);
        const checkpoint=JSON.parse(JSON.stringify({past,now:{...now,seen:now.seen.slice(0,2)}}));
        const resume={...checkpoint.now,seen:checkpoint.now.seen+now.seen.slice(2)};
        expect(compareWalk(compact,checkpoint.past,resume)).toEqual(b);
        costs.runs++;costs.reads+=a.cost.reads;costs.lookups+=b.cost.reads;costs.build+=b.cost.build;
        if(!name.includes('/'))results[name]=a.result;
        return a.result;
    }
    for(const [name,x] of queries()){
        const past=x.past.map((p,i)=>memory(p.seen,i,p.place));
        compare(name,past,memory(x.seen,past.length,x.place));
    }
    const current=memory('abcd',20);
    const prior=Array.from({length:6},(_,i)=>memory(i%2?'ab..':'a...',i));
    const high=memory('abcd',6),same=[...prior,high];
    compare('outlier',same,current);
    compare('adapted',[...same,memory('abcd',7)],current);
    compare('forgotten',same.filter(x=>x.walk!==6),current);
    compare('sparse',prior.slice(0,2),current);
    compare('ambiguous',[...prior,high,memory('a???',7)],current);
    compare('unreadable',prior,memory('ab??',20));
    expect(compare('scoped',[...same,memory('abcd',8,'street','them'),memory('abcd',8,'park'),
        memory('abcd',20),memory('abcd',21)],current)).toEqual(results.outlier);
    expect(()=>compareWalk(compact,[high,high],current)).toThrow('duplicate');
    expect(compareWalk(compact,prior,current)).toEqual(compareWalk(compact,prior,current));
    const out=results.outlier.steps[2];
    expect(out).toMatchObject({n:7,least:1,most:1,status:'unusual'});
    expect(results.adapted.first).toBeNull();
    expect(results.sparse.first).toBeNull();
    expect(results.unreadable.steps[3].status).toBe('uncertain');
    expect(results.ambiguous.steps[2].status).toBe('uncertain');
    expect(window('aa??')).toEqual({lo:1,hi:3});
    expect(Object.keys(samples).every(k=>k in results)).toBe(true);
    return {results,costs};
}

function intervals(){
    const ranges:Limits[]=[];
    for(let lo=0;lo<=2;lo++)for(let hi=lo;hi<=2;hi++)ranges.push({lo,hi});
    const samples=(r:Limits)=>Array.from({length:r.hi-r.lo+1},(_,i)=>r.lo+i);
    let queries=0,assignments=0,uncertain=0;
    for(const a of ranges)for(const b of ranges)for(const c of ranges){
        const prior=[a,b,c],x=learn(full,2,prior),y=learn(compact,2,prior);
        for(const d of ranges){
            let min=4,max=-1;
            for(const i of samples(a))for(const j of samples(b))for(const k of samples(c))for(const t of samples(d)){
                const n=Number(i>=t)+Number(j>=t)+Number(k>=t);
                min=Math.min(min,n);max=Math.max(max,n);assignments++;
            }
            const p=x.query(d);
            expect(y.query(d)).toEqual(p);
            expect([p.least,p.most,p.status]).toEqual([min,max,max===0?'unusual':min>0?'ordinary':'uncertain']);
            queries++;uncertain+=Number(p.status==='uncertain');
        }
    }
    return {queries,assignments,uncertain};
}
function outcomes(){
    expect(hash(readFileSync(path('E7')))).toBe('d74b48b2865ff893d1f876cff75e373cb4cbecd2b4fe1cc923c1d3eacbf4865f');
    const gate=read('E7').controls;
    const bytes=gunzipSync(readFileSync('evidence-archives/ASSEMBLED_CHARACTER_M447_EVIDENCE.json.gz'));
    expect(hash(bytes)).toBe(gate.archivePayload);
    const archived=JSON.parse(bytes.toString('utf8'));
    const actions=[gate.failure[0].action,gate.failure[2].action];
    for(const name of ['failure','success']){
        const rows:Feedback[]=[];
        for(const p of archived['monitor-'+name+'-gate'].rows){
            const actual=monitorRoute(0,0,[true,true],3n,rows);
            expect([actual.count,actions[actual.selected]]).toEqual([p.count,p.action]);
            if(actual.switched)expect(failureRank(compact,0,3n,rows)?.status).toBe('ordinary');
            rows.push({at:BigInt(p.at),route:0,success:name==='success'});
        }
    }
    const results=[];
    for(const word of ['SSSF','FSSF','SSSFF','FF','SSS','SSSOF','SSSFO','FSSSF','SSSFS'])
        for(const alternate of [true,false]){
            const rows=[...word].map((s,i)=>({at:BigInt(i+1),route:Number(s==='O'),success:s==='S'}));
            const actual=monitorRoute(0,0,[true,alternate],1n,rows);
            const rank=failureRank(compact,0,1n,rows);
            expect(rank).toEqual(failureRank(full,0,1n,rows));
            expect(failureRank(compact,0,10n,rows)).toBeUndefined();
            results.push({word,alternate,...actual,rank});
        }
    return results;
}
function collect(){return {methods:[full,compact,decoder],walks:walks(),intervals:intervals(),outcomes:outcomes()};}
it('R16 expectation from admitted histories',async()=>{
    const data:{result?:ReturnType<typeof collect>}={};
    await receipt('R16',['src/test/characterExpectation.test.ts','src/test/fixtures/contextRank.ts',
        'src/test/fixtures/unusualSightings.ts','src/assembled/performance.ts'],data,async()=>{data.result=collect();},r=>{
        const {walks,intervals,outcomes}=r.result!;
        expect(intervals).toMatchObject({queries:1296,assignments:10000});
        expect([walks.results.street.first,walks.results.park.first,walks.results.outlier.first,
            walks.results.adapted.first,walks.results.unreadable.first]).toEqual([3,null,3,null,null]);
        expect(outcomes.find(x=>x.word==='SSSF'&&x.alternate)).toMatchObject({switched:false,rank:{status:'unusual'}});
        expect(outcomes.find(x=>x.word==='FF'&&x.alternate)).toMatchObject({switched:true,rank:{status:'ordinary'}});
    });
},600000);
