// S6: one paired stimulus on the M517 joint model. Import only when collecting
// because the historical fixture graph also registers unrelated tests.
import { expect } from 'vitest';
import { fixture } from './assembledNeedCurrent';
import { lift } from './assembledActivationNative';
import { finalHabit } from './assembledHabitFinal';
import { GENERAL_HABIT_REGISTRY, GENERAL_HABIT_RULES } from '../../assembled/model';
import { BENEFIT } from '../../assembled/delayedBenefit';
import { COUNT } from '../../assembled/countedGoal';
import { BODY_SAMPLE } from '../../assembled/body';
import { NEED_RESPONSES } from '../../assembled/need';
import { OPPORTUNITY_SOURCE } from '../../assembled/externalObstruction';
import { prepareCharacterModel, characterModelIdentity } from '../../assembled/character';
import { decodeCognitive as decode, receivingRecord as rec } from '../../assembled/codecs';
import { dataItems, dataField as f, dataKey as key } from '../../campaign2/canonicalData';
import { readQ } from '../../campaign2/cognitiveMath';
import { canonicalEncode as enc, list, set, text, signed, unsigned, rational as q,
    typedIdentifier, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { ratio } from './pressureBands';
import { sha } from './pressureAlternative';

const rows = (v: V) => dataItems(v,'list');
const id = (name: string) => typedIdentifier(1027,text('definition/' + name));
const same = (a: V,b: V) => key(a) === key(b);
const task = id('protocol-contact-one'), refill = id('protocol-contact-two');

export async function preparePair(pin: {rules:string;registry:string;initial:string;inputs:string}) {
    const base = lift(fixture({goals:true}));
    const prior = rows(decode(base.s.registry));
    const b = finalHabit({...base, s: {...base.s, rulesVersion:GENERAL_HABIT_RULES,
        registrySchemaVersion:GENERAL_HABIT_REGISTRY, registry:enc(list([...prior,
            list([text(BENEFIT),list([])]), list([text(COUNT),list([])])]))}});
    const seed = Array.from(b.d.runSeed);
    expect([b.s.rulesVersion,sha(b.s.registry),sha(b.d.initialState),sha(b.d.orderedInputs),seed])
        .toEqual([pin.rules,pin.registry,pin.initial,pin.inputs,Array(32).fill(7)]);
    const slots = [...rows(decode(b.s.registry))];
    const defs = dataItems(slots[0],'set').filter(x => typeof x !== 'boolean' && x.kind === 'record' &&
        x.schema.typeId === 171n).map(x => rec(x,171n));
    const definition = (name:string) => f(defs.find(d => same(f(d,1n),id(name)))!,4n);
    const dice = rec(definition('task-reason-dice'),437n), bands = rec(f(dice,1n),438n);
    const cutoffs = [1n,2n,3n,4n,5n].map(i => ratio(readQ(f(bands,i))));
    expect([cutoffs[1],ratio(readQ(f(dice,2n)))]).toEqual(['2/5','0/1']);
    const body = [...rows(slots[6])];
    expect(body.slice(1,8)).toEqual([q(100,1),q(0,1),q(1,1),q(60,1),true,true,signed(0)]);
    const second = id('task-instruction-two');
    expect(rows(rows(slots[58])[1])).toEqual([id('task-instruction-one'),second]);
    expect(f(rec(definition('task-instruction-two'),389n),1n)).toEqual(refill);
    slots[58] = list([text(NEED_RESPONSES),list([second])]);
    const effects = rows(slots[10]);
    expect(effects[1]).toBe(true);
    const entries = dataItems(effects[2],'set').map(rows);
    expect(entries.find(e => same(e[0],task))![1]).toEqual(q(0,1));
    expect(entries.filter(e => same(e[0],refill))).toHaveLength(1);
    slots[10] = list([effects[0],effects[1],set(entries.map(e => same(e[0],refill)
        ? list([refill,q(30,1),unsigned(0)]) : list(e)))]);
    const initialState = fixture({goals:true,reserve:23}).d.initialState;
    const all = rows(decode(b.d.orderedInputs));
    const sample = (v:V) => typeof v !== 'boolean' && v.kind === 'list' && same(rows(v)[2],BODY_SAMPLE);
    // The M517 endpoint is 3. Its original calendar also has a pending sample at 4.
    expect(all.filter(sample).map(v => rows(v)[0])).toEqual([signed(2),signed(3),signed(4)]);
    const inputs = all.filter(v => !(sample(v) && same(rows(v)[0],signed(2))));
    const events = inputs.filter(v => typeof v !== 'boolean' && v.kind === 'list');
    const opportunity = events.map(rows).find(e => same(e[0],signed(3)) && same(e[2],OPPORTUNITY_SOURCE))!;
    const available = dataItems(rows(opportunity[3])[2],'set').map(rows);
    for (const action of [task,refill]) expect(available.find(e => same(e[0],action))![1]).toBe(true);
    const input = {...b.d, initialState, orderedInputs:enc(list(inputs))};
    const common = { seed, cutoffs, initial:sha(initialState), inputs:sha(input.orderedInputs),
        content:sha(b.s.content), parameters:sha(b.s.parameters), rules:b.s.rulesVersion,
        opportunity:key(opportunity[3]), effects:key(slots[10]), responses:key(slots[58]) };
    async function arm(name:'A'|'B', rate:V) {
        const declaration = [...body];
        declaration[2] = rate;
        const registry = [...slots];
        registry[6] = list(declaration);
        const source = {...b.s,registry:enc(list(registry))};
        const model = await prepareCharacterModel(source);
        const ids = {...common, name, rate:ratio(readQ(rate)), registry:sha(source.registry),
            model:sha(characterModelIdentity(model))};
        return {model,input,ids,events,threshold:readQ(body[4])};
    }
    return { A:await arm('A',q(1,1)), B:await arm('B',q(4,3)) };
}
