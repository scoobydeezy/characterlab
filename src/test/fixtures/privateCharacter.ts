import {vi} from 'vitest';
import {dataItems,dataUnsigned as uint,dataKey as key} from '../../campaign2/canonicalData';
import {list,type CanonicalValue as V} from '../../substrate/canonicalEncoding';
import {ExactRational as Q} from '../../substrate/exactMath';
import * as strategy from '../../assembled/strategy';
import * as rel from '../../assembled/relationship';
import * as bond from '../../assembled/attachment';
import * as exec from '../../assembled/relationshipExecution';
import * as e8 from './relationshipRead';
import * as memory from './integratedMemory';
import * as layout from './minimumState';
import {install as base,version as prior} from './combinedIntent';
import {sparse} from './sparseSocial';
import type {Codebook} from './privatePacket';
import type {Reduced} from './diversePacket';

export const version='characterlab/privateCharacter/1',decoder='privateCharacterDecoder/1';
const xs=(v:V)=>dataItems(v,'list');
type Choice=ReturnType<typeof strategy.chooseStrategy>;
type Task={refs:(number|undefined)[];until?:bigint;answer?:Choice};
type Hit=(k:string,n?:number)=>void;
// One cursor and a record per touched task, using offsets into the
// immutable journal. Invalidation on branch change is by construction
// (new run, new cursor). No prior journal retained.
function route(hit:Hit){
    const tasks=new Map<string,Task>(),full=strategy.chooseStrategy;
    let offset=0,clock=0n;
    const get=(id:V)=>{
        const k=key(id);
        if(!tasks.has(k))tasks.set(k,{refs:[]});
        return tasks.get(k)!;
    };
    const choose:typeof full=(id,prior,at,rows)=>{
        if(rows.length<offset||at<clock){tasks.clear();offset=0;hit('rewind');}
        clock=at;
        hit('requests');hit('fullRows',rows.length*2);
        for(;offset<rows.length;offset++){
            const x=xs(rows[offset]),t=get(x[3]),r=Number(uint(x[4])),old=t.refs[r];
            hit('received');
            if(old!==undefined){
                hit('issuedChecks');
                if(uint(xs(rows[old])[7])>=uint(x[7]))continue;
            }
            t.refs[r]=offset;t.answer=undefined;
        }
        const t=get(id);
        if(t.answer&&t.answer.selected===prior&&(t.until===undefined||at<=t.until)){
            hit('held');return t.answer;
        }
        hit('refresh');
        const latest=t.refs.flatMap(n=>n===undefined?[]:[rows[n]]);
        hit('refreshRows',latest.length*2);
        t.until=undefined;
        for(const v of latest){
            const end=uint(xs(v)[8]);
            hit('expiryChecks');
            if(end>=at&&(t.until===undefined||end<t.until))t.until=end;
        }
        return t.answer=full(id,prior,at,latest);
    };
    return {choose,cost(){
        let answers=0,refs=0;
        for(const t of tasks.values()){
            if(t.answer)answers++;
            refs+=t.refs.filter(x=>x!==undefined).length;
        }
        return {tasks:tasks.size,refs,answers,cursor:Number(tasks.size>0)};
    }};
}

// Preserve E8 grouping within a binding. A fresh group begins with
// attachment, or dimensions if no attachment mechanism is configured.
function installSocial(hit:Hit){
    const {createRelationshipExecution}=exec;
    const {relationshipDimensions,relationshipIncidents,relationshipValence}=rel;
    const {attachmentFold,lossFold}=bond;
    type Inputs=Parameters<typeof relationshipDimensions>;
    let active=false,group:Inputs|undefined,empty:ReturnType<typeof sparse>['value']|undefined;
    let incidents:ReturnType<typeof relationshipIncidents>|undefined;
    let valence:ReturnType<typeof relationshipValence>|undefined;
    const reset=()=>{group=undefined;empty=undefined;incidents=undefined;valence=undefined;};
    vi.spyOn(exec,'createRelationshipExecution').mockImplementation((...args)=>{
        const original=createRelationshipExecution(...args);
        return {...original,raw(...input){
            if(active)throw Error('nested social appraisal');
            active=true;
            try{return original.raw(...input);}finally{reset();active=false;}
        }};
    });
    vi.spyOn(bond,'attachmentFold').mockImplementation((rows,cue)=>{
        if(!active)return attachmentFold(rows,cue);
        reset();
        if(rows.length)return attachmentFold(rows,cue);
        empty=sparse([],[],cue).value;
        hit('emptyBond');
        return empty.attachment;
    });
    vi.spyOn(bond,'lossFold').mockImplementation((a,person)=>{
        if(active&&empty&&a===empty.attachment&&!person.length){hit('emptyLoss');return empty.loss;}
        return lossFold(a,person);
    });
    vi.spyOn(rel,'relationshipDimensions').mockImplementation((...args)=>{
        if(!active)return relationshipDimensions(...args);
        if(group)reset();
        group=args;
        if(!args[0].length&&!args[1].length){
            empty??=sparse([],[],args[2]).value;
            hit(args[2]?'cue':'blank');
            return empty.dimensions;
        }
        empty=undefined;hit('rich');
        return relationshipDimensions(...args);
    });
    vi.spyOn(rel,'relationshipIncidents').mockImplementation((...args)=>{
        if(!group||!e8.sameInputs(group,args))return relationshipIncidents(...args);
        if(incidents)hit('incidentReuse');
        else hit(empty?'emptyIncident':'incidentFold');
        return incidents??=empty?.incident??relationshipIncidents(...args);
    });
    vi.spyOn(rel,'relationshipValence').mockImplementation(rows=>{
        if(!group||!e8.sameInputs(group,[rows,group[1],group[2]]))return relationshipValence(rows);
        if(valence)hit('valenceReuse');
        else hit(empty?'emptyValence':'valenceFold');
        return valence??=empty?.valence??relationshipValence(rows);
    });
    return ()=>[];
}

export function install(mode:typeof version,book:Codebook,registry:Uint8Array,horizon:number){
    if(mode!==version)throw Error('R32 selection');
    let counts:Record<string,number>={};
    const hit:Hit=(k,n=1)=>{counts[k]=(counts[k]??0)+n;};
    const cases:ReturnType<Codebook['pack']>['cost'][]=[];
    const r=route(hit);
    let rate=Q.of(1n,4n);
    vi.spyOn(e8,'installRelationshipRead').mockImplementation(()=>installSocial(hit));
    const adapter=base(prior,registry,horizon);
    const bind=vi.mocked(memory.bindMemory),original=bind.getMockImplementation()!;
    bind.mockImplementation((model,record)=>{
        rate=model.learning?.formationRate??Q.of(1n,4n);
        return original(model,record);
    });
    const plan=vi.mocked(strategy.chooseStrategy);
    plan.mockImplementation(r.choose);
    const pack=vi.mocked(layout.pack),expand=vi.mocked(layout.expand);
    const before=pack.getMockImplementation()!,after=expand.getMockImplementation()!;
    pack.mockImplementation(state=>{
        const x=before(state),p=book.pack(x.packet as Reduced,rate);
        cases.push(p.cost);
        return {packet:p.packet as typeof x.packet,cost:{...x.cost,records:p.cost.after}};
    });
    expand.mockImplementation(packet=>{
        hit('expansions');
        for(const w of packet as Parameters<Codebook['expand']>[0])if('kind' in w){
            if(w.kind==='standing')hit('formationSteps',w.facts.length);
            if(w.kind==='union')hit('encounterSteps',w.events.length);
            if(w.kind==='goals'||w.kind==='seeds')hit('restoredSlots',w.positions.length);
        }
        return after(book.expand(packet as Parameters<Codebook['expand']>[0],rate) as layout.Packet);
    });
    return {...adapter,drain(){
        const d=adapter.drain(),work=counts;
        counts={};
        return {...d,private:{work,packets:cases.splice(0),route:r.cost()}};
    }};
}
