// Small deterministic component receipts. Normal tests only compare committed evidence.
// @ts-expect-error Native evidence.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
// @ts-expect-error Native evidence.
import { createHash } from 'node:crypto';
// @ts-expect-error Explicit collection only.
import process from 'node:process';
import { expect } from 'vitest';

export const source = (path: string): string => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
export const hash = (s: string): string => createHash('sha256').update(s).digest('hex');

export function componentReceipt(code: string, version: string, decoder: string, paths: string[], run: () => unknown) {
    const path = 'docs/planning/CHARACTER_REDUCTION_' + code;
    const collect = process.env.CHARACTER_COMPONENT === code;
    const header = { code, version, decoder, revision: '205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963',
        engine: '0.186', starts: 0, sources: [...paths, 'src/test/fixtures/componentReceipt.ts']
            .map(file => [file, hash(source(file))]) };
    const stringify = (v: unknown) => JSON.stringify(v, (_, x) => typeof x === 'bigint' ? String(x) : x);
    try {
        const receipt = stringify({ header, result: run() });
        if (collect) {
            expect(receipt.length).toBeLessThan(1024 * 1024);
            writeFileSync(path + '.json', receipt + '\n', { flag: 'wx' });
        } else expect(JSON.parse(receipt)).toEqual(JSON.parse(source(path + '.json')));
    } catch (error) {
        if (collect) {
            const failure = ['_failure', '_repair'].map(s => path + s + '.json').find(f => !existsSync(f));
            if (failure) writeFileSync(failure, stringify({ header, error: String(error) }), { flag: 'wx' });
        }
        throw error;
    }
}
