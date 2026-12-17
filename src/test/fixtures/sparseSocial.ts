import {relationshipDimensions,relationshipIncidents,relationshipValence} from '../../assembled/relationship';
import {attachmentFold,lossFold} from '../../assembled/attachment';
import {dataItems} from '../../campaign2/canonicalData';
import {ExactRational as Q} from '../../substrate/exactMath';
import {qValue} from '../../campaign2/cognitiveMath';
import {list,text,type CanonicalValue as V} from '../../substrate/canonicalEncoding';

const array=(v:V)=>dataItems(v,'list');
export function social(own:readonly V[],person:readonly V[],cue?:V){
    const attachment=attachmentFold(own,cue);
    return {dimensions:relationshipDimensions(own,person,cue),attachment,loss:lossFold(attachment,person),
        incident:relationshipIncidents(own,person,cue),valence:relationshipValence(own)};
}
// One empty answer per rule version. Do not put an observer, a target,
// an availability judgement or even the last cue in that template.
const blank=social([],[]);
const zero=Q.of(0n),z=list([qValue(zero)]);
function replace(v:V,index:number,x:V){return list(array(v).map((a,i)=>i===index?x:a));}
export function sparse(own:readonly V[],person:readonly V[],cue?:V){
    if(own.length||person.length)return {path:'history',value:social(own,person,cue)};
    if(!cue)return {path:'empty',value:blank};
    const c=array(cue),seen=array(c[5]).length>0,threat=c.length>=7?array(c[6]):[];
    // Zero bond times known absence is a known zero, while absence of
    // a percept leaves missing unknown. The link survives even if unused.
    const attachment={...blank.attachment,missing:seen?zero:undefined,
        report:replace(seen?replace(blank.attachment.report,3,z):blank.attachment.report,4,cue)};
    const loss={...blank.loss,report:seen?replace(blank.loss.report,2,z):blank.loss.report};
    const incident={...blank.incident,report:c.length===8?replace(blank.incident.report,1,c[7]):blank.incident.report};
    const d=blank.dimensions,comfort=threat[0]===true?zero:Q.of(1n);
    const dimensions=threat.length?{values:{...d.values,comfort},sources:{...d.sources,comfort:[c[1]]},
        report:replace(d.report,4,list([text('comfort'),list([qValue(comfort)]),list([c[1]])]))}:d;
    return {path:'cue',value:{attachment,loss,incident,dimensions,valence:blank.valence}};
}
