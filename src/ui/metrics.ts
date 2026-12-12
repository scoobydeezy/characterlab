import {procedureName} from './tasks';
import {decodeCognitive as decode,receivingRecord as rec} from '../assembled/codecs';
import {dataItems as items,dataField as f,dataKey as key,dataText as txt} from '../campaign2/canonicalData';
import {readQ} from '../campaign2/cognitiveMath';
import {materializeReserve} from '../campaign3/embodiedMath';
import {stressAnchor,stressPath} from '../assembled/regulatoryStress';
import {rewardAnchor,rewardBodyPath} from '../assembled/rewardExperience';
import {sleepAnchor,sleepPath,SLEEP_SAMPLE} from '../assembled/sleepControl';
import {bodyPath} from '../assembled/body';
import type {AuthoritativeState} from '../substrate/state';
import type {Scenario} from './scenario';
import type {CanonicalValue as V} from '../substrate/canonicalEncoding';
export type Metric={id:string;label:string;value:string;kind:'Physical'|'Perceived'|'Learned';at:number};
const q=(v:V)=>{const x=readQ(v);return x.numerator+'/'+x.denominator;};
const integer=(v:V)=>{if(typeof v==='boolean'||!('value'in v))throw Error('Expected integer');return Number(v.value);};
type MetricSource={source:Scenario['source'];bindings:Pick<Scenario['bindings'],'holder'>};
export function projectMetrics(state:AuthoritativeState,s:MetricSource,at:bigint,outputs?:Uint8Array):Metric[]{
 const C=s.bindings.holder,result:Metric[]=[],slots=items(decode(s.source.registry),'list'),body=items(slots[6],'list');
 const add=(id:string,label:string,value:string,kind:Metric['kind'],when=Number(at))=>result.push({id,label,value,kind,at:when});
 const reserve=rec(state.read(bodyPath(C)).value!,454n),level=materializeReserve(readQ(f(reserve,1n)),BigInt(integer(f(reserve,2n))),readQ(body[1]),readQ(body[2]),at);
 add('reserve','Physical reserve',level.numerator+'/'+level.denominator,'Physical');
 const stress=stressAnchor(state.read(stressPath(C)).value!),reward=rewardAnchor(state.read(rewardBodyPath(C)).value!),sleep=sleepAnchor(state.read(sleepPath(C)).value!);
 add('stress','Stress level',String(stress.level),'Physical',Number(stress.at));
 add('reward','Reward level',String(reward.level),'Physical',Number(reward.at));
 add('satiation','Reward satiation',String(reward.satiation??0),'Physical',Number(reward.at));
 for(const [id,label,value]of [['sleepDebt','Sleep debt',sleep.debt],['burden','Intoxicant burden',sleep.burden],['arousal','Arousal',sleep.arousal]]as const)add(id,label,String(value),'Physical',Number(sleep.at));
 const skills=state.entries().filter(e=>e.path.rootStateTypeId===785n&&e.path.fieldId===1n);
 for(const e of skills){const a=items(e.value,'list'),procedure=a[3],id=key(procedure);
  const name=typeof procedure!=='boolean'&&procedure.kind==='typedIdentifier'&&typeof procedure.payload!=='boolean'&&procedure.payload.kind==='text'?procedure.payload.value:id;
  const label=name==='definition/procedure/a'?'Make 1 contact':name==='definition/procedure/b'?'Make 2 contacts':procedureName(name);
  add('skill/'+id,label+' · stored competence',q(a[1]),'Learned',a[4]?integer(a[4]):Number(at));
 }
 add('practices','Recorded practices',String(skills.reduce((n,e)=>n+integer(items(e.value,'list')[2]),0)),'Learned',Math.max(0,...skills.map(e=>{const a=items(e.value,'list');return a[4]?integer(a[4]):0;})));
 if(outputs)for(const v of items(decode(outputs),'list')){
  if(typeof v==='boolean')continue;
  if(v.kind==='record'&&v.schema.typeId===461n&&integer(f(v,4n))===Number(at)){
   const interval=rec(f(v,5n),462n);add('sensedReserve','Sensed reserve interval',q(f(interval,1n))+' – '+q(f(interval,2n)),'Perceived');
  }
  if(v.kind==='list'&&v.items[0]&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'&&txt(v.items[0])===SLEEP_SAMPLE&&integer(v.items[3])===Number(at)){
   items(v.items[4],'list').forEach((x,i)=>{const a=items(x,'list');add('sensedSleep/'+i,['Sensed sleep debt','Sensed stress','Sensed intoxicant burden','Sensed arousal'][i],a.length?String(integer(a[0])):'Unknown','Perceived');});
  }
 }
 return [...new Map(result.map(m=>[m.id,m])).values()];
}
