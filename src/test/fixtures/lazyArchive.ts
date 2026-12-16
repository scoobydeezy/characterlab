import { vi } from 'vitest';
import { list,signed,unsigned,text,canonicalEncode as encode,type CanonicalValue as V }
    from '../../substrate/canonicalEncoding';
import { sha } from './pressureAlternative';
import * as history from './outputHistory';
import * as routes from './observationRoutes';
import { selectRange,version as range } from './orderedRange';
import * as w7 from './chainCodec';
import { commit,type Page,type Schedule } from './lazyCommit';

export const version = 'characterlab/lazyHistory/1',decoder = 'lazyHistoryDecoder/1';
type Saved = { run:string; blocks:Page[] };
type Directory = ReturnType<typeof w7.index>;
function stamp(s:Saved,legacy=false) {
    return sha(encode(list([text(legacy ? w7.version : version),text(legacy ? w7.decoder : decoder),
        text(s.run),list(s.blocks.map(b=>list([signed(b.at),list(b.trace),
            list(b.fix.map(pair=>list(pair.map(unsigned)))),...(legacy ? [] : [unsigned(b.positions)])])))])));
}
// Only for checking that retained data and sparse exceptions equal W7.
export const compareW7 = (s:Saved)=>stamp(s,true);

const work = ()=>({ builds:0,retained:0,children:0,tasks:0,fields:0 });
function build(page:Page,cost:ReturnType<typeof work>) {
    const d = w7.index(page);
    if (d.cost.marks !== page.positions) throw Error('Wrong block size');
    cost.builds++;
    cost.retained += d.cost.retained;
    cost.children += d.cost.children;
    cost.tasks += d.cost.tasks;
    cost.fields += d.cost.indexFields;
    return d;
}

export class LazyArchive {
    #pages = new Map<bigint,Page>();
    #last?:bigint;
    #cache?:{ at:bigint; directory:Directory };
    #audit:object;
    readonly reads = { ...work(),hits:0,evictions:0,resident:0,peak:0,queries:0,decoded:0 };
    readonly exports = { ...work(),calls:0,decoded:0,peak:0 };
    constructor(private run:string,audit:object) { this.#audit = audit; }
    #check(token:object) {
        if (token !== this.#audit) throw Error('Private archive');
    }
    #put(page:Page) {
        if (this.#last !== undefined && page.at <= this.#last) throw Error('Unordered block');
        this.#pages.set(page.at,page);
        this.#last = page.at;
    }
    // Internal publication from the trusted scheduler only.
    publish(token:object,at:bigint,original:readonly V[],schedule:Schedule) {
        this.#check(token);
        const { page,cost } = commit(at,original,schedule);
        this.#put(page);
        return { trace:page.trace,cost };
    }
    chain(token:object,at:bigint,first:bigint) {
        this.#check(token);
        const page = this.#pages.get(at);
        if (!page?.positions) throw Error('Unknown chain');
        const cached = this.#cache?.at === at ? this.#cache.directory : undefined;
        const d = cached ?? build(page,this.reads);
        const link = d.links.get(first);
        if (!link) throw Error('Unknown chain');
        const records = w7.decode(page,link), bytes = encode(list(records));
        if (cached) this.reads.hits++;
        else {
            if (this.#cache) this.reads.evictions++;
            this.#cache = { at,directory:d };
            this.reads.resident = d.cost.indexFields;
            this.reads.peak = Math.max(this.reads.peak,this.reads.resident);
        }
        this.reads.queries++;
        this.reads.decoded += records.length;
        return bytes;
    }
    // Exports borrow a hit but do not install an index or evict a
    // reader. Only one scratch directory is needed at a time.
    full(token:object) {
        this.#check(token);
        this.exports.calls++;
        return [...this.#pages.values()].map(page=>{
            if (!page.positions) return page.trace.slice();
            const hit = this.#cache?.at === page.at;
            const d = hit ? this.#cache!.directory : build(page,this.exports);
            if (!hit) this.exports.peak = Math.max(this.exports.peak,d.cost.indexFields);
            const rows = w7.expand(page,d.links);
            this.exports.decoded += rows.length-page.trace.length;
            return rows;
        });
    }
    save(token:object) {
        this.#check(token);
        const saved = structuredClone({ run:this.run,blocks:[...this.#pages.values()] });
        return { saved,stamp:stamp(saved) };
    }
    static open(saved:Saved,expected:string,run:string,audit:object) {
        if (run !== saved.run || stamp(saved) !== expected) throw Error('Archive binding');
        const archive = new LazyArchive(run,audit);
        for (const b of structuredClone(saved.blocks)) archive.#put(b);
        return archive;
    }
}

export function selectLazy(mode:typeof version,through:number,run:string,audit:object) {
    if (mode !== version) throw Error('Unknown lazy profile');
    const adapter = selectRange(range,through), archive = new LazyArchive(run,audit);
    const proofs:ReturnType<typeof commit>['cost'][] = [];
    const agenda = vi.mocked(routes.passages), start = agenda.getMockImplementation()!;
    let live:Schedule|undefined;
    agenda.mockImplementation((at,handlers,m)=>{
        live = m;
        return start(at,handlers,m);
    });
    const make = vi.mocked(history.detached), bound = make.getMockImplementation()!;
    make.mockImplementation((Original,config,log)=>{
        const scheduler = bound(Original,config,log);
        let rejected = false;
        return {
            get status() { return scheduler.status; },
            get isSettling() { return scheduler.isSettling; },
            get failureDiagnostic() { return scheduler.failureDiagnostic; },
            async settleNextInstant() {
                if (rejected) throw Error('Rejected archive');
                const r = await scheduler.settleNextInstant();
                if (r) {
                    const i = log.blocks.length-1, b = log.blocks[i];
                    try {
                        if (!live) throw Error('Missing scheduler counts');
                        const { trace,cost } = archive.publish(audit,r.dueAt,b.trace,live);
                        live = undefined;
                        log.blocks[i] = { packed:b.packed,trace };
                        proofs.push(cost);
                    } catch (error) {
                        rejected = true;
                        log.blocks.pop();
                        log.costs.pop();
                        throw error;
                    }
                }
                return r;
            },
            exportQuiescentSnapshot() {
                if (rejected) throw Error('Rejected archive');
                return { ...scheduler.exportQuiescentSnapshot(),committedTrace:archive.full(audit).flat() };
            }
        };
    });
    return { ...adapter,archive,proofs };
}
