/** Build-time data extraction only. Browser execution imports no research fixture. */
import {scenario} from '../../ui/scenario';
import {defaultSetup,FULL_IMPLEMENTATION} from '../../ui/setup';
import {fixture as memory} from './assembledAffectMemoryFinal';
import {finalMemory} from './assembledMemoryFinalReceiver';
import {fixture as affect} from './assembledAffectEvidenceFinal';
import {carryMemory} from './assembledAffectFinal';
import {fixture as work} from './assembledWorkFinal';
import {fixture as skill} from './assembledSkillDisuse';
import {current as skillFinal} from './assembledSkillFinal';
import {fixture as relapse} from './assembledRelapse';
import {finalRelief,finalHabit} from './assembledHabitFinal';
import {fixture as person} from './assembledPersonFinal';
import {fixture as attachment} from '../assembledRelationshipValenceFinal.test';
import {fixture as relationship} from './assembledRelationshipFinal';
import {fixture as identity,receiveFinalFormation} from './assembledFormationFinal';
import {fixture as communication} from './assembledCommunicationChannels';
import {fixture as executionOpportunity} from './assembledOpportunityReceiving';
import {fixture as longitudinal} from './assembledLongitudinalCurrent';
import {CHANNEL_RULES,DISTINCT_STANDING_RULES} from '../../assembled/model';
import type {CharacterModelSource} from '../../assembled/character';
import type {BreadthCase} from '../../ui/breadthTypes';
type Bundle={s:CharacterModelSource;d:{initialState:Uint8Array;orderedInputs:Uint8Array;runSeed:Uint8Array}};
type Case=Omit<BreadthCase,'arms'>&{arms:[{label:string;make:()=>Bundle},{label:string;make:()=>Bundle}]};
const studio=(reserve='10',situation:typeof defaultSetup.situation='mixed',bias='0')=>{const b=scenario({...defaultSetup,implementation:FULL_IMPLEMENTATION,reserve,situation,profile:{...defaultSetup.profile,bias}});return {s:b.source,d:b.input};};
const c=(id:string,title:string,description:string,families:number[],provenance:string,endpoint:number,watch:string[],a:string,makeA:()=>Bundle,b:string,makeB:()=>Bundle):Case=>({id,title,description,families,provenance,endpoint,watch,arms:[{label:a,make:makeA},{label:b,make:makeB}]});
export const breadthSources:Case[]=[
 c('need','Need versus reserve','The same social tasks and executing Control, with depleted or full bodily reserve.',[1,2],'src/ui/scenario.ts; M488 receiving',4,['appraisal'],'Reserve 10',()=>studio('10'),'Reserve 100',()=>studio('100')),
 c('sleep','Rest before another attempt','The same waking schedule, with a rest break at instants 2 and 3 in one arm.',[1,6],'src/ui/situations.ts: late-shift/rest-break',8,['sleep'],'Keep working',()=>studio('10','late-shift'),'Take a rest break',()=>studio('10','rest-break')),
 c('sensing','Body versus perceived body','The same physical reserve, with an offset in the admitted interoceptive reading. Compare sensed evidence with physical state.',[1,4],'src/ui/profile.ts: bias; body-check situation',8,['appraisal'],'Unbiased sensing',()=>studio('30','body-check'),'Biased sensing',()=>studio('30','body-check','-100')),
 c('memory','Experience colors later recall','Earned threat or safe experience precedes a later social memory cue. Uses the reference UncontrolledGain retrieval policy.',[3,5],'assembledAffectMemoryFinal + assembledMemoryFinalReceiver; M496',26,['recall'],'Threat history',()=>finalMemory(memory('risk')),'Safe history',()=>finalMemory(memory('safe'))),
 c('reappraisal','Revising a threat explanation','The same risk history, followed by evidence that does or does not contradict the expected threat.',[4,5],'assembledAffectEvidenceFinal + assembledAffectFinal; M441',10,['appraisal'],'Risk history',()=>carryMemory(affect('historyRisk')),'Contradictory evidence',()=>carryMemory(affect('contradiction'))),
 c('intention','Intention under distraction','Maintained work competes with a weaker or stronger distractor, then receives a reminder. Support and capacity remain fixed.',[6,7],'assembledWorkFinal(true, distractor, 2); M446',10,['work'],'Weaker distraction',()=>work(true,1,2),'Stronger distraction',()=>work(true,3,2)),
 c('skill','Practice and interference','Earned competence is tested across later attempts with or without an interference episode. No skill is injected into the initial state.',[8],'assembledSkillDisuse + assembledSkillFinal; M452',10,['procedural'],'Ordinary practice',()=>skillFinal(skill('main')),'Interference',()=>skillFinal(skill('interference'))),
 c('relapse','Restraint under load','The character acquires a rewarded habit, withholds it, encounters distraction and recovers. Original explicit paired dice are retained.',[2,7,9],'assembledRelapse + assembledHabitFinal.finalRelief; M478',13,['control'],'Distracted restraint',()=>finalRelief(relapse('main',0)),'Unloaded restraint',()=>finalRelief(relapse('noLoad',0))),
 c('person','Disposition versus current intent','Observed conduct and current reports can disagree. Compare a consistent with a mixed conduct history.',[4,10],'assembledPersonFinal; M455',4,['person-inference'],'Consistent conduct',()=>person('split'),'Mixed conduct',()=>person('mixed')),
 c('relationship','Participation leaves a relationship','Personally cooperating or only witnessing the same encounters precedes breach, explanation and repair.',[10,11],'assembledRelationshipFinal; M488',11,['relationship'],'Personal participation',()=>relationship('history'),'Witness only',()=>relationship('witness')),
 c('identity','Self-belief meets an opportunity','The same earned self-belief meets positive or negative self-relevant consequences. These are histories and circumstances, not personality labels.',[12],'assembledFormationFinal; M541',4,['self'],'Positive self consequence',()=>identity('positive'),'Negative self consequence',()=>identity('negative')),
 c('expression','Private belief versus expression','A learned proposition is expressed through an honest or contrary available route and interpreted through normal receiver channels.',[13],'assembledCommunicationChannels + receiveFinalFormation; M555',4,['channel'],'Honest route',()=>receiveFinalFormation(communication({honest:true}),CHANNEL_RULES),'Contrary route',()=>receiveFinalFormation(communication({honest:false}),CHANNEL_RULES)),
 c('opportunity','Choice versus physical opportunity','An external opportunity changes after choice, before execution. This distinguishes intention from what can actually happen.',[14],'assembledOpportunityReceiving + finalHabit; M539',10,['execution'],'Opportunity available',()=>finalHabit(executionOpportunity(true)),'Opportunity blocked',()=>finalHabit(executionOpportunity(false))),
 c('longitudinal','A continuing history','Acquisition, cooperation, memory pressure, procedural loss and later practice in one history. Hidden-world changes are an epistemic control, not an alternative biography.',[3,8,11,12,15],'assembledLongitudinalCurrent + receiveFinalFormation; M559',36,['procedural'],'Observed history',()=>receiveFinalFormation(longitudinal(false),DISTINCT_STANDING_RULES),'Hidden-world control',()=>receiveFinalFormation(longitudinal(true),DISTINCT_STANDING_RULES)),
 c('attachment','Comfort under threat','A learned relationship is approached under a perceived threat or a calm context. Trust and comfort remain distinct inputs.',[5,10,11],'assembledRelationshipValenceFinal: threat/calm; M491',4,['attachment'],'Threat present',()=>attachment('threat'),'Calm context',()=>attachment('calm')),
];
