import {runBatch} from './batchRunner';
import type {BatchCase,BatchReply} from './batch';
import type {RunOptions} from './runOptions';
import {recordRun,restoreRecordedRun,continueRecordedRun} from './execution';
import {validateExperiment,type Experiment,type SavedRun} from './archive';
import type {Reply} from './session';
import type {Setup} from './setup';
const send=(message:Reply|BatchReply)=>self.postMessage(message);
self.onmessage=async(event:MessageEvent<{id:number;batch?:BatchCase[];setup?:Setup;options?:RunOptions;continuation?:SavedRun;experiment?:Experiment}>)=>{
 const {id,batch,setup,options,continuation,experiment}=event.data,start=performance.now();
 try{
  if(batch){
   await runBatch(batch,row=>send({id,kind:'batch-row',row}));send({id,kind:'batch-done'});
  }else if(experiment){
   const archive=validateExperiment(experiment);
   const pinned=archive.pinned?(await restoreRecordedRun(archive.pinned)).record:undefined;
   const result=await restoreRecordedRun(archive.current);
   result.timing.total=performance.now()-start;
   send({id,kind:'done',timing:result.timing,fingerprint:result.record.fingerprint,record:result.record,imported:{pinned}});
  }else if(continuation){
   const result=await continueRecordedRun(continuation,4,frame=>send({id,kind:'frame',frame}));
   send({id,kind:'done',timing:result.timing,fingerprint:result.record.fingerprint,record:result.record});
  }else{
   const result=await recordRun(setup!,frame=>send({id,kind:'frame',frame}),options);
   send({id,kind:'done',timing:result.timing,fingerprint:result.record.fingerprint,record:result.record});
  }
 }catch(error){send({id,kind:'error',message:error instanceof Error?error.message:String(error)});}
};
