import {it,expect,vi} from 'vitest';
import {install,version,decoder,latest} from './fixtures/habitAccess';
import {prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun,characterModelIdentity} from '../assembled/character';
import {hash,read,receipt,pin,digest} from './fixtures/researchReceipt';
import {situation,type Experience} from './fixtures/temptation';
import {traceCosts} from './fixtures/reductionObservation';
import {cueStrength,OBSERVED_OBS} from '../assembled/habit';
import {list,text,unsigned as u,typedIdentifier as id,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {ExactRational as Q} from '../substrate/exactMath';

function limits(){
    const entry=(n:number,c:boolean,positive:boolean)=>list([text(OBSERVED_OBS),id(1164,u(n)),u(n),list([c]),
        true,positive,u(positive?100:0)]);
    const signs=[entry(1,true,false),entry(2,true,true)];
    let tested=0;
    // Enumerate only the signs for the matching subsequence. The
    // independently folded numerator has denominator 2^length.
    for(let n=0;n<=16;n++)for(let mask=0;mask<2**n;mask++){
        const items:V[]=[];
        let numerator=0,denominator=1;
        for(let j=0;j<n;j++){
            const bit=(mask>>j)&1;
            items.push(signs[bit]);
            numerator+=bit*denominator;denominator*=2;
        }
        if(latest(items,true).open!==(2*numerator>=denominator))throw Error('half threshold');
        tested++;
    }
    let mixed=0;
    const half=Q.of(1n,2n);
    for(let n=0;n<=4;n++)for(let mask=0;mask<4**n;mask++){
        const items=Array.from({length:n},(_,i)=>entry(i+1,!!(mask&(1<<(2*i))),!!(mask&(2<<(2*i)))));
        for(const cue of [false,true]){
            const h=cueStrength(items,cue,1,undefined,'informed');
            expect(latest(items,cue).open).toBe(h.compare(half)>=0);
            mixed++;
        }
    }
    const one=[entry(1,true,true)],two=[...one,entry(2,true,true)];
    expect(latest(one,true).open).toBe(true);
    expect(latest(two,true).open).toBe(true);
    expect(cueStrength(one,true,2,undefined,'informed').compare(half)).toBeLessThan(0);
    const high=Q.of(3n,4n);
    expect(cueStrength(one,true,1,undefined,'informed').compare(high)).toBeLessThan(0);
    expect(cueStrength(two,true,1,undefined,'informed').compare(high)).toBe(0);
    return {tested,mixed};
}

const files=['src/test/characterHabitAccess.test.ts','src/test/fixtures/habitAccess.ts','src/assembled/habit.ts',
    'src/assembled/actionReward.ts','src/campaign3/habitMath.ts','src/test/fixtures/cueStrength.ts'];
type Job={arm:number;experience:Experience;mode:'combined'|'repeat'|'resume'};
type Point={at:number;state:string;outputs:string;decisions:string;trace:string};
type Read=ReturnType<ReturnType<typeof install>['drain']>;
type Trial=Job&{identity:string;run:string;points:Point[];access:Read['access'];active:number[];
    save?:string;player?:string;draws?:unknown[];events?:number;decoded?:boolean};
const old=read('R20');
type Reference=Trial&{model:string;inputs:string[];choices:{at:number;habit:string}[]};
const cases:Reference[]=old.data.runs.filter((t:{mode:string})=>t.mode==='combined');
const repeat=cases.find(t=>t.arm===0&&t.experience==='recent')!;
cases.push({...repeat,mode:'repeat'},{...repeat,mode:'resume',points:repeat.points.slice(8),active:repeat.active.slice(8)});
const data={version,decoder,limits:limits(),runs:[] as Trial[]};
type Checkpoint={identity:string;bytes:Uint8Array;save:string};

async function run(ref:Reference,checkpoint?:Checkpoint){
    const {arm,experience,mode}=ref;
    const {source,input}=await situation(arm,experience);
    const m=await prepareCharacterModel(source);
    const inputs=[input.initialState,input.orderedInputs,input.runSeed].map(hash);
    const model=hash(characterModelIdentity(m));
    expect([model,inputs]).toEqual([ref.model,ref.inputs]);
    const identity=digest([model,inputs,version,decoder,files.map(pin)]);
    const t:Trial={arm,experience,mode,identity,run:'',points:[],active:[],access:[]};
    data.runs.push(t);
    let split:Checkpoint|undefined;
    try{
        const adapter=install(version,source.registry,13);
        if(checkpoint&&(identity!==checkpoint.identity||hash(checkpoint.bytes)!==checkpoint.save))throw Error('foreign split');
        const actor=checkpoint?await restorePreparedCharacterRun(m,{initialState:input.initialState,
            orderedInputs:input.orderedInputs,save:checkpoint.bytes}):await createCharacterRun(m,input);
        if(checkpoint)expect(hash(actor.save())).toBe(checkpoint.save);
        adapter.drain();
        t.run=hash(actor.runIdentity());
        for(const p of ref.points){
            expect(await actor.settleNextInstant()).toBe(true);
            const s=actor.snapshot(),at=Number(s.clock);
            const point={at,state:hash(s.state),outputs:hash(s.outputs),trace:hash(s.trace),decisions:hash(actor.decisionHistory())};
            const {steps,access}=adapter.drain();
            t.points.push(point);t.access.push(...access);
            expect(point).toEqual(p);
            expect(steps).toHaveLength(1);
            t.active.push(steps[0].state.records);
            if(at===8&&mode==='repeat'){
                const bytes=actor.save();
                split={identity,bytes,save:hash(bytes)};
            }
        }
        expect(actor.diagnostic()).toBeUndefined();
        const end=actor.snapshot();
        t.save=hash(actor.save());
        t.player=hash(actor.decisionPresentation());
        const views=adapter.views(t.run,end.state);
        expect([hash(views.player.bytes),hash(views.history.bytes)]).toEqual([t.player,t.points.at(-1)!.decisions]);
        t.decoded=true;
        const costs=[...await traceCosts(end.trace)];
        t.events=costs.flatMap(([,c])=>Object.values(c.events)).reduce((a,b)=>a+b,0);
        t.draws=costs.flatMap(([at,c])=>c.draws.map(d=>({at,...d})));
    }finally{vi.restoreAllMocks();}
    return split;
}
function check(t:Trial,i:number){
    const r=cases[i];
    expect(t).toMatchObject({arm:r.arm,experience:r.experience,mode:r.mode,run:r.run,decoded:true});
    expect([t.points,t.active,t.save,t.player,t.events,t.draws]).toEqual([r.points,r.active,r.save,r.player,r.events,r.draws]);
    for(const c of r.choices){
        const step=t.access.find(s=>s.at===c.at)!;
        expect(step).toMatchObject({path:version,decoder,exact:c.habit});
    }
}
it('R21 decides habit access from the last matching practice and decodes the exact strength',async()=>{
    expect(digest(old.data)).toBe('e656a489f57eb64add82f6c483cdec479853cc421e3ab6f305bd9bc69129c354');
    for(const [p,h] of Object.entries(old.header.sources))expect(pin(p)).toBe(h);
    await receipt('R21',files,data,async()=>{
        let split:Checkpoint|undefined;
        for(const [i,ref] of cases.entries()){
            if(ref.mode==='resume'&&!split)throw Error('missing save');
            split=await run(ref,ref.mode==='resume'?split:undefined);
            check(data.runs[i],i);
            console.info('R21',i+1,ref.arm,ref.experience,ref.mode);
        }
    },x=>{
        expect([x.version,x.decoder,x.limits,x.runs.length]).toEqual([version,decoder,{tested:131071,mixed:682},10]);
        x.runs.forEach(check);
    });
},1440000);
