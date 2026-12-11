import {it,expect,vi} from 'vitest';
// Reuse fixture constructors without executing their historical evidence-writing tests.
vi.mock('vitest',async original=>{const actual=await original<typeof import('vitest')>();return {...actual,it:new Proxy(actual.it,{apply(target,self,args){return Reflect.apply(String(args[0]).startsWith('UI12 ')?target:actual.it.skip,self,args);}})};});
// @ts-expect-error Node-only extraction.
import {writeFileSync,readFileSync,existsSync} from 'node:fs';
// @ts-expect-error Node-only extraction.
import {createHash} from 'node:crypto';
// @ts-expect-error Node-only extraction.
import {Buffer} from 'node:buffer';
// @ts-expect-error Node-only extraction.
import process from 'node:process';
import {breadthSources} from './fixtures/characterBreadthSources';
import {prepareCharacterModel,createCharacterRun} from '../assembled/character';
import {loadBreadthArm} from '../ui/breadthRunner';
import type {BreadthManifest,Arm} from '../ui/breadthTypes';
it('UI12 extract frozen suite with all public admissions',async()=>{
 const previous:BreadthManifest|undefined=existsSync('src/ui/breadth.json')?JSON.parse(readFileSync('src/ui/breadth.json','utf8')):undefined;
 const only=process.env.UI12_ADMIT_ONLY;
 const m:BreadthManifest={format:'characterlab-breadth/1',sourceRevision:'5edddc59d',cases:[],blobs:{}};
 const add=(b:Uint8Array)=>{const hash=createHash('sha256').update(b).digest('hex');m.blobs[hash]=Buffer.from(b).toString('base64');return hash;};
 for(const c of breadthSources){const arms:Arm[]=[];for(const arm of c.arms){const b=arm.make();expect(b.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');const source=Object.fromEntries(Object.entries(b.s).map(([k,v])=>[k,v instanceof Uint8Array?add(v):v])) as Record<string,string>;arms.push({label:arm.label,source,input:{initialState:add(b.d.initialState),orderedInputs:add(b.d.orderedInputs),runSeed:add(b.d.runSeed)}});}
 const entry={...c,arms:arms as [Arm,Arm]};m.cases.push(entry);
 if(only&&c.id!==only){expect(entry.arms).toEqual(previous?.cases.find(x=>x.id===c.id)?.arms);}else for(let arm=0;arm<2;arm++){const b=await loadBreadthArm(m,entry,arm);await createCharacterRun(await prepareCharacterModel(b.source),b.input);}
 console.info('UI12 '+(only&&c.id!==only?'unchanged admitted bytes ':'admitted ')+c.id);
 }
 expect(m.cases).toHaveLength(15);expect(new Set(m.cases.flatMap(c=>c.families)).size).toBe(15);
 const json=JSON.stringify(m);expect(Buffer.byteLength(json)).toBeLessThan(5*1024*1024);
 const corrupt=structuredClone(m),first=m.cases[0].arms[0].input.initialState;corrupt.blobs[first]='AAAA';await expect(loadBreadthArm(corrupt,corrupt.cases[0],0)).rejects.toThrow('integrity');
 if(process.env.CHARACTER_BREADTH_EXPORT==='1')writeFileSync('src/ui/breadth.json',json+'\n');else expect(JSON.parse(readFileSync('src/ui/breadth.json','utf8'))).toEqual(m);console.info('UI12 manifest bytes '+Buffer.byteLength(json));
},590000);
