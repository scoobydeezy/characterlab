import { decodeCognitive as decode } from '../../assembled/codecs';
import { dataField, dataItems, dataKey as key, dataUnsigned, dataText, dataIdentity } from '../../campaign2/canonicalData';
import type { CanonicalValue as V } from '../../substrate/canonicalEncoding';

// Count only. Never pass trace data back to cognition or persist a private value.
const rows = (v:V) => dataItems(v,'list');
function field(v:V,i:number) {
    if (typeof v === 'boolean' || v.kind !== 'record') throw Error('Expected canonical record');
    return dataField(v,BigInt(i));
}
const slot = (path:V) => dataUnsigned(field(path,1))+'/'+dataUnsigned(field(path,2));
const count = (o:Record<string,number>) => Object.values(o).reduce((x,y) => x+y,0);
type Point = { at:number; events:Record<string,number>; contributions:Record<string,number>;
    mutations:Record<string,number>; outputAdds:number; draws:unknown[]; otherDrawRecords:number;
    episodeAdds:number; episodeRemovals:number };
export function demand(p:Point) {
    const has = (name:string) => !!p.events[JSON.stringify([1001,'event/'+name])];
    const decision = has('deliberation-opportunity'), attempt = has('task-attempt');
    return { at:p.at, decision, attempt, social:has('assembled-social-source'), recall:has('assembled-memory-recall'),
        events:count(p.events), traces:count(p.contributions), outputs:p.outputAdds, changes:count(p.mutations),
        draws:p.draws.length, other:p.otherDrawRecords, adds:p.episodeAdds, removes:p.episodeRemovals };
}

function owners(state:Uint8Array) {
    const result = new Map<string,{ group:string; value:string }>();
    for (const leaf of dataItems(decode(state),'set')) {
        const path = field(leaf,1);
        result.set(key(path),{ group:slot(path),value:key(field(leaf,2)) });
    }
    return result;
}
export function byTime(trace:Uint8Array) {
    const groups = new Map<number,V[]>();
    for (const t of rows(decode(trace))) {
        const time = field(field(t,4),2);
        if (typeof time === 'boolean' || time.kind !== 'signed') throw Error('Trace clock');
        const at = Number(time.value), g = groups.get(at) ?? [];
        g.push(t);
        groups.set(at,g);
    }
    return groups;
}
type Flags = { name:string; phase:number; read:boolean; write:boolean; draw:boolean; registered:boolean };
export function access(before:Uint8Array,after:Uint8Array,trace:V[]) {
    const start = owners(before), end = owners(after);
    const events = new Map<bigint,Flags>();
    const changes = new Set<string>(), touched = new Set<string>(), writes = new Set<string>();
    const registered = new Set<string>(), affected = new Set<string>(), accessed = new Set<string>();
    const seen = new Set<string>(), paths = new Map<string,Set<string>>();
    const read = { primary:0, derived:0, absent:0, fromStart:0, different:0, repeated:0 };
    const bySlot:Record<string,{ calls:number; absent:number; repeated:number; writes:number }> = {};
    const bucket = (p:V) => bySlot[slot(p)] ??= { calls:0,absent:0,repeated:0,writes:0 };
    let diffs = 0, patches = 0, drawRecords = 0, sameValue = 0;
    for (const t of trace) {
        const e = field(t,4), id = dataUnsigned(field(e,1)), phase = Number(dataUnsigned(field(e,3)));
        const flag = events.get(id) ?? { name:dataText(dataIdentity(field(e,5)).payload),phase,
            read:false,write:false,draw:false,registered:false };
        events.set(id,flag);
        for (const pattern of rows(field(t,10))) {
            registered.add(slot(pattern));
            flag.registered = true;
        }
        for (const r of rows(field(t,11))) {
            flag.read = true;
            const p = field(r,2), b = bucket(p);
            read.primary++;
            b.calls++;
            // Equality of two audit reads is retrospective. Even equal reads
            // give no prospective authority to reuse a different reader's data.
            const match = phase+'/'+key(field(t,5))+'/'+key(field(t,6))+'/'+key(r);
            if (seen.has(match)) { read.repeated++; b.repeated++; }
            seen.add(match);
            if (field(r,3) !== true) b.absent++;
            function visit(path:V,present:V,value:V) {
                const k = key(path), versions = paths.get(k) ?? new Set<string>();
                versions.add(present === true ? key(value) : 'missing');
                paths.set(k,versions);
                accessed.add(k);
                touched.add(k);
                affected.add(slot(path));
                if (present !== true) read.absent++;
                else if (start.get(k)?.value === key(value)) read.fromStart++;
                else read.different++;
            }
            visit(p,field(r,3),field(r,4));
            for (const dep of rows(field(r,5))) {
                const [source,present,value] = rows(dep);
                read.derived++;
                visit(source,present,value);
            }
        }
        const draws = rows(field(t,14)).length;
        if (draws) flag.draw = true;
        drawRecords += draws;
        function write(path:V) {
            flag.write = true;
            writes.add(key(path));
            touched.add(key(path));
            affected.add(slot(path));
        }
        for (const op of rows(field(field(t,16),1))) {
            patches++;
            write(field(op,1));
        }
        for (const change of rows(field(t,17))) {
            diffs++;
            const p = field(change,1);
            write(p);
            bucket(p).writes++;
            if (field(change,2) === field(change,4) && key(field(change,3)) === key(field(change,5))) sameValue++;
        }
    }
    for (const k of new Set([...start.keys(),...end.keys()])) {
        if (start.get(k)?.value !== end.get(k)?.value) changes.add(k);
    }
    const flags = [...events.values()];
    const kinds:Record<string,number> = {};
    for (const e of flags) {
        const role = e.read || e.write || e.draw ? 'direct' : e.registered ? 'domainOnly' : 'neither';
        kinds[role] = (kinds[role] ?? 0)+1;
    }
    const prior = [...start.keys()], named = new Set([...registered,...affected]);
    const byName:Record<string,number> = {};
    for (const e of flags) if (!e.read && !e.write && !e.draw && !e.registered) byName[e.name] = (byName[e.name] ?? 0)+1;
    return { events:events.size, traces:trace.length,kinds,byName,read,bySlot,diffs,patches,sameValue,drawRecords,
        start:start.size,end:end.size,changed:changes.size,unexplained:[...changes].filter(k => !writes.has(k)).length,
        multiVersion:[...paths.values()].filter(v => v.size > 1).length,
        readPrior:prior.filter(k => accessed.has(k)).length, writePrior:prior.filter(k => writes.has(k)).length,
        unionPrior:prior.filter(k => touched.has(k)).length,
        familyPrior:prior.filter(k => named.has(start.get(k)!.group)).length };
}
