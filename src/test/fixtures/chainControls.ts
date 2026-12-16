import { expect } from 'vitest';
import { canonicalEncode as encode,list,text,record,type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { dataItems,dataField as f,dataRecord as rec,dataUnsigned as uint } from '../../campaign2/canonicalData';
import { traceRecordValue } from '../../substrate/trace';
import { simInstant } from '../../substrate/time';
import { bodyId } from '../../assembled/bodyIdentifiers';
import { REWARD_SOURCE } from '../../assembled/rewardExperience';
import { sha } from './pressureAlternative';
import { routes } from './observationRoutes';
import { Archive } from './chainArchive';
import { occurrence,mark } from './chainCodec';

// Separating allocation example. The first child in a three-step
// chain is numbered 2. An unseen allocation consumes 3.
export function gap() {
    const route = routes.find(r=>r.lane === 'current')!, at = simInstant(1n), audit = {};
    const events = [1n,2n,4n,5n,6n].map((eventId,i)=>({
        eventId,eventSequence:eventId+10n,dueAt:at,phase:10n+BigInt(i),payload:list([]),
        eventTypeId:i ? route.steps[i-1].type : REWARD_SOURCE,
        dependencies:list([]),causalParentEventIds:i ? [[1n,2n,4n,5n][i-1]] : []
    }));
    const rows = events.map((event,i)=>traceRecordValue({
        traceSchemaVersion:'trace/0.2-candidate',modelIdentity:text('model'),runIdentity:text('run'),
        seamId:bodyId(1036,'seam/assembled-reward-experience'),seamVersion:'example',event,
        recordKind:event.eventTypeId,subjectIds:[],sourceRecordIds:[],registeredReadDomain:[],actualReadRecords:[],
        inputProjection:list([]),outputProjection:list([]),randomDrawRecords:[],quantizationOperations:[],
        statePatch:{ operations:[] },structuralMutationDiffs:[],emittedEvents:events.slice(i+1,i+2),invariantResults:[]
    }));
    const [a,b,c] = events.slice(1,4).map((e,i)=>mark(e,events[i+2]));
    const archive = new Archive('run',audit);
    for (const bad of [[a,c],[a,a,c],[b,a,c],[a,b,c,c]])
        expect(()=>archive.publish(audit,at,[rows[0],...bad,rows[4]])).toThrow();
    const terminal = rec(rows[4],160n);
    const companion = record(terminal.schema,new Map(terminal.fields).set(5n,bodyId(1036,'seam/other')));
    archive.publish(audit,at,[rows[0],a,b,c,companion,rows[4]]);
    expect(()=>archive.publish(audit,at,rows)).toThrow('Unordered');
    const { saved,stamp } = archive.save(audit), fresh = {};
    expect(saved.blocks[0].fix).toEqual([[2n,4n]]);
    const opened = Archive.open(saved,stamp,'run',fresh);
    expect(opened.chain(fresh,at,2n)).toEqual(encode(list(rows.slice(1,4))));
    expect(opened.full(fresh)).toEqual([[...rows.slice(0,4),companion,rows[4]]]);
    saved.blocks[0].fix.length = 0;
    expect(()=>Archive.open(saved,stamp,'run',fresh)).toThrow('binding');
    return { stamp,exception:[2,4],rejected:6 };
}

// Walk real causal edges from the exact, pinned full trace. Do not
// use the archive's source/terminal pairing to choose expected rows.
export function checkSlice(all:readonly V[],first:bigint,slice:Uint8Array) {
    const start = rec(all.find(v=>occurrence(v) === first)!,160n);
    const type = f(rec(f(start,4n),130n),5n);
    const route = routes.find(r=>sha(encode(r.steps[0].type)) === sha(encode(type)))!;
    const result:V[] = [];
    let next = first;
    for (const step of route.steps.slice(0,-1)) {
        const matches = all.filter(v=>occurrence(v) === next);
        expect(matches).toHaveLength(1);
        const v = matches[0], row = rec(v,160n), children = dataItems(f(row,18n),'list');
        expect(children).toHaveLength(1);
        expect(f(rec(f(row,4n),130n),5n)).toEqual(step.type);
        next = uint(f(rec(children[0],130n),1n));
        result.push(v);
    }
    expect(sha(slice)).toBe(sha(encode(list(result))));
    return { first:String(first),rows:result.length,hash:sha(slice) };
}
