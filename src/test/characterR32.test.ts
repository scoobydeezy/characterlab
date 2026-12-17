import {it,expect,vi} from 'vitest';
import {receipt,hash,read,digest} from './fixtures/researchReceipt';
import {install,version,decoder} from './fixtures/privateCharacter';
import {dictionary,type Codebook} from './fixtures/privatePacket';
import {loadBreadthArm,manifestHash,readBreadthManifest} from '../ui/breadthRunner';
import manifest from '../ui/breadth.json';
import baseline from '../ui/breadthBaseline.json';
import {characterModelIdentity,prepareCharacterModel,createCharacterRun,restorePreparedCharacterRun} from '../assembled/character';
import {restoreAuthoritativeState} from '../substrate/state';
import {decodeCognitive} from '../assembled/codecs';
import {appendFormation,formationPath} from '../assembled/formation';
import {personPath,SOCIAL} from '../assembled/social';
import {relationshipPath,REL} from '../assembled/relationship';
import {list,text,signed,typedIdentifier as id,unsigned as u} from '../substrate/canonicalEncoding';
import {ExactRational as Q} from '../substrate/exactMath';
import {traceCosts} from './fixtures/reductionObservation';

const files=['characterR32.test','fixtures/privatePacket','fixtures/privateCharacter','fixtures/sparseSocial',
    'fixtures/combinedIntent','fixtures/diversePacket','fixtures/minimumState','fixtures/minimumSchedule',
    'fixtures/diverse','fixtures/integrated'].map(n=>'src/test/'+n+'.ts');
const split=8,m=readBreadthManifest(manifest),prior=read('R18'),controls=read('CONTROLS');
type Job={id:string;arm:number;mode:string};
const jobs:Job[]=prior.data.runs.map(({id,arm,mode}:Job)=>({id,arm,mode}));
const match=(j:Job)=>(a:Job)=>j.id===a.id&&j.arm===a.arm;
const reference=(j:Job)=>baseline.results.find(r=>r.caseId===j.id&&r.arm===j.arm)!;
type Drain=ReturnType<ReturnType<typeof install>['drain']>;
type Point={hashes:typeof baseline.results[number]['checkpoints'][number];full:number;active:number;carried:number;
    events:number;dispatches:number;private:Drain['private'];work:Drain['work'];readers:Drain['readers'];
    calendar:Drain['steps'][number]['calendar'];history:Omit<ReturnType<typeof install>['journal']['costs'][number],'block'>;
    opportunities:number;draws:number;added:number;removed:number};
type Run=Job&{model:string;run:string;initial:string;inputs:string;seed:string;save:string;presentation:string;
    points:Point[];setup?:Drain['private'];end?:Drain['private'];draws:number;done:boolean};
const data={version,decoder,prior:prior.digest,manifest:baseline.manifest,split,slots:{seeds:0,goals:0},
    runs:[] as Run[]};
function probes(book:Codebook){
    const a=text('holder'),b=text('target'),h=[id(1115,u(2)),a,b,signed(1)],rate=Q.of(1n,8n);
    const own={path:relationshipPath(a,b),value:list([text(REL),list([list([...h,true,true,u(1)])])])};
    const person={path:personPath(a,b),value:list([text(SOCIAL),list([list([...h,u(1),u(1),list([true]),list([])])])])};
    const standing={path:formationPath(a),value:appendFormation(undefined,id(1138,u(1)),1n,Q.of(1n),3,100n,rate).value};
    for(const rows of [[own,standing,person],[person,own],[standing,person],[own]]){
        const p=book.pack(rows,rate);
        expect(book.expand(structuredClone(p.packet),rate)).toEqual(rows);
        expect(p.cost.pairs).toBe(Number(rows.includes(own)&&rows.includes(person)));
        expect(p.cost.standing).toBe(Number(rows.includes(standing)));
    }
    expect(book.pack([standing],Q.of(1n,4n)).cost.standing).toBe(0);
}
function verify(t:Run,i:number,all:Run[]){
    const j=jobs[i],r=prior.data.runs[i],ref=reference(j);
    expect([t.id,t.arm,t.mode,t.model,t.run,t.initial,t.inputs,t.seed,t.save,t.presentation,t.draws])
        .toEqual([j.id,j.arm,j.mode,ref.model,ref.run,r.initial,r.inputs,r.seed,ref.save,r.presentation,r.draws]);
    expect(t.points.map(p=>p.hashes)).toEqual(ref.checkpoints.filter(p=>j.mode!=='restore'||p.at>split));
    for(const [k,p] of t.points.entries()){
        const old=r.points[k],q=p.private.packets.at(-1)!;
        expect([p.events,p.dispatches,p.active,q.before]).toEqual([old.events,old.dispatches,q.after,old.active]);
        expect(p.active).toBe(q.before-q.goals-q.seeds+q.masks-q.pairs);
        expect(p.carried).toBe(p.active+p.private.route.tasks+p.private.route.cursor);
        if(j.mode!=='primary'){
            const a=all.find(match(j))!.points.find(v=>v.hashes.at===p.hashes.at)!;
            expect([p.full,p.active,p.carried,p.private.route,p.private.packets,p.dispatches,p.calendar])
                .toEqual([a.full,a.active,a.carried,a.private.route,a.private.packets,a.dispatches,a.calendar]);
        }
    }
}
async function collect(){
    expect(await manifestHash(m)).toBe(baseline.manifest);
    const seeds=[];
    for(const c of m.cases)for(const arm of [0,1]){
        const {input}=await loadBreadthArm(m,c,arm);
        seeds.push(...restoreAuthoritativeState(decodeCognitive(input.initialState)).entries());
    }
    const book=dictionary(seeds);
    data.slots=book.slots;
    expect(book.slots).toEqual({seeds:8,goals:6});
    probes(book);
    let save:Uint8Array|undefined;
    for(const [i,j] of jobs.entries()){
        const c=m.cases.find(x=>x.id===j.id)!,base=reference(j),r=prior.data.runs[i],original=controls.arms.find(match(j));
        const {source,input}=await loadBreadthArm(m,c,j.arm);
        const model=await prepareCharacterModel(source);
        const t:Run={...j,model:hash(characterModelIdentity(model)),run:'',initial:hash(input.initialState),
            inputs:hash(input.orderedInputs),seed:hash(input.runSeed),points:[],save:'',presentation:'',draws:0,done:false};
        data.runs.push(t);
        expect([source.rulesVersion,t.model,t.initial,t.inputs,t.seed]).toEqual([
            'rules/assembled-character/0.186-candidate',base.model,r.initial,r.inputs,r.seed]);
        try{
            const a=install(version,book,source.registry,c.endpoint);
            if(j.mode==='restore'&&!save)throw Error('no split');
            const actor=save?await restorePreparedCharacterRun(model,{initialState:input.initialState,orderedInputs:input.orderedInputs,save})
                :await createCharacterRun(model,input);
            t.run=hash(actor.runIdentity());
            expect(t.run).toBe(base.run);
            if(save)expect(hash(actor.save())).toBe(hash(save));
            t.setup=a.drain().private;
            for(const old of base.checkpoints){
                if(j.mode==='restore'&&old.at<=split)continue;
                expect(await actor.settleNextInstant()).toBe(true);
                const s=actor.snapshot(),hashes={at:Number(s.clock),state:hash(s.state),outputs:hash(s.outputs),
                    trace:hash(s.trace),decisions:hash(actor.decisionHistory())};
                expect(hashes).toEqual(old);
                const d=a.drain(),step=d.steps[0],q=original.points.find((v:{at:number})=>v.at===old.at);
                expect(d.steps).toHaveLength(1);
                const {block,...history}=a.journal.costs.at(-1)!;
                const full=Object.values<number>(q.fields).reduce((n,v)=>n+v,0);
                expect(step.state.full).toBe(full);
                const active=step.state.records;
                t.points.push({hashes,full,active,carried:active+d.private.route.tasks+d.private.route.cursor,
                    private:d.private,work:d.work,readers:d.readers,history,calendar:step.calendar,events:step.logical,
                    dispatches:step.dispatches,opportunities:d.intent.guards.length,draws:q.draws.length,
                    added:q.episodeAdds,removed:q.episodeRemovals});
                if(j.mode==='repeat'&&old.at===split)save=actor.save();
            }
            const end=actor.snapshot();
            t.save=hash(actor.save());
            const views=a.views(base.run,end.state);
            t.presentation=hash(actor.decisionPresentation());
            t.end=a.drain().private;
            expect([t.save,hash(views.history.bytes),hash(views.player.bytes),t.presentation])
                .toEqual([base.save,base.checkpoints.at(-1)!.decisions,r.presentation,r.presentation]);
            const costs=await traceCosts(end.trace);
            for(const p of original.points){
                const cost=costs.get(p.at)!;
                expect(cost).toEqual({events:p.events,contributions:p.contributions,mutations:p.mutations,
                    draws:p.draws,otherDrawRecords:p.otherDrawRecords,episodeAdds:p.episodeAdds,episodeRemovals:p.episodeRemovals});
                t.draws+=cost.draws.length;
            }
            verify(t,i,data.runs);t.done=true;
            console.info('R32',i+1,t.id,t.arm,t.mode,t.points.length);
        }finally{vi.restoreAllMocks();}
    }
}
it('R32 integrated private character on original pinned inputs',async()=>{
    expect(prior.digest).toBe(digest(prior.data));
    await receipt('R32',files,data,collect,out=>{
        expect([out.version,out.decoder,out.prior,out.manifest]).toEqual([version,decoder,prior.digest,baseline.manifest]);
        expect(out.runs).toHaveLength(32);
        out.runs.forEach(verify);
        expect(out.runs.every(r=>r.done)).toBe(true);
        const points=out.runs.slice(0,30).flatMap(r=>r.points);
        expect(points).toHaveLength(278);
        expect(points.reduce((s,p)=>s+p.full,0)).toBe(13483);
        expect(points.some(p=>p.private.work.held>0)).toBe(true);
        expect(points.some(p=>p.private.work.blank>0)).toBe(true);
    });
},6000000);
