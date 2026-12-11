import data from './breadth.json';
import type {BreadthResult} from './breadthTypes';
export type BreadthMessage={id:number;kind:'start'|'progress'|'row'|'done'|'error';caseId?:string;arm?:number;at?:number;result?:BreadthResult;error?:string};
export type BreadthState={id:number;status:'ready'|'running'|'complete'|'cancelled'|'error';ids:string[];rows:BreadthResult[];active?:{caseId:string;arm:number;at:number};error?:string};
export const initialBreadth:BreadthState={id:0,status:'ready',ids:[],rows:[]};
export class BreadthSession{
 private state:BreadthState=initialBreadth;private worker?:Worker;private queueTimer?:ReturnType<typeof setTimeout>;private armTimer?:ReturnType<typeof setTimeout>;
 constructor(private changed:(s:BreadthState)=>void){}
 start(ids:string[]){
  if(!ids.length||ids.length>15||new Set(ids).size!==ids.length||ids.some(id=>!data.cases.some(c=>c.id===id)))throw Error('Select one or all fixed comparisons.');
  this.dispose();this.state={id:this.state.id+1,status:'running',ids:[...ids],rows:[]};this.changed(this.state);const id=this.state.id;
  const fail=(error:string)=>{if(this.state.id===id&&this.state.status==='running')this.stop('error',error);};
  try{const w=new Worker(new URL('./breadthWorker.ts',import.meta.url),{type:'module'});this.worker=w;
   w.onmessage=(e:MessageEvent<BreadthMessage>)=>{const m=e.data;if(w!==this.worker||m.id!==this.state.id||this.state.status!=='running')return;
    const caseId=this.state.ids[Math.floor(this.state.rows.length/2)],arm=this.state.rows.length%2;
    if(m.kind==='error'){fail(m.error??'Simulation stopped.');return;}
    if(m.kind==='start'||m.kind==='progress'){
     if(!caseId||m.caseId!==caseId||m.arm!==arm){fail('Out-of-order progress rejected.');return;}
     this.state={...this.state,active:{caseId,arm,at:m.at??0}};
     if(m.kind==='start'){clearTimeout(this.armTimer);this.armTimer=setTimeout(()=>fail('Stopped at the ten-minute arm limit. Completed results retained.'),600000);}this.changed(this.state);
    }else if(m.kind==='row'){
     const r=m.result;if(!caseId||!r||r.caseId!==caseId||r.arm!==arm||!Array.isArray(r.checkpoints)||r.checkpoints.at(-1)?.at!==data.cases.find(c=>c.id===caseId)!.endpoint){fail('Out-of-order or incomplete result rejected.');return;}
     clearTimeout(this.armTimer);this.state={...this.state,rows:[...this.state.rows,r]};this.changed(this.state);
    }else if(m.kind==='done'){if(this.state.rows.length!==this.state.ids.length*2)fail('Queue ended before all arms completed.');else this.stop('complete');}
   };w.onerror=e=>fail(e.message||'Comparison worker stopped.');
   this.queueTimer=setTimeout(()=>fail('Stopped at the thirty-minute suite limit. Completed results retained.'),1800000);w.postMessage({id,ids:[...ids]});
  }catch(e){fail(String(e));}
 }
 private stop(status:BreadthState['status'],error?:string){this.dispose();this.state={...this.state,status,error};this.changed(this.state);}
 cancel(){if(this.state.status==='running')this.stop('cancelled');}
 dispose(){this.worker?.terminate();this.worker=undefined;clearTimeout(this.queueTimer);clearTimeout(this.armTimer);}
}
