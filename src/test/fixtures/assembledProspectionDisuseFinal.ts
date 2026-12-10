/** M527 final0.186 receiving of the exact adopted disuse correspondence (compareDisuseCarry, unchanged).
 * On final the formation reason reports change position (diagnosed M525–M527). They are removed from both
 * saves only after being required equal in content and order; every other output and state byte is then
 * compared by the accepted compareDisuseCarry exactly as before. */
import {expect} from 'vitest';
import {rec,f,items,key,list,text,type CanonicalValue} from './assembledActivationNative';
import {compareDisuseCarry} from './assembledProspectionDisuseCarry';
import {FORMATION_REASONS} from '../../assembled/formation';
const formation=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&!!v.items.length&&key(v.items[0])===key(text(FORMATION_REASONS));
function withoutFormation(save:CanonicalValue){
 const r=rec(save,132n),out=items(f(r,12n),'list');
 return {value:{...r,fields:new Map(r.fields).set(12n,list(out.filter(v=>!formation(v))))} as CanonicalValue,reports:out.filter(formation).map(key)};
}
export function compareDisuseCarryFinal(now:CanonicalValue,old:CanonicalValue){
 const a=withoutFormation(now),b=withoutFormation(old);
 expect(a.reports.length,'final formation reports present').toBeGreaterThan(0);
 expect(a.reports,'formation reason reports equal in content and order').toEqual(b.reports);
 return compareDisuseCarry(a.value,b.value);
}
