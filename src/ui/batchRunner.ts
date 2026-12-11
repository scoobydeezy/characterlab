import {recordRun} from './execution';
import {validateBatch,type BatchCase,type BatchRow} from './batch';
import type {RunRecord} from './archive';
/** Await each complete run. No concurrent engines or adaptive retries. */
export async function runBatch(cases:readonly BatchCase[],emit:(row:BatchRow)=>void,execute:(c:BatchCase)=>Promise<RunRecord>=async c=>(await recordRun(c.setup,undefined,c.options)).record){
 const plan=validateBatch(cases);
 for(let index=0;index<plan.length;index++){const record=await execute(plan[index]);emit({index,record});}
}
