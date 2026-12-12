import {changeSituation} from './tasks';
import {freezeSetup,selectProfile,situations,presetName,situationName,type Setup} from './setup';
import {runOptions,type RunOptions} from './runOptions';
import type {RunRecord} from './archive';
export const MAX_CASES=6,MAX_BATCH_CHECKPOINTS=48;
export type BatchCase={setup:Setup;options:RunOptions};
export type BatchRow={index:number;record:RunRecord};
export type BatchReply={id:number;kind:'batch-row';row:BatchRow}|{id:number;kind:'batch-done'}|{id:number;kind:'error';message:string};
export function validateBatch(cases:readonly BatchCase[]):BatchCase[]{
 if(!Array.isArray(cases)||cases.length<1||cases.length>MAX_CASES)throw Error('Select 1–6 runs.');
 const copy=cases.map(c=>({setup:freezeSetup(c.setup),options:runOptions(c.setup,c.options)}));
 if(copy.reduce((n,c)=>n+c.options.steps,0)>MAX_BATCH_CHECKPOINTS)throw Error('Keep the set within 48 total checkpoints.');
 return copy;
}
export function planBatch(draft:Setup,characters:string[],scenes:string[],seedText:string,steps:number):BatchCase[]{
 const unique=(v:string[])=>v.length>0&&v.length<=3&&new Set(v).size===v.length;
 if(!unique(characters)||!unique(scenes))throw Error('Select 1–3 distinct characters and situations.');
 const seeds=seedText.split(',').map(seed=>runOptions(draft,{seed:seed.trim(),steps}).seed);
 if(!unique(seeds))throw Error('Enter 1–3 distinct seeds, separated by commas.');
 if(characters.length*scenes.length*seeds.length>MAX_CASES)throw Error('This selection exceeds six runs. Remove a character, situation or seed.');
 return validateBatch(characters.flatMap(id=>scenes.flatMap(scene=>{
  const base=id==='current'?freezeSetup(draft):selectProfile(draft,id),situation=scene==='current'?draft.situation:scene;
  if(!situations.some(s=>s.id===situation))throw Error('Unknown situation.');
  const setup=freezeSetup(scene==='current'?base:changeSituation(base,situation as Setup['situation']));return seeds.map(seed=>({setup,options:{seed,steps}}));
 })));
}
export const caseName=(c:BatchCase)=>presetName(c.setup)+' · '+situationName(c.setup)+' · seed '+c.options.seed;
