import {it,expect,afterEach} from 'vitest';
import {fixture as habit,start,rec,f,items,decode,enc,list,text,cachedMemory,type CanonicalValue} from './fixtures/assembledGeneralHabit';
import {fixture as craving} from './fixtures/assembledCraving';
import {fixture as relapse} from './fixtures/assembledRelapse';
import {HARM_RULES,HARM_REGISTRY} from '../assembled/model';
import {RELIEF} from '../assembled/relief';
import {restorePreparedCharacterRun} from '../assembled/character';
import {record} from '../substrate/canonicalEncoding';
// @ts-expect-error Evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Hash.
import {createHash} from 'node:crypto';
// @ts-expect-error Lossless evidence.
import {deflateRawSync,inflateRawSync} from 'node:zlib';
// @ts-expect-error Package routing.
const packageId=process.env.CHARACTER_MEMORY_PACKAGE??'M387';
const file='docs/planning/ASSEMBLED_CHARACTER_'+packageId+'_EVIDENCE.json';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const unpack=(v:ReturnType<typeof pack>)=>{const b=new Uint8Array(inflateRawSync(Uint8Array.from(atob(v.deflateBase64),c=>c.charCodeAt(0))));expect(hash(b)).toBe(v.sha256);expect(b.length).toBe(v.length);return b;};
function put(k:string,v:unknown){const e=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{candidate:'0.169',production:'279aef153'};expect(e[k]).toBeUndefined();e[k]=v;writeFileSync(file,JSON.stringify(e,null,2)+'\n');}
type B=Pick<ReturnType<typeof habit>,'s'|'d'>;type X=Awaited<ReturnType<typeof start<B>>>;let active:X|undefined;
afterEach(({task})=>{if(task.result?.state==='fail'&&active)put('failure-'+task.name+'-'+Object.keys(existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{}).filter(k=>k.startsWith('failure-')).length,{terminal:pack(active.r.save()),inputs:pack(active.b.d.orderedInputs)});active=undefined;});
function promote(b:B):B{const slots=[...items(decode(b.s.registry),'list')];if(slots.length===63)slots.push(list([text(RELIEF),list([])]));expect(slots).toHaveLength(64);return {...b,s:{...b.s,rulesVersion:HARM_RULES,registrySchemaVersion:HARM_REGISTRY,registry:enc(list(slots))}};}
// Cross-version correspondence erases only model/run identities at Save132 and Trace160.
// Every other field, including all causal paths, queue, random keys, state and outputs, remains.
function normalized(bytes:Uint8Array){const s=rec(decode(bytes),132n);return enc(record(s.schema,new Map([...s.fields].map(([n,v])=>[n,n===2n||n===3n?list([]):n===11n?list(items(v,'list').map(v=>{const t=rec(v,160n);return record(t.schema,new Map([...t.fields].map(([n,v])=>[n,n===2n||n===3n?list([]):v])));})):v]))));}
const cases=[
 {name:'habit',make:()=>habit('recent'),milestone:'M290',key:'recent',input:'source',at:8,checkpoint:(e:any)=>e.prefix8},
 {name:'craving',make:()=>craving('mixed'),milestone:'M370',key:'mixed',input:'inputs',at:2,checkpoint:(e:any)=>e.save2},
 {name:'relapse',make:()=>relapse('main',0),milestone:'M372',key:'main-0',input:'input',at:9,checkpoint:(e:any)=>e.boundaries['9']}
];
for(const c of cases)it('family129 current '+c.name,async()=>{
 const old=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_'+c.milestone+'_EVIDENCE.json','utf8'))[c.key],b=c.make();
 expect(hash(b.s.registry)).toBe(old.registry);expect(hash(b.d.initialState)).toBe(old.initial);expect(hash(b.d.orderedInputs)).toBe(old[c.input]);
 const x=await start(promote(b));active=x;let peer:typeof x.r|undefined,boundary:ReturnType<typeof pack>|undefined,suffix=0;const prefixes=[];
 for(let i=0;i<128;i++){const more=await x.r.settleNextInstant(),save=x.r.save();if(peer){expect(await peer.settleNextInstant()).toBe(more);expect(hash(peer.save())).toBe(hash(save));suffix++;}
  const at=Number(x.r.snapshot().clock);prefixes.push({at,more,save:hash(save)});
  if(at===c.at&&more){expect(hash(normalized(save))).toBe(hash(normalized(unpack(c.checkpoint(old)))));boundary=pack(save);peer=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save}));expect(hash(peer.save())).toBe(hash(save));}
  if(!more)break;expect(i).toBeLessThan(127);
 }
 expect(boundary).toBeDefined();expect(suffix).toBeGreaterThan(0);expect(x.r.diagnostic()).toBeUndefined();expect(hash(normalized(x.r.save()))).toBe(hash(normalized(unpack(old.terminal))));
 put('carry-'+c.name,{source:c.milestone+'/'+c.key,oldRegistry:old.registry,currentRegistry:hash(x.b.s.registry),initial:old.initial,input:old[c.input],boundary,prefixes,exactRestoredSuffixes:suffix,correspondence:'only Save132/Trace160 model+run identity',terminal:pack(x.r.save())});
 console.info('CURRENT FAMILY129',c.name,prefixes.length,suffix);
},560000);

import {fixture as costly} from './fixtures/assembledCostlyReward';
import {RELIEF_SOURCE,reliefPath,reliefHistory,RELIEF_OWNER} from '../assembled/relief';
import {harmPath,harmRows,HARM_OWNER} from '../assembled/harm';
import {NEED_RESPONSES} from '../assembled/need';
import {sid} from '../assembled/skill';
import {restoreAuthoritativeState,statePathValue} from '../substrate/state';
import {C,key,signed,u,uint} from './fixtures/assembledGeneralHabit';
function jointFixture(){
 const b=costly('main',0),slots=[...items(decode(b.s.registry),'list')],entries=items(slots[0],'set').filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n).map(v=>rec(v,171n));
 const routes=items(items(slots[12],'list')[1],'list').flatMap(v=>items(v,'list').slice(1));
 const instructions=b.actions.map(action=>routes.find(instruction=>{const row=entries.find(v=>key(f(v,1n))===key(instruction))!;return key(f(rec(f(row,4n),389n),1n))===key(action);})!);
 const binding={action:b.actions[0],instruction:instructions[0],proposition:sid(1027,'definition/relief-outcome')};
 slots[58]=list([text(NEED_RESPONSES),list([])]);slots[63]=list([text(RELIEF),list([list([binding.instruction,binding.proposition])])]);
 const rows=[...items(decode(b.d.orderedInputs),'list'),...[4,5].map(t=>list([signed(t),u(10),RELIEF_SOURCE,list([text(RELIEF),true,list([u(t===4?1:0)]),true,false,true,false,true]),list([])]))];
 return {...b,binding,s:{...b.s,registry:enc(list(slots))},d:{...b.d,orderedInputs:enc(list(rows))}};
}
it('family129 joint relief harm owner',async()=>{
 const b=jointFixture(),x=await start(b);active=x;expect(RELIEF_OWNER).toEqual(HARM_OWNER);
 const hp=harmPath(C,b.actions[0]),rp=reliefPath(C,b.binding);expect(key(statePathValue(hp))).not.toBe(key(statePathValue(rp)));
 let boundary:ReturnType<typeof pack>|undefined,peer:typeof x.r|undefined,suffix=0;const prefixes=[],joint=[];
 for(let i=0;i<128;i++){
  const more=await x.r.settleNextInstant(),save=x.r.save(),n=Number(x.r.snapshot().clock);
  if(peer){expect(await peer.settleNextInstant()).toBe(more);expect(hash(peer.save())).toBe(hash(save));suffix++;}
  prefixes.push({at:n,more,save:hash(save)});if(!more)break;expect(i).toBeLessThan(127);
  const s=restoreAuthoritativeState(decode(x.r.snapshot().state)),h=harmRows(s.read(hp).value,C,b.actions[0],1000000n),r=reliefHistory(s.read(rp).value,C,1000000n);
  if(n===4||n===5){const os=items(decode(x.r.snapshot().outputs),'list'),decision=rec(os.find(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n&&key(f(rec(v,409n),2n))===key(signed(n)))!,409n),status=rec(f(decision,4n),419n);expect(uint(f(status,1n)),'joint acquisition chosen').toBe(3n);expect(f(rec(f(rec(f(status,2n),420n),1n),395n),2n),'joint actual A').toEqual(b.actions[0]);
   const current=items(decode(x.r.snapshot().trace),'list').map(v=>rec(v,160n)).filter(v=>key(f(rec(f(v,4n),130n),2n))===key(signed(n))).flatMap(t=>{const p=f(t,13n);return typeof p!=='boolean'&&p.kind==='list'?p.items:[p];});
   const effects=current.filter(v=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length>0&&key(v.items[0])===key(text('assembled-action-body/0.1'))).map(v=>items(v,'list'));expect(effects).toHaveLength(1);expect(effects[0][5]).toEqual(text('Applied'));
   expect(h).toHaveLength(n-3);expect(r).toHaveLength(n-3);
   expect(r.map(v=>uint(items(items(items(v,'list')[0],'list')[4],'list')[0]))).toEqual(n===4?[1n]:[1n,0n]);
   const mutations=items(decode(x.r.snapshot().trace),'list').map(v=>rec(v,160n)).filter(t=>key(f(rec(f(t,4n),130n),2n))===key(signed(n))).flatMap(t=>items(f(t,17n),'list')).map(v=>rec(v,148n));
   for(const path of [hp,rp]){const a=mutations.filter(v=>key(f(v,1n))===key(statePathValue(path)));expect(a).toHaveLength(1);expect(f(a[0],6n)).toEqual(HARM_OWNER);}
   joint.push({at:n,harm:h.length,relief:r.length,state:pack(x.r.snapshot().state)});
  }
  if(n===4){boundary=pack(save);peer=cachedMemory(await restorePreparedCharacterRun(x.m,{initialState:b.d.initialState,orderedInputs:b.d.orderedInputs,save}));expect(hash(peer.save())).toBe(hash(save));}
 }
 expect(x.r.snapshot().clock).toBe(101n);expect(x.r.diagnostic()).toBeUndefined();expect(joint).toHaveLength(2);expect(suffix).toBeGreaterThan(0);
 const state=restoreAuthoritativeState(decode(x.r.snapshot().state));expect(reliefHistory(state.read(rp).value,C,1000000n)).toHaveLength(2);expect(harmRows(state.read(hp).value,C,b.actions[0],1000000n).length).toBeGreaterThanOrEqual(4);
 put('joint',{registry:pack(b.s.registry),initial:pack(b.d.initialState),inputs:pack(b.d.orderedInputs),joint,boundary,prefixes,exactRestoredSuffixes:suffix,terminal:pack(x.r.save())});
},560000);

it('family129 joint saved diagnosis',()=>{
 const e=JSON.parse(readFileSync(file,'utf8')),s=rec(decode(unpack(e['failure-family129 joint relief harm owner'].terminal)),132n),outputs=items(f(s,12n),'list'),trace=items(f(s,11n),'list').map(v=>rec(v,160n)).filter(v=>key(f(rec(f(v,4n),130n),2n))===key(signed(4)));
 const projection=trace.flatMap(t=>{const p=f(t,13n);return typeof p!=='boolean'&&p.kind==='list'?p.items:[p];}).filter(v=>typeof v!=='boolean'&&(v.kind==='record'&&[384n,409n].includes(v.schema.typeId)||v.kind==='list'&&typeof v.items[0]!=='boolean'&&v.items[0]?.kind==='text'&&['assembled-action-reward/candidates','assembled-action-body/0.1','assembled-relief-craving/0.1/appraisal','assembled-numeric-reward/0.3'].includes(v.items[0].value)));
 const tiny=(v:CanonicalValue,depth=4):unknown=>{if(typeof v==='boolean')return v;if(depth===0)return v.kind;if(v.kind==='record')return {type:String(v.schema.typeId),fields:Object.fromEntries([...v.fields].map(([k,x])=>[String(k),tiny(x,depth-1)]))};if(v.kind==='list'||v.kind==='set')return v.items.map(x=>tiny(x,depth-1));if(v.kind==='typedIdentifier')return tiny(v.payload,depth-1);return JSON.parse(JSON.stringify(v,(_k,v)=>typeof v==='bigint'?String(v):v));};
 put('jointDiagnosisSummary',projection.map(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===409n?{decision:tiny(f(rec(v,409n),4n),12)}:tiny(v,5)));
 const json=(v:unknown)=>JSON.parse(JSON.stringify(v,(_k,v)=>typeof v==='bigint'?String(v):v instanceof Map?[...v]:v));
 console.info('Saved compact joint diagnosis');
},100000);
