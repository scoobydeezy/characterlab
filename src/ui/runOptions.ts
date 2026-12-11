import {situationEnd,type Setup} from './setup';
export type RunOptions=Readonly<{seed:string;steps:number}>;
export const MAX_CHECKPOINTS=24;
export function runOptions(setup:Setup,value?:RunOptions):RunOptions{
 const v=value??{seed:'0',steps:situationEnd(setup)};
 if(!v||Object.keys(v).length!==2||!Object.hasOwn(v,'seed')||!Object.hasOwn(v,'steps')||typeof v.seed!=='string'||!/^\d{1,10}$/.test(v.seed)||BigInt(v.seed)>4294967295n||!Number.isInteger(v.steps)||v.steps<1||v.steps>MAX_CHECKPOINTS)throw Error('Use seed 0–4294967295 and 1–24 checkpoints.');
 return Object.freeze({seed:String(BigInt(v.seed)),steps:v.steps});
}
export function seededInput<T extends {runSeed:Uint8Array}>(input:T,seed:string):T{
 if(seed==='0')return input;const bytes=new Uint8Array(32);new DataView(bytes.buffer).setUint32(28,Number(seed),false);return {...input,runSeed:bytes};
}
