import type {Frame} from './view';
import {defaultSetup,freezeSetup,type Setup} from './setup';
export type Timing={startup:number;prepare:number;settle:number;project:number;total:number};
export type Reply={id:number;kind:'frame';frame:Frame}|{id:number;kind:'done';timing:Timing;fingerprint:string}|{id:number;kind:'error';message:string};
export type Session={id:number;status:'ready'|'running'|'paused'|'cancelled'|'error';frames:Frame[];setup?:Setup;timing?:Timing;fingerprint?:string;error?:string};
export const initialSession:Session={id:0,status:'ready',frames:[]};
export function receive(current:Session,message:Reply):Session{
 if(message.id!==current.id||current.status!=='running')return current;
 if(message.kind==='frame')return {...current,frames:[...current.frames,message.frame]};
 if(message.kind==='done')return {...current,status:'paused',timing:message.timing,fingerprint:message.fingerprint};
 return {...current,status:'error',error:message.message};
}
/** Exactly one worker at a time. Termination also interrupts synchronous settling. */
export class RunSession{
 private worker?:Worker;
 private state:Session=initialSession;
 constructor(private changed:(s:Session)=>void){}
 start(request:Setup=defaultSetup){
  const setup=freezeSetup(request);
  this.worker?.terminate();this.state={id:this.state.id+1,status:'running',frames:[],setup};this.changed(this.state);
  const id=this.state.id,start=performance.now();
  try{
   const worker=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'});this.worker=worker;
   worker.onmessage=(event:MessageEvent<Reply>)=>{const message=event.data;
    if(message.kind==='done'){const total=performance.now()-start;message.timing={...message.timing,startup:Math.max(0,total-message.timing.total),total};}
    this.state=receive(this.state,message);this.changed(this.state);if(event.data.id===id&&event.data.kind!=='frame')worker.terminate();};
   worker.onerror=(event)=>{this.state=receive(this.state,{id,kind:'error',message:event.message||'The simulation worker stopped unexpectedly.'});this.changed(this.state);worker.terminate();};
   worker.postMessage({id,setup});
  }catch(error){this.state=receive(this.state,{id,kind:'error',message:String(error)});this.changed(this.state);}
 }
 cancel(){if(this.state.status!=='running')return;this.worker?.terminate();this.state={...this.state,status:'cancelled'};this.changed(this.state);}
 dispose(){this.worker?.terminate();}
}
