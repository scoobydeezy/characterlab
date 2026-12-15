import { expect, it } from 'vitest';
import { ExactRational as Q } from '../substrate/exactMath';
import { typedIdentifier as id, unsigned as u, signed, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { cognitiveRecord as r } from '../campaign2/cognitiveCodecs';
import { qValue, appendIdentityContribution } from '../campaign2/cognitiveMath';
import { appendFormation } from '../assembled/formation';
import { projectValues, valueAppraisal } from '../assembled/values';
import { inferCause, causalAffect } from '../assembled/causalAttribution';
import { version, decoder, identity, contribute, standing, formation, form, values, project,
    ticket, readDiagnostic, judge } from './fixtures/personalRecall';
import { componentReceipt } from './fixtures/componentReceipt';

function earned() {
    const half = Q.of(1n,2n), k = Q.of(1n,10n);
    const q = (i:number) => id(1138,u(i)), d = (i:number) => id(1135,u(i));
    const entry = (i:number,j:number,at:number,e:Q) => r(413,[q(i),d(j),signed(at),qValue(e)]);
    function run(events: Q[]) {
        let m = identity(), prior: V[] = [];
        const states = [];
        for (const [index,e] of events.entries()) {
            const i = index+1;
            const full = appendIdentityContribution(prior,entry(i,i,i,e),k);
            prior = full.contributions;
            m = structuredClone(m);
            contribute(m,q(i),d(i),BigInt(i),e);
            const projected = standing(m,k);
            expect(projected).toEqual({ support:full.support, opposition:full.opposition, strength:full.strength });
            states.push(projected);
        }
        return { prior, m, states };
    }
    const ties = run([Q.of(1n,1000000n),Q.of(1n,2000000n),Q.of(-1n,2000000n)]);
    expect(ties.m.support).toBe(2n);
    expect(ties.m.opposition).toBe(0n);
    const balanced = run([half,Q.of(-1n,2n),half]);
    expect(balanced.states[1].strength).toEqual(standing(identity(),k).strength);
    expect(balanced.states[2].strength).not.toEqual(balanced.states[0].strength);
    const {prior,m} = run(Array.from({length:64},(_,i) => Q.of(i%3 ? 1n : -1n,3n)));
    for (const [a,b,t,message] of [[1,65,65,'repeated'],[65,1,65,'repeated'],[65,65,64,'order'],
        [65,65,65,'exceeds64']] as const) {
        const copy = structuredClone(m);
        expect(() => appendIdentityContribution(prior,entry(a,b,t,half),k)).toThrow(message);
        expect(() => contribute(m,q(a),d(b),BigInt(t),half)).toThrow(message);
        expect(m).toEqual(copy);
    }
    function developmental(sign:number) {
        let prior: V | undefined, state = formation();
        const results = [];
        for (let i=1; i<=16; i++) {
            const e = i<3 ? Q.of(BigInt(i===1 ? sign : -sign)) : half;
            const phase = i<3 ? 0 : 4;
            const ref = appendFormation(prior,q(i),BigInt(i),e,phase);
            prior = ref.value;
            state = structuredClone(state);
            const result = form(state,q(i),BigInt(i),e,phase);
            expect(result).toEqual({ after:ref.after, delta:ref.delta, gain:ref.gain });
            results.push(result.after);
        }
        expect(() => form(state,q(17),17n,half,4)).toThrow();
        expect(() => appendFormation(prior,q(17),17n,half,4)).toThrow();
        return results;
    }
    const forward = developmental(1), reverse = developmental(-1);
    expect(forward[1]).not.toEqual(reverse[1]);
    return { ties:ties.states, balanced:balanced.states, limit:standing(m,k), forward, reverse };
}

function preferences() {
    let checks = 0;
    const one = Q.of(1n);
    function walk(m: ReturnType<typeof values>, history: (number|null)[]) {
        if (history.length === 5) return;
        for (const event of [-1,0,1,null]) {
            const next = structuredClone(m), rows = [...history,event];
            const result = project(next,event), full = projectValues(rows);
            expect(result).toEqual(full);
            const direction = rows.length % 2 ? 1n : -1n;
            expect(valueAppraisal(result.preference,one,true,direction)).toEqual(valueAppraisal(full.preference,one,true,direction));
            checks++;
            walk(next,rows);
        }
    }
    walk(values(),[]);
    const missing = values(), neutral = values();
    project(missing,null);
    project(neutral,0);
    const a = project(missing,1), b = project(neutral,1);
    expect(a.preference).not.toEqual(b.preference);
    return { checks, a, b };
}

function diagnoses() {
    const signals = [false,true,null], events = signals.flatMap(motion =>
        signals.filter(drag => drag !== null || motion !== null).map(drag => ({ motion,drag })));
    let checks = 0;
    for (const a of events) for (const b of events) for (const receipt of [1n,16n]) {
        const history = [{...a,receipt:1n},{...b,receipt}];
        const first = ticket();
        readDiagnostic(first,history[0]);
        const restored = structuredClone(first);
        readDiagnostic(restored,history[1]);
        for (const outcome of signals) {
            const result = judge(restored,outcome), ref = inferCause(outcome,history);
            expect(result).toEqual(ref);
            for (const goal of ['ProtectRoute','RepairCapability'] as const)
                expect(causalAffect(result,goal)).toEqual(causalAffect(ref,goal));
            checks++;
        }
    }
    const m = ticket(), signal = {receipt:1n,motion:true,drag:null};
    readDiagnostic(m,signal);
    readDiagnostic(m,{...signal,receipt:2n,motion:false});
    const before = judge(m,false);
    readDiagnostic(m,signal);
    expect(judge(m,false)).toEqual(before);
    readDiagnostic(m,{...signal,receipt:3n});
    expect(judge(m,false)).not.toEqual(before);
    expect(() => readDiagnostic(m,{...signal,receipt:17n})).toThrow();
    return { checks, before, after:judge(m,false) };
}
it('H11 compares identity, values and explanations', () => {
    componentReceipt('H11',version,decoder,['src/test/characterPersonalRecall.test.ts','src/test/fixtures/personalRecall.ts',
        'src/campaign2/cognitiveMath.ts','src/assembled/identityEligibility.ts','src/assembled/formation.ts',
        'src/assembled/values.ts','src/assembled/causalAttribution.ts'],
        () => ({ identity:earned(), preferences:preferences(), diagnoses:diagnoses() }));
});
