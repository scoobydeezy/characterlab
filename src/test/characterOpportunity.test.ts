import {expect,it} from 'vitest';
// @ts-expect-error Native evidence IO.
import {existsSync} from 'node:fs';
import {digest,pin,read,receipt,path as receiptPath} from './fixtures/researchReceipt';
import {history} from './fixtures/opportunityHistory';
import {cases,decode,decoder,jump,scan,study,type Case,type Path} from './fixtures/opportunity';

type Pair={config:Case;path:ReturnType<typeof decode>;scan:Path['cost'];jump:Path['cost'];split:number|null};
type Report={paths:[typeof scan,typeof jump,typeof decoder];prior?:ReturnType<typeof history>;pairs:Pair[]};
const facts:Report={paths:[scan,jump,decoder],pairs:[]};
function verify(r:Report){
    expect(r.paths).toEqual([scan,jump,decoder]);
    expect(digest(r)).toBe('7e2a68533ad9792fd6219a99b7071065fbbf8c42810b912247606c18bb1bfd9a');
    expect(r.prior?.counts).toMatchObject({settled:278,gates:112,rolling:21});
    expect(r.prior?.identity.map(x=>[x.at,x.full,x.ablated])).toEqual([
        [[1,2,3,4],[0,2,4,0],[0,2,2,3]],[[1,2,3,4],[0,2,4,5],[0,2,2,3]]]);
    expect(r.prior?.cohorts.filter(p=>p.changed)).toHaveLength(3);
    expect(r.pairs.map(x=>x.config)).toEqual(cases());
    // Named case literals need not share insertion order with cases().
    const id=({every,policy,pressure:p,high,cancel}:Case)=>JSON.stringify([every,policy,high,cancel,
        p.kind,p.kind==='task'?[p.support,p.slots,p.cue,p.expires]:[p.drainTwice,p.threshold,p.blind]]);
    const lookup=new Map(r.pairs.map(x=>[id(x.config),x.path]));
    expect(lookup.size).toBe(r.pairs.length);
    const find=(c:Case)=>{
        const path=lookup.get(id(c));
        if(!path)throw Error('missing comparison');
        return path;
    };
    // Pinned decision shapes. The activity timing here is hypothetical.
    const a=read('R11').data,b=read('R12').data;
    expect(digest(a)).toBe('7c66933f69a4f80e83b640bd8f35e64b218749ec7f803b144819f0da9e7a21b1');
    expect(digest(b)).toBe('d1912871b3bbfbf6401c0e91a320eb000921bbb3c9d800ebb1b6d0ce3c81afab');
    const prior=a.trials.find((t:{name:string;mode:string})=>t.name==='none'&&t.mode==='switch').run;
    const normal=b.trials[1].points;
    expect(normal[3].choice.mode).toBe(3);
    expect(normal[5].choice.chosen).toBe('none');
    expect(normal[4].choice.mode).toBe(1);
    expect(prior.points[4].choice.mode).toBe(2);
    const base:Case={every:1,policy:'scheduled',high:true,cancel:13,
        pressure:{kind:'need',drainTwice:5,threshold:60,blind:0}};
    expect(find(base).rows[4]).toMatchObject({at:5,evidence:prior.points[4].pressure,
        conditional:prior.points[4].choice.odds.A,mode:'QuietRoll'});
    const hunger:Case={...base,every:6,policy:'responsive'};
    expect(find(hunger).rows.map(p=>p.at)).toEqual([3,6]);
    expect(find({...hunger,pressure:{kind:'need',drainTwice:5,threshold:60,blind:3}}).rows.map(p=>p.at))
        .toEqual([4,6]);
    const same={...hunger,pressure:{kind:'need' as const,drainTwice:5,threshold:60,blind:6}};
    expect(find(same).rows.map(p=>[p.at,p.evidence])).toEqual([[3,'1/30'],[6,null],[7,'1/5']]);
    const task={kind:'task' as const,support:false,slots:2 as const,cue:false,expires:4};
    const offer:Case={...base,high:false,pressure:task};
    expect(find(offer).rows[1]).toMatchObject({mode:'PlayerFacingRoll',conditional:normal[3].choice.odds.A});
    expect(find(offer).remaining).toBe('1/4');
    expect(find({...offer,every:6}).remaining).toBe('1/1');
    expect(find({...offer,every:6,policy:'responsive'}).remaining).toBe('1/2');
    const narrow:Case={...offer,pressure:{...task,slots:1}};
    expect(find(narrow)).toMatchObject({at:2,end:'left',remaining:'0/1'});
    expect(find({...narrow,pressure:{...task,slots:1,support:true}}).remaining).toBe('1/1');
    expect(find({...narrow,pressure:{...task,slots:1,cue:true}}).remaining).toBe('1/1');
    for(const pair of r.pairs){
        const {path:p,config:c,scan:x,jump:y}=pair;
        if(p.rows.some(v=>v.at>=Math.min(c.cancel,12)))throw Error('terminal review');
        if(x.reviews!==y.reviews||x.contests!==y.contests)throw Error('lost review');
    }
}
it('R13 genuine opportunities and first interruption',async()=>{
    const file='docs/planning/ASSEMBLED_CHARACTER_M541_EVIDENCE.json';
    await receipt('R13',[file,'src/test/characterOpportunity.test.ts',
        ...['opportunity','opportunityHistory','interruptBands','pressureWake'].map(n=>'src/test/fixtures/'+n+'.ts'),
        ...['configurationMath','workMaintenance','sourceClock','arbitration'].map(n=>'src/assembled/'+n+'.ts')],
    facts,async()=>{
        expect(pin(file)).toBe('d34ae7e8ea2c1de9c50cbba79ccadf7e9ab200e09eeab4117ee800371d35bae4');
        // All paired studies and continuations had finished before the
        // original display assertion omitted the empty gate at 1. Bind
        // that complete run when correcting the assertion. The generator
        // remains available for an independent collection without it.
        if(existsSync(receiptPath('R13_failure1'))){
            const original=read('R13_failure1');
            for(const [path,sha] of Object.entries(original.header.sources))
                if(!path.endsWith('/characterOpportunity.test.ts'))expect(pin(path)).toBe(sha);
            Object.assign(facts,original.data);
            verify(facts);
            return;
        }
        facts.prior=history();
        for(const config of cases()){
            const plain=study(scan,config),direct=study(jump,config);
            const path=decode(plain);
            const split=plain.at>5?5:plain.at-1;
            facts.pairs.push({config,path,scan:plain.cost,jump:direct.cost,split});
            expect(decode(direct)).toEqual(path);
            if(facts.pairs.length===1){
                expect(study(jump,config)).toEqual(direct);
                const first=study(jump,config,split);
                expect(()=>study(scan,config,12,first.save)).toThrow('invalid study continuation');
                expect(()=>study(jump,{...config,high:!config.high},12,first.save)).toThrow('invalid study continuation');
            }
            for(const mode of [scan,jump] as const){
                const prefix=study(mode,config,split);
                const tail=study(mode,config,12,prefix.save);
                expect(decode({...tail,rows:[...prefix.rows,...tail.rows]})).toEqual(path);
                expect(tail.save).toBe(mode===scan?plain.save:direct.save);
            }
        }
        verify(facts);
    },verify);
},600000);
