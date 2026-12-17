import {it,expect} from 'vitest';
import {read,receipt,hash} from './fixtures/researchReceipt';
import {loadBreadthArm,readBreadthManifest} from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import {decodeCognitive} from '../assembled/codecs';
import {restoreAuthoritativeState,statePathValue,type StatePath} from '../substrate/state';
import {list,set,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {dataKey as key,dataRecord as rec,dataField as f,dataItems} from '../campaign2/canonicalData';
import {readCatalog,validateSeedCatalog,recognitionSignals} from '../assembled/recognition';
import {readSymbolMapping} from '../assembled/recognitionSymbols';
import {INITIAL_RECOGNITION_DERIVATION as rule,type PermittedRecognitionCueEvidence as Cue} from '../semanticBinding/recognition';
import {text,unsigned as u} from '../substrate/canonicalEncoding';

type Entry={path:StatePath;value:V};
const identity=(e:Entry)=>key(list([statePathValue(e.path),e.value]));
const signature=(rows:Entry[])=>hash(JSON.stringify(rows.map(identity).sort()));
const candidate=(e:Entry)=>e.path.rootStateTypeId===243n&&e.path.fieldId===1n;
const symbol=(e:Entry)=>e.path.rootStateTypeId===243n&&e.path.fieldId===2n;
const relevant=(e:Entry)=>candidate(e)||symbol(e)||e.path.rootStateTypeId===268n&&e.path.fieldId===1n;

// Fixed versioned domain. A changed value at the same path never
// inherits the original payload. The mask belongs to one private holder.
function dictionary(domain:Entry[]){
    const slots=domain.map(identity);
    function encode(rows:Entry[]){
        const exceptions:Entry[]=[];
        let mask=0n;
        for(const e of rows){
            const i=slots.indexOf(identity(e));
            if(i<0)exceptions.push(e);
            else mask|=1n<<BigInt(i);
        }
        return {mask,exceptions};
    }
    function decode({mask,exceptions}:ReturnType<typeof encode>){
        return [...domain.filter((_,i)=>!!(mask&(1n<<BigInt(i)))),...exceptions];
    }
    return {encode,decode};
}
function bindings(rows:Entry[]){
    return [...rows.filter(candidate).flatMap(e=>{
        const c=readCatalog(e.value);
        return c.recognitionTemplateIds.map(token=>({token,id:c.candidateSemanticReferentId,
            observer:c.observerId,source:{kind:'retained-template-match' as const,recognitionTemplateId:token}}));
    }),...rows.filter(symbol).map(e=>{
        const m=readSymbolMapping(e.value);
        return {token:m.perceivedIdentitySymbolId,id:m.candidateSemanticReferentId,observer:m.observerId,
            source:{kind:'identity-claim-mapping' as const,perceivedIdentitySymbolId:m.perceivedIdentitySymbolId,
                observerSymbolCandidateMappingId:m.observerSymbolCandidateMappingId}};
    })];
}
const runCases=(domain:Entry[],pack:ReturnType<typeof dictionary>)=>{
    const all=bindings(domain),names=all.map(b=>b.token);
    // This probe's namespace has distinct tokens. An index supports
    // multiple candidates per token, preserving the original slot IDs.
    const reverse=new Map<string,number[]>();
    all.forEach((b,i)=>reverse.set(b.token,[...reverse.get(b.token)??[],i]));
    expect(new Set(names).size).toBe(7);
    const multi=domain.find(e=>candidate(e)&&readCatalog(e.value).recognitionTemplateIds.length>1)!;
    const original=rec(multi.value,228n),fields=new Map(original.fields);
    fields.set(4n,set(dataItems(f(original,4n),'set').slice(0,1)));
    const edited={...multi,value:{...original,fields}};
    validateSeedCatalog(edited.value,multi.value);
    const access=recognitionSignals(list([list([u(1),text(names[0]),true,false])]),
        {templates:names,symbols:['name/alias'],cueAccess:true});
    expect(access.signals).toHaveLength(0);
    return [domain,domain.filter(e=>!symbol(e)),domain.map(e=>e===multi?edited:e),domain.filter(e=>!candidate(e)&&!symbol(e))].map(rows=>{
        const encoded=pack.encode(rows),decoded=pack.decode(encoded);
        expect(signature(decoded)).toBe(signature(rows));
        const allowed=bindings(rows),local=bindings(decoded);
        const serialize=(v:unknown)=>JSON.stringify(v,(_,x)=>typeof x==='bigint'?String(x):x);
        const active=new Set(local.map(serialize));
        const outcomes:Record<string,number>={};
        let scans=0,visits=0,cases=0;
        for(let n=0;n<3**names.length;n++){
            const signals=new Map<string,number>();
            names.forEach((token,i)=>{const s=Math.floor(n/3**i)%3;if(s)signals.set(token,s);});
            const selected=[...signals.keys()].reverse().flatMap(k=>reverse.get(k)!).sort((a,b)=>a-b);
            scans+=all.length;visits+=selected.length;
            function cues(indices:number[],fast:boolean):Cue[]{
                return indices.flatMap(i=>{
                    const b=all[i],polarity=signals.get(b.token);
                    if(!polarity||!(fast?active.has(serialize(b)):allowed.some(a=>a.token===b.token&&a.id===b.id)))return [];
                    return [{experienceId:8n,observerId:b.observer,perceptualReferentId:{observerId:b.observer,observerTrackSequence:1n},
                        recognitionCueEvidenceId:BigInt(i+10),candidateSemanticReferentId:b.id,recognitionCueSource:b.source,
                        cuePolarity:polarity===1?'SupportsCandidate' as const:'ContradictsCandidate' as const,
                        supportingExperienceEvidenceRefs:[{kind:'perceived-binding' as const,perceivedBindingId:1n}],
                        occurredAt:2n,transformationVersion:'probe'}];
                });
            }
            const a=cues(all.map((_,i)=>i),false),b=cues(selected,true);
            if(serialize(a)!==serialize(b))throw Error('cue drift '+n);
            for(const prior of [undefined,...new Set(allowed.map(v=>v.id))]){
                const x=rule.derive(a,prior),y=rule.derive(b,prior);
                if(serialize(x)!==serialize(y))throw Error('resolution drift '+n);
                const k=y.kind==='no-update'?y.reason:y.kind;
                outcomes[k]=(outcomes[k]??0)+1;cases++;
            }
        }
        return {mask:String(encoded.mask),exceptions:encoded.exceptions.length,scans,visits,cases,outcomes};
    });
};
it('R27 recognition membership and sparse cues',async()=>{
    const data={path:'private-knowledge/1',states:[] as {id:string;arm:number;hash:string;rows:number;mask:string;exceptions:number}[],
        points:0,mutations:0,slots:0,examples:[] as ReturnType<typeof runCases>};
    await receipt('R27',['src/test/characterR27.test.ts','src/assembled/recognition.ts','src/semanticBinding/recognition.ts'],data,async()=>{
        const m=readBreadthManifest(manifest),controls=read('CONTROLS');
        const states=[];
        for(const c of m.cases)for(const arm of [0,1]){
            const {input}=await loadBreadthArm(m,c,arm);
            const rows=restoreAuthoritativeState(decodeCognitive(input.initialState)).entries().filter(relevant);
            states.push({id:c.id,arm,rows});
            const control=controls.arms.find((a:{id:string;arm:number})=>a.id===c.id&&a.arm===arm);
            for(const p of control.points){
                data.points++;
                for(const k of ['243/1','243/2','268/1'])data.mutations+=p.mutations[k]??0;
            }
        }
        const domain=[...new Map(states.flatMap(s=>s.rows.map(e=>[identity(e),e] as const))).values()];
        const pack=dictionary(domain);data.slots=domain.length;
        for(const {id,arm,rows} of states){
            const compressed=pack.encode(rows),result=pack.decode(compressed);
            expect(signature(result)).toBe(signature(rows));
            data.states.push({id,arm,rows:rows.length,hash:signature(result),mask:String(compressed.mask),exceptions:compressed.exceptions.length});
        }
        data.examples=runCases(domain,pack);
    },out=>{
        expect([out.states.length,out.slots,out.points,out.mutations]).toEqual([30,8,278,0]);
        expect(out.states.reduce((n,s)=>n+s.rows,0)).toBe(212);
        expect(out.examples[0].outcomes.AmbiguousCandidates).toBeGreaterThan(0);
        expect(out.examples[2].exceptions).toBe(1);
        expect(out.examples[3].outcomes).toEqual({NoQualifyingCandidate:2187});
    });
},90000);
