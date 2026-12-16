import {it,expect,vi} from 'vitest';
import {receipt,digest,hash} from './fixtures/researchReceipt';
import {affectRetrievalCases} from './affectRetrievalFixtures';
import {createAffectRetrievalRun,restoreAffectRetrievalRun,type Frame,type Law,type Carry} from '../campaign3/affectRetrieval';
import * as retrieval from '../campaign3/recollectionProduction';
import {ExactRational as Q} from '../substrate/exactMath';

const ratio=(x:Q)=>x.numerator+'/'+x.denominator;
const one=Q.of(1n);
// This interface deliberately has no truth, current report or current belief field.
type Prior={at:number;p:number|null;s:number|null;v:number|null;c:number|null};
function authorized(f:Frame,belief:number|null):Prior{
    return {at:f.at,p:belief,s:f.contextVisible?f.severity:null,
        v:f.contextVisible?f.vulnerability:null,c:f.contextVisible?f.control:null};
}
function disclose({at,p,s,v,c}:Prior):Carry{
    if(p===null||s===null||v===null||c===null)return {at,status:'Unavailable',exposure:null,uncontrolled:null};
    const num=BigInt(p)*BigInt(s)*BigInt(1000+v);
    return {at,status:'Known',exposure:ratio(Q.of(num,2000000000n)),
        uncontrolled:ratio(Q.of(num*BigInt(1000-c),2000000000000n))};
}
function gain(prior:Prior|null,now:number,law:Law){
    if(!prior)return one;
    const {at,p,s,v,c}=prior;
    if(at>=now)throw Error('requires completed prior appraisal');
    if(law==='NoFeedback'||p===null||s===null||v===null||c===null)return one;
    const num=BigInt(p)*BigInt(s)*BigInt(1000+v);
    if(law==='ExposureGain')return Q.of(2000000000n+num,2000000000n);
    const den=law==='HalfGain'?4000000000000n:2000000000000n;
    return Q.of(den+num*BigInt(1000-c),den);
}

const cases=affectRetrievalCases();
const low=structuredClone(cases.currentReport);low[0].report=0;
const half=structuredClone(cases.high);
half[0].report=500;half[2].severity=500;half[2].vulnerability=500;half[2].control=500;
const controlledLow=structuredClone(low);controlledLow[2].control=1000;
const specs:{name:string;frames:Frame[];law:Law}[]=Object.entries({...cases,correctedLow:low,half,controlledLow}).map(([name,frames])=>({name,frames,law:'UncontrolledGain'}));
specs.push({name:'exposure',frames:cases.controlled,law:'ExposureGain'},
    {name:'damped',frames:cases.high,law:'HalfGain'},{name:'off',frames:cases.high,law:'NoFeedback'});

type Mode='reference'|'prior'|'repeat'|'restore';
async function execute(spec:typeof specs[number],mode:Mode,saved?:Uint8Array){
    const {name,frames,law}=spec;
    const calls:string[]=[];
    let prior:Prior|null=null,belief:number|null=null;
    // Restore the dated operands from authorized history alone. The
    // component validates its own save by replaying the same prefix.
    const original=retrieval.prepareEventRecollections;
    if(mode!=='reference'){
        vi.spyOn(retrieval,'prepareEventRecollections').mockImplementation((subject,cue,at,calibration,read)=>{
            const omegaA=gain(prior,Number(at),law);
            calls.push(ratio(omegaA));
            const answer=original(subject,cue,at,{...calibration,omegaA},read);
            const f=frames[Number(at)-1];
            if(f.at>=3)prior=authorized(f,belief);
            if(f.reportVisible&&f.report!==null)belief=f.report;
            return answer;
        });
    }
    try{
        const run=saved?await restoreAffectRetrievalRun(law,frames,3,saved):createAffectRetrievalRun(law,frames);
        if(!saved)for(let i=0;i<3;i++)await run.step();
        const checkpoint=run.save();
        if(saved)expect(hash(checkpoint)).toBe(hash(saved));
        await run.step();
        const state=run.snapshot(),last=state.rows[3],third=state.rows[2];
        const operands=authorized(frames[2],third.beliefBefore);
        expect(disclose(operands)).toEqual(last.priorAffect);
        expect(disclose(authorized(frames[3],last.beliefBefore))).toEqual(last.affectAfter);
        if(mode!=='reference')expect(calls).toEqual(state.rows.map(r=>r.gain));
        const terminal=run.save();
        const result={name,mode,law,inputs:digest(frames),calls,checkpoint:hash(checkpoint),terminal:hash(terminal),
            observer:digest(run.observerView()),prior:operands,carry:last.priorAffect,
            current:{belief:last.beliefBefore,memory:last.memoryBefore,history:last.historyBefore,
                now:authorized(frames[3],last.beliefBefore)},gain:last.gain,scores:last.scores,
            selected:last.selected,detail:last.detail,published:state.history};
        return {result,checkpoint,terminal};
    } finally {vi.restoreAllMocks();}
}
type Entry=Awaited<ReturnType<typeof execute>>['result'];
it('R5 completed appraisal determines later recall after correction',async()=>{
    const data={version:'prior-factors/1',decoder:'affect-report/1',runs:[] as Entry[]};
    await receipt('R5',['src/test/characterAffectCarry.test.ts','src/test/affectRetrievalFixtures.ts',
        'src/campaign3/affectRetrieval.ts','src/campaign3/affectFactorComparison.ts','src/campaign3/recollectionProduction.ts'],data,async()=>{
        for(const spec of specs){
            const ref=await execute(spec,'reference');data.runs.push(ref.result);
            const cut=await execute(spec,'prior');data.runs.push(cut.result);
            expect(cut.terminal).toEqual(ref.terminal);
            if(spec.name==='currentReport'){
                const again=await execute(spec,'repeat');data.runs.push(again.result);
                const restore=await execute(spec,'restore',again.checkpoint);data.runs.push(restore.result);
                expect(restore.terminal).toEqual(cut.terminal);
                expect(again.terminal).toEqual(cut.terminal);
            }
        }
    },r=>{
        expect(r.runs.length).toBe(2*specs.length+2);
        const results=(name:string)=>r.runs.find(a=>a.name===name&&a.mode==='prior')!;
        for(const a of r.runs.filter(x=>x.mode!=='reference')){
            const ref=r.runs.find(b=>b.mode==='reference'&&b.name===a.name)!;
            expect(a.calls).toEqual(['1/1','1/1','1/1',a.gain]);
            expect({...a,mode:ref.mode,calls:[]}).toEqual(ref);
        }
        const high=results('currentReport'),low=results('correctedLow');
        expect(high.current).toEqual(low.current);
        expect([high.gain,low.gain,high.selected,low.selected]).toEqual(['2/1','1/1',1,2]);
        expect(high.published).not.toEqual(low.published);
        expect(results('high').observer).toBe(results('hidden').observer);
        expect(results('deniedReport').observer).toBe(results('deniedReportChanged').observer);
        expect(results('unknownControl').carry?.status).toBe('Unavailable');
        expect(results('controlled').carry).toMatchObject({exposure:'1/1',uncontrolled:'0/1'});
        expect(results('exposure').selected).toBe(1);
        expect(results('controlled').selected).toBe(2);
        expect(results('absentCue').selected).toBeNull();
        expect(results('emptyGraph').selected).toBe(2);
        expect(()=>gain(high.prior,3,'UncontrolledGain')).toThrow();
    });
});
