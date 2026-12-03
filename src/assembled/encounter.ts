/** Versioned source boundary only; perception and recognition remain one shared execution. */
import {evaluationSource} from './embarrassment';
import {list,type CanonicalValue} from '../substrate/canonicalEncoding';
import {dataItems as items,invalidModel} from '../campaign2/canonicalData';
import {recognitionSource,type RecognitionSettings} from './recognition';
import {sourceRole} from './semanticTruth';
import {returnSource,supportSource} from './attachment';
import {relationshipSetting,relationshipDetailSource} from './relationship';
export const ENCOUNTER_VERSION='assembled-character-encounter/0.1-candidate';
export function encounterSource(v:CanonicalValue,settings:RecognitionSettings,encoding=false,attachment=false,loss=false,embarrassment=false,dimensions=false,incidents=false,valence=false){
 const a=items(v,'list');if(a.length!==(dimensions?12:embarrassment?11:loss?10:attachment?9:encoding?8:7))invalidModel('encounter source grammar');
 return {...recognitionSource(list(a.slice(0,6)),settings),relationship:relationshipSetting(a[6]),role:encoding?sourceRole(a[7],settings):undefined,support:attachment?supportSource(a[8]):undefined,future:loss?returnSource(a[9]):undefined,evaluation:embarrassment?evaluationSource(a[10]):undefined,detail:dimensions?relationshipDetailSource(a[11],incidents,valence):undefined};
}
