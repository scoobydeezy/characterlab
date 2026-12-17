import {vi} from 'vitest';
import {list,signed,text,unsigned} from '../../substrate/canonicalEncoding';
import * as sleep from '../../assembled/sleepControl';
import * as person from '../../assembled/personInference';
import * as affect from '../../campaign3/affectRetrieval';
import * as memory from './integratedMemory';
import * as H9 from './socialRecall';
import * as H7 from './habitRecall';
import * as E4 from './rewardRead';
import * as E6 from './cueStrength';
import * as layout from './minimumState';
import {minimum,version as mvc} from './minimum';
import {encodeArchive,decodeArchive,type Reduced} from './diversePacket';

export const version='characterlab/diverse/1',decoder='diverseDecoder/1';
type Gate=typeof sleep.readiness;
type Counters=Record<string,number>;
const full=sleep.readiness;

// R3 on valid operands. Full reports are compulsory here, so compute
// capacity only once, with an integer ties-even half for the report.
export const readiness:Gate=(v,d,load=d.loadEnabled?undefined:0)=>{
    if(v.length!==4||[...v,load].some(x=>x!==undefined&&(!Number.isInteger(x)||x<0||x>1000)))return full(v,d,load);
    if(load===undefined||v.some(x=>x===undefined))return {known:false,capacity:undefined,allowed:!d.enabled,quant:[]};
    const sum=v[0]!+v[1]!+v[2]!+Math.abs(v[3]!-500),k=1000-load-d.threshold;
    const allowed=!d.enabled||d.threshold===0||k>=0&&sum<=2*k+1-(k&1);
    const p=(sum>>1)+Number(sum%4===3);
    return {known:true,capacity:Math.max(0,1000-load-p),allowed,
        quant:[list([text('ties-even'),signed(sum),unsigned(2),signed(p)])]};
};

export function diverse(mode:typeof version,horizon:number){
    if(mode!==version)throw Error('R7 selection');
    let counts:Counters={};
    const hit=(k:string,n=1)=>{if(n)counts[k]=(counts[k]??0)+n;};
    const packets:ReturnType<typeof encodeArchive>['cost'][]=[];
    const {pack,expand}=layout;
    // Only the new packet reaches the next activation. Adapt the two
    // opaque transport types at the existing MVC2 boundary together.
    vi.spyOn(layout,'pack').mockImplementation(state=>{
        const original=pack(state);
        const x=encodeArchive(original.packet);
        packets.push(x.cost);
        return {packet:x.packet as ReturnType<typeof pack>['packet'],cost:{...original.cost,records:x.cost.after}};
    });
    vi.spyOn(layout,'expand').mockImplementation(packet=>{
        const x=decodeArchive(packet as Reduced);
        hit('decodes');hit('means',x.means);hit('visits',x.visits);hit('practices',x.practices);
        return expand(x.packet);
    });

    vi.spyOn(sleep,'readiness').mockImplementation((...args)=>{
        const r=readiness(...args);
        hit(r.known?'ready':'unknown');
        hit(r.allowed?'allowed':'blocked');
        return r;
    });
    // R4 use admitted 823 rows and reconstruct the exact cue report
    // from 821 on demand. Do not also allocate the H7 running summary.
    const drains:(()=>void)[]=[];
    vi.spyOn(H7,'install').mockImplementation(()=>{
        const rewards=E4.installRewardRead(),cues=E6.installCueStrength();
        hit('replacedH7');
        drains.push(()=>{
            for(const r of rewards()){hit('rewardReads');hit('samplesRead',r.samples);}
            for(const c of cues()){hit('cueReads');hit('cueVisits',c.visits);}
        });
        return ()=>[];
    });
    // R5 the completed appraisal is already owed to the report.
    // Do not replace it by a current one, or claim another saving.
    const gain=affect.affectRetrievalGain;
    vi.spyOn(affect,'affectRetrievalGain').mockImplementation((...args)=>{
        hit(!args[0]?'noCarry':args[0].status==='Known'?'knownCarry':'missingCarry');
        return gain(...args);
    });

    // R6 the existing H9 fold on the authorized holder already computes
    // attributed status. Reuse it only for the exact same history object.
    const bind=memory.bindMemory,infer=H9.infer,status=person.attributedStatus;
    type Rows=Parameters<typeof status>[0];
    let current:Rows|undefined,ticket:{rows:Rows;status:number}|undefined;
    vi.spyOn(H9,'infer').mockImplementation((m,cue)=>{
        if(current)ticket={rows:current,status:m.status};
        return infer(m,cue);
    });
    vi.spyOn(memory,'bindMemory').mockImplementation((model,record)=>{
        bind(model,record);
        if(!model.personInference?.rich)return;
        const estimate=vi.mocked(person.personEstimates);
        const selected=estimate.getMockImplementation()!;
        estimate.mockImplementation((rows,cue)=>{
            ticket=undefined;current=rows;
            try{return selected(rows,cue);}finally{current=undefined;}
        });
    });
    vi.spyOn(person,'attributedStatus').mockImplementation(rows=>{
        const saved=ticket;
        ticket=undefined;
        if(saved?.rows===rows){hit('statusHits');hit('avoidedVisits',rows.length);return saved.status;}
        hit('statusFull');return status(rows);
    });
    const adapter=minimum(mvc,horizon);
    return {...adapter,drain(){
        const base=adapter.drain();
        for(const drain of drains)drain();
        const extra={counts,packets:packets.splice(0)};
        counts={};ticket=undefined;
        return {...base,extra};
    }};
}
