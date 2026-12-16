import { vi } from 'vitest';
import { list,signed,unsigned,text,canonicalEncode as encode,type CanonicalValue as V }
    from '../../substrate/canonicalEncoding';
import { sha } from './pressureAlternative';
import * as history from './outputHistory';
import { selectRange,version as range } from './orderedRange';
import { version,decoder,index,decode,expand,type Block } from './chainCodec';

type Saved = { run:string; blocks:Block[] };
function seal(s:Saved) {
    return sha(encode(list([text(version),text(decoder),text(s.run),list(s.blocks.map(b=>
        list([signed(b.at),list(b.trace),list(b.fix.map(pair=>list(pair.map(unsigned))))])))])));
}

export class Archive {
    #pages = new Map<bigint,{ block:Block } & ReturnType<typeof index>>();
    #last?:bigint;
    #audit:object;
    readonly meter = { full:0,queries:0,decoded:0 };
    constructor(private run:string,audit:object) { this.#audit = audit; }
    #check(token:object) {
        if (token !== this.#audit) throw Error('Private archive');
    }
    #put(block:Block,original?:readonly V[]) {
        if (this.#last !== undefined && block.at <= this.#last) throw Error('Unordered block');
        const page = { block,...index(block,original) };
        this.#pages.set(block.at,page);
        this.#last = block.at;
        return block.trace;
    }
    publish(token:object,at:bigint,original:readonly V[]) {
        this.#check(token);
        const trace = original.filter(v=>typeof v !== 'boolean' && v.kind !== 'list');
        if (trace.length !== original.length && !trace.length) throw Error('Missing boundaries');
        return this.#put({ at,trace,fix:[] },original);
    }
    info(token:object,at:bigint) {
        this.#check(token);
        const page = this.#pages.get(at)!;
        return { ...page.cost,keys:[...page.links.keys()] };
    }
    chain(token:object,at:bigint,first:bigint) {
        this.#check(token);
        const page = this.#pages.get(at), link = page?.links.get(first);
        if (!page || !link) throw Error('Unknown chain');
        const records = decode(page.block,link);
        this.meter.queries++;
        this.meter.decoded += records.length;
        return encode(list(records));
    }
    full(token:object) {
        this.#check(token);
        return [...this.#pages.values()].map(({ block,links })=>{
            const result = expand(block,links);
            this.meter.full += result.length-block.trace.length;
            return result;
        });
    }
    save(token:object) {
        this.#check(token);
        const saved = structuredClone({ run:this.run,blocks:[...this.#pages.values()].map(p=>p.block) });
        return { saved,stamp:seal(saved) };
    }
    static open(saved:Saved,stamp:string,run:string,audit:object) {
        if (run !== saved.run || stamp !== seal(saved)) throw Error('Archive binding');
        const archive = new Archive(run,audit);
        for (const b of structuredClone(saved.blocks)) archive.#put(b);
        return archive;
    }
}

export function selectChain(mode:typeof version,through:number,run:string,audit:object) {
    if (mode !== version) throw Error('Unknown chain profile');
    const adapter = selectRange(range,through), archive = new Archive(run,audit);
    const make = vi.mocked(history.detached), bound = make.getMockImplementation()!;
    make.mockImplementation((Original,config,log)=>{
        const live = bound(Original,config,log);
        let rejected = false;
        return {
            get status() { return live.status; },
            get isSettling() { return live.isSettling; },
            get failureDiagnostic() { return live.failureDiagnostic; },
            async settleNextInstant() {
                if (rejected) throw Error('Rejected archive');
                const result = await live.settleNextInstant();
                if (result) {
                    const i = log.blocks.length-1, b = log.blocks[i];
                    try {
                        const trace = archive.publish(audit,result.dueAt,b.trace);
                        log.blocks[i] = { packed:b.packed,trace };
                    } catch (error) {
                        rejected = true;
                        log.blocks.pop();
                        log.costs.pop();
                        throw error;
                    }
                }
                // Reference restore uses logical trace length.
                return result;
            },
            exportQuiescentSnapshot() {
                if (rejected) throw Error('Rejected archive');
                return { ...live.exportQuiescentSnapshot(),committedTrace:archive.full(audit).flat() };
            }
        };
    });
    return { ...adapter,archive };
}
