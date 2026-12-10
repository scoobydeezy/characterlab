/** M312: read accepted successor records without removing any fields. */
import {receivingRecord,decodeCognitive} from '../../assembled/codecs';
import {dataItems} from '../../campaign2/canonicalData';
import type {CanonicalValue} from '../../substrate/canonicalEncoding';
export {carryMemory} from './assembledMemoryCarry';
export function outputs(bytes:Uint8Array|CanonicalValue,type:bigint){
 return dataItems(bytes instanceof Uint8Array?decodeCognitive(bytes):bytes,'list')
  .filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===type)
  .map(v=>receivingRecord(v,type));
}
