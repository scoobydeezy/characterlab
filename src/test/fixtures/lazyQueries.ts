import { expect } from 'vitest';
import { canonicalEncode as encode,list } from '../../substrate/canonicalEncoding';
import { sha } from './pressureAlternative';
import { LazyArchive,compareW7 } from './lazyArchive';

type Point = { hashes:{ at:number }; cost:{ retained:number; children:number; tasks:number; indexFields:number };
    requests:{ first:string; hash:string; rows:number }[] };
export function exercise(archive:LazyArchive,audit:object,run:string,prior:{ points:Point[]; proof:{ stamp:string } },
    trace:string) {
    const { saved,stamp } = archive.save(audit), fresh = {};
    const legacy = compareW7(saved);
    expect(legacy).toBe(prior.proof.stamp);
    const open = ()=>LazyArchive.open(saved,stamp,run,fresh);
    expect(()=>LazyArchive.open(saved,stamp,'foreign',fresh)).toThrow('binding');
    expect(()=>LazyArchive.open({ run,blocks:saved.blocks.slice().reverse() },stamp,run,fresh)).toThrow('binding');
    expect(()=>LazyArchive.open({ run,blocks:saved.blocks.slice(1) },stamp,run,fresh)).toThrow('binding');
    const corrupt = structuredClone(saved);
    corrupt.blocks[0].trace = corrupt.blocks[0].trace.slice(1);
    expect(()=>LazyArchive.open(corrupt,stamp,run,fresh)).toThrow('binding');

    const all = prior.points.filter(p=>p.requests.length), first = all[0], last = all.at(-1)!;
    const cold = open(), empty = { ...cold.reads };
    expect([empty.builds,empty.resident,cold.exports.calls]).toEqual([0,0,0]);
    expect(()=>cold.chain(audit,BigInt(first.hashes.at),BigInt(first.requests[0].first))).toThrow('Private');
    expect(()=>cold.chain(fresh,-1n,1n)).toThrow('Unknown');
    for (const p of prior.points) if (!p.requests.length)
        expect(()=>cold.chain(fresh,BigInt(p.hashes.at),1n)).toThrow('Unknown');
    expect(cold.reads).toEqual(empty);

    // Requests are observations from the frozen W7 receipt. Neither
    // the directory nor any part of the answer comes from the receipt.
    function read(reader:LazyArchive,p:Point,i=0) {
        const q = p.requests[i];
        const bytes = reader.chain(fresh,BigInt(p.hashes.at),BigInt(q.first));
        expect(sha(bytes)).toBe(q.hash);
    }
    const samples = all.map(p=>{
        const { reads } = cold, before = { ...reads };
        read(cold,p);
        const firstCost = { retained:reads.retained-before.retained,children:reads.children-before.children,
            tasks:reads.tasks-before.tasks,fields:reads.fields-before.fields };
        const { retained,children,tasks,indexFields:fields } = p.cost;
        expect(firstCost).toEqual({ retained,children,tasks,fields });
        expect([reads.builds-before.builds,reads.resident]).toEqual([1,fields]);
        const warm = { ...reads };
        read(cold,p);
        expect(reads).toEqual({ ...warm,hits:warm.hits+1,queries:warm.queries+1,
            decoded:warm.decoded+p.requests[0].rows });
        for (let i=1;i<p.requests.length;i++) read(cold,p,i);
        expect(reads.builds).toBe(warm.builds);
        return { at:p.hashes.at,firstCost };
    });
    expect(cold.exports.calls).toBe(0);
    const grouped = { ...cold.reads };
    expect(grouped.evictions).toBe(all.length-1);
    expect(cold.save(fresh).stamp).toBe(stamp);

    // One requested block per history, then alternate with the most
    // distant eligible block. Check failed searches without hiding cost.
    const reader = open();
    read(reader,first);
    const once = { ...reader.reads };
    read(reader,first);
    expect(reader.reads.builds).toBe(1);
    read(reader,last);
    read(reader,first);
    const alternating = { ...reader.reads };
    expect([alternating.hits,alternating.builds,alternating.evictions]).toEqual([1,3,2]);
    expect(()=>reader.chain(fresh,BigInt(last.hashes.at),-1n)).toThrow('Unknown');
    expect(reader.reads.builds).toBe(4);
    expect(reader.reads.evictions).toBe(2);
    const before = { ...reader.reads };
    expect(sha(encode(list(reader.full(fresh).flat())))).toBe(trace);
    expect(reader.reads).toEqual(before);
    expect(reader.exports.builds).toBe(all.length-1);
    read(reader,first);
    expect(reader.reads.hits).toBe(before.hits+1);

    const direct = open();
    expect(sha(encode(list(direct.full(fresh).flat())))).toBe(trace);
    expect(direct.exports.builds).toBe(all.length);
    expect(direct.reads).toEqual(empty);
    return { stamp,legacy,samples,grouped,once,alternating,afterMiss:before,
        coldExport:direct.exports,warmExport:reader.exports };
}
