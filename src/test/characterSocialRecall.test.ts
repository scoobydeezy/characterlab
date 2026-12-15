import { it, expect } from 'vitest';
import { componentReceipt } from './fixtures/componentReceipt';
import { version, decoder, person, infer, observe, bond, remember, recall, listener, answer, hear } from './fixtures/socialRecall';
import { personEstimates, attributedStatus, PERSON_INFERENCE_KNOWLEDGE } from '../assembled/personInference';
import { attachmentFold, lossFold } from '../assembled/attachment';
import { REL, relationshipFold, relationshipIncidents } from '../assembled/relationship';
import { interpretReceipt, encodeMessage, cueEstimate } from '../assembled/communicationChannels';
import { communicationEstimate } from '../assembled/communication';
import { dataItems } from '../campaign2/canonicalData';
import { ExactRational as Q } from '../substrate/exactMath';
import { list, signed, unsigned as u, rational, typedIdentifier as id, text, type CanonicalValue as V } from '../substrate/canonicalEncoding';

const A = text('A'), B = text('B'), speaker = text('speaker'), topic = text('topic');
const opt = (v?: V) => list(v === undefined ? [] : [v]);
const xs = (x: V) => dataItems(x, 'list');

function people() {
    const observation = (i: number, vote?: boolean, ticket?: number, opinion = true, direct?: boolean) =>
        list([text(PERSON_INFERENCE_KNOWLEDGE + '/observation'), id(1115,u(i)), A,B,u(i),opt(vote),
            opt(i === 1 ? false : undefined),opt(i === 1 ? true : undefined),opt(i === 2 ? true : undefined),
            opt(i === 3 ? false : undefined),opt(i < 4 ? u(i) : undefined),opt(i === 2 ? u(2) : undefined),
            opt(direct),ticket ? list([speaker,u(ticket),opinion]) : list([]),opt(),opt(i === 3 ? u(2) : undefined),id(1168,u(i))]);
    const events = [observation(1,true,1),observation(2,true,8,false),observation(3,false,1),
        observation(4,undefined,2,true,false),observation(5,false,8,false)];
    let m = person(A,B,speaker);
    const history: V[] = [], answers = [];
    for (const row of events) {
        m = observe(structuredClone(m), row);
        history.push(list([row, list([])])); // Only the observation enters these two readers.
        for (const current of [row, undefined]) {
            const result = infer(m, current);
            expect(result).toEqual(personEstimates(history, current));
            expect(m.status).toBe(attributedStatus(history));
        }
        answers.push(infer(m));
    }
    expect(answers[2].hearsay).toEqual(Q.of(0n));
    expect(answers[3].reputation).toEqual(Q.of(0n));
    expect(answers[3].hearsay).toEqual(Q.of(1n));
    const one = observe(person(A,B,speaker),events[0]), two = observe(one,events[1]);
    expect(infer(one).disposition).toEqual(infer(two).disposition);
    expect(infer(observe(one,events[2])).disposition).not.toEqual(infer(observe(two,events[2])).disposition);
    expect(() => observe(m,observation(6,true,1,false))).toThrow(/conflicting/);
    expect(() => observe(person(B,A,speaker),events[0])).toThrow(/binding/);
    expect(() => observe(person(A,B,A),events[0])).toThrow(/binding/);
    return answers;
}

function relationships() {
    const own = (at: number, kind: number, token: number, promise?: boolean, outcome?: boolean) =>
        list([u(at), A,B,signed(at),true,true,u(kind),list([u(1),true,true,at !== 2]),
            list([u(0),false,false,opt(u(token)),opt(true),opt(promise),opt(outcome)])]);
    const other = (at: number, token: number, future: number, control: boolean) =>
        list([u(at),A,B,signed(at),u(1),u(at),opt(),opt(),opt(u(future)),opt(),
            list([false,false,opt(u(token)),opt(true),opt(true),opt(control),opt(control)])]);
    const stream: ['own'|'other', V][] = [['own',own(1,1,1,true)],['own',own(2,1,2,false)],
        ['own',own(3,2,1,undefined,true)],['other',other(4,2,0,false)],['other',other(5,1,1,true)],
        ['own',own(6,1,1,false,false)],['other',other(7,1,2,false)]];
    let m = bond();
    const self: V[] = [], others: V[] = [], results = [];
    for (const [side,row] of stream) {
        m = structuredClone(m);
        remember(m,row,side);
        (side === 'own' ? self : others).push(row);
        for (const token of [undefined,u(1),u(2)]) for (const present of [undefined,true,false]) {
            const cue = list([text('cue'),B,A,u(1),false,opt(present),opt(),opt(token)]);
            const a = attachmentFold(self,cue), l = lossFold(a,others), i = relationshipIncidents(self,others,cue);
            const value = recall(m,cue);
            expect(value).toEqual({ fold: relationshipFold(list([text(REL),list(self)])), count:a.count,
                qualifying:a.qualifying.map(v => xs(v)[0]), bond:a.bond, missing:a.missing, future:l.future,
                loss:l.loss, reunion:l.reunion, futureIds:l.sources, values:i.values, sources:i.sources });
            if (token && typeof token !== 'boolean' &&
                token.kind === 'unsigned' && token.value === 1n && present === false) results.push(value);
        }
    }
    expect(results[1].count).toBe(1n);
    expect(results[2].fold.rupture).toBe(true);
    expect(results[2].loss).toBeUndefined();
    expect(results[3].values.betrayal).toBeUndefined();
    expect(results[4].values.betrayal).toEqual(Q.of(1n));
    expect(results[5].values.betrayal).toEqual(Q.of(1n));
    expect(results[5].fold.comfort).toBe(true);
    expect(results[6].values.betrayal).toEqual(Q.of(0n));
    expect(results[6].reunion).toEqual(Q.of(1n));
    return results;
}

function listeners() {
    const glyph = encodeMessage(opt(true),1n);
    const receipt = (who: V, n: number, context: number, seen: boolean, cue?: V) =>
        interpretReceipt(list([id(1168,u(n)),who,signed(n),seen ? glyph : opt(),u(context),opt(cue),topic]));
    const all = [A,B].map((who,i) => {
        let m = listener(who,topic);
        const receipts: V[] = [], results = [];
        for (const r of [receipt(who,1,i+1,true),receipt(who,2,0,false,rational(1,2)),
            receipt(who,3,2-i,true,rational(1,1)),receipt(who,4,0,true)]) {
            const copy = structuredClone(m);
            m = { ...copy, cue: Q.of(copy.cue.numerator,copy.cue.denominator) };
            hear(m,who,r);
            receipts.push(r);
            expect(answer(m)).toEqual({ mean: communicationEstimate(list(receipts),false,true),
                latest: communicationEstimate(list(receipts),true,true), cue: cueEstimate(receipts) });
            results.push(answer(m));
        }
        expect(() => hear(m,who,receipt(i ? A : B,5,1,true))).toThrow(/binding/);
        expect(() => hear(listener(who,A),who,receipts[0])).toThrow(/binding/);
        return results;
    });
    expect(all[0][0].latest).not.toEqual(all[1][0].latest);
    expect(all[0][1].latest).toEqual(all[0][0].latest);
    expect(all[0][3].mean).toEqual(all[1][3].mean);
    expect(all[0][3].latest).not.toEqual(all[1][3].latest);
    return all;
}

it('H9 compares social memory projections', () => {
    componentReceipt('H9', version, decoder, ['src/test/characterSocialRecall.test.ts','src/test/fixtures/socialRecall.ts',
        'src/assembled/personInference.ts','src/assembled/personInferenceExecution.ts','src/assembled/attachment.ts',
        'src/assembled/relationship.ts','src/assembled/communication.ts','src/assembled/communicationChannels.ts'],
        () => ({ people: people(), relationships: relationships(), listeners: listeners() }));
});
