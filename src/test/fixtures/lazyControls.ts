import { expect } from 'vitest';
import { canonicalEncode as encode,list,text,record,type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { dataItems,dataField as f,dataRecord as rec,dataUnsigned as uint } from '../../campaign2/canonicalData';
import { traceRecordValue } from '../../substrate/trace';
import { simInstant } from '../../substrate/time';
import { bodyId } from '../../assembled/bodyIdentifiers';
import { REWARD_SOURCE } from '../../assembled/rewardExperience';
import { routes,work } from './observationRoutes';
import { LazyArchive } from './lazyArchive';
import { mark } from './chainCodec';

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
    const archive = new LazyArchive('run',audit);
    const schedule = { ...work(at),positions:3,slots:1,current:3 };
    const terminal = rec(rows[4],160n);
    const companion = record(terminal.schema,new Map(terminal.fields).set(5n,bodyId(1036,'seam/other')));
    const wrong = mark(events[2],{ ...events[3],eventSequence:14n });
    const publish = (middle:V[],end:V[]= [rows[4]])=>
        archive.publish(audit,at,[rows[0],...middle,...end],schedule);
    for (const bad of [[a,c],[a,a,c],[b,a,c],[a,b,c,c],[a,wrong,c]])
        expect(()=>publish(bad)).toThrow();
    expect(()=>publish([a,b,c],[])).toThrow();
    expect(()=>publish([a,b,c],[companion])).toThrow();
    expect(archive.save(audit).saved.blocks).toHaveLength(0);
    const { cost } = publish([a,b,c],[companion,rows[4]]);
    expect(()=>publish([a,b,c])).toThrow('Unordered');
    const { saved,stamp } = archive.save(audit), fresh = {};
    expect(saved.blocks[0].fix).toEqual([[2n,4n]]);
    const opened = LazyArchive.open(saved,stamp,'run',fresh);
    expect(opened.reads.builds).toBe(0);
    expect(()=>opened.chain(audit,at,2n)).toThrow('Private');
    expect(opened.reads.builds).toBe(0);
    expect(opened.full(fresh)).toEqual([[...rows.slice(0,4),companion,rows[4]]]);
    expect(opened.reads.resident).toBe(0);
    expect(opened.chain(fresh,at,2n)).toEqual(encode(list(rows.slice(1,4))));
    expect(()=>opened.chain(fresh,at,4n)).toThrow('Unknown');
    expect(opened.reads.builds).toBe(1);
    saved.blocks[0].positions = 0;
    expect(()=>LazyArchive.open(saved,stamp,'run',fresh)).toThrow('binding');
    saved.blocks[0].positions = 3;
    saved.blocks[0].fix.length = 0;
    expect(()=>LazyArchive.open(saved,stamp,'run',fresh)).toThrow('binding');
    return { stamp,cost,exception:[2,4],rejectedPublications:8 };
}
