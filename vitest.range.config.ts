import { defineConfig } from 'vitest/config';
import delivery from './vitest.direct.config';

// Isolated collection. Reuse the W5 producer bindings, the W4
// transaction and the original grant and history decoder. The optional
// jump takes the place of the scalar loop only on a selected agenda.
export default defineConfig({
    test:{ environment:'node',include:['src/test/characterOrderedRange.test.ts'] },
    plugins:[...(delivery.plugins ?? []),{ name:'ordered-range-test',enforce:'pre',transform(code,id) {
        if (id.endsWith('/src/test/fixtures/directDelivery.ts')) return code+'\nexport { issue };\n';
        function insert(anchor:string,addition:string) {
            if (code.split(anchor).length !== 2) throw Error('Ambiguous W6 test binding');
            return code.replace(anchor,addition+anchor);
        }
        if (id.endsWith('/src/test/fixtures/observationRoutes.ts'))
            return insert('offer(parent:Event,e:Event) {','waiting,\n        ');
        if (id.endsWith('/src/test/fixtures/observationPass.ts'))
            return insert('do {',`if (lanes.jump) {
                lanes.jump({
                    queue, ids, budget:c.maxSettlementWorkPerSimulationInstant-BigInt(done.length),
                    locate(event,limit) { current = event; if (!limit) candidate = undefined; },
                    validate() { checked('STATE_VALIDATION_FAILURE',()=>adapter.validate(state)); },
                    record(event,child,row) {
                        barrier?.validateRuntimeEmission(child);
                        checked('TRACE_VALIDATION_FAILURE',()=>append([row],trace));
                        done.push(event);
                    }
                });
            } else `);
    } }]
});
