/** Constitutional kinetics; existing physical owner, never a second store. */
import {list,text,unsigned as u,signed,type CanonicalValue as V} from '../substrate/canonicalEncoding';
import {roundEven} from '../substrate/exactMath';
import {dataItems as items,dataUnsigned as uint,invalidModel} from '../campaign2/canonicalData';
export const REGULATORY_PROFILE='assembled-regulatory-profile/0.1';
export type RegulatoryProfile=Readonly<{gain:number;threshold:number;satiationGain:number;recovery:number}>;
const fail=(s:string):never=>invalidModel('regulatory profile: '+s);
const integer=(v:V)=>{const n=uint(v);if(n<0n||n>1000n)fail('integer must be0..1000');return Number(n);};
export const isRegulatoryProfile=(v:V)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'&&v.items[0].value===REGULATORY_PROFILE;
export function compileRegulatoryProfile(v:V,allowed:boolean){
 if(!isRegulatoryProfile(v))return {declaration:v,profile:undefined};
 const a=items(v,'list');if(!allowed||a.length!==3||isRegulatoryProfile(a[1]))fail('declaration version/shape');
 const p=items(a[2],'list');if(p.length!==4)fail('four parameters required');
 const [gain,threshold,satiationGain,recovery]=p.map(integer);
 return {declaration:a[1],profile:Object.freeze({gain,threshold,satiationGain,recovery})};
}
export function regulatoryAnchor(v:V){
 if(!isRegulatoryProfile(v))return {original:v,satiation:0,profiled:false};
 const a=items(v,'list');if(a.length!==3||isRegulatoryProfile(a[1]))fail('anchor shape');
 return {original:a[1],satiation:integer(a[2]),profiled:true};
}
export function assertRegulatoryAnchor(v:V,profile:RegulatoryProfile|undefined){
 if(regulatoryAnchor(v).profiled!==!!profile)fail('anchor/declaration mismatch');
}
export const regulatoryValue=(original:V,satiation:number)=>list([text(REGULATORY_PROFILE),original,u(satiation)]);
export function regulatoryImpulse(priorSatiation:number,elapsed:bigint,level:number,dose:number,p:RegulatoryProfile){
 if(elapsed<0n||!Number.isInteger(dose)||dose<0||dose>1000)fail('time/dose');
 const recovered=BigInt(priorSatiation)-elapsed*BigInt(p.recovery);
 const satiation=Number(recovered>0n?recovered:0n),quant:V[]=[];
 const round=(n:bigint,d:bigint)=>{const value=roundEven(n,d);quant.push(list([text('ties-even'),signed(n),u(d),signed(value)]));return Number(value);};
 const scaled=round(BigInt(dose)*BigInt(p.gain),1000n);
 const potential=round(BigInt(scaled)*BigInt(1000-satiation),1000n);
 const effective=Math.max(0,potential-p.threshold),after=Math.min(1000,level+effective);
 const nextSatiation=Math.min(1000,satiation+round(BigInt(scaled)*BigInt(p.satiationGain),1000n));
 return {level:after,satiation:nextSatiation,effective,quant,terms:[
 list([text(REGULATORY_PROFILE),u(priorSatiation),u(elapsed),u(p.recovery),u(satiation),
 u(dose),u(p.gain),u(scaled),u(p.threshold),u(p.satiationGain),u(effective),u(level),u(after),u(nextSatiation)])]};
}
