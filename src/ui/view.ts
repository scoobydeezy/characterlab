import {decodeCognitive as decode,receivingRecord as rec} from '../assembled/codecs';
import {dataItems as items,dataField as f,dataKey as key,dataUnsigned as uint} from '../campaign2/canonicalData';
import {readQ} from '../campaign2/cognitiveMath';
import {restoreAuthoritativeState} from '../substrate/state';
import type {CanonicalValue} from '../substrate/canonicalEncoding';
import type {ExactRational} from '../substrate/exactMath';
import {personPath,personHistory,personMean} from '../assembled/social';
import {relationshipPath,relationshipHistory,relationshipFold} from '../assembled/relationship';
import {labelsFor,type Scenario} from './scenario';
export type Ratio={exact:string;value:number};
const ratio=(q:ExactRational):Ratio=>({exact:q.numerator+'/'+q.denominator,value:Number(q.numerator)/Number(q.denominator)});
const time=(v:CanonicalValue)=>{if(typeof v==='boolean'||v.kind!=='signed')throw Error('Expected committed time');return Number(v.value);};
export type Reason={action:string;task:string;role:string;strength:Ratio;evidence:number;sourceId:string};
export type Decision={id:string;chosen:string;mode:string;options:{action:string;probability:Ratio}[];reasons:Reason[];observedOutcomes:number};
export type Frame={at:number;events:{id:string;text:string;kind:'observation'|'interaction'}[];estimate:Ratio|null;reports:number;cooperations:number;decisions:Decision[]};
export function projectFrame(snapshot:{clock:bigint;state:Uint8Array},history:Uint8Array,s:Scenario):Frame{
 const at=Number(snapshot.clock),state=restoreAuthoritativeState(decode(snapshot.state)),{holder,person}=s.bindings,{label}=labelsFor(s);
 const belief=state.read(personPath(holder,person)).value,relationship=state.read(relationshipPath(holder,person)).value;
 const mean=personMean(belief),events:Frame['events']=[];
 for(const observation of personHistory(belief)){const a=items(observation,'list');if(time(a[3])!==at)continue;
  const claim=items(a[6],'list');if(claim.length)events.push({id:key(a[0]),kind:'observation',text:claim[0]===true?'Received favorable evidence about the familiar person.':'Received unfavorable evidence about the familiar person.'});
 }
 for(const observation of relationshipHistory(relationship)){const a=items(observation,'list');if(time(a[3])===at)events.push({id:key(a[0]),kind:'interaction',text:uint(a[6])===1n?'Personally experienced cooperation with the familiar person.':'Personally experienced a breach with the familiar person.'});}
 const decisions=items(items(decode(history),'list')[1],'list').filter(v=>time(items(v,'list')[1])===at).map(v=>{
  const row=items(v,'list'),e=items(row[3],'list'),action=(candidate:CanonicalValue)=>label(f(rec(candidate,395n),2n));
  return {id:key(row[0]),chosen:action(e[1]),mode:['','Automatic','Quiet roll','Visible roll'][Number(uint(e[10]))]??'Recorded choice',
   options:items(e[4],'list').map(p=>{const a=items(p,'list');return {action:action(a[0]),probability:ratio(readQ(a[1]))};}),
   reasons:items(e[2],'list').map(v=>{const a=items(v,'list'),source=rec(a[0],401n),basis=f(rec(a[2],400n),1n);
    return {action:action(f(source,1n)),task:label(f(source,2n)),role:({1:'Base',2:'Situation',3:'Standing',4:'Context'} as Record<number,string>)[Number(uint(f(source,3n)))]??'Other',strength:ratio(readQ(a[1])),evidence:typeof basis!=='boolean'&&basis.kind==='map'?basis.entries.length:0,sourceId:key(a[0])};
   }),observedOutcomes:items(row[4],'list').length};
 });
 return {at,events,estimate:mean?ratio(mean):null,reports:personHistory(belief).length,cooperations:Number(relationshipFold(relationship).count),decisions};
}
