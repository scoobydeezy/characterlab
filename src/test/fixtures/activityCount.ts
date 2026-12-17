// R10. Reconstruct the private view only from a goal's authorized lifecycle,
// target, and its received success history. The world is a separate comparator.
import {expect} from 'vitest';
// @ts-expect-error Native evidence IO.
import {readFileSync} from 'node:fs';
// @ts-expect-error Native evidence IO.
import {inflateSync} from 'node:zlib';
// @ts-expect-error Native evidence IO.
import {Buffer} from 'node:buffer';
import {decodeCognitive as decode,receivingRecord as rec} from '../../assembled/codecs';
import {COUNT,countPath,countProgress,countStatus,countWorld} from '../../assembled/countedGoal';
import {restoreAuthoritativeState} from '../../substrate/state';
import {dataItems,dataField as f,dataKey as key,dataText,dataUnsigned as uint} from '../../campaign2/canonicalData';
import {type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {hash,digest} from './researchReceipt';

const rows=(v:V)=>dataItems(v,'list');
export const countedSource=(n:number)=>'docs/planning/ASSEMBLED_CHARACTER_M'+n+'_EVIDENCE.json';
function unpack(x:{hash:string;bytes:number;deflate:string}){
    const bytes=new Uint8Array(inflateSync(Buffer.from(x.deflate,'base64')));
    expect([hash(bytes),bytes.length]).toEqual([x.hash,x.bytes]);
    return decode(bytes);
}
type Goal={status:string;progress:number;physical:number};
type Tick={at:number;before:Goal[];after:Goal[];receipts:{task:number;success:boolean}[]};
type Credit={id:string;at:number};
const states=['Absent','Open','Fulfilled','DeadlineMissed','Cancelled'];
function view(status:string,target:number,credits:Credit[]){
    if(status==='Absent')return null;
    return {status,received:credits.length,remaining:status==='Open'?target-credits.length:null};
}
const groups=[
    [527,['main','shortWeak','missingReceipt','hiddenBlocked','cancelLong']],
    [528,['trueReceipt','falseReceipt','deniedAdoption','blockedLong']]
] as const;

export function counted(){
    return groups.flatMap(([n,names])=>{
        const archive=JSON.parse(readFileSync(countedSource(n),'utf8'));
        return names.map(name=>{
            const arm=archive['HorizonRelative/'+name];
            const save=rec(unpack(arm.save),132n),out=rows(f(save,12n));
            const declaration=rows(rows(unpack(arm.registry))[62]);
            expect(dataText(declaration[0])).toBe(COUNT);
            const bindings=rows(declaration[1]).map(v=>{
                const b=rows(v);
                return {task:b[0],target:Number(uint(b[2]))};
            });
            expect(bindings.map(b=>b.target)).toEqual([1,3]);
            const reports=out.filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&
                typeof v.items[0]==='object'&&v.items[0].kind==='text'&&v.items[0].value===COUNT+'/observation').map(rows);
            const ticks=arm.ticks as Tick[];
            expect(reports.map(p=>Number(uint(p[1])))).toEqual([1,2,3,4,5,6,7,8]);
            expect(ticks).toHaveLength(8);
            function project(split:boolean){
                let journal:Credit[][]=[[],[]];
                const privateRows=ticks.map((t,i)=>{
                    expect(t.at).toBe(i+1);
                    if(split&&t.at===4)journal=JSON.parse(JSON.stringify(journal));
                    const delivered=rows(reports[i][2]).map(v=>{
                        const [task,id,at,ok]=rows(v),j=bindings.findIndex(b=>key(b.task)===key(task));
                        if(j<0||Number(uint(at))!==t.at)throw Error('Unbound receipt');
                        if(ok===true&&t.before[j].status==='Open'){
                            if(journal[j].some(x=>x.id===key(id)||x.at>=t.at))throw Error('Duplicate support');
                            journal[j].push({id:key(id),at:t.at});
                        }
                        return {task:j,success:ok===true};
                    });
                    expect(delivered).toEqual(t.receipts);
                    return t.after.map((g,j)=>{
                        const decoded=view(g.status,bindings[j].target,journal[j]);
                        expect(decoded?.received??0).toBe(g.progress);
                        if(g.status==='Fulfilled')expect(decoded!.received).toBe(bindings[j].target);
                        return decoded;
                    });
                });
                return {journal,privateRows};
            }
            const a=project(false);
            expect(project(true)).toEqual(a);
            const terminal=restoreAuthoritativeState(f(save,5n));
            const end=bindings.map(({task},j)=>{
                const row=terminal.read(countStatus(task)).value;
                const status=row?states[Number(uint(f(rec(row,372n),1n)))]:'Absent';
                const full=countProgress(terminal.read(countPath(task)).value);
                expect(full.receipts.map(v=>({id:key(rows(v)[0]),at:Number(uint(rows(v)[1]))}))).toEqual(a.journal[j]);
                const physical=Number(countWorld(terminal.read(countPath(task,true)).value).count);
                expect({status,physical,progress:Number(full.count)}).toEqual(ticks[7].after[j]);
                return {status,physical,known:a.journal[j].length};
            });
            return {name,source:arm.save.hash as string,end,known:digest(a.privateRows),
                views:a.privateRows,credits:a.journal.map(xs=>xs.length),
                nonempty:a.privateRows.flat().filter(x=>x&&x.received>0).length,
                accesses:ticks.map(t=>t.receipts.length)};
        });
    });
}
