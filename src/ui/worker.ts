import {recordRun,restoreRecordedRun} from './execution';
import {validateExperiment,type Experiment} from './archive';
import type {Reply} from './session';
import type {Setup} from './setup';
const send=(message:Reply)=>self.postMessage(message);
self.onmessage=async(event:MessageEvent<{id:number;setup?:Setup;experiment?:Experiment}>)=>{
 const {id,setup,experiment}=event.data,start=performance.now();
 try{
  if(experiment){
   const archive=validateExperiment(experiment);
   const pinned=archive.pinned?(await restoreRecordedRun(archive.pinned)).record:undefined;
   const result=await restoreRecordedRun(archive.current);
   result.timing.total=performance.now()-start;
   send({id,kind:'done',timing:result.timing,fingerprint:result.record.fingerprint,record:result.record,imported:{pinned}});
  }else{
   const result=await recordRun(setup!,frame=>send({id,kind:'frame',frame}));
   send({id,kind:'done',timing:result.timing,fingerprint:result.record.fingerprint,record:result.record});
  }
 }catch(error){send({id,kind:'error',message:error instanceof Error?error.message:String(error)});}
};
