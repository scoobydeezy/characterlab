/** UI1: extraction is explicit; normal checks never overwrite the product source. */
import {it,expect} from 'vitest';
import {fixture,C,target,enc,decode,items,key,rec,f} from './fixtures/assembledRelationshipFinal';
// @ts-expect-error Node-only source correspondence.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
// @ts-expect-error Node-only source correspondence.
import {Buffer} from 'node:buffer';
// @ts-expect-error Node-only source correspondence.
import {createHash} from 'node:crypto';
const asset='src/ui/scenario.json';
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
const base64=(b:Uint8Array)=>Buffer.from(b).toString('base64');
it('UI1 exact accepted source and declared bindings',()=>{
 const b=fixture('history');
 const source=Object.fromEntries(Object.entries(b.s).map(([k,v])=>[k,v instanceof Uint8Array?base64(v):v]));
 const input={initialState:base64(b.d.initialState),orderedInputs:base64(b.d.orderedInputs),runSeed:base64(b.d.runSeed)};
 const bindings={holder:base64(enc(C)),person:base64(enc(target)),taskA:base64(enc(b.taskA)),taskB:base64(enc(b.taskB))};
 const hashes=Object.fromEntries([...Object.entries(b.s),...Object.entries(b.d)].filter(([,v])=>v instanceof Uint8Array).map(([k,v])=>[k,hash(v as Uint8Array)]));
 const image={format:'character-ui-scenario/1',provenance:{commit:'16044de73',fixture:'src/test/fixtures/assembledRelationshipFinal.ts',mode:'history',receipt:'M488',endpoint:4},source,input,bindings,hashes};
 // @ts-expect-error Explicit extraction flag, test-only.
 if(process.env.CHARACTER_UI_EXPORT==='1'){mkdirSync('src/ui',{recursive:true});writeFileSync(asset,JSON.stringify(image,null,2)+'\n');}
 expect(JSON.parse(readFileSync(asset,'utf8'))).toEqual(image);
 expect(b.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
 const slots=items(decode(b.s.registry),'list');
 const definitions=items(slots[0],'set').filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===171n).map(v=>rec(v,171n));
 const summary=definitions.filter(v=>typeof f(v,4n)!=='boolean'&&['370','378','389','391'].includes(String((f(v,4n) as any).schema?.typeId))).map(v=>({name:(f(v,1n) as any).payload?.value,type:String((f(v,4n) as any).schema.typeId),fields:[...(f(v,4n) as any).fields].map(([k,v]:any)=>[String(k),key(v).slice(0,100)])}));
 console.info('UI1 source hashes '+JSON.stringify(hashes));
 console.info('UI1 declarations '+JSON.stringify(summary));
 console.info('UI1 source bytes '+readFileSync(asset).length);
});

import {scenario} from '../ui/scenario';
import {defaultProfile} from '../ui/profile';
import {defaultSetup,FULL_IMPLEMENTATION} from '../ui/setup';
it('UI2 both preset adapters preserve every accepted source and input byte',()=>{
 for(const mode of ['history','witness'] as const){
  const original=fixture(mode),adapted=scenario({...defaultSetup,implementation:FULL_IMPLEMENTATION,profile:defaultProfile,history:mode});
  expect(adapted.source).toEqual(original.s);
  for(const field of ['initialState','orderedInputs','runSeed'] as const)expect(adapted.input[field]).toEqual(original.d[field]);
  console.info('UI2 source '+mode+' '+hash(adapted.input.orderedInputs));
 }
});
