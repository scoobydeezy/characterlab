import { defineConfig } from 'vitest/config';
import range from './vitest.range.config';

// Collection only. Retain the real execution and ID assignment. At
// W6's audit boundary emit a short-lived allocation mark instead of
// invoking the trace decoder. No owner data is supplied to the archive.
export default defineConfig({
    test:{ environment:'node',include:['src/test/characterChainHistory.test.ts'] },
    plugins:[...(range.plugins ?? []),{ name:'chain-history-test',enforce:'pre',transform(code,id) {
        if (!id.endsWith('/src/test/fixtures/orderedRange.ts')) return;
        const site = 'grant.decode(e,child)';
        if (code.split(site).length !== 2) throw Error('Missing W6 audit site');
        return "import { mark as markAllocation } from './chainCodec';\n"+
            code.replace(site,'markAllocation(e,child)');
    } }]
});
