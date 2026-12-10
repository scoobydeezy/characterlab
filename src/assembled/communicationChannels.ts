/** Fixed communication transformations; no private-state access or alternate runtime. */
import {list,text,unsigned as u,type CanonicalValue} from '../substrate/canonicalEncoding';
import {dataItems as items,dataText as txt,dataUnsigned as uint,dataKey as key,invalidModel} from '../campaign2/canonicalData';
import {readQ,qValue,ZERO,ONE} from '../campaign2/cognitiveMath';
import {ExactRational as Q} from '../substrate/exactMath';
export const CHANNELS='assembled-communication-channels/0.1',CHANNEL_VERSION=CHANNELS+'-candidate',AFFECT_TOPIC='assembled-affect-communication/0.1';
export function channelSource(v:CanonicalValue){const a=items(v,'list');if(a.length!==10||txt(a[0])!==CHANNELS||![1,2,3,7,8,9].every(i=>typeof a[i]==='boolean')||![4,5,6].every(i=>uint(a[i])<=2n))invalidModel('communication channel source');
return {display:false,privateAccess:false,delivery:a[1]===true,access:[a[2]===true,a[3]===true],speakerContext:uint(a[4]),contexts:[uint(a[5]),uint(a[6])],displayEnabled:a[7]===true,cueAccess:[a[8]===true,a[9]===true]};}
export function encodeMessage(assertion:CanonicalValue,context:bigint){const xs=items(assertion,'list');if(xs.length>1||xs.some(x=>typeof x!=='boolean')||context<0n||context>2n)invalidModel('communication encode domain');return list(xs.length&&context?[u((xs[0]===true)===(context===1n)?1:2)]:[]);}
export function interpretMessage(glyph:CanonicalValue,context:bigint){const xs=items(glyph,'list');if(xs.length>1||xs.some(x=>![1n,2n].includes(uint(x)))||context<0n||context>2n)invalidModel('communication interpretation domain');return list(xs.length&&context?[(uint(xs[0])===1n)===(context===1n)]:[]);}
export function interpretReceipt(raw:CanonicalValue){const a=items(raw,'list');if(a.length!==7)invalidModel('communication raw receipt');return list([a[0],a[1],a[2],interpretMessage(a[3],uint(a[4])),a[6],a[3],a[4],a[5]]);}
export function cueEstimate(rows:readonly CanonicalValue[]){const xs=rows.flatMap(v=>items(items(v,'list')[7],'list'));return list(xs.length?[qValue(xs.reduce<Q>((n,x)=>n.add(readQ(x)),ZERO).divide(Q.of(BigInt(xs.length))))]:[]);}
export function validateChannelReceipt(a:readonly CanonicalValue[]){if(a.length!==8)invalidModel('communication channel receipt shape');const glyph=items(a[5],'list'),cue=items(a[7],'list');if(key(a[3])!==key(interpretMessage(a[5],uint(a[6]))))invalidModel('communication meaning provenance');if(!glyph.length&&!cue.length||cue.length>1||cue.some(x=>readQ(x).compare(ZERO)<0||readQ(x).compare(ONE)>0))invalidModel('communication empty/invalid channel receipt');}
