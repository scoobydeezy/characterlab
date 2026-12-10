import {ExactRational as Q} from '../substrate/exactMath';

export type Setup=Readonly<{
 reserve:string;workspace:string;importanceA:string;importanceB:string;
 reportsVisible:boolean;history:'history'|'witness';
}>;
export type NumericField='reserve'|'workspace'|'importanceA'|'importanceB';
export const defaultSetup:Setup=Object.freeze({reserve:'10',workspace:'5',importanceA:'1',importanceB:'1',reportsVisible:true,history:'history'});
export const presetName=(s:Setup)=>s.history==='history'?'Participate in cooperation':'Observe cooperation';
export const fields:readonly {key:NumericField;label:string;max:number;step:string;hint:string}[]=[
 {key:'reserve',label:'Starting body reserve',max:100,step:'1',hint:'0–100 reserve units. Set before the first encounter.'},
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
  if(q.compare(Q.of(0n))<0||q.compare(Q.of(BigInt(field.max)))>0)errors[field.key]='Enter a value from 0 to '+field.max+'.';
  else if(field.key==='workspace'&&q.denominator!==1n)errors[field.key]='Enter a whole number from 0 to 32.';
 }catch{errors[field.key]=typeof s[field.key]==='string'&&s[field.key].trim()===''?'Enter a value.':'Enter a decimal from 0 to '+field.max+'; no exponents or fractions.';}
 if(!['history','witness'].includes(s.history))errors.history='Choose an experience preset.';
 if(typeof s.reportsVisible!=='boolean')errors.reportsVisible='Choose whether reports are visible.';
 return errors;
}
export function freezeSetup(s:Setup):Setup{
 const errors=validateSetup(s);if(Object.keys(errors).length)throw Error(Object.values(errors).join(' '));
 return Object.freeze({reserve:s.reserve,workspace:s.workspace,importanceA:s.importanceA,importanceB:s.importanceB,reportsVisible:s.reportsVisible,history:s.history});
}
export const sameSetup=(a:Setup,b:Setup)=>Object.keys(defaultSetup).every(k=>a[k as keyof Setup]===b[k as keyof Setup]);
