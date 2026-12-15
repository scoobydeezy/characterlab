import { expect, it } from 'vitest';
import { list, text, typedIdentifier as id, unsigned as u, signed, rational, type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { ExactRational as Q } from '../substrate/exactMath';
import { INTENTION_MEMORY, INTENTION_CUE, instructionEpisode, recallInstructions } from '../assembled/intentionMemory';
import { PRIORITY_ADOPTION_OBS } from '../assembled/priority';
import { appendExpectation, expectationValue } from '../assembled/performanceExpectation';
import { monitorRoute } from '../assembled/performance';
import { routeExpectation } from '../assembled/interferenceExpectation';
import { componentReceipt } from './fixtures/componentReceipt';
import { version, decoder, instruction, forecast, report, visit, result, monitor, context, add, risk } from './fixtures/prospectiveRecall';

const task = text('task'), other = text('other'), holder = text('holder');
function instructions() {
    const episode = (n:number, at:number, t:V) => {
        const route = text('route'+n);
        const observation = list([text(PRIORITY_ADOPTION_OBS),id(1164,u(n)),u(at),t,list([rational(1,2)]),false,list([route])]);
        const value = list([text(INTENTION_MEMORY),id(1125,u(n)),observation,t,route,signed(at)]);
        instructionEpisode(value);
        return value;
    };
    const early = episode(300,1,task), late = episode(7,2,task), rival = episode(3,3,other);
    // Opaque non-instruction: only its ID, time and neutral token enter this reader.
    const neutral = list([text('neutral'),id(1125,u(1)),false,false,false,signed(4)]);
    const groups = [[],[early],[early,late],[late,early,rival],[early,rival],[rival,neutral],[neutral,early,late,rival]];
    const answers = [];
    for (const rows of groups) for (const token of [task,other,text('unknown'),undefined]) {
        const cue = list([text(INTENTION_CUE),holder,list(token ? [token] : [])]);
        const full = recallInstructions(rows,cue,holder,5n);
        expect(instruction(structuredClone(rows),cue,holder,5n)).toEqual(full);
        expect(instruction(rows,cue,holder,100n)).toEqual(recallInstructions(rows,cue,holder,100n));
        if (!token) expect(full.selected).toHaveLength(0);
        if (token === task && rows.includes(late)) expect(full.selected).toEqual([late]);
        if (token === task && rows.includes(neutral) && !rows.includes(early)) expect(full.selected).toEqual([neutral]);
        answers.push(full.selected.length);
    }
    const cue = list([text(INTENTION_CUE),holder,list([task])]);
    expect(() => instruction([early],cue,holder,1n)).toThrow();
    expect(() => instruction([early],cue,task,3n)).toThrow();
    return answers;
}
function predictions() {
    const cases = [];
    for (const phase of [0,1,2,3,4]) for (const signs of [0,1,85,170,254,255]) {
        let prior: V | undefined, m = forecast();
        const sample = (i:number, success:boolean) => list([text('assembled-performance-observation/0.1'),
            id(1164,u(i)),u(i),task,u(0),text('route'),success,true]);
        for (let i=1;i<=8;i++) {
            const success = !!(signs & (1 << (i-1)));
            prior = appendExpectation(prior,sample(i,success),phase);
            m = structuredClone(m);
            expect(report(m,success,phase)).toEqual(expectationValue(prior).mean);
        }
        expect(() => report(m,true,phase)).toThrow();
        expect(() => appendExpectation(prior,sample(9,true),phase)).toThrow();
        cases.push({ phase, signs, score:m.score });
    }
    expect(cases[2].score).not.toBe(cases[3].score);
    let queries = 0;
    for (const started of [1n,3n,5n]) {
        let m = visit(0,started);
        const rows: { route:number; at:bigint; success:boolean }[] = [];
        for (const [i,route] of [0,0,1,0,0,0,0].entries()) {
            const row = { route, at:BigInt(i+1), success:i === 5 };
            rows.push(row);
            m = structuredClone(m);
            result(m,row);
            for (const selected of [0,1]) for (const available of [true,false]) {
                const options = [true,available];
                expect(monitor(m,selected,options)).toEqual(monitorRoute(0,selected,options,started,rows));
                queries++;
            }
        }
    }
    return { cases, queries };
}
function interference() {
    const episodes = ['a','a','b'].map(context => ({context,support:[] as {source:string;positive:boolean}[]}));
    const states = new Map([['a',context()],['b',context()]]);
    const estimates = [];
    for (const [i,source,positive] of [[0,'1',true],[1,'1',false],[0,'2',true],[2,'2',true],[0,'3',false],[0,'1',false]] as const) {
        const e = episodes[i], m = structuredClone(states.get(e.context)!);
        e.support.push({source,positive});
        add(m,BigInt(i),source,positive);
        states.set(e.context,m);
        for (const query of ['a','b','missing',null]) for (const goal of [0,1] as const)
            expect(risk(query ? states.get(query) : undefined,goal)).toEqual(routeExpectation(episodes,query,goal));
        estimates.push(risk(states.get('a'),1).estimate);
    }
    expect(estimates[2]).toEqual(Q.of(1n,2n));
    expect(estimates[4]).toEqual(Q.of(1n,3n));
    expect(estimates[5]).toEqual(estimates[4]);
    return estimates;
}
it('H12 compares prospective memory and forecasts', () => {
    componentReceipt('H12',version,decoder,['src/test/characterProspectiveRecall.test.ts',
        'src/test/fixtures/prospectiveRecall.ts','src/assembled/intentionMemory.ts',
        'src/campaign3/canonicalEventRecall.ts','src/assembled/performance.ts',
        'src/assembled/performanceExpectation.ts','src/assembled/interferenceExpectation.ts'],
        () => ({ instructions:instructions(), predictions:predictions(), interference:interference() }));
});
