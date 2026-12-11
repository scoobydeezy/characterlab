import {validateBatch,type BatchCase,type BatchRow,type BatchReply} from './batch';
export type BatchState={id:number;status:'ready'|'running'|'complete'|'cancelled'|'error';plan:BatchCase[];rows:BatchRow[];error?:string};
export const initialBatch:BatchState={id:0,status:'ready',plan:[],rows:[]};
export class BatchSession{
 private state:BatchState=initialBatch;private worker?:Worker;private timer?:ReturnType<typeof setTimeout>;
 constructor(private changed:(state:BatchState)=>void){}
 start(cases:readonly BatchCase[]){
  const plan=validateBatch(cases);this.dispose();this.state={id:this.state.id+1,status:'running',plan,rows:[]};this.changed(this.state);const id=this.state.id;
  const fail=(error:string)=>{if(this.state.id!==id||this.state.status!=='running')return;this.stop('error',error);};
  try{const w=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'});this.worker=w;
   w.onmessage=(e:MessageEvent<BatchReply>)=>{const m=e.data;if(m.id!==this.state.id||this.state.status!=='running')return;
    if(m.kind==='error'){fail(m.message);return;}
    if(m.kind==='batch-row'){if(m.row.index!==this.state.rows.length){fail('Out-of-order result rejected.');return;}this.state={...this.state,rows:[...this.state.rows,m.row]};this.changed(this.state);}
    else if(m.kind==='batch-done'){if(this.state.rows.length!==this.state.plan.length)fail('The queue ended before all results were recorded.');else this.stop('complete');}
   };w.onerror=e=>fail(e.message||'The comparison worker stopped.');
   this.timer=setTimeout(()=>fail('Stopped at the ten-minute queue limit. Completed results are retained.'),600000);w.postMessage({id,batch:plan});
  }catch(e){fail(String(e));}
 }
 private stop(status:BatchState['status'],error?:string){this.dispose();this.state={...this.state,status,error};this.changed(this.state);}
 cancel(){if(this.state.status==='running')this.stop('cancelled');}
 dispose(){this.worker?.terminate();clearTimeout(this.timer);}
}
