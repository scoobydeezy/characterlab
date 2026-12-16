import { dataItems, dataKey, dataText, dataUnsigned } from '../../campaign2/canonicalData';
import { list, text, unsigned, type CanonicalValue as V } from '../../substrate/canonicalEncoding';
import { AuthoritativeState } from '../../substrate/state';
import { OBSERVER } from '../../assembled/recognition';
import { STRATEGY, planPath } from '../../assembled/strategy';
import { PERFORMANCE, visitPath } from '../../assembled/performance';
import { restorePerceptualEventReferentId, restorePerceptualReferentId } from '../../semanticBinding/semanticCodecs';
import { activeContinuantFilePath, activeEventFilePath } from '../../semanticBinding/semanticStateAuthority';

type Entry = ReturnType<AuthoritativeState['entries']>[number];
type Route = { task: V; selected: bigint; planned: bigint; started: bigint; visitAt: number };
type Block = { kind: 'task'; route: Route } | { kind: 'files'; events: boolean; mask: bigint };
type Word = Entry | Block;
export type Packet = readonly Word[];
const rows = (v: V) => dataItems(v, 'list');
function selector(e: Entry) {
    const s = e.path.selectors[0];
    return e.path.selectors.length === 1 && s.kind === 'mapKey' ? s.key : undefined;
}

// A masked run must be ascending in the actual owner enumeration.
// Retain gaps (terminated tracks), next sequence and both windows.
function ordinal(e: Entry, events: boolean) {
    const id = selector(e);
    if (!id || e.value !== true || e.path.fieldId !== 2n ||
        e.path.rootStateTypeId !== (events ? 242n : 241n)) return;
    const ref = events ? restorePerceptualEventReferentId(id) : restorePerceptualReferentId(id);
    const n = 'observerEventSequence' in ref ? ref.observerEventSequence : ref.observerTrackSequence;
    if (ref.observerId === OBSERVER && n >= 0n && n < 64n) return n;
}
// A validated state has at most one visit per task. The decoder must
// preserve entry order even when a different owner sits between them.
// The position is needed by the reference adapter, never for selection.
function join(entries: readonly Entry[]) {
    const visits = new Map<string,number>(), plan = new Map<number,Route>(), held = new Set<number>();
    const positions: number[] = [];
    for (const [i,e] of entries.entries()) {
        if (e.path.rootStateTypeId !== 996n) continue;
        if (e.path.fieldId === 1n) positions.push(i);
        if (e.path.fieldId === 2n) {
            const task = selector(e);
            if (task) visits.set(dataKey(task),i);
        }
    }
    for (const i of positions) {
        const task = selector(entries[i]);
        if (!task) continue;
        const j = visits.get(dataKey(task));
        if (j === undefined) continue;
        const p = rows(entries[i].value), v = rows(entries[j].value);
        if (p.length !== 3 || v.length !== 3 || dataText(p[0]) !== STRATEGY || dataText(v[0]) !== PERFORMANCE ||
            dataUnsigned(p[1]) !== dataUnsigned(v[1])) continue;
        plan.set(i,{ task, selected:dataUnsigned(p[1]), planned:dataUnsigned(p[2]), started:dataUnsigned(v[2]), visitAt:j });
        held.add(j);
    }
    return { plan, held, probes:positions.length, indexed:visits.size };
}

export function pack(state: AuthoritativeState) {
    const entries = state.entries(), packet: Word[] = [];
    const { plan, held, probes, indexed } = join(entries);
    const cost = { full:entries.length, records:0, routes:plan.size, probes, indexed, files:0, masks:0, maskTests:0 };
    for (let i = 0; i < entries.length;) {
        const e = entries[i], root = e.path.rootStateTypeId;
        if (held.has(i)) { i++; continue; }
        const route = plan.get(i);
        if (route) {
            packet.push({ kind:'task', route });
            i++;
            continue;
        }
        if ((root === 241n || root === 242n) && e.path.fieldId === 2n) {
            const events = root === 242n;
            let last = -1n, mask = 0n, j = i;
            for (; j < entries.length; j++) {
                const n = ordinal(entries[j],events);
                cost.maskTests++;
                if (n === undefined || n <= last) break;
                mask |= 1n << n;
                last = n;
            }
            if (j - i >= 2) {
                packet.push({ kind:'files',events,mask });
                cost.masks++;
                cost.files += j-i;
                i = j;
                continue;
            }
        }
        packet.push(e);
        i++;
    }
    cost.records = packet.length;
    return { packet, cost };
}

export function expand(packet: Packet) {
    const entries: Entry[] = [], visits: Route[] = [];
    for (const word of packet) {
        if (!('kind' in word)) entries.push(word);
        else if (word.kind === 'task') {
            const r = word.route;
            entries.push({ path:planPath(r.task), value:list([text(STRATEGY),unsigned(r.selected),unsigned(r.planned)]) });
            visits.push(r);
        } else {
            if (word.mask <= 0n || word.mask >= 1n << 64n) throw Error('File mask outside domain');
            let bits = word.mask;
            for (let n = 0n; bits; n++, bits >>= 1n) if (bits & 1n) {
                const path = word.events
                    ? activeEventFilePath({ observerId:OBSERVER, observerEventSequence:n })
                    : activeContinuantFilePath({ observerId:OBSERVER, observerTrackSequence:n });
                entries.push({ path, value:true });
            }
        }
    }
    for (const r of visits.sort((a,b) => a.visitAt-b.visitAt)) {
        if (!Number.isSafeInteger(r.visitAt) || r.visitAt < 0 || r.visitAt > entries.length)
            throw Error('Visit order outside packet');
        entries.splice(r.visitAt,0,{ path:visitPath(r.task),
            value:list([text(PERFORMANCE),unsigned(r.selected),unsigned(r.started)]) });
    }
    return new AuthoritativeState(entries);
}
