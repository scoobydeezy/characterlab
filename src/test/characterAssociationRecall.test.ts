import { expect, it } from 'vitest';
import { text } from '../substrate/canonicalEncoding';
import { ExactRational as Q } from '../substrate/exactMath';
import { spreadingActivation } from '../campaign3/encodingAccessMath';
import { settleEventAssociation, type EventAssociationState as Graph } from '../campaign3/eventAssociationSettlement';
import { recallCanonicalEventAcquisitions } from '../campaign3/canonicalEventRecall';
import { affectRetrievalGain } from '../campaign3/affectRetrieval';
import { componentReceipt } from './fixtures/componentReceipt';
import { version, decoder, pack, decode, settle, solve } from './fixtures/associationRecall';

const zero = Q.of(0n), one = Q.of(1n), half = Q.of(1n,2n);
function graph(n: number, links: number[][]): Graph {
    const keys = Array.from({length:n},(_,i) => String.fromCharCode(97+i));
    const weights = keys.map(() => keys.map(() => zero));
    for (const [i,j,value] of links) weights[i][j] = Q.of(BigInt(value),1000n);
    return { keys, weights, lastUpdatedAt: 1n };
}
function gaps() {
    const g = graph(2,[[0,1,250]]), original = pack(g);
    const results: (ReturnType<typeof settle> & { gap: bigint; mode: string })[] = [];
    for (const gap of [1n,498n,499n,500n,999999n]) for (const mode of ['idle','new','shared','one']) {
        const formation = mode === 'idle' ? null : (mode === 'shared' ? ['a','b'] : mode === 'one' ? ['a'] : ['c','d'])
            .map((key,i) => ({ key, strength: i ? Q.of(1n,1000n) : one }));
        for (const capacity of [{nodes:4,edges:12},{nodes:2,edges:1},{nodes:0,edges:0}]) {
            const next = { now: gap+1n, formation, capacity, calibration: { scale:1000n, eta:one, lambda:one } };
            const full = settleEventAssociation({ prior:g, ...next });
            const candidate = settle(structuredClone(original),next);
            expect(decode(candidate.graph)).toEqual(full);
            expect(settle(original,next)).toEqual(candidate);
            expect(candidate.reset).toBe(gap >= 499n && ['one','new'].includes(mode));
            if (capacity.nodes === 4) results.push({ gap, mode, ...candidate });
        }
    }
    const get = (gap: bigint, mode: string) => results.find(x => x.gap === gap && x.mode === mode)!.graph;
    expect(get(498n,'one').links).toHaveLength(1);
    expect(get(499n,'one').links).toHaveLength(0);
    expect(get(499n,'shared').links[0][2]).toBe(2n);
    expect(get(999999n,'idle')).toEqual(original);
    return results;
}

function activation() {
    const results = [];
    for (const g of [graph(0,[]),graph(2,[[0,1,250]]),
        graph(8,[[0,1,400],[1,2,500],[2,1,500],[2,3,500],[4,5,1000],[5,4,1000],[7,6,700]]),
        graph(4,[[0,1,500],[0,2,500],[1,2,500],[2,3,500],[3,0,500],[3,2,500]])]) {
        const sparse = pack(g);
        expect(decode(structuredClone(sparse))).toEqual(g);
        for (const beta of [zero,half,Q.of(99n,100n)]) for (const cue of [...g.keys,'missing']) {
            const seed = g.keys.map(k => k === cue ? one : zero);
            const full = spreadingActivation(g.keys,g.weights,seed,beta,1000n);
            const { size, ...result } = solve(structuredClone(sparse),cue,beta);
            expect(result).toEqual(full);
            if (beta === half) results.push({ nodes:g.keys.length, edges:sparse.links.length, cue, size, ...result });
        }
    }
    return results;
}
function affect() {
    const linked = graph(2,[[0,1,250]]), carry = { at:4,status:'Known' as const,exposure:'1/1',uncontrolled:'1/1' };
    const winners = [];
    for (const law of ['NoFeedback','UncontrolledGain'] as const) for (const cue of ['b','a',null]) {
        const input = { now:5n, calibration:{ scale:1000n, lambda:one, exponent:1, beta:half,
            omegaA:affectRetrievalGain(carry,5,law), omegaB:one, k:1 },
            memory:['a','c'].map((k,i) => ({ id:BigInt(i+1), acquiredAt:i ? 3n : 1n,
                units:[{ key:text(k), views:[new Uint8Array([i])] }] })),
            presentations:new Map([[1n,[1n]],[2n,[3n]]]),
            cue: cue ? {kind:'Present' as const,key:text(cue)} : {kind:'Absent' as const} };
        const run = (g: Graph) => recallCanonicalEventAcquisitions({ ...input, graph:{ keys:g.keys.map(k => text(k)), weights:g.weights } });
        const full = run(linked);
        expect(run(decode(structuredClone(pack(linked))))).toEqual(full);
        const winner = full.recalled[0]?.id;
        expect(winner).toBe(!cue ? undefined : cue === 'a' || law === 'UncontrolledGain' ? 1n : 2n);
        winners.push({ law, cue, winner, scores:full.scores });
    }
    expect(() => affectRetrievalGain(carry,4,'UncontrolledGain')).toThrow();
    return winners;
}
it('H10 compares association survival, activation and recall', () => {
    componentReceipt('H10',version,decoder,['src/test/characterAssociationRecall.test.ts',
        'src/test/fixtures/associationRecall.ts','src/assembled/learnedAssociation.ts','src/assembled/affectMemory.ts',
        'src/campaign3/eventAssociationSettlement.ts','src/campaign3/encodingAccessMath.ts',
        'src/campaign3/strengthGraphRetention.ts','src/campaign3/affectRetrieval.ts',
        'src/campaign3/canonicalEventRecall.ts','src/campaign3/directAssociativeAccess.ts'],
        () => ({ gaps:gaps(), activation:activation(), winners:affect() }));
});
