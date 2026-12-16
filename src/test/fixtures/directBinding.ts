import type { CanonicalValue as V } from '../../substrate/canonicalEncoding';
import type { ScheduledEvent } from '../../substrate/scheduler';

type Owner = 'body'|'reward'|'person'|'sleep';
type Entries = Set<string>|Map<string,ScheduledEvent>;
type Identity = { model:V; run:V; holder:V; version:string; target?:V; sealed?:()=>V|undefined };
export type Binding = { pending:Entries; info:Identity };
export type Owners = Map<Owner,Binding>;
let current:Owners|undefined;

// A single run under the isolated collection config. The ordinary
// reference never imports this hook. Bootstrap factories outside the
// selected character cannot register a producer.
export function connect(name:Owner,pending:Entries,info:Identity) {
    if (!current) return;
    if (current.has(name)) throw Error('Repeated producer registration');
    current.set(name,{ pending,info });
}
export function start(owners:Owners) {
    if (current) throw Error('Overlapping direct delivery');
    current = owners;
    return () => { current = undefined; owners.clear(); };
}
