/** assembled-character-tolerance/0.1-candidate: consume existing physical ADAPT,
 * never create a second adaptation owner or expose its magnitude to cognition. */
import {list,text,signed,unsigned,typedIdentifier,type CanonicalValue} from '../substrate/canonicalEncoding';
import {ContractReadProjection,type AuthoritativeState,type StatePath,type StatePathPattern} from '../substrate/state';
import {ExactRational as Q} from '../substrate/exactMath';
import {campaign2Record} from '../campaign2/codecs';
import {dataItems as items,dataText as txt,dataIdentity as id,dataRecord as rec,dataField as f,dataUnsigned as u,invalidModel} from '../campaign2/canonicalData';
import {tolerancePotential,LAWS,type ToleranceLaw} from '../campaign3/toleranceEffect';
import {atom} from '../campaign3/embodiedMath';
export const TOLERANCE_VERSION='assembled-character-tolerance/0.1-candidate';
export const TOLERANCE_DECLARATION='assembled-tolerance/0.1';
export const TOLERANCE_EFFECT='assembled-tolerance-effect/0.1';
export function compileTolerance(v:CanonicalValue,capacity=10n){
 const a=items(v,'list');if(a.length!==3||txt(a[0])!==TOLERANCE_DECLARATION)invalidModel('tolerance declaration requires three fields');
 const variable=id(a[1]),law=txt(a[2]);if(variable.namespaceId!==1029n||!LAWS.includes(law as ToleranceLaw))invalidModel('tolerance variable namespace/law');
 if(capacity<1n||capacity>1000000n||law==='Linear'&&capacity>10n)invalidModel('tolerance capacity incompatible with law');
 return Object.freeze({variable,law:law as ToleranceLaw,capacity});
}
export type ToleranceDeclaration=ReturnType<typeof compileTolerance>;
export function tolerancePath(C:CanonicalValue,variable:CanonicalValue):StatePath{return {rootStateTypeId:302n,fieldId:1n,selectors:[{kind:'mapKey',key:campaign2Record('ToleranceKey',{CharacterId:C,ExposureReferentId:C,RegulatoryVariableId:variable})}]};}
export function deliveredPotential(state:AuthoritativeState,C:CanonicalValue,d:ToleranceDeclaration,capacity:Q,amount:Q,at:bigint){
 const path=tolerancePath(C,d.variable),domain:StatePathPattern={...path,selectors:path.selectors.map(selector=>({kind:'exact',selector}))};
 const projection=new ContractReadProjection(state,[domain],{value:{kind:'direct',accessorId:typedIdentifier(1028,text('accessor/assembled-delivery-tolerance')),path}}),value=projection.read('value');
 const t=value===undefined?0n:u(f(rec(value,297n),1n));
 if(capacity.compare(Q.of(0n))<=0)invalidModel('tolerance body capacity');
 const potential=tolerancePotentialAtCapacity(d.law,t,amount.multiply(Q.of(10n)).divide(capacity),d.capacity).multiply(capacity).divide(Q.of(10n));
 const target=path.selectors[0];if(target.kind!=='mapKey')throw new Error('tolerance key');
 return {potential,domain,reads:projection.actualReadRecords(),output:list([text(TOLERANCE_EFFECT),signed(at),target.key,text(d.law),unsigned(t),atom(amount),atom(potential)])};
}

/** Same laws; only Reciprocal/Unattenuated have a declared extent beyond10. */
export function tolerancePotentialAtCapacity(law:ToleranceLaw,t:bigint,dose:Q,capacity=10n):Q{
 if(capacity<1n||capacity>1000000n||t<0n||t>capacity||law==='Linear'&&capacity>10n)invalidModel('tolerance capacity incompatible with law');
 if(t<=10n)return tolerancePotential(law,t,dose);
 const admitted=tolerancePotential(law,0n,dose);
 return law==='Reciprocal'?admitted.divide(Q.of(1n+t)):admitted;
}
