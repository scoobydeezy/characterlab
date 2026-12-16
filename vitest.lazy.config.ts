import { defineConfig } from 'vitest/config';
import chain from './vitest.chain.config';

// Keep the W7 allocation marks and W6 schedule exactly as collected.
export default defineConfig({
    test:{ environment:'node',include:['src/test/characterLazyHistory.test.ts'] },
    plugins:chain.plugins
});
