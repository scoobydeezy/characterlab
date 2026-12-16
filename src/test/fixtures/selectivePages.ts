import { vi } from 'vitest';
import * as memory from '../../assembled/memory';
import * as stress from '../../assembled/regulatoryStress';
import { isIntentionCue } from '../../assembled/intentionMemory';
import { isAttributionCue } from '../../assembled/retainedAttribution';
import { isFinalQuery } from '../../assembled/rehearsal';
import { BODY_CHANNEL } from '../../assembled/bodyIdentifiers';
import { dataKey as key } from '../../campaign2/canonicalData';
import type { compileCampaign2StateModel } from '../../campaign2/stateModel';
import { AuthoritativeState as State, statePathValue, type StatePath as Path,
    type StructuralMutationDiff as Diff } from '../../substrate/state';
import type { Meter } from './selectiveGate';

type Model = ReturnType<typeof compileCampaign2StateModel>;
const code = (p:Path) => key(statePathValue(p));
const episode = (p:Path) => p.rootStateTypeId === 346n && p.fieldId === 1n;
const family = (p:Path) => memory.isBodyEpisodePath(p) ? 'body' : memory.isPositionEpisodePath(p) ? 'position'
    : memory.isSocialEpisodePath(p) ? 'social' : 'other';
type Family = ReturnType<typeof family>;

// One ordered list of keys per episode channel. No stored values. Mixed
// queries use ordinary recall to preserve cross-channel enumeration order.
// Phase 20 always sees the preceding committed directory. Stage membership
// changes at formation, publish only on success, abandon on close.
export function directory(start:State, log:Meter) {
    const buckets = new Map<Family,Map<string,Path>>();
    let staged:Diff[]|undefined, size = 0;
    const initial = start.entries();
    function update(p:Path,add:boolean) {
        const kind = family(p), bucket = buckets.get(kind) ?? new Map<string,Path>();
        const id = code(p);
        if (add) {
            if (bucket.has(id)) throw Error('Duplicate episode insert');
            bucket.set(id,structuredClone(p));
            buckets.set(kind,bucket);
            size++;
        } else {
            if (!bucket.delete(id)) throw Error('Unbound episode removal');
            size--;
        }
    }
    for (const e of initial) if (episode(e.path)) update(e.path,true);
    const bootstrap = { inspected:initial.length,keys:size };
    return { bootstrap,
        begin(at:bigint) {
            if (staged) throw Error('Overlapping directory');
            staged = [];
            log.begin(at);
        },
        note(diffs:readonly Diff[]) {
            for (const d of diffs) {
                log.current().patches++;
                if (episode(d.path) && d.oldPresence !== d.newPresence) {
                    if (!staged) throw Error('Episode mutation outside transaction');
                    staged.push(d);
                }
            }
        },
        commit() {
            if (!staged) throw Error('Missing directory transaction');
            for (const d of staged) update(d.path,d.newPresence);
            log.current().directoryChanges = staged.length;
            log.current().directorySize = size;
            staged = undefined;
        },
        close() { staged = undefined; },
        paths(kind:Family) { return [...(buckets.get(kind)?.values() ?? [])]; },
        size:() => size
    };
}

// An actor receives a restricted state. Only the mutation authority has
// the original state needed to check scope, preconditions and invariants.
export function point(source:State,root:bigint,id:bigint,onRead:() => void) {
    return new class extends State {
        constructor() { super([]); }
        override entries():never { throw Error('Point enumeration denied'); }
        override read(p:Path) {
            if (p.rootStateTypeId !== root || p.fieldId !== id) throw Error('Wrong field');
            onRead();
            return source.read(p);
        }
    }();
}

function readSingle(model:Model,s:State,p:Path,log:Meter) {
    const value = s.read(p);
    if (!value.presence) log.current().misses++;
    const page = new State(value.presence ? [{path:p,value:value.value!}] : []);
    return model.read(page,p);
}

export function itemAccess(model:Model,log:Meter):Model {
    return { ...model, read(s,p) {
        if (p.rootStateTypeId !== 1600n || p.fieldId !== 1n) throw Error('Item read scope');
        log.current().itemReads++;
        return readSingle(model,s,p,log);
    }, applyPatch(s,p,authority,scope) {
        const result = model.applyPatch(s,p,authority,scope);
        log.current().itemWrites += result.diffs.length;
        return result;
    } };
}

export function installPages(log:Meter,index:ReturnType<typeof directory>) {
    const createStress = stress.createStressExecution;
    vi.spyOn(stress,'createStressExecution').mockImplementation((d,c,model,m,r) => {
        const origins = new WeakMap<State,State>();
        const owner = createStress(d,c,{ ...model,applyPatch(s,p,a,scope) {
            const source = origins.get(s);
            if (!source || p.operations.length !== 1 || p.operations.some(o =>
                o.path.rootStateTypeId !== 455n || o.path.fieldId !== 2n)) throw Error('Stress write scope');
            return model.applyPatch(source,p,a,scope);
        } },m,r);
        return { ...owner,execute(ctx) {
            if (key(ctx.event.eventTypeId) !== key(stress.STRESS_APPLY)) return owner.execute(ctx);
            const page = point(ctx.state,455n,2n,() => log.current().stress++);
            origins.set(page,ctx.state);
            try { return owner.execute({ ...ctx,state:page }); }
            finally { origins.delete(page); }
        } };
    });
    const createMemory = memory.createEpisodicExtension;
    vi.spyOn(memory,'createEpisodicExtension').mockImplementation((...args) => {
        const model = args[2], retrieval = args[6], social = args[8], position = args[14], contextual = args[15];
        const origins = new WeakMap<State,State>();
        args[2] = { ...model,read(s,p) {
            const source = origins.get(s);
            if (!source) return model.read(s,p);
            if (episode(p)) return model.read(s,p);
            if (p.rootStateTypeId !== 631n || p.fieldId !== 1n) throw Error('Recall read scope');
            log.current().associations++;
            return readSingle(model,source,p,log);
        } };
        const owner = createMemory(...args);
        return { ...owner,begin(at) {
            index.begin(at);
            owner.begin(at);
        },execute(ctx) {
            const e = ctx.event;
            if (key(e.eventTypeId) !== key(memory.MEMORY_RECALL)) return owner.execute(ctx);
            const f = log.current(), cue = e.payload;
            f.recall++;
            if (isIntentionCue(cue) || contextual && isAttributionCue(cue)) return owner.execute(ctx);
            const kind = position && (memory.isPositionCue(cue) || isFinalQuery(cue)) ? 'position'
                : social && key(cue) !== key(BODY_CHANNEL) ? 'social' : retrieval ? 'body' : undefined;
            if (!kind || e.phase !== 20n) return owner.execute(ctx);
            f.recallPages++;
            f.inspected += index.size();
            const page = new State(index.paths(kind).map(path => {
                const v = ctx.state.read(path);
                if (!v.presence) throw Error('Missing indexed episode');
                f.eligible++;
                return {path,value:v.value!};
            }));
            origins.set(page,ctx.state);
            try {
                const result = owner.execute({ ...ctx,state:page });
                if (result.nextState !== page) throw Error('Unexpected recall write');
                return { ...result,nextState:ctx.state };
            } finally { origins.delete(page); }
        } };
    });
}
