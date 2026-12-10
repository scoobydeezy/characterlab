/** Ordinary situation inputs for the shared character; no preset dispatch. */
import {list,signed,unsigned as u,text,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {dataItems as items,dataKey as key} from '../campaign2/canonicalData';
import {readQ,qValue} from '../campaign2/cognitiveMath';
import {ExactRational as Q} from '../substrate/exactMath';
import {SLEEP_SOURCE,INTOXICATION} from '../assembled/sleepControl';
import {REWARD_SOURCE,REWARD} from '../assembled/rewardExperience';
import {BODY_SAMPLE} from '../assembled/bodyIdentifiers';
import {PRACTICE_SETTING} from '../assembled/skill';
export const extendedSituations=[
 {id:'body-check',label:'An uncertain bodily signal',description:'Repeated body observations without a sleep-monitoring channel, alongside a social task. Compare physical reserve with the character’s sensed interval, attention and reasons.',end:8,challenge:'0',sleepAt:[] as number[],exposure:0,reward:false},
 {id:'demanding-work',label:'Demanding repeated work',description:'Two work opportunities with practice and an additional quarter-unit of difficulty. Track competence, execution and reasons alongside fatigue.',end:8,challenge:'1/4',sleepAt:[] as number[],exposure:0,reward:false},
 {id:'late-shift',label:'Working through exhaustion',description:'Repeated readiness observations during eight waking instants. Sleep debt can compete with the planned task; no rest is supplied.',end:8,challenge:'0',sleepAt:[] as number[],exposure:0,reward:false},
 {id:'rest-break',label:'Rest before the next attempt',description:'The same eight-instant schedule, with sleep at instants 2 and 3. Compare recovery and the later attempt against working through exhaustion.',end:8,challenge:'0',sleepAt:[2,3],exposure:0,reward:false},
 {id:'reward-exposure',label:'Repeated reward and exposure',description:'Reward feedback is available throughout, attached to the first action; a physical intoxicant exposure of 300 occurs at 2. Track learned reward, satiation, clearance and later execution. Exposure is supplied by the situation, not a choice to drink.',end:8,challenge:'0',sleepAt:[] as number[],exposure:300,reward:true}
] as const;
export type ExtendedSituation=typeof extendedSituations[number];
const fraction=(s:string)=>{const [a,b='1']=s.split('/');return Q.of(BigInt(a),BigInt(b));};
export function extendSituation(rows:readonly V[],s:ExtendedSituation){
 const out=[...rows],body=rows.find(v=>key(items(v,'list')[2])===key(BODY_SAMPLE))!;
 const practice=rows.find(v=>key(items(v,'list')[2])===key(PRACTICE_SETTING))!;
 const has=(type:V,at:number)=>out.some(v=>{const a=items(v,'list');return key(a[0])===key(signed(at))&&key(a[2])===key(type);});
 for(let at=1;at<=s.end+1;at++){
  if(!has(BODY_SAMPLE,at)){const a=[...items(body,'list')];a[0]=signed(at);out.push(list(a));}
  if(s.id!=='body-check')out.push(list([signed(at),u(10),SLEEP_SOURCE,list([text(INTOXICATION),s.sleepAt.some(t=>t===at),list([true,true,true,true]),list([0,0,0,0].map(signed)),u(at===2?s.exposure:0)]),list([])]));
  if(s.reward){
   if(!has(PRACTICE_SETTING,at)){const a=[...items(practice,'list')];a[0]=signed(at);out.push(list(a));}
   out.push(list([signed(at),u(10),REWARD_SOURCE,list([text(REWARD),true,signed(0),true,true]),list([])]));
  }
 }
 return out.map(v=>{
  const a=[...items(v,'list')];if(key(a[2])===key(PRACTICE_SETTING)){
   const p=[...items(a[3],'list')],extra=fraction(s.challenge),difficulty=readQ(p[3]).add(extra);
   p[3]=qValue(difficulty.compare(Q.of(1n))>0?Q.of(1n):difficulty);a[3]=list(p);
  }return list(a);
 });
}
