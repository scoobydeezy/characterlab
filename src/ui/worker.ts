import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {scenario,END_INSTANT} from './scenario';
import {projectFrame} from './view';
import type {Reply,Timing} from './session';
import type {Setup} from './setup';
const send=(message:Reply)=>self.postMessage(message);
self.onmessage=async(event:MessageEvent<{id:number;setup:Setup}>)=>{
 const {id,setup}=event.data,start=performance.now(),timing:Timing={startup:0,prepare:0,settle:0,project:0,total:0};
 try{
  const s=scenario(setup),model=await prepareCharacterModel(s.source),run=await createCharacterRun(model,s.input);
  timing.prepare=performance.now()-start;
  let finalState=new Uint8Array();
  for(let at=1;at<=END_INSTANT;at++){
   const begin=performance.now();if(!await run.settleNextInstant())throw Error('Scenario ended before the declared pause.');
   timing.settle+=performance.now()-begin;const projection=performance.now(),snapshot=run.snapshot();
   if(snapshot.clock!==BigInt(at))throw Error('Unexpected committed instant '+snapshot.clock);
   const frame=projectFrame(snapshot,run.decisionHistory(),s);finalState=Uint8Array.from(snapshot.state);
   timing.project+=performance.now()-projection;send({id,kind:'frame',frame});
  }
  const digest=await crypto.subtle.digest('SHA-256',finalState);
  const fingerprint=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
  timing.total=performance.now()-start;send({id,kind:'done',timing,fingerprint});
 }catch(error){send({id,kind:'error',message:error instanceof Error?error.message:String(error)});}
};
