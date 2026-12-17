import {it,expect,vi} from 'vitest';
import {hash,receipt,read} from './fixtures/researchReceipt';
import {install,version} from './fixtures/combinedIntent';
import {loadBreadthArm,readBreadthManifest} from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import baseline from '../ui/breadthBaseline.json';
import {characterModelIdentity,prepareCharacterModel,createCharacterRun} from '../assembled/character';
import * as strategy from '../assembled/strategy';
import {dataItems as items,dataKey as key,dataUnsigned as uint} from '../campaign2/canonicalData';
import {list,text,unsigned as u,typedIdentifier,type CanonicalValue as V} from '../substrate/canonicalEncoding';

const full=strategy.chooseStrategy;
const path='private-route/1';
type Choice=ReturnType<typeof full>;
type Task={latest:(V|undefined)[];answer?:Choice;through?:bigint};
// One holder on one forward branch. The authority supplies only appended
// observations. Discard the whole projection on replacement or restore.
function dormant(){
    const tasks=new Map<string,Task>();
    const work={requests:0,received:0,pointers:0,tasks:0,refresh:0,held:0,expired:0,older:0};
    function task(id:V){
        const k=key(id);
        if(!tasks.has(k)){ tasks.set(k,{latest:[]}); work.tasks++; }
        return tasks.get(k)!;
    }
    function receive(v:V){
        work.received++;
        const x=items(v,'list'),t=task(x[3]),r=Number(uint(x[4])),old=t.latest[r];
        if(old&&uint(items(old,'list')[7])>=uint(x[7])){ work.older++; return; }
        if(!old)work.pointers++;
        t.latest[r]=v;
        t.answer=undefined;
    }
    function ask(id:V,prior:number,at:bigint){
        work.requests++;
        const t=task(id);
        if(t.answer&&t.through!==undefined&&t.through<at){
            work.expired++;
            t.answer=undefined;
        }
        // Feeding the selected route back is a fixed point, even if the
        // previous incoming plan was different.
        if(t.answer&&t.answer.selected===prior){work.held++;return t.answer;}
        work.refresh++;
        const rows=t.latest.filter((v):v is V=>v!==undefined);
        t.through=undefined;
        for(const v of rows){
            const end=uint(items(v,'list')[8]);
            if(end>=at&&(t.through===undefined||end<t.through))t.through=end;
        }
        return t.answer=full(id,prior,at,rows);
    }
    return {receive,ask,work};
}
function probes(){
    const a=text('a'),b=text('b'),rows:V[]=[],p=dormant();
    const add=(id:V,r:number,n:number,at:number,issue:number,end:number,yes:boolean)=>{
        const v=list([text(strategy.STRATEGY_OBS),typedIdentifier(1164,u(n)),u(at),id,u(r),u(n),yes,u(issue),u(end)]);
        rows.push(v);p.receive(v);
    };
    const results:string[]=[];
    function check(at:number,prior:number,id=a){
        const answer=p.ask(id,prior,BigInt(at));
        expect(answer).toEqual(full(id,prior,BigInt(at),rows));
        const cold=dormant(); rows.forEach(cold.receive);
        expect(cold.ask(id,prior,BigInt(at))).toEqual(answer);
        results.push([answer.selected,...answer.availability.map(r=>r.kind)].join('/'));
    }
    check(1,2);add(a,0,1,2,2,4,true);add(a,1,2,2,2,8,true);
    check(2,2);check(2,1);add(b,1,3,3,3,9,true);check(3,1);check(3,2,b);
    add(a,0,4,4,1,10,true);check(4,1);check(5,1);
    add(a,1,5,6,6,7,false);check(6,1);check(7,2);check(8,2);
    return {results,work:p.work};
}
type Run={id:string;work:ReturnType<typeof dormant>['work'];visits:number;checks:number;at:number[];run:string;save:string;presentation:string};
it('R26 dormant choices within continuing intentions',async()=>{
    const data={path,probe:probes(),runs:[] as Run[]};
    const cases=readBreadthManifest(manifest);
    await receipt('R26',['src/test/characterR26.test.ts','src/assembled/strategy.ts','src/test/fixtures/combinedIntent.ts'],data,async()=>{
        for(const id of ['relapse','intention']){
            const c=cases.cases.find(x=>x.id===id)!,base=baseline.results.find(x=>x.caseId===id&&!x.arm)!;
            const {source,input}=await loadBreadthArm(cases,c,0),model=await prepareCharacterModel(source);
            expect(hash(characterModelIdentity(model))).toBe(base.model);
            const p=dormant(),record:Run={id,work:p.work,visits:0,checks:0,at:[],run:'',save:'',presentation:''};
            data.runs.push(record);
            try{
                // Install at the reader boundary even when R18 switches readers lazily.
                const readers=await import('./fixtures/minimumReaders');
                const original=readers.installReaders;
                let prefix:readonly V[]=[];
                vi.spyOn(readers,'installReaders').mockImplementation(()=>{
                    const drain=original(),call=vi.mocked(strategy.chooseStrategy),mvc=call.getMockImplementation()!;
                    call.mockImplementation((task,prior,at,rows)=>{
                        // Diagnostic prefix and paired MVC2 reader are outside candidate work.
                        expect(rows.length).toBeGreaterThanOrEqual(prefix.length);
                        expect(key(list(rows.slice(0,prefix.length)))).toBe(key(list(prefix)));
                        rows.slice(prefix.length).forEach(p.receive);
                        prefix=rows;
                        const value=p.ask(task,prior,at);
                        expect(value).toEqual(full(task,prior,at,rows));
                        expect(value).toEqual(mvc(task,prior,at,rows));
                        record.checks++;
                        return value;
                    });
                    return drain;
                });
                const r=install(version,source.registry,c.endpoint);
                const actor=await createCharacterRun(model,input);
                record.run=hash(actor.runIdentity());
                expect(record.run).toBe(base.run);
                r.drain();
                for(const old of base.checkpoints){
                    expect(await actor.settleNextInstant()).toBe(true);
                    const s=actor.snapshot();
                    expect({at:Number(s.clock),state:hash(s.state),outputs:hash(s.outputs),trace:hash(s.trace),
                        decisions:hash(actor.decisionHistory())}).toEqual(old);
                    r.drain();
                    record.at.push(old.at);
                }
                record.save=hash(actor.save());
                record.presentation=hash(actor.decisionPresentation());
                const views=r.views(base.run,actor.snapshot().state);
                expect(hash(views.player.bytes)).toBe(record.presentation);
                const prior=read('MVC2').runs.find((t:Run&{arm:number;mode:string})=>t.id===id&&!t.arm&&t.mode==='primary');
                for(const point of prior.points)record.visits+=point.readers.visits;
                expect(record.checks).toBeGreaterThan(0);
            }finally{vi.restoreAllMocks();}
        }
    },out=>{
        expect(out.probe).toEqual(data.probe);
        expect(out.runs.map(t=>t.id)).toEqual(['relapse','intention']);
        for(const t of out.runs){
            const base=baseline.results.find(x=>x.caseId===t.id&&!x.arm)!;
            expect([t.at,t.run,t.save,t.presentation]).toEqual([base.checkpoints.map(p=>p.at),base.run,base.save,
                read('R18').data.runs.find((r:Run&{arm:number})=>r.id===t.id&&!r.arm).presentation]);
            expect(t.work.refresh+t.work.held).toBe(t.checks);
        }
    });
},1200000);
