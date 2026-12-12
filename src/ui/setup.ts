import {effectiveProfile,isTaskField} from './tasks';
import {characterPresets} from './characterPresets';
import {extendedSituations} from './situations';
import {defaultProfile,freezeProfile,profileErrors,sameProfile,needsSuccessor,parseProfileNumber,type Profile as CharacterProfile} from './profile';
import {ExactRational as Q} from '../substrate/exactMath';

export const PROFILE_IMPLEMENTATION='full-0.187-profile/1' as const;
export const FULL_IMPLEMENTATION='full-0.186@16044de73' as const;
export const situations=[
 {id:'mixed',label:'A mixed first impression',description:'An unfavorable first report is followed by two favorable reports. Choose between two competing social tasks.',end:4},
 {id:'favorable',label:'Consistent favorable evidence',description:'Three favorable reports about the familiar person precede the same competing tasks.',end:4},
 {id:'unfavorable',label:'Consistent unfavorable evidence',description:'Three unfavorable reports precede the same competing tasks, even if your own encounters were cooperative.',end:4}
 ,...extendedSituations
] as const;
export type SituationId=typeof situations[number]['id'];
export const situationFor=(s:Setup)=>situations.find(x=>x.id===s.situation)!;
export const situationEnd=(s:Setup)=>situationFor(s).end;
export const situationName=(s:Setup)=>situations.find(x=>x.id===s.situation)!.label;
export type Setup=Readonly<{
 legacyTasks?:true;taskEdits?:Readonly<Record<string,string>>;
 implementation:typeof FULL_IMPLEMENTATION|typeof PROFILE_IMPLEMENTATION;situation:SituationId;profile:CharacterProfile;
 reserve:string;workspace:string;importanceA:string;importanceB:string;
 reportsVisible:boolean;history:'history'|'witness'|'breach';
}>;
export type NumericField='reserve'|'workspace'|'importanceA'|'importanceB';
export const controlProfile=freezeProfile({...defaultProfile,executionPermitted:'1'});
export const defaultSetup:Setup=Object.freeze({profile:controlProfile,implementation:PROFILE_IMPLEMENTATION,situation:'mixed',reserve:'10',workspace:'5',importanceA:'1',importanceB:'1',reportsVisible:true,history:'history'});
export const experienceName=(s:Setup)=>s.history==='history'?'Participate in cooperation':s.history==='witness'?'Observe cooperation':'Cooperation followed by breach';
type CharacterSettings=Omit<Setup,'implementation'|'situation'>;
type Profile={id:string;label:string;description:string;settings:CharacterSettings;recommended?:SituationId;legacy?:boolean};
const preset=(id:string,label:string,description:string,settings:Pick<Setup,'reserve'|'workspace'|'importanceA'|'importanceB'|'history'>):Profile=>Object.freeze({id,label,description,legacy:id!=='control',settings:Object.freeze({...settings,reportsVisible:true,profile:controlProfile})});
export const profiles:readonly Profile[]=Object.freeze([
 preset("control","Control","Execution enabled, equal goal priorities, workspace 5, reserve 10. Personally takes part in two cooperative encounters.",{reserve:'10',workspace:'5',importanceA:'1',importanceB:'1',history:'history'}),
 ...characterPresets.map(p=>Object.freeze({...p,settings:Object.freeze({...p.settings,reportsVisible:true,profile:freezeProfile({...defaultProfile,executionPermitted:'1',...p.profile} as CharacterProfile)})})),
 preset("observer","Observer","Same starting characteristics as the control; witnesses the encounters without participating.",{reserve:'10',workspace:'5',importanceA:'1',importanceB:'1',history:'witness'}),
 preset("first","First-goal focused","First goal 1, second goal 0.1; workspace 2, reserve 80. Participates in cooperation.",{reserve:'80',workspace:'2',importanceA:'1',importanceB:'0.1',history:'history'}),
 preset("second","Second-goal focused","First goal 0.1, second goal 1; workspace 8, reserve 20. Witnesses cooperation.",{reserve:'20',workspace:'8',importanceA:'0.1',importanceB:'1',history:'witness'}),
 preset("breach","Prior breach","Control characteristics; personally experiences cooperation and then a breach before the choice.",{reserve:'10',workspace:'5',importanceA:'1',importanceB:'1',history:'breach'})
]);
export function profileFor(s:Setup){
 if(Object.keys(validateSetup(s)).length||s.taskEdits)return undefined;
 return profiles.find(p=>s.history===p.settings.history&&s.reportsVisible===p.settings.reportsVisible
  &&(['reserve','workspace','importanceA','importanceB']as const).every(k=>decimal(s[k]).equals(decimal(p.settings[k])))
  &&Object.keys(p.settings.profile).every(k=>parseProfileNumber(s.profile[k]).equals(parseProfileNumber(p.settings.profile[k]))));
}
export const presetName=(s:Setup)=>profileFor(s)?.label??'Custom character';
export function selectProfile(s:Setup,id:string):Setup{
 const profile=profiles.find(p=>p.id===id);if(!profile)throw Error('Unknown character preset.');
 return freezeSetup({...s,...profile.settings,taskEdits:undefined});
}
export const fields:readonly {key:NumericField;label:string;max:number;step:string;hint:string}[]=[
 {key:'reserve',label:'Starting body reserve',max:100,step:'1',hint:'Reserve units at the start; maximum comes from the profile’s reserve capacity.'},
 {key:'workspace',label:'Workspace capacity',max:32,step:'1',hint:'0–32 whole items held at once.'},
 {key:'importanceA',label:'First goal importance',max:1,step:'0.01',hint:'0–1. Adopted when the situation begins.'},
 {key:'importanceB',label:'Second goal importance',max:1,step:'0.01',hint:'0–1. Adopted when the situation begins.'},
];
/** Decimal text is converted directly to exact rational arithmetic, never via float. */
export function decimal(value:string):Q{
 if(typeof value!=='string'||!/^\+?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim()))throw Error('Enter a decimal number, such as 0.4.');
 const [whole,fraction='']=value.trim().replace(/^\+/,'').split('.');
 return Q.of(BigInt((whole||'0')+fraction),10n**BigInt(fraction.length));
}
export function validateSetup(s:Setup):Partial<Record<keyof Setup,string>>{
 const errors:Partial<Record<keyof Setup,string>>={};
 for(const field of fields)try{
  const q=decimal(s[field.key]);
  if(q.compare(Q.of(0n))<0||(field.key!=='reserve'&&q.compare(Q.of(BigInt(field.max)))>0))errors[field.key]='Enter a value from 0 to '+field.max+'.';
  else if(field.key==='workspace'&&q.denominator!==1n)errors[field.key]='Enter a whole number from 0 to 32.';
 }catch{errors[field.key]=typeof s[field.key]==='string'&&s[field.key].trim()===''?'Enter a value.':'Enter a decimal from 0 to '+field.max+'; no exponents or fractions.';}
 if(s.implementation!==FULL_IMPLEMENTATION&&s.implementation!==PROFILE_IMPLEMENTATION)errors.implementation='This implementation is unavailable.';
 if(!situations.some(x=>x.id===s.situation))errors.situation='Choose a supported situation.';
 if(!['history','witness','breach'].includes(s.history))errors.history='Choose an experience preset.';
 if(typeof s.reportsVisible!=='boolean')errors.reportsVisible='Choose whether reports are visible.';
 if(s.legacyTasks!==undefined&&s.legacyTasks!==true)errors.situation='Invalid legacy task selection.';
 if(s.taskEdits!==undefined&&(!s.taskEdits||typeof s.taskEdits!=='object'||Array.isArray(s.taskEdits)||Object.keys(s.taskEdits).some(k=>!isTaskField(k)||typeof s.taskEdits![k]!=='string')))errors.taskEdits='Invalid task edits.';
 const profile=profileErrors(s.profile,s.reserve);
 if(!Object.keys(profile).length&&!errors.taskEdits){
   const resolved=effectiveProfile(s);
   Object.assign(profile,profileErrors(resolved,s.reserve));
   if(!profile.firstDelay && parseProfileNumber(resolved.firstDelay).numerator!==0n)
     profile.firstDelay='The first action must take effect immediately. Set its delivery delay to 0.';
 }
 if(Object.keys(profile).length)errors.profile='Check character profile: '+Object.values(profile).join(' ');
 if(!errors.profile&&s.implementation===FULL_IMPLEMENTATION&&needsSuccessor(s.profile))errors.profile='These settings require the configurable character implementation.';
 return errors;
}
export function freezeSetup(s:Setup):Setup{
 const errors=validateSetup(s);if(Object.keys(errors).length)throw Error(Object.values(errors).join(' '));
 return Object.freeze({...(s.legacyTasks?{legacyTasks:true as const}:{}),...(s.taskEdits&&Object.keys(s.taskEdits).length?{taskEdits:Object.freeze({...s.taskEdits})}:{}),profile:freezeProfile(s.profile),implementation:s.implementation,situation:s.situation,reserve:s.reserve,workspace:s.workspace,importanceA:s.importanceA,importanceB:s.importanceB,reportsVisible:s.reportsVisible,history:s.history});
}
export const sameSetup=(a:Setup,b:Setup)=>a.legacyTasks===b.legacyTasks&&JSON.stringify(a.taskEdits)===JSON.stringify(b.taskEdits)&&sameProfile(a.profile,b.profile)&&Object.keys(defaultSetup).filter(k=>k!=='profile').every(k=>a[k as keyof Setup]===b[k as keyof Setup]);

export function reserveMaximum(s:Setup){try{const q=parseProfileNumber(s.profile.capacity),n=Number(q.numerator)/Number(q.denominator);return Number.isFinite(n)?n:100;}catch{return 100;}}
