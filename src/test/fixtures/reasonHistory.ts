// S16. Alternate history for already admitted, settled 0.186 decisions.
// The live compiler, evidence owners, draw session and save contract are unchanged.
import {canonicalDecode,canonicalEncode as encode,type CanonicalValue as V,
    list,record,bytes,text} from '../../substrate/canonicalEncoding';
import {decodeCognitive,receivingRecord as rec} from '../../assembled/codecs';
import {compileDescribedReasons} from '../../assembled/reasons';
import {dataItems,dataField as f,dataKey as key,dataText} from '../../campaign2/canonicalData';
import {sha} from './pressureAlternative';

export const version='characterlab/reasonHistory/1',decoder='reasonHistoryDecoder/1';
const full=version+'/full';
const rows=(v:V)=>dataItems(v,'list');
const is=(v:V,t:bigint)=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===t;
const hash=(v:V)=>sha(encode(v));
export type Law={model:string;dice:V};
type Context=ReturnType<typeof rec>;
const contexts=(s:Context)=>rows(f(s,12n)).filter(v=>is(v,408n)).map(v=>rec(v,408n));
const id=(v:Context)=>key(f(v,1n));
const withReasons=(v:Context,rs:V)=>record(v.schema,new Map(v.fields).set(3n,rs));

// Project only the journal fields. Copies of the same reason context in
// expressions and executions are not additional logical observations.
function journal(save:Context,table:Map<string,V>,reading=false) {
    let copies=0;
    function project(v:V):V {
        if (typeof v==='boolean') return v;
        switch (v.kind) {
            case 'record': {
                if (v.schema.typeId===407n) throw Error('Unbound reason in history');
                if (v.schema.typeId===408n) {
                    if (reading && rows(f(v,3n)).length) throw Error('Unexpected stored reason');
                    const next=table.get(id(v));
                    if (!next) throw Error('Missing reason occurrence');
                    copies++;
                    return withReasons(v,next);
                }
                return record(v.schema,new Map([...v.fields].map(([k,x])=>[k,project(x)])));
            }
            case 'list': case 'set':return {...v,items:v.items.map(project)};
            case 'map':return {...v,entries:v.entries.map(([a,b])=>[project(a),project(b)] as const)};
            case 'typedIdentifier':return {...v,payload:project(v.payload)};
            default:return v;
        }
    }
    const fields=new Map(save.fields);
    for (const n of [11n,12n]) fields.set(n,project(f(save,n)));
    return {body:record(save.schema,fields),copies};
}

function summary(v:Context) {
    const raw=rec(f(v,2n),403n),nuclei=rows(f(v,3n));
    const descriptions=[...rows(f(raw,6n)),...rows(f(raw,7n))];
    const reasons=nuclei.map(x=>{
        const n=rec(x,407n),roles=rec(f(n,2n),406n),scores=f(rec(f(n,7n),424n),1n);
        if (typeof scores==='boolean'||scores.kind!=='map') throw Error('Score distribution');
        return {hash:hash(x),fields:n.fields.size,contributions:rows(f(roles,4n)).length,
            scores:scores.entries.length};
    });
    return {id:id(v),raw:hash(raw),signals:descriptions.length,
        direct:rows(f(raw,7n)).map(d=>hash(f(rec(rows(d)[2],402n),3n))),reasons};
}

// No report, outcomes, decisions, expanded save or expected hashes are supplied
// to the reconstruction algorithm. Calibration is selected by the bound model.
export function readArchive(archive:Uint8Array,law:Law) {
    const packet=rows(canonicalDecode(archive));
    if (packet.length!==4) throw Error('Archive arity');
    const [tag,calibration,digest,data]=packet,path=dataText(tag);
    if (path!==version&&path!==full) throw Error('Archive version');
    if (dataText(calibration)!==hash(law.dice)) throw Error('Wrong frozen calibration');
    if (typeof data==='boolean'||data.kind!=='bytes') throw Error('Archive body');
    const save=rec(decodeCognitive(data.value),132n);
    if (hash(f(save,2n))!==law.model) throw Error('Wrong frozen model');
    const table=new Map<string,V>();
    let built=0;
    if (path===version) for (const v of contexts(save)) {
        const raw=rec(f(v,2n),403n);
        if (raw.schema.schemaVersion!==4n||table.has(id(v))||rows(f(v,3n)).length)
            throw Error('Ineligible reason context');
        // Frozen semantic function, no simulation, state reads, draws or history replay.
        const {nuclei}=compileDescribedReasons(raw,law.dice,5,'SourceCoverage',true,true);
        built+=nuclei.length;
        table.set(id(v),list(nuclei));
    }
    const expanded=path===version?journal(save,table,true):{body:save,copies:0};
    const restored=path===version?encode(expanded.body):data.value;
    if (sha(restored)!==dataText(digest)) throw Error('Archive integrity');
    const decoded=rec(expanded.body,132n);
    return {restored,outputs:rows(f(decoded,12n)),trace:rows(f(decoded,11n)),
        work:{decoder:path===version?decoder:'full',compiled:table.size,built,copies:expanded.copies}};
}

export function writeArchive(input:Uint8Array,law:Law) {
    const save=rec(decodeCognitive(input),132n);
    if (hash(f(save,2n))!==law.model) throw Error('Wrong frozen model');
    const entries=contexts(save),table=new Map<string,V>();
    let active=false;
    for (const v of entries) {
        if (table.has(id(v))) throw Error('Ambiguous reason occurrence');
        const ns=rows(f(v,3n));
        if (rec(f(v,2n),403n).schema.schemaVersion!==4n ||
            ns.some(n=>rec(n,407n).schema.schemaVersion!==3n)) break;
        active ||= ns.length>0;
        table.set(id(v),list([]));
    }
    const compact=active&&table.size===entries.length;
    const projected=compact?journal(save,table):{body:save,copies:0};
    const payload=compact?encode(projected.body):input;
    const archive=encode(list([text(compact?version:full),text(hash(law.dice)),text(sha(input)),bytes(payload)]));
    return {archive,work:{path:compact?version:'full',copies:projected.copies,
        contexts:compact?entries.map(summary):[],archive:sha(archive)}};
}
