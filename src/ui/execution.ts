import {prepareCharacterModel,createCharacterRun,restoreCharacterRun} from '../assembled/character';
import {scenario,fromBase64} from './scenario';
import {projectFrame,type Frame} from './view';
import {toBase64,type RunRecord,type SavedRun} from './archive';
import {situationEnd,freezeSetup,FULL_IMPLEMENTATION,PROFILE_IMPLEMENTATION,type Setup} from './setup';
import type {Timing} from './session';
/** Implementation selection is explicit; no optimized alias of the full runtime.
 * A successor adapter must implement this public boundary and its semantic projection. */
export function implementation(id:string){
 if(id!==FULL_IMPLEMENTATION&&id!==PROFILE_IMPLEMENTATION)throw Error('Implementation unavailable: '+id);
 return {prepare:prepareCharacterModel,create:createCharacterRun,restore:restoreCharacterRun};
}
export async function recordRun(request:Setup,onFrame?:(frame:Frame)=>void){
 const setup=freezeSetup(request),start=performance.now(),s=scenario(setup);
 const engine=implementation(setup.implementation),model=await engine.prepare(s.source),run=await engine.create(model,s.input);
 const timing:Timing={startup:0,prepare:performance.now()-start,settle:0,project:0,total:0},frames:Frame[]=[];
 let finalState=new Uint8Array();
 for(let at=1;at<=situationEnd(setup);at++){
  const begin=performance.now();if(!await run.settleNextInstant())throw Error('Scenario ended before the declared pause.');
  timing.settle+=performance.now()-begin;const projection=performance.now(),snapshot=run.snapshot();
  if(snapshot.clock!==BigInt(at))throw Error('Unexpected committed instant '+snapshot.clock);
  const frame=projectFrame(snapshot,run.decisionHistory(),s);frames.push(frame);finalState=Uint8Array.from(snapshot.state);
  timing.project+=performance.now()-projection;onFrame?.(frame);
 }
 const digest=await crypto.subtle.digest('SHA-256',finalState);
 const fingerprint=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
 const record:RunRecord={setup,frames,fingerprint,save:toBase64(run.save())};
 timing.total=performance.now()-start;record.measurement={prepare:timing.prepare,settle:timing.settle,project:timing.project,total:timing.total};return {record,run,timing};
}
export async function restoreRecordedRun(saved:SavedRun){
 const start=performance.now(),s=scenario(saved.setup);
 // Public restore checks original commitments and every byte of the complete save.
 const run=await implementation(saved.setup.implementation).restore(s.source,{initialState:s.input.initialState,orderedInputs:s.input.orderedInputs,save:fromBase64(saved.save)});
 if(run.snapshot().clock!==BigInt(situationEnd(saved.setup)))throw Error('The save must match the situation’s declared pause.');
 // The public restore has no history callback. Rebuild displays through the same
 // constructor rather than trusting caller-authored frames in the archive.
 const rebuilt=await recordRun(saved.setup);
 if(rebuilt.record.save!==saved.save)throw Error('Rebuilt history does not match the complete imported save.');
 delete rebuilt.record.measurement; // Import/replay cost is not an execution benchmark.
 rebuilt.timing.total=performance.now()-start;
 return {...rebuilt,run};
}
