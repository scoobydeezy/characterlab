import { dataRecord as rec,dataField as f,dataItems,dataKey as key,dataUnsigned as uint }
    from '../../campaign2/canonicalData';
import { signed,type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { bodyId } from '../../assembled/bodyIdentifiers';
import { routes,type Meter } from './observationRoutes';
import { middleId,type Block } from './chainCodec';

const items = (v:V)=>dataItems(v,'list');
const owners = routes.map(r=>key(bodyId(1036,'seam/assembled-'+({
    body:'body',person:'person-inference',current:'reward-experience',
    consequence:'reward-experience',sleep:'sleep'
})[r.lane])));
type Lane = typeof routes[number]['lane'];
export type Schedule = Pick<Meter,'at'|'positions'|'slots'|Lane>;
export type Page = Block & { positions:number };
type Pending = { route:number; step:number; sequence:bigint; payload:V; parent:bigint };
function parent(v:V) {
    const ids = items(f(rec(v,130n),8n));
    if (ids.length !== 1) throw Error('Ambiguous parent');
    return uint(ids[0]);
}

// Only the live W6 scheduler supplies counts. A sealed archive is read
// separately. The proof has neither row offsets nor a list of past links.
export function commit(at:bigint,original:readonly V[],schedule:Schedule) {
    const { positions,slots } = schedule;
    const cost = { retained:original.length-positions,marks:positions,inspected:0,children:0,
        peakPending:0,identities:0,exceptions:0,terminals:0 };
    const fix:Block['fix'] = [];
    if (BigInt(schedule.at) !== at || positions < 0 || positions > original.length ||
        routes.reduce((n,r)=>n+schedule[r.lane],0) !== positions) throw Error('Wrong schedule');
    if (!positions) {
        if (slots) throw Error('Unfinished grants');
        return { page:{ at,trace:original,fix,positions },cost };
    }

    const trace:V[] = [], pending = new Map<bigint,Pending>();
    // Multiple ordinary records can describe one event. A mark cannot.
    const identities = new Map<bigint,boolean>();
    const remaining = routes.map(r=>schedule[r.lane]);
    let high = -1n, lastChild = -1n, phase = -1n, sequence = -1n;
    const due = key(signed(at));
    function visit(id:bigint,p:bigint,s:bigint,mark:boolean) {
        if (identities.get(id) || mark && identities.has(id)) throw Error('Duplicate allocation');
        identities.set(id,mark);
        // Finalizers can repeat older ordinary records. A mark may
        // never cross a later phase or an already scheduled peer.
        if ((mark || phase <= 124n) && (p < phase || p === phase && s < sequence))
            throw Error('Changed schedule order');
        if (p > phase || p === phase && s > sequence) { phase = p; sequence = s; }
    }
    function wait(id:bigint,entry:Pending) {
        if (pending.has(id) || identities.has(id)) throw Error('Reused child');
        pending.set(id,entry);
        cost.peakPending = Math.max(cost.peakPending,pending.size);
    }
    for (const v of original) {
        cost.inspected++;
        if (typeof v !== 'boolean' && v.kind === 'list') {
            const values = items(v).map(uint);
            const [id,s,child,next] = values, entry = pending.get(id);
            if (!entry || values.length !== 4 || s !== entry.sequence || child <= id ||
                child <= lastChild || child-id !== next-s) throw Error('Broken allocation');
            const { route,step } = entry, r = routes[route];
            if (step >= r.steps.length-1 || --remaining[route] < 0) throw Error('Extra mark');
            visit(id,r.steps[step].phase,s,true);
            // W7 predicts only the first child's successor. All earlier
            // allocations predate the phase 10 or 120 producer's own.
            if (step === 0) {
                if (r.steps.length === 4) middleId(id,high,child,fix);
                high = child;
            }
            lastChild = child;
            pending.delete(id);
            wait(child,{ route,step:step+1,sequence:next,parent:id,payload:entry.payload });
            continue;
        }

        trace.push(v);
        const row = rec(v,160n), e = rec(f(row,4n),130n);
        const id = uint(f(e,1n)), p = uint(f(e,3n)), s = uint(f(e,4n));
        visit(id,p,s,false);
        if (p === 10n || p === 11n || p === 120n || p === 121n) {
            const name = key(f(e,5n));
            const i = routes.findIndex(r=>r.source === name && r.start === p+1n);
            for (const value of items(f(row,18n))) {
                cost.children++;
                const child = rec(value,130n), first = uint(f(child,1n));
                if (first > high) high = first;
                if (i < 0 || !schedule[routes[i].lane] || key(f(child,5n)) !== routes[i].steps[0].code) continue;
                const seq = uint(f(child,4n));
                if (parent(child) !== id || key(f(child,2n)) !== due || uint(f(child,3n)) !== p+1n ||
                    seq <= s || key(f(row,5n)) !== owners[i]) throw Error('Invalid producer');
                wait(first,{ route:i,step:0,sequence:seq,payload:f(child,6n),parent:id });
            }
        }
        if (p !== 13n && p !== 14n && p !== 124n) continue;
        const name = key(f(e,5n)), i = routes.findIndex(r=>r.steps.at(-1)!.code === name);
        if (i < 0 || !schedule[routes[i].lane] || key(f(row,5n)) !== owners[i]) continue;
        const end = pending.get(id);
        if (!end || end.route !== i || end.step !== routes[i].steps.length-1 ||
            routes[i].steps[end.step].phase !== p || s !== end.sequence || parent(e) !== end.parent ||
            key(f(e,2n)) !== due || key(f(e,6n)) !== key(end.payload)) throw Error('Invalid consumer');
        pending.delete(id);
        cost.terminals++;
    }
    if (pending.size || remaining.some(n=>n !== 0) || cost.terminals !== slots || trace.length !== cost.retained)
        throw Error('Incomplete proof');
    cost.identities = identities.size;
    cost.exceptions = fix.length;
    return { page:{ at,trace,fix,positions },cost };
}
