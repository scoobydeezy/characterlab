import { expect,it } from 'vitest';
// @ts-expect-error Local frozen evidence only.
import { readFileSync } from 'node:fs';
// @ts-expect-error Compressed receipts.
import { gunzipSync } from 'node:zlib';
import { loadBreadthArm,manifestHash,readBreadthManifest } from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import { decodeEmbodied } from '../campaign3/embodiedCodecs';
import { decodeCognitive } from '../assembled/codecs';
import { restoreAuthoritativeState } from '../substrate/state';
import { dataField as f,dataIdentity as id,dataItems as items,dataKey as key,dataRecord as rec,
    dataText as txt,dataUnsigned as uint } from '../campaign2/canonicalData';
import { signed,type CanonicalValue as V } from '../substrate/canonicalEncoding';
import { sha } from './fixtures/pressureAlternative';

const name = (v:V)=>txt(id(v).payload);
const labels = ['leaf/tolerance','leaf/sensitization','leaf/regulatory-displacement','leaf/accumulated-load'];
type Counts = Record<string,number>;
type Point = { at:number; fields:Counts; mutations:Counts };
const vector = (counts:Counts)=>labels.map((_,i)=>counts['302/'+(i+1)] ?? 0);
const load = (s:string)=>readFileSync('docs/planning/CHARACTER_REDUCTION_'+s+'.json.gz');

// Inspect admitted inputs and old observations only. No simulation,
// substitute rules, or assumption that a change means one unit of dose.
it('R1 identifies which adaptation coordinates the frozen arms can vary independently',async ()=>{
    const cases = readBreadthManifest(manifest), controls = JSON.parse(gunzipSync(load('CONTROLS')));
    const bytes = load('MVC2');
    expect(sha(bytes)).toBe('39f83929900893a427dbb76be1148451af89b7df015b9595dfce0f527dbafa3e');
    const mvc = JSON.parse(gunzipSync(bytes));
    expect(sha(load('CONTROLS'))).toBe(mvc.header.controls);
    expect(await manifestHash(cases)).toBe(mvc.header.manifest);
    const registries = new Set<string>(), starts = new Map<string,number>();
    let active = 0, changed = 0, present = 0, points = 0, endpoints = 0;
    for (const c of cases.cases) for (const arm of [0,1]) {
        const { source,input } = await loadBreadthArm(cases,c,arm);
        const same = (x:{ id:string; arm:number })=>x.id === c.id && x.arm === arm;
        const a = controls.arms.find(same), original = mvc.runs.find(same);
        expect(source.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
        expect([a.model,a.run,a.seed]).toEqual([original.model,original.run,sha(input.runSeed)]);
        const slots = items(decodeEmbodied(source.registry),'list');
        const rows = items(slots[0],'set').filter(v=>typeof v !== 'boolean' && v.kind === 'record' &&
            v.schema.typeId === 171n).map(v=>rec(v,171n));
        const registration = rows.find(r=>id(f(r,1n)).namespaceId === 1009n &&
            name(f(r,1n)) === 'transition/regulatory-adaptation')!;
        const transition = rec(f(registration,4n),318n), extension = rec(f(transition,5n),317n);
        expect(uint(f(extension,1n))).toBe(1n);
        expect(uint(f(rec(f(transition,4n),276n),3n))).toBe(140n);
        const rules = items(f(rec(f(extension,2n),316n),1n),'set').map(rule=>{
            const entry = rows.find(r=>key(f(r,1n)) === key(rule))!;
            return rec(f(entry,4n),311n);
        });
        expect(rules.map(r=>name(f(r,3n))).sort()).toEqual([...labels].sort());
        registries.add(sha(source.registry));

        const initial = restoreAuthoritativeState(decodeCognitive(input.initialState)).entries()
            .filter(e=>e.path.rootStateTypeId === 302n);
        expect(initial.map(e=>e.path.fieldId)).toEqual([3n]);
        const selector = initial[0].path.selectors[0];
        if (selector.kind !== 'mapKey') throw Error('Unexpected adaptation selector');
        const displacement = rec(selector.key,294n), holder = f(displacement,1n), variable = f(displacement,2n);
        const start = f(rec(initial[0].value,299n),1n);
        if (typeof start === 'boolean' || start.kind !== 'signed') throw Error('Wrong displacement');
        const d = String(start.value);
        starts.set(d,(starts.get(d) ?? 0)+1);
        for (const r of rules) {
            const match = rec(f(r,1n),312n), derivation = rec(f(r,4n),313n), gate = rec(f(r,5n),314n);
            expect([uint(f(match,1n)),key(f(match,2n)),uint(f(gate,1n)),f(r,6n)])
                .toEqual([1n,key(holder),1n,signed(1n)]);
            const leaf = labels.indexOf(name(f(r,3n)));
            expect(uint(f(derivation,1n))).toBe([1n,1n,2n,3n][leaf]);
            if (leaf < 3) expect(key(f(derivation,2n))).toBe(key(variable));
            else expect(name(f(derivation,3n))).toBe('load/fixture-load');
        }
        expect(key(items(slots[26],'list')[1])).toBe(key(variable));
        const history:Point[] = a.points;
        expect(history.map(p=>p.at)).toEqual(original.points.map((p:{ hashes:{ at:number } })=>p.hashes.at));
        let acquired = 0;
        for (const p of history) {
            const mutations = vector(p.mutations);
            expect(mutations).toEqual(Array(4).fill(mutations[0]));
            expect([0,1]).toContain(mutations[0]);
            changed += mutations[0];
            acquired = Math.max(acquired,mutations[0]);
            expect(vector(p.fields)).toEqual([acquired,acquired,1,acquired]);
            present += acquired;
            points++;
        }
        active += acquired;
        endpoints += vector(history.at(-1)!.fields).reduce((n,x)=>n+x,0);
    }
    expect({ registries:registries.size,points,changed,present,active,endpoints }).toEqual({
        registries:14,points:278,changed:65,present:124,active:22,endpoints:96
    });
    expect(Object.fromEntries(starts)).toEqual({ '-20':30 });
},120000);
