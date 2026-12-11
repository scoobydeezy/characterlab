import { decodeCognitive as decode, receivingRecord as rec } from '../assembled/codecs';
import { dataField as f, dataItems as items, dataKey as key, dataUnsigned as uint } from '../campaign2/canonicalData';
import { readQ,readDistribution } from '../campaign2/cognitiveMath';
import type { CanonicalValue as V } from '../substrate/canonicalEncoding';
import { labelsFor, type ProjectionContext } from './scenario';
export type Response = {
    id: string;
    at: number;
    verdict: string;
    forecast: string | null;
    tasks: string[];
    appraisals: {
        taskId: string;
        task: string;
        status: string;
        distance?: string;
    }[];
    candidates: {
        id: string;
        label: string;
    }[];
    execution: {
        requested: string;
        completed: string;
    }[];
    nuclei?:{action:string;roles:string;die:string;standing:string;situation:string;context?:string;distribution:string}[];
    margin?: string;
    conflict?: string;
    stake?: string;
};
const is = (v: V, t: bigint): v is Extract<V, {
    kind: "record";
}> => typeof v !== 'boolean' && v.kind === 'record' && v.schema.typeId === t;
const q = (v: V) => { const n = readQ(v); return n.numerator + '/' + n.denominator; };
const time = (v: V) => { if (typeof v === 'boolean' || v.kind !== 'signed')
    throw Error('Expected instant'); return Number(v.value); };
/** Only frozen operands of this decision and executions with the exact decision ID. */
export function projectResponses(outputs: Uint8Array | undefined, at: number, s: ProjectionContext): Response[] {
    if (!outputs)
        return [];
    const all = items(decode(outputs), 'list'), { label } = labelsFor(s);
    return all.filter(v => is(v, 409n)).filter(v => time(f(v, 2n)) === at).map(d => {
        const context = f(d, 3n), raw = f(rec(context, 408n), 2n), candidates = rec(f(rec(raw, 403n), 2n), 398n), motive = rec(f(candidates, 2n), 394n), concern = rec(f(motive, 2n), 388n), appraisal = rec(f(concern, 2n), 384n), workspace = rec(f(appraisal, 2n), 381n), forecast = rec(f(workspace, 5n), 380n), result = rec(f(d, 4n), 419n), tag = uint(f(result, 1n));
        const id = key(f(d, 1n)), chosen = tag === 3n ? rec(f(result, 2n), 420n) : undefined;
        const execution = all.filter(v => is(v, 433n)).flatMap(v => { const attempt = rec(f(v, 2n), 432n), plan = rec(f(attempt, 2n), 431n), intent = rec(f(plan, 2n), 425n), decision = rec(f(intent, 2n), 409n); return key(f(decision, 1n)) === id ? [{ requested: String(uint(f(plan, 3n))), completed: String(uint(f(v, 3n))) }] : []; });
        const nuclei=items(f(rec(context,408n),3n),'list').map(v=>{const n=rec(v,407n),roles=rec(f(n,2n),406n),nk=rec(f(n,1n),404n),candidate=rec(f(nk,1n),395n);const scalar=(v:V)=>typeof v!=='boolean'&&'value'in v?String(v.value):'Unavailable';return {action:label(f(candidate,2n)),roles:'Base '+q(f(roles,1n))+'; standing '+q(f(roles,2n))+'; situation '+q(f(roles,3n))+(roles.schema.schemaVersion>=2n?'; context '+q(f(roles,5n)):''),die:scalar(f(n,4n)),standing:scalar(f(n,5n)),situation:scalar(f(n,6n)),context:n.schema.schemaVersion>=2n?scalar(f(n,8n)):undefined,distribution:[...readDistribution(f(n,7n))].map(([score,p])=>score+': '+p.numerator+'/'+p.denominator).join('; ')};});
        return { nuclei,id, at, verdict: tag === 1n ? 'No candidate actions' : tag === 2n ? 'No usable decision reasons' : 'Choice resolved', forecast: uint(f(forecast, 1n)) === 2n ? q(f(rec(f(forecast, 2n), 361n), 1n)) : null,
            tasks: items(f(workspace, 4n), 'list').map(v => label(f(rec(v, 379n), 1n))),
            appraisals: items(f(appraisal, 3n), 'list').map(v => { const a = rec(v, 383n), distance = rec(f(a, 2n), 382n), t = uint(f(distance, 1n)); return { taskId: key(f(a, 1n)), task: label(f(a, 1n)), status: ({ 1: 'Unavailable: no forecast', 2: 'Below target', 3: 'Within target', 4: 'Above target' } as Record<number, string>)[Number(t)] ?? 'Unmapped appraisal', ...([2n, 4n].includes(t) ? { distance: q(f(distance, 2n)) } : {}) }; }),
            candidates: items(f(candidates, 3n), 'list').map(v => { const c = rec(f(rec(v, 397n), 1n), 395n); return { id: key(f(c, 2n)), label: label(f(c, 2n)) }; }), execution,
            ...(chosen ? { margin: q(f(chosen, 3n)), conflict: q(f(chosen, 5n)), stake: q(f(chosen, 6n)) } : {}) };
    });
}
