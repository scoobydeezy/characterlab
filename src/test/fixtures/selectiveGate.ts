import type { ScheduledEvent } from '../../substrate/scheduler';

export function frame(at:bigint) {
    return { at:Number(at), opens:{} as Record<string,string>, idle:[] as string[],
        full:0, uses:0, dormantSourceChecks:0, patches:0, directoryChanges:0, directorySize:0,
        recall:0, recallPages:0, inspected:0, eligible:0, associations:0,
        stress:0, itemChecks:0, itemReads:0, itemWrites:0, misses:0 };
}
export type Frame = ReturnType<typeof frame>;
export function meter() {
    let frames:Frame[] = [];
    return { begin(at:bigint) {
        if (frames.at(-1)?.at !== Number(at)) frames.push(frame(at));
        return frames.at(-1)!;
    }, current() {
        const last = frames.at(-1);
        if (!last) throw Error('Outside an instant');
        return last;
    }, drain() {
        const result = frames;
        frames = [];
        return result;
    } };
}
export type Meter = ReturnType<typeof meter>;
type Local = { begin(at:bigint):void; prepareCommit():void; close():void };

// Only audited, instant-local owners with no outstanding child, retained
// commit, time-dependent invariant or implicit side effect on an empty
// instant. Registration and event-kind tests are pure and stay available.
export function gate<T extends Local>(name:string, owner:T, sources:readonly Pick<ScheduledEvent,'dueAt'>[], log:Meter):T {
    if ('commit' in owner) throw Error('Persistent owner requires full lifecycle');
    let clock:bigint|undefined, live = false, prepared = false;
    const methods:Record<string,unknown> = { ...owner };
    function open(reason:string) {
        if (clock === undefined || prepared) throw Error('Owner outside active phase');
        log.current().uses++;
        if (live) return;
        live = true;
        owner.begin(clock);
        log.current().opens[name] = reason;
    }
    for (const [k,fn] of Object.entries(owner)) {
        if (typeof fn !== 'function' || ['begin','close','prepareCommit','eventTypes','isLearning'].includes(k)) continue;
        methods[k] = (...args:unknown[]) => {
            open(k);
            return Reflect.apply(fn,owner,args);
        };
    }
    return Object.freeze({ ...methods,
        begin(at:bigint) {
            if (clock !== undefined) throw Error('Overlapping owner');
            clock = at;
            log.begin(at).full++;
        },
        prepareCommit() {
            if (clock === undefined || prepared) throw Error('Owner commit order');
            if (live) owner.prepareCommit();
            else {
                // Retain the source-coverage check even with no calls. A
                // missing execution is never evidence of a quiet instant.
                for (const e of sources) {
                    log.current().dormantSourceChecks++;
                    if (e.dueAt === clock) throw Error('Unconsumed source for '+name);
                }
                log.current().idle.push(name);
            }
            prepared = true;
        },
        close() {
            try { if (live) owner.close(); }
            finally { clock = undefined; live = prepared = false; }
        }
    }) as unknown as T;
}
