import {expect,it} from 'vitest';
import {digest,receipt} from './fixtures/researchReceipt';
import {nativeAuthority,files} from './fixtures/authorityHistory';
import {unit,span,decoder,base,journey,journeys,decodeJourney,type Journey,type Result} from './fixtures/journey';

const summary=(p:Result)=>({at:p.state.at,end:p.state.end,reserved:p.state.reserved});
type Pair={input:Journey;out:ReturnType<typeof summary>;record:string;split:number;
    dense:Result['cost'];direct:Result['cost'];exact:ReturnType<typeof summary>;loose:ReturnType<typeof summary>};
type Report={paths:string[];native?:ReturnType<typeof nativeAuthority>;pairs:Pair[]};
const data:Report={paths:[unit,span,decoder],pairs:[]};
function verify(r:Report){
    expect(r.paths).toEqual([unit,span,decoder]);
    const n=r.native!;
    expect(n.counts).toEqual({'Applied/1/1':38,'Applied/2/2':11,'Blocked/1/0':10,
        'Blocked/2/0':6,'Blocked/1/1':15,'Blocked/2/2':1,'Withheld/0/0':10});
    expect(n.delayed.map(p=>[p.at,p.status,p.deliveries])).toEqual([[10,'Queued',1],[10,'Blocked',0]]);
    expect(n.delayed[0].intent).toBe(n.delayed[1].intent);
    const [main,failed,hidden,expiry,denied,absent,duplicate,never]=n.cases;
    expect(main.ticks.map(t=>t.route)).toEqual([0,1,1,2,0,2,0]);
    expect(main.attempts.map(a=>a.at)).toEqual([3,4,5,7]);
    expect(new Set(main.attempts.map(a=>a.intent)).size).toBe(4);
    expect(main.ticks[5]).toMatchObject({goal:2,success:true,criterion:[true]});
    expect(failed.attempts.map(a=>a.choice)).toEqual(hidden.attempts.map(a=>a.choice));
    expect(failed.ticks[1].destination).toBe(false);
    expect(hidden.ticks[1]).toMatchObject({destination:true,feedback:[],criterion:[],goal:1});
    expect(expiry.attempts.map(a=>a.at)).toEqual([3]);
    expect(denied.attempts).toEqual(absent.attempts);
    expect(duplicate.attempts.map(a=>a.at)).toEqual([3,4]);
    expect(never.attempts).toHaveLength(0);
    expect(r.pairs.map(p=>p.input)).toEqual(journeys());
    const index=new Map(r.pairs.map(p=>[digest(p.input),p]));
    expect(index.size).toBe(r.pairs.length);
    function find(x:Partial<Journey>,grant:Partial<Journey['grant']>={}){
        const c={...base,...x,grant:{...base.grant,...grant}};
        const p=index.get(digest(c));
        if(!p)throw Error('not in panel '+JSON.stringify(c));
        return p;
    }
    expect(find({}).out).toEqual({at:301,end:'completed',reserved:0});
    expect(find({},{door:false}).out).toMatchObject({at:301,end:'door'});
    const twice={first:true,next:'detour'} as const;
    const full=find(twice);
    expect(full.out).toEqual({at:321,end:'completed',reserved:20});
    expect(full.exact).toMatchObject({at:101,end:'route'});
    expect(find(twice,{allowance:10}).out).toEqual({at:211,end:'overBudget',reserved:10});
    expect(find({...twice,effort:2}).out).toEqual({at:211,end:'overBudget',reserved:20});
    expect(find({next:'detour'},{allowance:10}).out.end).toBe('completed');
    expect(find({next:'expiring'}).out).toMatchObject({at:251,end:'expired'});
    for(const next of ['toll','promise','risk','unknown','denied','expired','newActor','newGoal'] as const){
        const row=find({next});
        expect(row.out.at).toBe(201);
        expect(row.loose.end).toBe('completed');
    }
    for(const kind of ['visibleBlock','hiddenBlock','cancel','contest','expire'] as const){
        const p=find({...twice,event:{at:321,kind}});
        expect(p.out).toMatchObject({at:321,end:kind});
    }
}
function compare(input:Journey){
    const dense=journey(unit,input),direct=journey(span,input);
    const reference=decodeJourney(dense),record=digest(reference);
    const exact=journey(span,input,400,undefined,'exact'),loose=journey(span,input,400,undefined,'goalOnly');
    const split=Math.min(205,dense.state.at-1);
    data.pairs.push({input,record,out:summary(dense),dense:dense.cost,direct:direct.cost,
        exact:summary(exact),loose:summary(loose),split});
    expect(decodeJourney(direct)).toEqual(reference);
    const end=dense.state.end;
    const blocked=end==='visibleBlock'||end==='hiddenBlock';
    expect(reference.attempts.length).toBe(dense.state.at-Number(!blocked&&end!=='completed'));
    expect(reference.attempts.filter(a=>!a[4]).length).toBe(Number(blocked));
    if(blocked)expect(dense.stops[0].seen).toBe(end==='visibleBlock'?'failed':null);
    expect(dense.state.reserved).toBeLessThanOrEqual(input.grant.allowance);
    const first=journey(span,input,split),last=journey(span,input,400,first.save);
    expect(digest(decodeJourney(first,last))).toBe(record);
    expect(last.save).toBe(direct.save);
    if(data.pairs.length===1){
        expect(journey(span,input)).toEqual(direct);
        expect(()=>journey(unit,input,400,first.save)).toThrow('foreign or spent grant');
        expect(()=>journey(span,input,400,direct.save)).toThrow('foreign or spent grant');
        for(const k of ['actor','intent','goal','target'] as const){
            const grant={...input.grant,[k]:'other'};
            expect(()=>journey(span,{...input,grant},400,first.save)).toThrow('foreign or spent grant');
        }
    }
}
it('R14 authority from intent through execution',async()=>{
    await receipt('R14',[...files,'src/test/characterAuthority.test.ts','src/test/fixtures/authorityHistory.ts',
        'src/test/fixtures/journey.ts','src/test/fixtures/reductionObservation.ts',
        ...['choice','execution','strategy','actionBody','protocolPermission'].map(n=>'src/assembled/'+n+'.ts')],
    data,async()=>{
        data.native=nativeAuthority();
        for(const input of journeys())compare(input);
        verify(data);
    },verify);
},600000);
