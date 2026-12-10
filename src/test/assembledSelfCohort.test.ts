import {it,expect,afterEach,vi} from 'vitest';
import {fixture as prior} from './assembledRelationshipValence.test';
import {start,rec,f,uint,items,key,decode,enc,list,text,signed,q,C,u,cachedMemory,type CanonicalValue} from './fixtures/assembledAttributedKnowledge';
import {SELF_SOURCE_RULES,SELF_SOURCE_REGISTRY} from '../assembled/model';
import {SELF,SELF_CONTEXT,SELF_MOTIVE,SELF_APPRAISAL,selfPath,selfBelief,appraiseSelf} from '../assembled/selfBelief';
import {IDENTITY_CONTEXT,ELIGIBILITY} from '../assembled/identityEligibility';
import {PERSON_SOURCE,PERSON_INFERENCE} from '../assembled/personInference';
import {LEARNED_DISCLOSURE} from '../assembled/communication';
import {restoreAuthoritativeState} from '../substrate/state';
import {restorePreparedCharacterRun,prepareCharacterModel} from '../assembled/character';
import * as traceProducer from '../substrate/trace';
import {ExactRational as Q} from '../substrate/exactMath';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const file='docs/planning/ASSEMBLED_CHARACTER_M399_EVIDENCE.json',hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),pack=(b:Uint8Array)=>({sha256:hash(b),length:b.length,deflateBase64:deflateRawSync(b).toString('base64')}),unpack=(v:{deflateBase64:string})=>inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0)));
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
import {fixture as selfFixture,finish as priorFinish,type Mode} from './assembledSelfMotivation.test';
export function fixture(mode:Mode='positive'){const b=selfFixture(mode);return {...b,s:{...b.s,rulesVersion:SELF_SOURCE_RULES,registrySchemaVersion:SELF_SOURCE_REGISTRY}};}
const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
type X=Awaited<ReturnType<typeof start<ReturnType<typeof fixture>>>>;let active:Pick<X,'r'>|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null,state:pack(active.r.snapshot().state),outputs:pack(active.r.snapshot().outputs)});}active=undefined;});
export async function finish(x:Pick<X,'r'>){for(let n=0;n<40;n++){if(!await x.r.settleNextInstant())return;expect(n).toBeLessThan(39);}throw Error('settle cap');}
async function cohort(seed:number,partial:boolean,prefix='cohort-'){
 const b=fixture(),rows=items(decode(b.d.orderedInputs),'list').map(v=>{const a=[...items(v,'list')];if(partial&&key(a[2])===key(SELF_CONTEXT)){const p=[...items(a[3],'list')];p[1]=(a[0]as {value:bigint}).value===3n;a[3]=list(p);}return list(a);});
 const x=await start({...b,d:{...b.d,runSeed:new Uint8Array(32).fill(seed),orderedInputs:enc(list(rows))}});active=x;await finish(x);
 const snap=x.r.snapshot(),out=items(decode(snap.outputs),'list'),state=restoreAuthoritativeState(decode(snap.state)),belief=selfBelief(state.read(selfPath(C)).value,C,1000000n),app=out.filter(v=>tag(v)===SELF_APPRAISAL),motive=out.filter(v=>tag(v)===SELF_MOTIVE);
 expect(uint(items(app.at(-1)!,'list')[5])).toBeGreaterThan(0n);expect(items(motive.at(-1)!,'list')[4]).toBe(true);
 const live=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1').at(-1)!;
 for(const task of [b.task,b.other])expect(items(items(live,'list')[4],'list').some(v=>items(v,'list').length===5&&key(items(v,'list')[0])===key(task)),'live ordinary task appraisal').toBe(true);
 const acquired=enc(list(state.entries().filter(x=>x.path.rootStateTypeId===415n||x.path.rootStateTypeId===1503n).map(x=>x.value)));
 const decisions=out.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n),pre=enc(list(decisions.filter(v=>(f(rec(v,409n),2n)as {value:bigint}).value<4n)));
 expect(x.r.diagnostic()).toBeUndefined();
 put(prefix+seed+'-'+(partial?'partial':'full'),{pass:true,seed,partial,known:true,mean:belief.mean!.numerator+'/'+belief.mean!.denominator,count:belief.history.length,self:pack(enc(list(app))),motives:pack(enc(list(motive))),sources:pack(enc(list(out.filter(v=>tag(v)===SELF_MOTIVE+'/source')))),live:pack(enc(live)),decisions:pack(enc(list(decisions))),acquired:pack(acquired),before:pack(pre),state:pack(snap.state),terminal:{sha256:hash(x.r.save())}});
}
for(let seed=0;seed<8;seed++)for(const partial of [false,true])it('identity399 cohort '+seed+' '+(partial?'partial':'full'),()=>cohort(seed,partial),560000);
it('identity399 belief cause gate',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),pairs:unknown[]=[];let changes=0;
 const probability=(v:CanonicalValue)=>{const r=rec(v,409n),d=rec(f(r,4n),419n);expect(uint(f(d,1n))).toBe(3n);const c=rec(f(d,2n),420n),mode=uint(f(c,8n));return list(items(f(c,2n),'list').map(v=>{const r=rec(v,421n);return list([f(rec(f(r,1n),395n),2n),mode===1n?q(key(f(r,1n))===key(f(c,1n))?1:0,1):f(r,2n)]);}));};
 for(let seed=0;seed<8;seed++){
 const a=e['cohort-'+seed+'-full'],b=e['cohort-'+seed+'-partial'];expect(a.known&&b.known).toBe(true);expect(a.acquired.sha256).toBe(b.acquired.sha256);expect(a.before.sha256).toBe(b.before.sha256);
 const sa=items(items(decode(unpack(a.sources)),'list').at(-1)!,'list'),sb=items(items(decode(unpack(b.sources)),'list').at(-1)!,'list');expect(key(sa[6])).toBe(key(sb[6]));
 for(const source of [sa,sb]){const atoms=items(source[4],'list').map(v=>rec(v,399n)),self=atoms.filter(a=>a.schema.schemaVersion===3n);expect(self.map(a=>key(f(a,2n)))).toEqual(items(source[3],'list').map(key));expect(atoms.filter(a=>a.schema.schemaVersion===2n)).toHaveLength(1);}
 const motive=(x:typeof a)=>items(items(decode(unpack(x.motives)),'list').at(-1)!,'list'),ma=motive(a),mb=motive(b);expect(ma[3]).toBe(true);expect(mb[3]).toBe(true);expect(key(ma[5])).toBe(key(mb[5]));
 const decision=(x:typeof a)=>items(decode(unpack(x.decisions)),'list').find(v=>key(f(rec(v,409n),2n))===key(signed(4)))!,pa=probability(decision(a)),pb=probability(decision(b)),different=key(pa)!==key(pb);
 if(different){expect(a.mean).not.toBe(b.mean);expect(key(ma[6])).not.toBe(key(mb[6]));expect(key(ma[7])).not.toBe(key(mb[7]));changes++;}
 pairs.push({seed,mean:[a.mean,b.mean],motive:[pack(enc(ma[7])),pack(enc(mb[7]))],probability:[pack(enc(pa)),pack(enc(pb))],different,identicalAcquiredStateAndEarlierDecisions:true});
 }
 expect(changes).toBeGreaterThan(0);put('beliefCause',{pass:true,changes,pairs,allEightSeedsPreserved:true,noWinnerClaim:true,unfilteredMeaningEqual:true,genuineSafeEvidenceAtoms:true});
});

