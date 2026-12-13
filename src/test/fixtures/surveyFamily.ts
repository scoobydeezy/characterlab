import { expect, it } from 'vitest';
// @ts-expect-error Native survey selection only.
import process from 'node:process';
// @ts-expect-error Native evidence readback only.
import { readFileSync } from 'node:fs';
// @ts-expect-error Native evidence readback only.
import { gunzipSync } from 'node:zlib';
// @ts-expect-error Compact fingerprints for large private operands.
import { createHash } from 'node:crypto';
import { canonicalEncode, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { familySurvey } from './familySurvey';
import { observeInstant } from './reductionObservation';

export const fingerprint = (value?: V) => value === undefined ? null :
    createHash('sha256').update(canonicalEncode(value)).digest('hex') as string;
export const ratio = (q?: { numerator: bigint; denominator: bigint }) =>
    q === undefined ? null : q.numerator + '/' + q.denominator;
type Use = { op: string; from: unknown; to: unknown; inputs?: unknown };
type RecordUse = (op: string, from: unknown, to: unknown, inputs?: unknown) => void;

// Only this worker sees the substitution. Compilation, inputs, current observations,
// state ownership and addressed randomness remain on the pinned model. Unexposed
// blocks may have only neutral reads. Never manufacture a changed operand.
export function surveyFamily(id: string, install: (record: RecordUse) => void,
    check?: (uses: Use[], opportunities: number) => void) {
    const selection = 'CHARACTER_' + id, path = 'docs/planning/CHARACTER_REDUCTION_' + id + '.json.gz';
    const version = 'characterlab/track-a/' + id + '/1', decoder = id + '/1';
    it(id + ' against the 30 intact arms', async () => {
        if (!process.env[selection]) {
            const receipt = JSON.parse(gunzipSync(readFileSync(path)).toString('utf8'));
            expect([receipt.version, receipt.decoder, receipt.arms.length]).toEqual([version, decoder, 30]);
            // familySurvey additionally checks for a non-neutral operand. A family
            // with no eligible input has coverage evidence only.
            if (!receipt.arms.some((a: { points: { uses: Use[] }[] }) =>
                a.points.some(p => p.uses.some(u => JSON.stringify(u.from) !== JSON.stringify(u.to))))) return;
        }
        await familySurvey({ version, decoder, selection, path,
            files: ['src/test/fixtures/surveyFamily.ts', 'src/test/family' + id + '.test.ts'],
            install() {
                const uses: Use[] = [];
                install((op, from, to, inputs) => uses.push({ op, from, to, inputs }));
                return (...args) => ({ ...observeInstant(...args), uses: uses.splice(0) });
            },
            check(point, opportunities) { check?.(point.uses, opportunities); }
        });
    }, 580_000);
}
