// R21. A comparison bit is sufficient only inside the admitted
// actionRewardCandidates call. Never publish it as a measured strength.
import {vi} from 'vitest';
import * as habit from '../../assembled/habit';
import * as reward from '../../assembled/actionReward';
import {dataItems,dataKey as key} from '../../campaign2/canonicalData';
import {qValue,ZERO} from '../../campaign2/cognitiveMath';
import {ExactRational as Q} from '../../substrate/exactMath';
import {list,text,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {install as compose,version as combined} from './combinedIntent';

export const version='characterlab/habitAccess/1',decoder='habitAccessDecoder/1';
const half=Q.of(1n,2n);
const rows=(x:V)=>dataItems(x,'list');
type Input=Parameters<typeof habit.cueStrength>;
// Input belongs to the selected subject, already checked by habitJournal.
// No report, missing perception or other action may enter as a practice.
export function latest(history:readonly V[],cue:boolean){
    let visits=0;
    for(let i=history.length-1;i>=0;i--){
        const a=rows(history[i]);
        visits++;
        if(a[4]!==true||rows(a[3]).length!==1)throw Error('expected admitted practice');
        if(rows(a[3])[0]===cue)return {visits,open:a[5]===true};
    }
    return {visits,open:false};
}
type Read={at:number;path:string;visits:number;open?:boolean;length?:number;exact?:string;decoder?:string};

export function install(selection:typeof version,registry:Uint8Array,end:number){
    if(selection!==version)throw Error('R21 selection');
    const base=compose(combined,registry,end);
    const candidates=reward.actionRewardCandidates,log:Read[]=[];
    vi.spyOn(reward,'actionRewardCandidates').mockImplementation((...args)=>{
        const [,decl,,,,,cue,current,at,,general]=args;
        const call:Read={at:Number(at),path:'full',visits:0};
        log.push(call);
        if(!general||!decl.information||decl.actions.length!==1||current.practice||
            !cue||rows(rows(cue)[3]).length!==1)return candidates(...args);
        // Synchronous seam. Keep the selected R7 reader for all other
        // callers and for the mandatory decoder after option formation.
        const exact=vi.isMockFunction(habit.cueStrength)?
            vi.mocked(habit.cueStrength).getMockImplementation()!:habit.cueStrength;
        const hook=vi.spyOn(habit,'cueStrength');
        let captured:Input|undefined;
        hook.mockImplementation((...input)=>{
            if(captured)throw Error('extra strength consumer');
            const [history,c,law,,numeric]=input;
            if(law!==1||numeric!=='informed'||history.length>16)return exact(...input);
            captured=input;
            const {visits,open}=latest(history,c);
            Object.assign(call,{path:version,visits,open,length:history.length});
            return open?half:ZERO;
        });
        try{
            const result=candidates(...args);
            if(!captured)return result;
            const h=exact(...captured);
            if((h.compare(half)>=0)!==call.open)throw Error('R21 access mismatch');
            const report=[...rows(result.report)],items=rows(report[4]),row=[...rows(items[0])];
            if(items.length!==1||key(report[0])!==key(text('assembled-action-reward/candidates'))||
                key(row[0])!==key(decl.actions[0])||key(row[3])!==key(qValue(call.open?half:ZERO)))
                throw Error('R21 unexpected report');
            call.exact=h.numerator+'/'+h.denominator;
            call.decoder=decoder;
            row[3]=qValue(h);
            report[4]=list([list(row)]);
            return {...result,report:list(report)};
        }finally{hook.mockImplementation(exact);}
    });
    return {...base,drain(){return {...base.drain(),access:log.splice(0)};}};
}
