import {LEGACY_TIME_LIMIT,assertTimeLimit,type TimeLimit} from './timeDomain';
/** assembled-character-relationship/0.1: directional own interaction history. */
import {list,text,set,map,record,unsigned,rational,type CanonicalValue} from '../substrate/canonicalEncoding';
import {cognitiveRecord as r} from '../campaign2/cognitiveCodecs';
import {readQ,qValue} from '../campaign2/cognitiveMath';
import {ExactRational as Q} from '../substrate/exactMath';
import {AuthoritativeState,StateAuthorityRegistry,applyStatePatch,restoreAuthoritativeState,statePathValue,type StatePath,type StatePatch} from '../substrate/state';
import {decodeEmbodied as decode} from '../campaign3/embodiedCodecs';
import {dataItems as items,dataText as txt,dataUnsigned as uint,dataIdentity as id,dataKey as key,dataRecord as rec,dataField as f,invalidModel} from '../campaign2/canonicalData';
import {supportTuple,type attachmentFold} from './attachment';
import {sid,pattern} from './skill';
import type {compileCampaign2StateModel} from '../campaign2/stateModel';
import type {Strategy} from './strategy';
export const REL_DIMENSIONS='assembled-relationship-dimensions/0.1';
export const REL_VALENCE='assembled-relationship-valence/0.1';
export const REL_INCIDENTS='assembled-relationship-incidents/0.1';
export type RelationshipLens='affection'|'respect'|'trust'|'comfort'|'caution'|'betrayal'|'willingness'|'valence';
export const REL_PEOPLE='assembled-relationship-people/0.1';
export const REL='assembled-relationship/0.1',REL_OBSERVATION=REL+'/observation',REL_APPRAISAL=REL+'/appraisal',REL_LEARNING=REL+'/learning';
export const REL_SOURCE=sid(1001,'event/assembled-relationship-source'),REL_OBSERVE=sid(1001,'event/assembled-relationship-observe'),REL_EVIDENCE=sid(1001,'event/assembled-relationship-evidence'),REL_UPDATE=sid(1001,'event/assembled-relationship-update');
export const REL_STAGES=['track','bind','classify','freeze'].map(n=>sid(1001,'event/assembled-relationship-'+n));
export const REL_OWNER=sid(1025,'authority/relationship-history');
const require=(b:boolean,s:string)=>{if(!b)invalidModel('relationship '+s);};
export function compileRelationship(v:CanonicalValue,target:CanonicalValue,strategy:Strategy,targets:readonly CanonicalValue[]=[target],multiple=false,dimensionsAllowed=false,incidentsAllowed=false,valenceAllowed=false){
 const a=items(v,'list'),valence=valenceAllowed&&txt(a[0])===REL_VALENCE,incidents=valence||incidentsAllowed&&txt(a[0])===REL_INCIDENTS,dimensions=incidents||dimensionsAllowed&&txt(a[0])===REL_DIMENSIONS;require(a.length===2&&(dimensions||txt(a[0])===(multiple?REL_PEOPLE:REL)),'declaration');
 const rows=multiple?items(a[1],'list').map(v=>items(v,'list')):[[target,a[1]]];
 const bindings=rows.map(x=>{require(x.length===(dimensions?3:2)&&targets.some(t=>key(t)===key(x[0]))&&strategy.some(t=>t.plans.some(p=>key(p.actionId)===key(x[1]))),'person/contact action');const lenses=dimensions?items(x[2],'list').map(v=>{const a=items(v,'list');require(a.length===2&&['affection','respect','trust','comfort',...(incidents?['caution','betrayal','willingness']:[]),...(valence?['valence']:[])].includes(txt(a[0]))&&strategy.some(t=>t.plans.some(p=>key(p.actionId)===key(a[1]))),'lens/action');return {lens:txt(a[0]) as RelationshipLens,action:a[1]};}):[];require(new Set(lenses.map(v=>v.lens)).size===lenses.length&&new Set(lenses.map(v=>key(v.action))).size===lenses.length,'duplicate lens/action');return {target:x[0],action:x[1],lenses};});
 require(bindings.length===targets.length&&new Set(bindings.map(b=>key(b.target))).size===targets.length,'person mapping');
 require(new Set(bindings.map(b=>key(b.action))).size===bindings.length,'duplicate contact action');
 const roleActions=bindings.flatMap(b=>b.lenses.map(l=>key(l.action)));require(new Set(roleActions).size===roleActions.length,'lens action spans targets');
 if(multiple)bindings.sort((a,b)=>key(a.target)<key(b.target)?-1:1);
 return {...bindings[0],bindings,multiple,dimensions,incidents,valence};
}
export function relationshipSetting(v:CanonicalValue){const a=items(v,'list');require(a.length===5&&txt(a[0])===REL&&uint(a[1])<=3n&&typeof a[2]==='boolean'&&typeof a[3]==='boolean'&&uint(a[4])<=3n,'source');return {access:a[3]===true,participant:a[2]===true,kind:uint(a[4])===0n?uint(a[1]):uint(a[4])};}
export const relationshipPath=(C:CanonicalValue,target:CanonicalValue):StatePath=>({rootStateTypeId:848n,fieldId:1n,selectors:[{kind:'mapKey',key:list([C,target])}]});
export const relationshipHistory=(v:CanonicalValue|undefined):readonly CanonicalValue[]=>v===undefined?[]:items(items(v,'list')[1],'list');
export function relationshipFold(v:CanonicalValue|undefined){let count=0n,rupture=false;for(const o of relationshipHistory(v)){const kind=uint(items(o,'list')[6]);if(kind===1n){count++;rupture=false;}else if(kind===2n)rupture=true;}return {count,rupture,comfort:count>=2n&&!rupture};}
export function appendRelationship(prior:CanonicalValue|undefined,obs:CanonicalValue){const a=items(obs,'list');return a[4]===true&&a[5]===true&&([1n,2n].includes(uint(a[6]))||a.length>=8&&supportTuple(a[7]).length>0||a.length===9&&relationshipDetail(a[8]).length>0)?list([text(REL),list([...relationshipHistory(prior),obs])]):prior;}
/** Two disjoint evidence classes: preserve the constituents, sum raw strengths, bound once downstream. */
export function relationshipRaw(raw:CanonicalValue,history:CanonicalValue|undefined,action:CanonicalValue,attachment?:ReturnType<typeof attachmentFold>,extraSources?:readonly CanonicalValue[],modifier?:{value:Q|undefined;sources:readonly CanonicalValue[];report:CanonicalValue}){
 const source=rec(raw,403n),options=rec(f(source,2n),398n),fold=relationshipFold(history),offered=items(f(options,3n),'list').map(v=>rec(v,397n)).filter(v=>key(f(rec(f(v,1n),395n),2n))===key(action)),amount=Q.of(fold.rupture?-1n:fold.comfort?1n:0n),original=items(f(source,3n),'set'),signals=[...original],joined:CanonicalValue[]=[];
 const atoms=relationshipHistory(history).filter(o=>!attachment||[1n,2n].includes(uint(items(o,'list')[6]))).map(o=>r(399,[unsigned(1),r(237,[unsigned(1),items(o,'list')[0]])]));
 for(const candidate of offered)for(const origin of items(f(candidate,2n),'set')){const sourceKey=r(401,[f(candidate,1n),f(rec(origin,396n),1n),unsigned(3)]),i=signals.findIndex(v=>key(f(rec(v,402n),1n))===key(sourceKey)),old=i<0?undefined:rec(signals[i],402n),basis=old?f(rec(f(old,3n),400n),1n):map([]);require(typeof basis!=='boolean'&&basis.kind==='map','standing basis');const pairs=(basis as Extract<CanonicalValue,{kind:'map'}>).entries;
  for(const [atom]of pairs)require((uint(f(rec(atom,399n),1n))===2n||extraSources!==undefined&&uint(f(rec(atom,399n),1n))===1n),'identity evidence class');
  const weights=new Map(pairs.map(([a,w])=>[key(a),[a,w] as const]));for(const atom of atoms){require(!weights.has(key(atom)),'overlapping standing evidence');weights.set(key(atom),[atom,rational(1,1)]);}
  const attachmentAtoms=[...(attachment?.qualifying.map(o=>items(o,'list')[0])??[]),...(extraSources??[]),...(modifier?.sources??[])].map(o=>r(399,[unsigned(1),r(237,[unsigned(1),o])]));
  for(const atom of attachmentAtoms)weights.set(key(atom),[atom,rational(1,1)]);
  const before=old?readQ(f(old,2n)):Q.of(0n),extra=(attachment?.missing??Q.of(0n)).add(modifier?.value??Q.of(0n)),sum=before.add(amount).add(extra);joined.push(list([sourceKey,old??list([]),qValue(amount),list(atoms),qValue(sum),...(attachment?[attachment.report,qValue(extra),list(attachmentAtoms)]:[]),...(modifier?[modifier.report,list(attachmentAtoms)]:[])]));
  if(!amount.add(extra).equals(Q.of(0n))){const next=r(402,[sourceKey,qValue(sum),r(400,[map([...weights.values()])])]);if(i<0)signals.push(next);else signals[i]=next;}
 }
 const output=record(source.schema,new Map([...source.fields].map(([n,v])=>[n,n===3n?set(signals):v])));
 return {output,fold,contact:offered.length>0,missing:fold.count>=2n&&!offered.length,amount,joined:list(joined)};
}
export function withRelationshipState(base:ReturnType<typeof compileCampaign2StateModel>,C:CanonicalValue,target:CanonicalValue,targets:readonly CanonicalValue[]=[target],attachment=false,timeLimit:TimeLimit=LEGACY_TIME_LIMIT,dimensions=false,incidents=false,valence=false){assertTimeLimit(timeLimit);
 require(targets.every(t=>key(C)!==key(t)),'target cannot be self');const paths=targets.map(t=>relationshipPath(C,t)),fresh=(p:StatePath)=>p.rootStateTypeId===848n;
 const checkPath=(p:StatePath)=>require(paths.some(path=>key(statePathValue(path))===key(statePathValue(p))),'foreign path');
 const check=(p:StatePath,v:CanonicalValue)=>{checkPath(p);const target=items((p.selectors[0] as {key:CanonicalValue}).key,'list')[1],a=items(v,'list');require(a.length===2&&txt(a[0])===REL,'state');const xs=relationshipHistory(v);require(xs.length>0&&xs.length<=12,'history capacity');let last=0n;const ids=new Set<string>();for(const o of xs){const b=items(o,'list');require(b.length===(dimensions?9:attachment?8:7)&&key(b[1])===key(C)&&key(b[2])===key(target),'observation holder/target');const occ=id(b[0]);require(occ.namespaceId===1115n&&!ids.has(key(occ)),'observation id');uint(occ.payload);ids.add(key(occ));const time=b[3];require(typeof time!=='boolean'&&time.kind==='signed'&&time.value>last&&time.value<=timeLimit,'history time');if(typeof time!=='boolean'&&time.kind==='signed')last=time.value;require(b[4]===true&&b[5]===true&&([1n,2n].includes(uint(b[6]))||attachment&&uint(b[6])<=3n&&(supportTuple(b[7]).length>0||dimensions&&relationshipDetail(b[8]).length>0)),'admitted participant interaction');if(attachment)supportTuple(b[7]);if(dimensions)relationshipDetail(b[8],incidents,valence);}};
 const authority=new StateAuthorityRegistry(paths.map(path=>({pattern:pattern(path),validateValue:(v:CanonicalValue)=>check(path,v),removalAllowed:false})),[{mutationAuthorityId:REL_OWNER,patterns:paths.map(pattern)}]);
 const without=(s:AuthoritativeState)=>new AuthoritativeState(s.entries().filter(e=>!fresh(e.path)));
 function validateLocal(s:AuthoritativeState){for(const e of s.entries().filter(e=>fresh(e.path)))check(e.path,e.value);}
 // The assembled state.ts composition guarantees a validated base result, including no-ops.
 // Keep every local/cross-state check; direct validation, restore and owned writes stay full.
 function validateState(s:AuthoritativeState){base.validateState(without(s));validateLocal(s);}
 return Object.freeze({...base,validateState,validatePath(p:StatePath){if(fresh(p))checkPath(p);else base.validatePath(p);},restoreState(bytes:Uint8Array){const s=restoreAuthoritativeState(decode(bytes));validateState(s);return s;},read(s:AuthoritativeState,p:StatePath){if(!fresh(p))return base.read(s,p);checkPath(p);const v=s.read(p);if(v.presence)check(p,v.value!);return v;},
 applyPatch(s:AuthoritativeState,p:StatePatch,owner:Parameters<typeof base.applyPatch>[2],scope?:Parameters<typeof base.applyPatch>[3]){const added=p.operations.filter(o=>fresh(o.path));require(!added.length||added.length===p.operations.length,'mixed owned patch');if(added.length){for(const o of added){checkPath(o.path);require(o.kind==='set','append only');if(o.kind==='set'){check(o.path,o.newValue);const old=relationshipHistory(s.read(o.path).value),next=relationshipHistory(o.newValue);require(next.length===old.length+1&&old.every((v,i)=>key(v)===key(next[i])),'history rewrite');}require(!scope||scope.writableRoots.includes(848n)&&scope.targetPaths.some(x=>key(statePathValue(x))===key(statePathValue(o.path))),'write scope');}const result=applyStatePatch(s,p,owner,authority);validateState(result.state);return result;}const result=base.applyPatch(without(s),p,owner,scope),state=new AuthoritativeState([...result.state.entries(),...s.entries().filter(e=>fresh(e.path))]);validateLocal(state);return {...result,state};}});
}

/** REL_DIMENSIONS0.1 port: no hidden world operands or stored lens scalars. */
export function incidentOption(v:CanonicalValue){const a=items(v,'list');require(a.length===0||a.length===1&&uint(a[0])>=1n&&uint(a[0])<=2n,'incident token');return a;}
const booleanOption=(v:CanonicalValue)=>{const a=items(v,'list');require(a.length===0||a.length===1&&typeof a[0]==='boolean','incident boolean');return a;};
export function relationshipDetail(v:CanonicalValue,incidents?:boolean,valence?:boolean){const a=items(v,'list');require(a.length===0||(incidents===undefined?[3,7,8].includes(a.length):a.length===(valence?8:incidents?7:3))&&uint(a[0])<=2n&&a.slice(1,3).every(x=>typeof x==='boolean'),'own detail');if(a.length>=7){incidentOption(a[3]);for(const v of a.slice(4,7))booleanOption(v);require(incidentOption(a[3]).length>0||a.slice(4,7).every(v=>booleanOption(v).length===0),'unlinked own detail');}if(a.length===8)relationshipOutcome(a[7]);return a;}
export function relationshipPersonDetail(v:CanonicalValue,incidents?:boolean){const a=items(v,'list');require(a.length===0||(incidents===undefined?[2,7].includes(a.length):a.length===(incidents?7:2))&&a.slice(0,2).every(x=>typeof x==='boolean'),'person detail');if(a.length===7){incidentOption(a[2]);for(const v of a.slice(3))booleanOption(v);require(incidentOption(a[2]).length>0||a.slice(3,6).every(v=>booleanOption(v).length===0),'unlinked person detail');}return a;}
export function hasRelationshipPersonDetail(v:CanonicalValue){const a=relationshipPersonDetail(v);return a[0]===true||a.length===7&&a.slice(3).some(v=>booleanOption(v).length>0);}
export function relationshipDetailSource(v:CanonicalValue,incidents=false,valence=false){const a=items(v,'list');require(a.length===(valence?11:incidents?10:9)&&[0,3].every(i=>uint(a[i])<=2n)&&[1,2,4,5,6,7,8].every(i=>typeof a[i]==='boolean'),'detail source');let own:CanonicalValue[]=[],person:CanonicalValue[]=[];if(incidents){const d=items(a[9],'list');require(d.length===14&&d.slice(0,5).every(v=>typeof v==='boolean')&&typeof d[13]==='boolean','incident source');incidentOption(d[5]);for(const v of d.slice(6,13))booleanOption(v);const link=d[13]===true?d[5]:list([]),linked=incidentOption(link).length>0,field=(i:number,needsLink=true)=>d[13]===true&&(!needsLink||linked)?d[i]:list([]);own=[link,field(6),field(8),field(9)];person=[link,field(7),field(10),field(11),field(12,false)];}if(valence){const o=items(a[10],'list');require(o.length===6&&o.slice(0,4).every(v=>uint(v)<=2n)&&o.slice(4).every(v=>typeof v==='boolean'),'outcome source');own.push(list(o[4]===true&&o[5]===true?[list(o.slice(2,4))]:[]));}return {own:list(a[8]===true?[a[3],a[6],a[7],...own]:[]),person:list(a[8]===true?[a[4],a[5],...person]:[])};}
export function relationshipDimensions(own:readonly CanonicalValue[],person:readonly CanonicalValue[],cue:CanonicalValue|undefined){
 const history=own.map(v=>items(v,'list')).filter(a=>a.length===9&&relationshipDetail(a[8]).length>=3),performance=person.map(v=>items(v,'list')).filter(a=>a.length===11&&relationshipPersonDetail(a[10])[0]===true),promises=history.filter(a=>relationshipDetail(a[8])[1]===true),c=cue?items(cue,'list'):[],threat=c.length>=7?items(c[6],'list'):[];
 const gift=history.reduce((sum,a)=>sum+uint(relationshipDetail(a[8])[0]),0n),mean=(rows:readonly (readonly CanonicalValue[])[],yes:(a:readonly CanonicalValue[])=>boolean)=>rows.length?Q.of(BigInt(rows.filter(yes).length),BigInt(rows.length)):undefined;
 const values={affection:history.length?Q.of(gift>4n?4n:gift,4n):undefined,respect:mean(performance,a=>relationshipPersonDetail(a[10])[1]===true),trust:mean(promises,a=>relationshipDetail(a[8])[2]===true),comfort:threat.length?Q.of(threat[0]===true?0n:1n):undefined};
 const sources={affection:history.map(a=>a[0]),respect:performance.map(a=>a[0]),trust:promises.map(a=>a[0]),comfort:threat.length?[c[1]]:[]};
 return {values,sources,report:list([text(REL_DIMENSIONS+'/appraisal'),...(['affection','respect','trust','comfort'] as (keyof typeof values)[]).map(k=>list([text(k),list(values[k]===undefined?[]:[qValue(values[k]!)]),list(sources[k])]))])};
}

/** LinkedLatest + LinkedViolation; immutable event evidence, derived current judgment. */
export function relationshipIncidents(own:readonly CanonicalValue[],person:readonly CanonicalValue[],cue:CanonicalValue|undefined){
 const hs=own.map(v=>items(v,'list')).filter(a=>a.length===9&&relationshipDetail(a[8]).length>=7),ps=person.map(v=>items(v,'list')).filter(a=>a.length===11&&relationshipPersonDetail(a[10]).length===7),c=cue?items(cue,'list'):[],episode=c.length===8?c[7]:list([]),linked=(v:CanonicalValue)=>incidentOption(episode).length>0&&key(v)===key(episode);
 const ih=hs.filter(a=>linked(relationshipDetail(a[8])[3])),ip=ps.filter(a=>linked(relationshipPersonDetail(a[10])[2]));
 const latest=(rows:readonly (readonly CanonicalValue[])[],detail:number,field:number)=>{const xs=rows.flatMap(a=>booleanOption(items(a[detail],'list')[field]));return xs.length?Q.of(xs.at(-1)===true?1n:0n):undefined;};
 const harm=latest(ih,8,4),cause=latest(ip,10,3),willingness=latest(ps,10,6),outcome=ih.find(a=>booleanOption(relationshipDetail(a[8])[6]).length),time=(a:readonly CanonicalValue[])=>{const v=a[3];require(typeof v!=='boolean'&&v.kind==='signed','incident time');return (v as {value:bigint}).value;};
 const commitment=outcome?latest(ih.filter(a=>time(a)<time(outcome)),8,5):undefined,failure=outcome?latest([outcome],8,6):undefined,intent=latest(ip,10,4),control=latest(ip,10,5),operands=[commitment,failure,intent,control];
 const betrayal=operands.some(v=>v?.numerator===0n)?Q.of(0n):operands.some(v=>v===undefined)?undefined:Q.of(1n),caution=harm!==undefined&&cause!==undefined?harm.multiply(cause):undefined;
 const last=(rows:readonly (readonly CanonicalValue[])[],detail:number,field:number)=>rows.filter(a=>booleanOption(items(a[detail],'list')[field]).length).at(-1),ids=(rows:(readonly CanonicalValue[]|undefined)[])=>[...new Map(rows.filter((a):a is readonly CanonicalValue[]=>a!==undefined).map(a=>[key(a[0]),a[0]])).values()];
 const values={harm,cause,willingness,caution,commitment,failure,intent,control,betrayal},sources={caution:ids([last(ih,8,4),last(ip,10,3)]),betrayal:ids([outcome,outcome?last(ih.filter(a=>time(a)<time(outcome)),8,5):undefined,last(ip,10,4),last(ip,10,5)]),willingness:ids([last(ps,10,6)])};
 return {values,sources,report:list([text(REL_INCIDENTS+'/appraisal'),episode,...Object.entries(values).map(([name,value])=>list([text(name),list(value===undefined?[]:[qValue(value)])])),list(Object.entries(sources).map(([name,ids])=>list([text(name),list(ids)])))])};
}

/** Experienced dyadic outcome value; familiarity is never an operand. */
export function relationshipOutcome(v:CanonicalValue){const a=items(v,'list');require(a.length===0||a.length===1,'outcome option');const pair=a.length?items(a[0],'list'):[];require(a.length===0||pair.length===2&&pair.every(v=>uint(v)<=2n),'outcome units');return pair;}
export function relationshipValence(own:readonly CanonicalValue[]){
 const rows=own.map(v=>items(v,'list')).filter(a=>a.length===9&&relationshipDetail(a[8]).length===8&&relationshipOutcome(relationshipDetail(a[8])[7]).length===2);
 const value=rows.length?rows.reduce((sum,a)=>{const pair=relationshipOutcome(relationshipDetail(a[8])[7]);return sum.add(Q.of(uint(pair[0])-uint(pair[1]),2n));},Q.of(0n)).divide(Q.of(BigInt(rows.length))):undefined,sources=rows.map(a=>a[0]);
 return {value,sources,report:list([text(REL_VALENCE+'/appraisal'),list(value===undefined?[]:[qValue(value)]),list(sources)])};
}
