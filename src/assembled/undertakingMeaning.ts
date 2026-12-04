/** Admitted expected fulfillment; no private-world reads or additional state. */
import {list,text,map,record,type CanonicalValue} from '../substrate/canonicalEncoding';
import {validateSemanticReferent} from '../substrate/referentOrigin';
import {dataItems as items,dataText as txt,dataKey as key,dataField as f,invalidModel} from '../campaign2/canonicalData';
import {receivingRecord as rec} from './codecs';
import {qValue,ZERO,ONE} from '../campaign2/cognitiveMath';
export const UNDERTAKING_MEANING='assembled-undertaking-meaning/0.1',UNDERTAKING_CONTEXT=UNDERTAKING_MEANING+'/context';
export const UNDERTAKING_VERSION='assembled-character-undertaking-meaning/0.1-candidate';
const require=(b:boolean,s:string)=>{if(!b)invalidModel('undertaking '+s);};
export function compileUndertakings(v:CanonicalValue,actions:readonly CanonicalValue[]){
 const a=items(v,'list');if(a.length===1)return undefined;
 require(a.length===2,'declaration');const d=items(a[1],'list');require(d.length===2&&txt(d[0])===UNDERTAKING_MEANING,'definition tag');
 const rows=items(d[1],'list'),seen=new Set<string>(),known=new Set(actions.map(key));require(rows.length>0&&rows.length<=16,'context capacity');
 for(const row of rows){const x=items(row,'list');require(x.length===3,'definition');validateSemanticReferent(x[0]);validateSemanticReferent(x[1]);require(!seen.has(key(x[0]))&&key(x[0])!==key(x[1]),'distinct context');seen.add(key(x[0]));require(typeof x[2]!=='boolean'&&x[2].kind==='map','relation');if(typeof x[2]!=='boolean'&&x[2].kind==='map'){const ks=new Set(x[2].entries.map(([k])=>key(k)));require(ks.size===known.size&&x[2].entries.length===known.size&&[...known].every(k=>ks.has(k))&&x[2].entries.every(([,v])=>typeof v==='boolean'),'complete action relation');}}
 return Object.freeze([...rows]);
}
export function undertakingContext(v:CanonicalValue,definitions:readonly CanonicalValue[]|undefined){
 let a=items(v,'list');if(txt(a[0])==='assembled-identity-experiment/0.1')a=items(a[1],'list');
 if(!definitions){require(txt(a[0])!==UNDERTAKING_CONTEXT,'source without definitions');return undefined;}
 require(a.length===6&&txt(a[0])===UNDERTAKING_CONTEXT&&a.slice(3).every(v=>typeof v==='boolean'),'source grammar');
 const base=items(a[1],'list');require(base.length===4&&txt(base[0])==='assembled-identity-eligibility/0.1','old base context required');
 const definition=definitions.find(d=>key(items(d,'list')[0])===key(a[2]));require(!!definition,'unknown context');
 return {base:a[1],definition:definition!,available:a[3]===true,accepted:a[4]===true,contrary:a[5]===true};
}
export function undertakingMeaning(raw:CanonicalValue,context:CanonicalValue,definitions:readonly CanonicalValue[]){
 const source=rec(raw,403n),ctx=undertakingContext(context,definitions)!,relation=items(ctx.definition,'list')[2];require(typeof relation!=='boolean'&&relation.kind==='map','relation');
 const entries=(relation as Extract<CanonicalValue,{kind:'map'}>).entries;
 const meaning=map(items(f(rec(f(source,2n),398n),3n),'list').map(v=>{const candidate=f(rec(v,397n),1n),action=f(rec(candidate,395n),2n),entry=entries.find(([a])=>key(a)===key(action));require(!!entry,'candidate action');return [candidate,qValue(ctx.available&&ctx.accepted&&(ctx.contrary?!entry![1]:entry![1])?ONE:ZERO)] as const;}));
 const fields=new Map(source.fields);fields.set(4n,meaning);return {output:record(source.schema,fields),report:list([text(UNDERTAKING_MEANING),ctx.definition,context,f(source,4n),meaning])};
}
