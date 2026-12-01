/** M359: original live agency capture with accepted current schema reader. */
import {expect} from 'vitest';
import {outputs,rec} from './assembledAgencyReceiving';
import {decode,items,key,list,text,u,q,f,uint,sid,signedValue,type Run} from './assembledStakeholderKnowledge';
import {dataText as txt} from '../../campaign2/canonicalData';
import {SHARED_AFFECT_APPRAISAL} from '../../assembled/reappraisal';
export function capture(run:Run){
 const d=outputs(run.snapshot().outputs,409n).find(v=>signedValue(f(v,2n))===10n)!;expect(d).toBeDefined();
 const status=rec(f(d,4n),419n);expect(uint(f(status,1n))).toBe(3n);
 const context=rec(f(d,3n),408n),raw=rec(f(context,2n),403n),data=rec(f(status,2n),420n),ns=items(f(context,3n),'list').map(v=>rec(v,407n));
 expect(ns).toHaveLength(2);
 const os=items(decode(run.snapshot().outputs),'list'),traces=outputs(run.snapshot().trace,160n);
 const appraisal=os.filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items[0]&&key(v.items[0])===key(text(SHARED_AFFECT_APPRAISAL))).map(v=>items(v,'list')).find(v=>uint(v[1])===10n);
 expect(appraisal).toBeDefined();expect(txt(appraisal![5])).toBe('Known');
 const received=traces.filter(t=>key(f(t,5n))===key(sid(1036,'seam/assembled-reason-sources'))&&signedValue(f(rec(f(t,4n),130n),2n))===10n);expect(received).toHaveLength(1);const receiving=received[0],beforeNeed=rec(f(receiving,13n),403n);
 // Current need0.1 adds an empty field7 after receipt reasons; preserve all six earlier fields.
 expect(beforeNeed.schema.schemaVersion).toBe(3n);expect(raw.schema.schemaVersion).toBe(4n);
 expect([...beforeNeed.fields.keys()]).toEqual([1n,2n,3n,4n,5n,6n]);expect([...raw.fields.keys()]).toEqual([1n,2n,3n,4n,5n,6n,7n]);
 for(const [k,v] of beforeNeed.fields)expect(f(raw,k)).toEqual(v);expect(f(raw,7n)).toEqual(list([]));
 const producer=traces.filter(t=>key(f(t,4n))===key(f(receiving,4n))&&key(f(t,13n))===key(raw));expect(producer).toHaveLength(1);
 const input=items(f(receiving,12n),'list'),prior=rec(input[0],403n);
 expect(items(input[2],'list')[0]).toEqual(text('assembled-priority-motive/0.1'));
 const before=items(f(prior,3n),'set').map(v=>rec(v,402n));
 for(const v of items(f(raw,3n),'set')){const s=rec(v,402n),old=before.find(x=>key(f(x,1n))===key(f(s,1n)));expect(old).toBeDefined();expect(f(s,2n)).toEqual(f(old!,2n));if(uint(f(rec(f(s,1n),401n),3n))!==1n)expect(s).toEqual(old);}
 for(const n of ns){expect(n.schema.schemaVersion).toBe(3n);expect(f(n,4n)).toEqual(u(4));expect(f(rec(f(n,2n),406n),1n)).toEqual(q(3,8));expect(uint(f(n,10n))).toBe(0n);}
 const intent=outputs(run.snapshot().outputs,425n).find(v=>key(f(v,2n))===key(d))!;
 const expression=outputs(run.snapshot().outputs,426n).find(v=>key(f(v,2n))===key(intent))!;
 expect(intent).toBeDefined();expect(expression).toBeDefined();
 const execution=outputs(run.snapshot().outputs,433n).find(o=>{const attempt=rec(f(o,2n),432n),plan=rec(f(attempt,2n),431n);return key(f(plan,2n))===key(intent);});
 expect(execution,'actual decision->intent->execution').toBeDefined();
 const trace=traces.find(t=>key(f(t,13n))===key(d))!;expect(trace).toBeDefined();
 const ds=items(f(data,9n),'list').map(v=>rec(v,422n));
 for(const roll of ds){expect(items(f(roll,9n),'list')).toHaveLength(0);expect(f(roll,10n)).toEqual(f(roll,3n));}
 const transcript=ds.map(v=>f(v,5n)),tie=rec(f(data,10n),423n);if(uint(f(tie,1n))===2n)transcript.push(f(tie,3n));
 expect(items(f(trace,14n),'list')).toEqual(transcript);
 return {d,context,raw,data,ns,ds,intent,expression,execution,appraisal,transcript,receiving};
}
