import { dataField, dataItems, dataKey, dataRecord, dataText, dataUnsigned } from '../../campaign2/canonicalData';
import { canonicalEncode, list, record, text, unsigned, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { AuthoritativeState, restoreAuthoritativeState } from '../../substrate/state';
import { decodeCognitive } from '../../assembled/codecs';
import { checkpoint, fingerprint, restore, type Checkpoint } from './outputHistory';
import { sha } from './pressureAlternative';

export const version = 'characterlab/minimumReturn/1', decoder = 'minimumReturnDecoder/1';
const rows = (v:V) => dataItems(v,'list');
const schema = [[373,1],[373,2],[373,3],[996,1],[996,2],[1000,3],
    [455,1],[455,2],[455,3],[455,4],[373,5],[373,6]].map(([root,field]) =>
    ({ rootStateTypeId:BigInt(root), fieldId:BigInt(field) }));
const columns = new Map(schema.map((p,i) => [p.rootStateTypeId+'/'+p.fieldId,i]));
type Entry = ReturnType<AuthoritativeState['entries']>[number];

// A saved StateLeaf set has no traversal order. Use one exact selector
// per group and a presence bit per distinct path. Never coalesce values.
// This representation is for the save boundary, not a mid-phase state.
export function fold(value:V) {
    const entries = restoreAuthoritativeState(value).entries(), other:Entry[] = [];
    const grouped = new Map<string,{ selector:V; slots:Map<number,Entry> }>();
    let probes = 0;
    for (const e of entries) {
        const { rootStateTypeId,fieldId,selectors } = e.path, s = selectors[0];
        const i = columns.get(rootStateTypeId+'/'+fieldId);
        if (i === undefined || selectors.length !== 1 || s.kind !== 'mapKey') { other.push(e); continue; }
        probes++;
        const id = dataKey(s.key), row = grouped.get(id) ?? { selector:s.key, slots:new Map<number,Entry>() };
        row.slots.set(i,e);
        grouped.set(id,row);
    }
    const groups:V[] = [];
    let joined = 0;
    for (const { selector,slots } of grouped.values()) {
        if (slots.size === 1) { other.push(...slots.values()); continue; }
        let mask = 0n;
        const values:V[] = [];
        for (const [i,e] of [...slots].sort(([i],[j]) => i-j)) {
            mask |= 1n << BigInt(i);
            values.push(e.value);
        }
        joined += slots.size;
        groups.push(list([selector,unsigned(mask),list(values)]));
    }
    const packet = list([text(version),text(decoder),new AuthoritativeState(other).canonicalValue(),list(groups)]);
    return { packet,cost:{ full:entries.length, probes,joined,groups:groups.length,records:other.length+groups.length } };
}
export function unfold(packet:V) {
    const [v,d,other,groups,...extra] = rows(packet);
    if (extra.length || dataText(v) !== version || dataText(d) !== decoder) throw Error('Return version');
    const entries = [...restoreAuthoritativeState(other).entries()];
    for (const group of rows(groups)) {
        const [key,bits,values,...tail] = rows(group), mask = dataUnsigned(bits), vs = rows(values);
        if (tail.length || vs.length < 2 || mask >> BigInt(schema.length)) throw Error('Return mask');
        let at = 0;
        for (const [i,p] of schema.entries()) if (mask & (1n << BigInt(i))) {
            entries.push({ path:{ ...p, selectors:[{ kind:'mapKey',key }] },value:vs[at++] });
        }
        if (at !== vs.length) throw Error('Return slots');
    }
    return new AuthoritativeState(entries).canonicalValue();
}
const swap = (h:Checkpoint['header'],v:V) => dataRecord(record(h.schema,new Map(h.fields).set(5n,v)),132n);

// For D2 keep the original world time and reserved identities. The full
// state and reporting arrays are absent from the sleeping header.
export function sleep(bytes:Uint8Array,journal:Parameters<typeof checkpoint>[1],tier:boolean) {
    const value = decodeCognitive(bytes), prefix = tier ? rows(value).slice(0,4) : [];
    const save = dataRecord(tier ? rows(value)[4] : value,132n);
    const cp = checkpoint(save,journal);
    const { packet,cost } = fold(dataField(cp.header,5n));
    const stored = { ...cp,header:swap(cp.header,packet) };
    return { stored,prefix,cost };
}
type Sleeping = ReturnType<typeof sleep>;
export function seal({ stored,prefix }:Sleeping) {
    return sha(canonicalEncode(list([text(version),text(decoder),list(prefix),text(fingerprint(stored))])));
}
export function wake(b:Sleeping,expected:string,run:string) {
    if (seal(b) !== expected) throw Error('Return seal');
    const { stored,prefix } = b;
    const cp = { ...stored, header:swap(stored.header,unfold(dataField(stored.header,5n))) };
    const bytes = restore(cp,fingerprint(cp),run);
    return prefix.length ? canonicalEncode(list([...prefix,decodeCognitive(bytes)])) : bytes;
}
