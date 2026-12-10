import {it,expect} from 'vitest';
import {personEstimates} from '../assembled/personInference';
import {fearGuiltRecord as fr} from '../campaign3/fearGuiltCodecs';
import {personGoalRecord as gr} from '../campaign3/personGoalCodecs';
import {hearsayRecord as hr} from '../campaign3/hearsayCodecs';
import {infer as fear} from '../campaign3/fearGuiltMath';
import {infer as goal} from '../campaign3/personGoalMath';
import {infer as hearsay,learn as hear} from '../campaign3/hearsayMath';
import * as F from '../campaign3/fearGuiltModel';
import * as G from '../campaign3/personGoalModel';
import * as H from '../campaign3/hearsayModel';
import {list,text,unsigned as u,signed,typedIdentifier as id,type CanonicalValue} from '../substrate/canonicalEncoding';
// @ts-expect-error Evidence IO.
import {writeFileSync,existsSync} from 'node:fs';
const opt=(v:CanonicalValue|undefined)=>list(v===undefined?[]:[v]),rational=(v:{numerator:bigint;denominator:bigint}|undefined)=>v?v.numerator+'/'+v.denominator:'unknown';
const row=(channels:CanonicalValue[])=>list([list([text('sample'),u(0),u(0),u(0),u(0),list([]),list([]),...channels]),list([])]);
it('person390 finite original correspondence',()=>{
 let fears=0,goals=0,hears=0;
 const values=[undefined,false,true],triples=values.flatMap(a=>values.flatMap(b=>values.map(c=>[a,b,c])));
 for(const a of triples)for(const b of triples){
  const old=fr(1171,[list([a,b].map((v,i)=>fr(1170,[id(1174,u(i+1)),F.HOLDERS[1],signed(i+1),F.TARGET,F.INCIDENT,...v.map(opt)])))]);
  const rows=[a,b].map(v=>row([...v.map(opt),list([]),list([]),list([]),list([])])),x=personEstimates(rows,undefined),y=fear(old,1);
  expect(rational(x.wrongdoing)).toBe(rational(y.weight));expect(rational(x.wrongdoingOdds)).toBe(rational(y.odds));fears++;
 }
 const combos=[undefined,1,2,3,4,5].flatMap(r=>[undefined,1,2].map(d=>[r,d]));
 for(const a of combos)for(const b of combos){
  const old=gr(1184,[list([a,b].map((v,i)=>gr(1183,[id(1175,u(i+1)),G.HOLDERS[1],signed(i+1),G.TARGET,G.INCIDENT,...v.map(x=>opt(x===undefined?undefined:u(x)))])))]);
  const rows=[a,b].map(v=>row([list([]),list([]),list([]),...v.map(x=>opt(x===undefined?undefined:u(x))),list([]),list([])])),x=personEstimates(rows,undefined),y=goal(old,1);
  expect(rational(x.goal)).toBe(rational(y.weight));expect(rational(x.goalOdds)).toBe(rational(y.odds));goals++;
 }
 for(const d1 of values)for(const h1 of values)for(const d2 of values)for(const h2 of values){
  let old:CanonicalValue=hr(1200,[list([])]);const rows:CanonicalValue[]=[];
  for(const [i,v]of [[d1,h1],[d2,h2]].entries()){
   for(const channel of [1,2]){const val=v[channel-1];old=hear(old,hr(1199,[id(1176,u(i*2+channel)),H.HOLDERS[1],signed(i+1),H.TARGET,H.INCIDENT,u(channel),channel===1?H.TARGET:H.HOLDERS[0],u(channel===1?0:i+1),opt(val)]),1,1);}
   rows.push(row([list([]),list([]),list([]),list([]),list([]),opt(v[0]),list(v[1]===undefined?[]:[H.HOLDERS[0],u(i+1),v[1]])]));
  }
  const x=personEstimates(rows,undefined),y=hearsay(old,1);expect(rational(x.reputation)).toBe(rational(y.estimate));expect(rational(x.direct)).toBe(rational(y.direct));expect(rational(x.hearsay)).toBe(rational(y.hearsay));hears++;
 }
 const file='docs/planning/ASSEMBLED_CHARACTER_M390_CONTROLS.json';expect(existsSync(file)).toBe(false);writeFileSync(file,JSON.stringify({pass:true,fearVectors:fears,goalVectors:goals,hearsayVectors:hears,contracts:['FEAR_GUILT0.1 ContextOdds','PERSON_GOAL0.1 RouteAndOutcome','HEARSAY0.1 DirectPriority'],scope:'two observation prefixes including unknown; native causal controls are separate'},null,2)+'\n');
});
