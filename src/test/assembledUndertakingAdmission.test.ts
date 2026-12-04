import {it,expect} from 'vitest';
import {list,text,map,rational as q,typedIdentifier as id} from '../substrate/canonicalEncoding';
import {semanticReferentFromAuthoredContent as ref} from '../substrate/referentOrigin';
import {compileUndertakings,undertakingContext,UNDERTAKING_CONTEXT,UNDERTAKING_MEANING} from '../assembled/undertakingMeaning';
import {identityContext,ELIGIBILITY,EXPERIMENT} from '../assembled/identityEligibility';
const action=id(1027,text('definition/ordinary')),context=ref(id(1038,text('context/ordinary'))),predicate=ref(id(1038,text('predicate/ordinary'))),base=list([text(ELIGIBILITY),q(1,1),q(0,1),false]),definition=list([context,predicate,map([[action,true]])]),definitions=compileUndertakings(list([text(ELIGIBILITY),list([text(UNDERTAKING_MEANING),list([definition])])]),[action])!,source=list([text(UNDERTAKING_CONTEXT),base,context,true,true,false]);
it('identity405 ordinary and experimental source grammar retain exact base values',()=>{
 for(const v of [source,list([text(EXPERIMENT),source,false])]){const c=undertakingContext(v,definitions)!;expect(c.base).toEqual(base);expect(c.definition).toEqual(definition);expect(c.available&&c.accepted&&!c.contrary).toBe(true);expect(identityContext(v,true)).toEqual(identityContext(base));}
});
it('identity405 nested undertaking and experimental base wrappers are rejected',()=>{
 for(const nested of [source,list([text(EXPERIMENT),base,true]),list([text(EXPERIMENT),source,true])])expect(()=>undertakingContext(list([text(UNDERTAKING_CONTEXT),nested,context,true,true,false]),definitions)).toThrow('old base context required');
});
