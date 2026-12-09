/** M557 final Family12.13: M418's communication completion gates on final0.186. Generated (gen557) from
 * assembledCommunicationCompletion.test.ts: purpose and display fixtures (rules0.184), the admission and opportunity
 * controls included, pass through receiveFinalFormation; every assertion unchanged; prefix communication418 -> final557;
 * evidence to M557. */
import {receiveFinalFormation} from './fixtures/assembledFormationFinal';
import {correspondSameFormation} from './fixtures/sameFormationCorrespondence';
import {CHANNEL_RULES} from '../assembled/model';
import {it,expect,afterEach} from 'vitest';
import {purposeFixture as completionPurpose,displayFixture as completionDisplay,start,rec,f,uint,items,key,decode,list,text,signed,q,cachedMemory,type CanonicalValue,type Purpose,type DisplayMode} from './fixtures/assembledCommunicationCompletion';
import {FROZEN,PROBE,knowledgePath,history} from '../assembled/communication';
import {CHANNELS,cueEstimate} from '../assembled/communicationChannels';
import {SHARED_AFFECT_APPRAISAL} from '../assembled/reappraisal';
import {restoreAuthoritativeState} from '../substrate/state';
import {restorePreparedCharacterRun} from '../assembled/character';
import {chosenData} from '../campaign2/cognitiveChoice';
import {readQ,ZERO,ONE} from '../campaign2/cognitiveMath';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hashes.
import {createHash} from 'node:crypto';
const purposeFixture=(...a:Parameters<typeof completionPurpose>)=>receiveFinalFormation(completionPurpose(...a),CHANNEL_RULES);
const displayFixture=(...a:Parameters<typeof completionDisplay>)=>receiveFinalFormation(completionDisplay(...a),CHANNEL_RULES);
const file='docs/planning/ASSEMBLED_CHARACTER_M557_EVIDENCE.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
type X=Awaited<ReturnType<typeof start>>;let active:X|undefined;
const source=(x:X)=>({registry:pack(x.b.s.registry),initial:pack(x.b.d.initialState),inputs:pack(x.b.d.orderedInputs)});
const save=(x:X,full=false)=>({...source(x),state:pack(x.r.snapshot().state),outputs:pack(x.r.snapshot().outputs),...(full?{trace:pack(x.r.snapshot().trace),terminal:pack(x.r.save())}:{terminal:{sha256:hash(x.r.save())}})});
afterEach(({task})=>{if(task.result?.state==='fail'&&active){const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};put('failure-'+Object.keys(j).filter(k=>k.startsWith('failure-')).length,{test:task.name,errors:task.result.errors,...save(active),diagnostic:active.r.diagnostic()?pack(active.r.diagnostic()!):null});}active=undefined;});
const reports=(x:X,tag:string)=>items(decode(x.r.snapshot().outputs),'list').filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&key(v.items[0])===key(text(tag))).map(v=>items(v,'list'));
async function finish(x:X){for(let n=0;n<80;n++){if(!await x.r.settleNextInstant())return;expect(n).toBeLessThan(79);}throw Error('unsettled');}
const decision=(a:readonly CanonicalValue[])=>rec(f(rec(f(rec(a[2],426n),2n),425n),2n),409n);
function live(a:readonly CanonicalValue[]){
 const d=decision(a),reasons=rec(f(d,3n),408n);expect(items(f(reasons,3n),'list').length).toBeGreaterThan(0);
 expect(key(f(rec(f(chosenData(d),1n),395n),2n))).toBe(key(a[3]));return {d,reasons,data:chosenData(d)};
}
for(const mode of ['truth','contrary','contested','disclose','withhold']as Purpose[])it('final557 purpose '+mode,async()=>{
 if(['disclose','withhold'].includes(mode)){const b=purposeFixture(mode,true),e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{},control={registry:pack(b.s.registry),initial:pack(b.d.initialState),inputs:pack(b.d.orderedInputs),failure:'reward action/task/habit association; original log retained'};if(e[mode+'AdmissionControl'])expect(e[mode+'AdmissionControl']).toEqual(control);else put(mode+'AdmissionControl',control);const c=purposeFixture(mode,false,false);put(mode+'OpportunityControl',{registry:pack(c.s.registry),initial:pack(c.d.initialState),inputs:pack(c.d.orderedInputs),failure:'execution opportunity complete action coverage; original log retained'});}
 const x=await start(purposeFixture(mode));active=x;await finish(x);
 const a=reports(x,FROZEN).find(a=>key(a[1])===key(signed(2)))!;expect(a,'actual later expression').toBeDefined();const z=live(a);
 expect(key(items(a[6],'list')[1])).toBe(key(list([true])));
 const reward=reports(x,'assembled-action-reward/candidates').find(a=>uint(a[1])===2n)!;expect(reward,'actual learned-reward candidate gate').toBeDefined();
 const rs=items(reward[4],'list').map(v=>items(v,'list'));expect(rs).toHaveLength(2);expect(rs.every(r=>r[4]===true)).toBe(true);
 const raw=rec(f(z.reasons,2n),403n),options=rec(f(raw,2n),398n),motive=rec(f(options,2n),394n),concern=rec(f(motive,2n),388n);
 const row=items(f(concern,3n),'list').find(v=>key(f(rec(v,387n),1n))===key(x.b.task))!;expect(uint(f(rec(f(rec(row,387n),2n),386n),1n))).toBe(2n);
 const probabilities=items(f(z.data,2n),'list').map(v=>f(rec(v,421n),2n));
 if(mode==='contested'){expect(rs.every(r=>r[6]===true)).toBe(true);expect(probabilities).toHaveLength(2);expect(probabilities.every(p=>readQ(p).compare(ZERO)>0&&readQ(p).compare(ONE)<0)).toBe(true);expect(items(f(z.data,9n),'list').length).toBeGreaterThan(0);}
 else{
  const truthful=['truth','disclose'].includes(mode),expected=truthful?x.b.actionA:x.b.second;expect(key(a[3])).toBe(key(expected));
  expect(key(a[4])).toBe(key(list(mode==='withhold'?[]:[truthful])));
  const sig=reports(x,CHANNELS+'/execution').find(v=>key(v[1])===key(signed(2)))!;expect(sig[4]).toBe(true);expect(items(sig[5],'list')).toHaveLength(mode==='withhold'?0:1);
  const obs=reports(x,CHANNELS+'/interpretation').map(v=>items(v[1],'list')).filter(v=>key(v[2])===key(signed(2)));expect(obs).toHaveLength(2);
  expect(key(obs[0][3])).toBe(key(list(mode==='withhold'?[]:[truthful])));
 }
 put(mode,{pass:true,...save(x,mode==='contested'),priorReports:x.b.rewards,firstChoice:key(a[3]),probabilities:probabilities.map(key),bothRoutesPerceivedAvailable:true});
},560000);
for(const mode of ['positive','zero','disabled','denied']as DisplayMode[])it('final557 display '+mode,async()=>{
 const x=await start(displayFixture(mode));active=x;await finish(x);
 const appraisal=reports(x,SHARED_AFFECT_APPRAISAL).find(a=>uint(a[1])===10n)!;expect(appraisal).toBeDefined();const coords=items(appraisal[6],'list');expect(coords).toHaveLength(2);const U=coords[1];
 expect(readQ(U).compare(ZERO))[mode==='zero'?'toBe':'toBeGreaterThan'](0);
 const frozen=reports(x,FROZEN).find(a=>key(a[1])===key(signed(10)))!;expect(frozen).toBeDefined();live(frozen);
 expect(key(frozen[3])).toBe(key(x.b.actionB));expect(key(frozen[4])).toBe(key(list([false])));
 const sig=reports(x,CHANNELS+'/execution').find(a=>key(a[1])===key(signed(10)))!;expect(key(sig[6])).toBe(key(list(mode==='disabled'?[]:[U])));
 const state=restoreAuthoritativeState(decode(x.r.snapshot().state)),h=history(state.read(knowledgePath(x.b.holders[1])).value),mean=cueEstimate(h);
 expect(items(mean,'list')).toHaveLength(['disabled','denied'].includes(mode)?0:1);if(mode==='zero')expect(key(mean)).toBe(key(list([q(0,1)])));
 const raw=reports(x,CHANNELS+'/observation').map(v=>items(v[1],'list')).filter(v=>key(v[1])===key(x.b.holders[1])&&key(v[2])===key(signed(10)));expect(raw).toHaveLength(1);
 expect(key(raw[0][3])).toBe(key(list([])));expect(key(raw[0][5])).toBe(key(list(['disabled','denied'].includes(mode)?[]:[U])));
 const appraisalKey=key(appraisal[6]);if(['disabled','denied'].includes(mode)){const e=JSON.parse(readFileSync(file,'utf8'));expect(appraisalKey).toBe(e.positive.appraisalKey);}
 if(mode==='denied')expect(items(cueEstimate(history(state.read(knowledgePath(x.b.holders[0])).value)),'list')).toHaveLength(1);
 put(mode,{pass:true,...save(x,mode==='positive'),appraisalKey,knownZeroDistinctFromAbsent:true,displayDoesNotAlterPrivateAppraisal:true});
},560000);
it('final557 affect continuation',async()=>{
 const x=await start(displayFixture('positive'));active=x;let restored:typeof x.r|undefined,count=0;
 for(let n=0;n<80;n++){const more=await x.r.settleNextInstant();if(restored){expect(await restored.settleNextInstant()).toBe(more);expect(hash(restored.save())).toBe(hash(x.r.save()));count++;}if(!more)break;expect(n).toBeLessThan(79);if(x.r.snapshot().clock===10n)restored=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:x.b.d.initialState,orderedInputs:x.b.d.orderedInputs,save:x.r.save()}));}
 expect(count).toBeGreaterThan(1);const e=JSON.parse(readFileSync(file,'utf8'));expect(hash(x.r.save())).toBe(e.positive.terminal.sha256);
 put('continuation',{pass:true,exactRepeatedTerminal:true,exactContinuedInstants:count,from:10});
},560000);
it('final557 layout',()=>{const all=[...(['truth','contrary','contested','disclose','withhold']as Purpose[]).flatMap(m=>[[purposeFixture(m),completionPurpose(m)],[purposeFixture(m,true),completionPurpose(m,true)],[purposeFixture(m,false,false),completionPurpose(m,false,false)]]),...(['positive','zero','disabled','denied']as DisplayMode[]).map(m=>[displayFixture(m),completionDisplay(m)])];for(const [x,o] of all){expect(o.s.rulesVersion).toBe(CHANNEL_RULES);expect(x.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');expect(x.s.registry).toEqual(o.s.registry);expect(x.d).toEqual(o.d);}});
/* correspondence557: every accepted M418 record (historical failure- records excluded) by the shared same-version
 * reader (accepted runs already ran final formation at0.184); retained failure- records listed. */
it('correspondence557 final communication completion against accepted M418',()=>{
 const own=file,w=JSON.parse(readFileSync(own,'utf8')),acc='docs/planning/ASSEMBLED_CHARACTER_M418_EVIDENCE.json',old=JSON.parse(readFileSync(acc,'utf8')),header=['candidate','production'],name='correspondence557';
 const retained=Object.keys(w).filter(k=>k.startsWith('failure-')),names=Object.keys(old).filter(k=>!k.startsWith('failure-'));
 expect(Object.keys(w).filter(k=>!header.includes(k)&&!retained.includes(k)&&k!==name).sort()).toEqual([...names].sort());
 const r=correspondSameFormation(old,w,names,'m418');
 console.info('M557 correspondence',r.records,r.blocksByteExact,r.saves.length,r.traceRows,r.terminalSaveHashDiffersStateExact.length);
 expect(w[name]).toBeUndefined();w.candidate='0.186';w.production='063bdd72';
 w[name]={accepted:acc,historicalFailedExcluded:Object.keys(old).filter(k=>k.startsWith('failure-')),...r,retainedFailures:retained,classification:'Every accepted M418 record has the same name and every value equal; every non-trace block byte-exact; a terminal save or trace by the same-version reader (accepted runs already ran final formation0.184); a terminal save hash differs only with the same record state byte-exact; candidate header final0.186.'};
 writeFileSync(own,JSON.stringify(w,null,2)+'\n');
});
