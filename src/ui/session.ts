import type {Frame} from './view';
import {defaultSetup,freezeSetup,type Setup} from './setup';
import {validateExperiment,type Experiment,type RunRecord} from './archive';
export type Timing={startup:number;prepare:number;settle:number;project:number;total:number};
export type Reply={id:number;kind:'frame';frame:Frame}|{id:number;kind:'done';timing:Timing;fingerprint:string;record?:RunRecord;imported?:{pinned?:RunRecord}}|{id:number;kind:'error';message:string};
export type Session={id:number;status:'ready'|'running'|'paused'|'cancelled'|'error';frames:Frame[];setup?:Setup;timing?:Timing;fingerprint?:string;save?:string;measurement?:RunRecord['measurement'];error?:string;notice?:string;importing?:boolean;imported?:{pinned?:RunRecord}};
export const initialSession:Session={id:0,status:'ready',frames:[]};
export function completedRun(s:Session):RunRecord|undefined{
 return s.status==='paused'&&s.setup&&s.fingerprint&&s.save?{setup:s.setup,frames:s.frames,fingerprint:s.fingerprint,save:s.save,...(s.measurement?{measurement:s.measurement}:{})}:undefined;
}
export function receive(current:Session,message:Reply):Session{
 if(message.id!==current.id||current.status!=='running')return current;
 if(message.kind==='frame')return {...current,frames:[...current.frames,message.frame]};
 if(message.kind==='done')return {...current,...message.record,status:'paused',timing:message.timing,fingerprint:message.fingerprint,importing:false,imported:message.imported,notice:message.imported?'Imported experiment verified through the simulation restore boundary.':undefined};
 return {...current,status:'error',error:message.message};
}
/** Exactly one worker job. Import publishes only verified records, atomically. */
export class RunSession{
 private worker?:Worker;
 private state:Session=initialSession;
 private previous?:Session;
 constructor(private changed:(s:Session)=>void){}
 start(request:Setup=defaultSetup){this.launch({setup:freezeSetup(request)});}
 importExperiment(value:Experiment){this.launch({experiment:validateExperiment(value)});}
 private launch(request:{setup?:Setup;experiment?:Experiment}){
  const previous=this.previous??this.state;
  this.worker?.terminate();this.previous=request.experiment?previous:undefined;
  this.state={id:this.state.id+1,status:'running',frames:[],setup:request.setup??request.experiment!.current.setup,importing:!!request.experiment};this.changed(this.state);
  const id=this.state.id,start=performance.now();
  const fail=(message:string)=>{
   if(this.state.id!==id||this.state.status!=='running')return;
   this.state=this.previous?{...this.previous,id,error:'Import rejected: '+message,imported:undefined,notice:'The previous recorded run and pinned A are unchanged.'}:receive(this.state,{id,kind:'error',message});
   this.previous=undefined;this.changed(this.state);
  };
  try{
   const worker=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'});this.worker=worker;
   worker.onmessage=(event:MessageEvent<Reply>)=>{
    const message=event.data;if(message.id!==this.state.id||this.state.status!=='running')return;
    if(message.kind==='error'){fail(message.message);worker.terminate();return;}
    if(message.kind==='done'){const total=performance.now()-start;message.timing={...message.timing,startup:Math.max(0,total-message.timing.total),total};this.previous=undefined;}
    this.state=receive(this.state,message);this.changed(this.state);if(message.kind!=='frame')worker.terminate();
   };
   worker.onerror=event=>{fail(event.message||'The simulation worker stopped unexpectedly.');worker.terminate();};
   worker.postMessage({id,...request});
  }catch(error){fail(String(error));}
 }
 cancel(){
  if(this.state.status!=='running')return;
  this.worker?.terminate();
  this.state=this.previous?{...this.previous,id:this.state.id,imported:undefined,notice:'Import cancelled. The previous recorded run and pinned A are unchanged.'}:{...this.state,status:'cancelled'};
  this.previous=undefined;this.changed(this.state);
 }
 dispose(){this.worker?.terminate();}
}
