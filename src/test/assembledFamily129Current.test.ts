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
afterEach(({task})=>{if(task.result?.state==='fail'&&active)put('failure-'+task.name,{terminal:pack(active.r.save()),inputs:pack(active.b.d.orderedInputs)});active=undefined;});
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
