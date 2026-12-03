import {it,expect} from 'vitest';
import {attributedStatus,knowledgeRelevance} from '../assembled/personInference';
import {emptyKnowledge,learn,attribution,relevance,targetStatus} from '../campaign3/attributedMath';
import {HOLDERS} from '../campaign3/attributedModel';
import {attributedRecord as r} from '../campaign3/attributedCodecs';
import {list,text,unsigned as u,signed,typedIdentifier as id,type CanonicalValue} from '../substrate/canonicalEncoding';
// @ts-expect-error Evidence IO.
import {writeFileSync,existsSync} from 'node:fs';
it('person391 exact attributed correspondence',()=>{
 let n=0;
 for(let length=0;length<=4;length++)for(let code=0;code<4**length;code++)for(const own of [undefined,false,true]){
  let old=emptyKnowledge(),digits=code;const rows:CanonicalValue[]=[];
  for(let i=0;i<length;i++){const status=digits%4;digits=Math.floor(digits/4);
   old=learn(old,r(1133,[id(1172,u(i+1)),HOLDERS[0],signed(i+1),list(own===undefined?[]:[own]),list(status?[u(status)]:[]),u(1)]),0,1);
   rows.push(list([list([text('sample'),u(i+1),u(0),u(0),u(i+1),...Array.from({length:10},()=>list([])),list(status?[u(status)]:[]),u(i+1)]),list([])]));
  }
  const status=attributedStatus(rows),a=attribution(old,1);expect(status).toBe(a);
  const got=knowledgeRelevance(length?own:undefined,status).map(v=>Number(v.numerator/v.denominator));expect(got).toEqual(relevance(old,a,1));n++;
 }
 let target=emptyKnowledge(1);target=learn(target,r(1133,[id(1172,u(1)),HOLDERS[1],signed(1),list([false]),list([]),u(1)]),1,1);expect(targetStatus(target)).toBe(2);
 let competing=emptyKnowledge();for(const [i,status]of [3,3,2].entries())competing=learn(competing,r(1133,[id(1172,u(i+1)),HOLDERS[0],signed(i+1),list([true]),list([u(status)]),u(1)]),0,1);
 expect([attribution(competing,1),attribution(competing,2),attribution(competing,3)]).toEqual([2,3,0]);
 const file='docs/planning/ASSEMBLED_CHARACTER_M391_CONTROLS.json';expect(existsSync(file)).toBe(false);writeFileSync(file,JSON.stringify({pass:true,vectors:n,law:'ATTRIBUTED_PUBLIC_CONTRACT0.1 LatestReport pressure1',targetFalseObservationStatus:2,latestMajorityNoModel:[2,3,0],unknownDistinctFromIgnorance:true},null,2)+'\n');
});
