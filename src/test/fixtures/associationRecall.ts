import { ExactRational as Q } from '../../substrate/exactMath';
import { settleEventAssociation, type EventAssociationState as Graph, type EventAssociationSettlementInput as Input }
    from '../../campaign3/eventAssociationSettlement';
import { spreadingActivation } from '../../campaign3/encodingAccessMath';

export const version = 'characterlab/associationRecall/1', decoder = 'associationRecallDecoder/1';
const zero = Q.of(0n), scale = 1000n;
type Sparse = { keys: string[]; lastUpdatedAt: bigint; links: [number, number, bigint][] };

// Trusted, validated and normalized owner graph in original key order.
export function pack(g: Graph): Sparse {
    const links: Sparse['links'] = [];
    g.weights.forEach((row, i) => row.forEach((q, j) => {
        if (q.numerator * scale % q.denominator) throw Error('H10 off lattice');
        if (q.numerator) links.push([i,j,q.numerator * scale / q.denominator]);
    }));
    return { keys: [...g.keys], lastUpdatedAt: g.lastUpdatedAt, links };
}
export function decode(g: Sparse): Graph {
    const weights = g.keys.map(() => g.keys.map(() => zero));
    for (const [i,j,n] of g.links) weights[i][j] = Q.of(n, scale);
    return { keys: g.keys, weights, lastUpdatedAt: g.lastUpdatedAt };
}

// x_i = seed_i + beta * sum_j w_ij x_j. Walk links toward the
// predecessors of the cue. Unreached rows have the unique solution zero.
export function solve(g: Sparse, cue: string, beta: Q) {
    const incoming = g.keys.map(() => [] as number[]);
    for (const [i,j] of g.links) incoming[j].push(i);
    const reached = new Set<number>(), seed = g.keys.indexOf(cue);
    if (seed >= 0) reached.add(seed);
    for (const j of reached) for (const i of incoming[j]) reached.add(i);
    const active = g.keys.map((_,i) => i).filter(i => reached.has(i));
    const index = new Map(active.map((id,i) => [id,i]));
    const weights = active.map(() => active.map(() => zero));
    for (const [i,j,n] of g.links) {
        const x = index.get(i), y = index.get(j);
        if (x !== undefined && y !== undefined) weights[x][y] = Q.of(n, scale);
    }
    const result = spreadingActivation(active.map(i => g.keys[i]),weights,
        active.map(i => Q.of(BigInt(i === seed))),beta,scale);
    const restore = (values: Q[]) => g.keys.map((_,i) => values[index.get(i) ?? -1] ?? zero);
    return { size: active.length, exact: restore(result.exact), quantized: restore(result.quantized) };
}

export function settle(g: Sparse, next: Omit<Input,'prior'>) {
    const { now, calibration, formation } = next;
    if (calibration.scale !== scale) throw Error('H10 scale');
    const activated = new Set(formation?.map(x => x.key));
    const reset = !!formation && g.links.length > 0 && calibration.lambda.equals(Q.of(1n)) &&
        new Set([...g.keys,...activated]).size <= 30 && g.links.every(([i,j,n]) =>
            2n * n <= 1n + now - g.lastUpdatedAt && !(activated.has(g.keys[i]) && activated.has(g.keys[j])));
    const prior = reset ? { keys: [], weights: [], lastUpdatedAt: g.lastUpdatedAt } : decode(g);
    return { graph: pack(settleEventAssociation({ ...next, prior })), reset };
}
