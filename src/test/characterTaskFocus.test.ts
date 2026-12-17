import {expect,it,vi} from 'vitest';
// @ts-expect-error Native evidence IO.
import {readFileSync} from 'node:fs';
// @ts-expect-error Native evidence IO.
import {inflateSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error Native evidence IO.
import {Buffer} from 'node:buffer';
import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {selectMaintained,WORK} from '../assembled/workMaintenance';
import {receivingRecord as rec,decodeCognitive as decode} from '../assembled/codecs';
import {dataItems,dataField as f,dataKey as key,dataUnsigned as uint,dataText,dataIdentity} from '../campaign2/canonicalData';
import {readQ} from '../campaign2/cognitiveMath';
import {canonicalEncode as enc,text,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {traceCosts} from './fixtures/reductionObservation';
import {receipt,hash,read,collecting} from './fixtures/researchReceipt';
import {attend,install,version,decoder,type Call} from './fixtures/taskFocus';

// The legacy fixture graph registers tests. Load only at collection time.
const work=collecting('R8')?await import('./fixtures/assembledWorkFinal'):undefined;
const rows=(v:V)=>dataItems(v,'list');
const isDecision=(v:V)=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n;
const action=(v:V)=>dataText(dataIdentity(f(rec(v,395n),2n)).payload).replace('definition/protocol-contact-','');
const ratio=(v:V)=>{const q=readQ(v);return q.numerator+'/'+q.denominator;};
function decision(v:V){
    const d=rec(v,409n),out=rec(f(d,4n),419n),status=Number(uint(f(out,1n))),t=f(d,2n);
    if(typeof t==='boolean'||t.kind!=='signed')throw Error('Decision time');
    const at=Number(t.value),data=status===3?rec(f(out,2n),420n):undefined;
    const odds:Record<string,string>={};
    if(data)for(const x of rows(f(data,2n))){
        const p=rec(x,421n);
        odds[action(f(p,1n))]=ratio(f(p,2n));
    }
    const ctx=rec(f(d,3n),408n);
    return {at,status,odds,chosen:data?action(f(data,1n)):'none',mode:data?Number(uint(f(data,8n))):0,
        reasons:rows(f(ctx,3n)).length,rolls:data?rows(f(data,9n)).length:0,output:hash(enc(v))};
}

const archive=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json';
function challenges(){
    function sequence(n:number,arm:string){
        const a=JSON.parse(readFileSync(archive(n),'utf8'))[arm];
        return a.probes.map((p:{decision:{deflateBase64:string;sha256:string};at:number;
            maintained:boolean;held:boolean;pA:string;choice:number})=>{
            const b=new Uint8Array(inflateRawSync(Buffer.from(p.decision.deflateBase64,'base64')));
            expect(hash(b)).toBe(p.decision.sha256);
            const d=decision(decode(b));
            expect([d.at,d.odds.one??'0/1',d.chosen]).toEqual([p.at,p.pA,p.choice?'two':'one']);
            return {...d,maintained:p.maintained,held:p.held};
        }) as (ReturnType<typeof decision>&{maintained:boolean;held:boolean})[];
    }
    const relapse=['main-0','noLoad-0','main-1','noLoad-1'].map(k=>sequence(472,k));
    const harm=['main-0-final','noLoad-0','withheld-0'].map(k=>sequence(479,k));
    const hunger=read('S6').runs.slice(0,2).map((a:{mode:string;points:{save:string;digest:string}[]},i:number)=>{
        const p=a.points.at(-1)!;
        const b=new Uint8Array(inflateSync(Buffer.from(p.save,'base64')));
        expect(a.mode).toBe('full');
        expect(hash(b)).toBe(p.digest);
        expect(p.digest).toBe(['6d7908ccd3b801cadb50378adc7d4b0b4c4839c9a6fb549c9d0e8c995e83ceda',
            '5b39c07fa0bec760010783a3cc49b115e73b578ca6e68c2ca8ae271e0ebec636'][i]);
        return decision(rows(f(rec(decode(b),132n),12n)).filter(isDecision).at(-1)!);
    }) as ReturnType<typeof decision>[];
    return {relapse,harm,hunger};
}
function checkChallenges({relapse,harm,hunger}:ReturnType<typeof challenges>){
    expect(relapse.flat().every(p=>p.maintained)).toBe(true);
    expect(relapse.map(s=>s.map(p=>p.at))).toEqual(Array(4).fill([9,10,11,12,13]));
    expect(relapse.map(s=>s[3]).map(p=>[p.held,p.odds.one??'0/1',p.chosen,p.rolls>0])).toEqual([
        [false,'259/384','two',true],[true,'0/1','two',false],
        [false,'259/384','one',true],[true,'0/1','two',false]]);
    expect(relapse.every(s=>[0,1,2,4].every(i=>s[i].held&&s[i].odds.two==='1/1'))).toBe(true);
    expect(harm.map(s=>s.map(p=>p.at))).toEqual(Array(3).fill([9,10,11,12,13,14,15,16]));
    expect(harm[1].every(p=>p.held&&p.odds.two==='1/1')).toBe(true);
    expect(harm.map(s=>[s[3].odds.one,s[4].odds.one])).toEqual([
        ['377/432','73/96'],[undefined,undefined],['377/432','377/432']]);
    expect([harm[0],harm[2]].every(s=>s.slice(2,6).every(p=>p.maintained&&!p.held&&p.chosen==='one'&&p.mode===1))).toBe(true);
    expect(hunger.map(p=>[p.at,p.odds.two,p.mode,p.chosen])).toEqual([[3,'1/3',2,'two'],[3,'1/2',3,'two']]);
}

function selector(){
    const total={cases:0,rankings:0,protected:0,reminded:0,contest:0,native:0,ids:0,priorities:0,blindErrors:0};
    for(const a of [0,1,2,3])for(const b of [0,1,2,3])for(const c of [0,1,2,3])
    for(const slots of [0,1,2,3])for(const support of [false,true])for(const cue of [false,true])
    for(const prior of [[],[1],[2],[3]]){
        const cards=[a,b,c].map((priority,i)=>({id:i+1,priority}));
        const full=selectMaintained(cards,prior,slots,support,cue);
        const x=attend(cards,prior,slots,support,cue);
        expect(x.choice).toEqual(full);
        total.cases++;total[x.path]++;total.ids+=x.ids;total.priorities+=x.priorities;
        if(slots===1){
            total.rankings++;
            if(prior.length&&prior[0]!==full.selected[0])total.blindErrors++;
        }
    }
    const absent=[{id:3,priority:0},{id:2,priority:0}];
    for(const cards of [absent,[],[...absent,{id:1,priority:0}]]){
        expect(attend(cards,[1],1,true,true).choice).toEqual(selectMaintained(cards,[1],1,true,true));
    }
    return total;
}

const arms=[
    {name:'off',support:false,priority:3,capacity:2},
    {name:'on',support:true,priority:3,capacity:2},
    {name:'weak',support:false,priority:1,capacity:2},
    {name:'wide',support:false,priority:3,capacity:3}
];
type Arm=typeof arms[number];
function workspace(os:readonly V[],arm:Arm){
    const tag=key(text(WORK));
    return os.flatMap(v=>{
        if(typeof v==='boolean'||v.kind!=='list'||v.items.length!==10||key(v.items[0])!==tag)return [];
        const w=v.items,at=Number(uint(w[1])),prior=rows(w[3]).map(x=>Number(uint(x)));
        const cards=rows(w[2]).map(x=>{const [id,p]=rows(x);return {id:Number(uint(id)),priority:Number(uint(p))};});
        const cue=rows(w[6])[4]===true;
        const x=attend(cards,prior,arm.capacity-1,arm.support,cue);
        expect(x.choice).toEqual({selected:rows(w[4]).map(i=>Number(uint(i))),control:Number(uint(w[5]))});
        return [{at,prior,cards,cue,...x}];
    });
}
type Point={at:number;state:string;outputs:string;trace:string;decisions:string};
async function paired(arm:Arm,calls:Call[],reference:Point[],candidate:Point[]){
    const {fixture}=work!;
    const b=fixture(arm.support,arm.priority,arm.capacity),model=await prepareCharacterModel(b.s);
    async function run(points:Point[]){
        const actor=await createCharacterRun(model,b.d);
        while(await actor.settleNextInstant()){
            if(points.length>=96)throw Error('M446 cap');
            const s=actor.snapshot();
            points.push({at:Number(s.clock),state:hash(s.state),outputs:hash(s.outputs),trace:hash(s.trace),
                decisions:hash(actor.decisionHistory())});
            if(points===candidate)expect(points.at(-1)).toEqual(reference[points.length-1]);
        }
        expect(actor.diagnostic()).toBeUndefined();
        return {identity:hash(actor.runIdentity()),save:hash(actor.save()),snapshot:actor.snapshot()};
    }
    const full=await run(reference);
    const finish=install(version,calls);
    try{
        const trial=await run(candidate);
        finish();
        expect([trial.identity,trial.save,candidate]).toEqual([full.identity,full.save,reference]);
        const os=rows(decode(trial.snapshot.outputs)),decisions=os.filter(isDecision).map(decision);
        const reports=workspace(os,arm),costs=[...(await traceCosts(trial.snapshot.trace)).values()];
        const sum=(xs:number[])=>xs.reduce((a,b)=>a+b,0);
        return {arm,identity:trial.identity,save:trial.save,reports,decisions,
            events:sum(costs.flatMap(x=>Object.values(x.events))),wakes:candidate.length,
            draws:sum(costs.map(x=>x.draws.length+x.otherDrawRecords)),
            outputs:os.length,traces:rows(decode(trial.snapshot.trace)).length};
    }finally{vi.restoreAllMocks();}
}
type Trial={calls:Call[];reference:Point[];candidate:Point[];result?:Awaited<ReturnType<typeof paired>>};
const data={version,decoder,grid:undefined as ReturnType<typeof selector>|undefined,
    controls:undefined as ReturnType<typeof challenges>|undefined,trials:[] as Trial[]};
function verify(r:typeof data){
    expect([r.version,r.decoder]).toEqual([version,decoder]);
    expect(r.grid?.cases).toBe(4096);
    expect(r.grid?.rankings).toBe(1024);
    expect(r.grid!.blindErrors).toBeGreaterThan(0);
    checkChallenges(r.controls!);
    expect(r.trials.map(t=>t.result?.arm)).toEqual(arms);
    for(const [i,t] of r.trials.entries()){
        const {reports,decisions}=t.result!;
        expect(t.candidate).toEqual(t.reference);
        expect(t.calls.map(c=>[c.at,c.reasons])).toEqual(decisions.map(d=>[d.at,d.reasons]));
        expect(t.calls.length).toBeGreaterThanOrEqual(5);
        for(const [j,c] of t.calls.entries())if(c.path===version){
            const d=decisions[j];
            expect([c.decoder,d.mode,d.status,d.odds[d.chosen],d.rolls]).toEqual([decoder,1,3,'1/1',0]);
        }
        const at=(n:number)=>reports.find(x=>x.at===n)!;
        expect(at(6).choice.selected).toContain(1);
        expect(at(7).choice.selected).toEqual([[2],[1],[1],[2,1]][i]);
        expect(at(8).choice.selected).toContain(1);
        expect(at(10).choice.selected).toEqual([3]);
        expect(decisions.find(x=>x.at===10)?.chosen).toBe('none');
        if(i===1)expect(at(7).path).toBe('protected');
    }
    expect(r.trials.flatMap(t=>t.calls).some(c=>c.path===version)).toBe(true);
}
it('R8 focus, displacement and challenges from current evidence',async()=>{
    await receipt('R8',['src/test/characterTaskFocus.test.ts','src/test/fixtures/taskFocus.ts',
        'src/test/fixtures/assembledWorkFinal.ts','src/test/fixtures/assembledWorkMaintenance.ts',
        'src/test/fixtures/reductionObservation.ts',archive(472),archive(479),
        ...['workMaintenance','execution','arbitration','configurationMath','standingRounding','reasons']
            .map(n=>'src/assembled/'+n+'.ts')],data,async()=>{
        data.grid=selector();
        data.controls=challenges();
        checkChallenges(data.controls);
        for(const arm of arms){
            const trial:Trial={calls:[],reference:[],candidate:[]};
            data.trials.push(trial);
            trial.result=await paired(arm,trial.calls,trial.reference,trial.candidate);
            console.info('R8',arm.name,trial.calls.map(c=>[c.at,c.path]));
        }
        verify(data);
    },verify);
},3600000);
