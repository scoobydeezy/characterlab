import {assignmentFor,effectiveProfile,type Assignment} from './tasks';
import { extendedSituations, extendSituation } from './situations';
import { applyProfile } from './profile';
import image from './scenario.json';
import type { CharacterModelSource } from '../assembled/character';
import { decodeCognitive as decode, receivingRecord as rec } from '../assembled/codecs';
import { dataItems as items, dataField as f, dataKey as key, dataText as txt } from '../campaign2/canonicalData';
import { canonicalEncode as enc, list, set, record, rational, unsigned, text, typedIdentifier, map, type CanonicalValue } from '../substrate/canonicalEncoding';
import { AuthoritativeState, restoreAuthoritativeState } from '../substrate/state';
import { defaultSetup, freezeSetup, decimal, PROFILE_IMPLEMENTATION, type Setup } from './setup';
export const END_INSTANT = 4;
export const fromBase64 = (value: string) => Uint8Array.from(atob(value), c => c.charCodeAt(0));
/** Data-only copy of the accepted source, never a fixture/runtime dispatcher. */
export function scenario(request: Setup = defaultSetup) {
    const setup = freezeSetup(request);
    const source = { ...image.source, content: fromBase64(image.source.content), registry: fromBase64(image.source.registry), parameters: fromBase64(image.source.parameters) } as CharacterModelSource;
    const input: {
        initialState: Uint8Array;
        orderedInputs: Uint8Array;
        runSeed: Uint8Array;
    } = { initialState: fromBase64(image.input.initialState), orderedInputs: fromBase64(image.input.orderedInputs), runSeed: fromBase64(image.input.runSeed) };
    const bindings = Object.fromEntries(Object.entries(image.bindings).map(([k, v]) => [k, decode(fromBase64(v))])) as Record<keyof typeof image.bindings, CanonicalValue>;
    const q = (text: string) => { const v = decimal(text); return rational(v.numerator, v.denominator); };
    const replace = (value: CanonicalValue, type: bigint, field: bigint, next: CanonicalValue) => {
        const r = rec(value, type);
        return record(r.schema, new Map([...r.fields].map(([n, v]) => [n, n === field ? next : v])));
    };
    const slots = [...items(decode(source.registry), 'list')];
    slots[0] = set(items(slots[0], 'set').map(v => {
        if (typeof v === 'boolean' || v.kind !== 'record' || v.schema.typeId !== 171n)
            return v;
        const definition = f(v, 4n);
        return typeof definition !== 'boolean' && definition.kind === 'record' && definition.schema.typeId === 378n
            ? replace(v, 171n, 4n, replace(definition, 378n, 2n, unsigned(decimal(setup.workspace).numerator))) : v;
    }));
    source.registry = enc(list(slots));
    const initial = restoreAuthoritativeState(decode(input.initialState));
    input.initialState = enc(new AuthoritativeState(initial.entries().map(e => e.path.rootStateTypeId === 455n && e.path.fieldId === 1n
        ? { ...e, value: replace(e.value, 454n, 1n, q(setup.reserve)) } : e)).canonicalValue());
    input.orderedInputs = enc(list(items(decode(input.orderedInputs), 'list').map(v => {
        const a = [...items(v, 'list')], at = a[0], event = a[2];
        if (typeof at === 'boolean' || at.kind !== 'signed' || typeof event === 'boolean' || event.kind !== 'typedIdentifier' || typeof event.payload === 'boolean' || event.payload.kind !== 'text')
            return v;
        if (at.value === 1n && event.payload.value === 'event/assembled-priority-display') {
            const p = [...items(a[3], 'list')];
            p[1] = list(items(p[1], 'list').map(v => {
                const row = [...items(v, 'list')], value = key(row[0]) === key(bindings.taskA) ? setup.importanceA : key(row[0]) === key(bindings.taskB) ? setup.importanceB : undefined;
                if (value !== undefined)
                    row[1] = list([q(value)]);
                return list(row);
            }));
            a[3] = list(p);
        }
        if (at.value >= 1n && at.value <= 3n && event.payload.value === 'event/assembled-social-source') {
            const p = [...items(a[3], 'list')], report = [...items(p[1], 'list')];
            report[5] = setup.reportsVisible;
            if (['favorable', 'unfavorable'].includes(setup.situation))
                report[3] = unsigned(setup.situation === 'favorable' ? 3 : 4);
            p[1] = list(report);
            if (at.value <= 2n) {
                const relationship = [...items(p[6], 'list')];
                relationship[2] = setup.history !== 'witness';
                if (setup.history === 'breach' && at.value === 2n) {
                    relationship[1] = unsigned(2);
                    relationship[4] = unsigned(2);
                }
                p[6] = list(relationship);
            }
            a[3] = list(p);
        }
        return list(a);
    })));
    applyProfile(source, input, effectiveProfile(setup), setup.implementation === PROFILE_IMPLEMENTATION);
    const extension = extendedSituations.find(s => s.id === setup.situation);
    if (extension)
        input.orderedInputs = enc(list(extendSituation(items(decode(input.orderedInputs), 'list'), extension)));
    const assignment=assignmentFor(setup);
    assignTasks(source,input,bindings,assignment);
    return { source, input, bindings, assignment };
}

// Retarget declared identifiers and every reference together, including the
// initial commitment keys and scheduled inputs. Never rewrite free text.
function assignTasks(source: CharacterModelSource, input: ScenarioInput, bindings: Record<keyof typeof image.bindings,CanonicalValue>, assignment: Assignment) {
    if(assignment.id==='social') return;
    const ids = new Map<string,string>();
    for(const suffix of ['a','b']){
        ids.set('content/task-'+suffix,'content/'+assignment.id+'-'+suffix);
        ids.set('definition/procedure/'+suffix,'definition/procedure/'+assignment.id+'-'+suffix);
        ids.set('definition/protocol-contact-'+(suffix==='a'?'one':'two'),'definition/action/'+assignment.id+'-'+suffix);
    }
    function bind(v: CanonicalValue): CanonicalValue {
        if(typeof v==='boolean') return v;
        switch(v.kind){
            case 'typedIdentifier': {
                const p = v.payload;
                const replacement = typeof p!=='boolean' && p.kind==='text' ? ids.get(p.value) : undefined;
                return typedIdentifier(v.namespaceId, replacement ? text(replacement) : bind(p));
            }
            case 'record': return record(v.schema,new Map([...v.fields].map(([k,x])=>[k,bind(x)])));
            case 'map': return map(v.entries.map(([k,x])=>[bind(k),bind(x)]));
            case 'set': return set(v.items.map(bind));
            case 'list': return list(v.items.map(bind));
            default: return v;
        }
    }
    // Keep social history as preparation. Neither practical objective requires
    // evidence about the partner. Preserve any unrelated task mappings.
    const registry = [...items(decode(source.registry),'list')];
    const [tag, people] = items(registry[19],'list');
    const independent = new Set([key(bindings.taskA),key(bindings.taskB)]);
    registry[19] = list([tag,list(items(people,'list').map(person=>{
        const [who,goals]=items(person,'list');
        return list([who,list(items(goals,'list').filter(g=>!independent.has(key(items(g,'list')[0]))))]);
    }))]);
    source.content=enc(bind(decode(source.content)));
    source.registry=enc(bind(list(registry)));
    input.initialState=enc(bind(decode(input.initialState)));
    input.orderedInputs=enc(bind(decode(input.orderedInputs)));
    bindings.taskA=bind(bindings.taskA);
    bindings.taskB=bind(bindings.taskB);
}
type ScenarioInput = {initialState: Uint8Array; orderedInputs: Uint8Array};

export type Scenario = ReturnType<typeof scenario>;
/** Presentation aliases only; actions still retain their declared identity. */
export type ProjectionContext = {
    source: CharacterModelSource;
    assignment?: Assignment;
    bindings: Partial<Scenario['bindings']>;
};
export function labelsFor(s: ProjectionContext) {
    const definitions = items(items(decode(s.source.registry), 'list')[0], 'set').filter(v => typeof v !== 'boolean' && v.kind === 'record' && v.schema.typeId === 171n).map(v => rec(v, 171n));
    const labels = new Map<string, string>();
    for (const [id, label] of [['holder', 'Your character'], ['person', 'Familiar person'], ['taskA', s.assignment?.goals[0].name ?? 'First task'], ['taskB', s.assignment?.goals[1].name ?? 'Second task']] as const) {
        const v = s.bindings[id];
        if (v !== undefined)
            labels.set(key(v), label);
    }
    const actions = definitions.map(d => f(d, 4n)).filter(v => typeof v !== 'boolean' && v.kind === 'record' && v.schema.typeId === 389n).map(v => f(rec(v, 389n), 1n));
    for (const a of actions) {
        const declaration = definitions.find(d => key(f(d, 1n)) === key(a));
        const count = declaration ? f(rec(f(declaration, 4n), 391n), 1n) : undefined;
        const n = typeof count !== 'boolean' && count?.kind === 'unsigned' ? count.value : undefined;
        if (s.assignment && typeof a!=='boolean' && a.kind==='typedIdentifier' && typeof a.payload!=='boolean' && a.payload.kind==='text'){
            const index=['a','b'].findIndex(suffix=>'definition/action/'+s.assignment!.id+'-'+suffix===txt(a.payload));
            if(index>=0) labels.set(key(a),s.assignment.goals[index].action);
        }
        if (!labels.has(key(a)))
            labels.set(key(a), n === undefined ? 'Declared action' : n === 0n ? 'Make no contact' : 'Make ' + n + ' contact' + (n === 1n ? '' : 's'));
    }
    return { label: (v: CanonicalValue) => labels.get(key(v)) ?? identityText(v), labels };
}
function identityText(v: CanonicalValue): string {
    if(typeof v !== 'boolean' && v.kind === 'record' && v.schema.typeId === 371n) return identityText(f(v,2n));
    if (typeof v !== 'boolean' && v.kind === 'typedIdentifier' && typeof v.payload !== 'boolean' && v.payload.kind === 'text')
        return txt(v.payload);
    if (typeof v !== 'boolean' && v.kind==='typedIdentifier') return identityText(v.payload);
    return 'Unlabelled declared item';
}
export const provenance = image.provenance;
