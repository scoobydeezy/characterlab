import {expect} from 'vitest';
import {type createCharacterRun} from '../../assembled/character';
import {receivingRecord as rec,decodeCognitive as decode} from '../../assembled/codecs';
import {PERFORMANCE_OBS} from '../../assembled/performance';
import {STRATEGY_EVAL} from '../../assembled/strategy';
import {ACTION_BODY} from '../../assembled/actionBody';
import {dataField as f,dataItems,dataKey as key,dataUnsigned as u,dataText,dataIdentity} from '../../campaign2/canonicalData';
import {canonicalEncode as enc,text,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {hash} from './researchReceipt';
const rows=(v:V)=>dataItems(v,'list');
type Run=Awaited<ReturnType<typeof createCharacterRun>>;
const is=(v:V,n:bigint)=>typeof v==='object'&&v.kind==='record'&&v.schema.typeId===n;
const short=(action:V)=>dataText(dataIdentity(action).payload).replace('definition/protocol-contact-','');
export function extract(run:Run,offset:number,taskA:V){
    const s=run.snapshot(),at=Number(s.clock),os=rows(decode(s.outputs)),out=os.slice(offset);
    const reports=(tag:string)=>out.filter(v=>typeof v==='object'&&v.kind==='list'&&v.items.length&&
        key(v.items[0])===key(text(tag))).map(rows);
    const facts={at,total:os.length,state:hash(s.state),outputs:hash(s.outputs),trace:hash(s.trace),
        history:hash(run.decisionHistory()),player:hash(run.decisionPresentation()),save:hash(run.save())};
    const decision=out.find(v=>is(v,409n));
    if(!decision)return {...facts,choice:null};
    const data=rec(f(rec(f(rec(decision,409n),4n),419n),2n),420n);
    const selected=f(rec(f(data,1n),395n),2n);
    const world=rec(out.find(v=>is(v,433n))!,433n);
    const plan=rec(f(rec(f(world,2n),432n),2n),431n);
    const intent=rec(f(plan,2n),425n);
    expect(key(f(intent,2n))).toBe(key(decision));
    const expr=out.find(v=>is(v,426n))!;
    expect(key(f(rec(expr,426n),2n))).toBe(key(intent));
    const body=reports(ACTION_BODY).find(x=>key(x[1])===key(f(world,1n)))!;
    expect(key(body[3])).toBe(key(selected));
    const obs=reports(PERFORMANCE_OBS).find(x=>key(x[3])===key(taskA));
    if(obs)expect(key(obs[5])).toBe(key(selected));
    const evals=reports(STRATEGY_EVAL);
    const task=rows(evals[0][3]).map(rows).find(x=>key(x[0])===key(taskA))!;
    const audit=rows(task[3]);
    return {...facts,choice:{route:Number(u(task[1])),count:Number(u(audit[5])),switched:audit[6]===true,
        action:short(selected),mode:Number(u(f(data,8n))),rolls:rows(f(data,9n)).length,
        expression:hash(enc(expr)),body:dataText(body[5]),heard:obs?obs[6]===true:null}};
}
