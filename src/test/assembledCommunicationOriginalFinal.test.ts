/** M556 final Family12.13: M417's original operator correspondence on final production063bdd72. Generated (gen556)
 * from assembledCommunicationOriginal.test.ts, which uses no assembled fixture or rules version: only the prefix
 * (communication417 -> final556) and the evidence file (M556_ORIGINAL.json) change; every assertion unchanged. */
/** M417: unchanged original programs, actual source operands, complete prefixes.
 * Reference runtimes are controls only; native receiving is qualified separately. */
import {it,expect} from 'vitest';
import {canonicalEncode as enc,list,text,signed,unsigned as u,typedIdentifier,type CanonicalValue} from '../substrate/canonicalEncoding';
import {dataRecord as rec,dataField as f,dataItems as items,dataKey as key,dataUnsigned as uint} from '../campaign2/canonicalData';
import {encodeMessage,interpretMessage,interpretReceipt,cueEstimate,validateChannelReceipt} from '../assembled/communicationChannels';
import {communicationEstimate} from '../assembled/communication';
import * as L from '../campaign3/lyingModel';
import {createLyingRuntime} from '../campaign3/lyingRuntime';
import * as LF from './lyingFixtures';
import * as LM from '../campaign3/lyingMath';
import * as I from '../campaign3/interpretationModel';
import {createInterpretationRuntime} from '../campaign3/interpretationRuntime';
import * as IF from './interpretationFixtures';
import * as IM from '../campaign3/interpretationMath';
import * as E from '../campaign3/emotionalDisplayModel';
import {createEmotionalDisplayRuntime} from '../campaign3/emotionalDisplayRuntime';
import * as EF from './emotionalDisplayFixtures';
import * as EM from '../campaign3/emotionalDisplayMath';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {deflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const file='docs/planning/ASSEMBLED_CHARACTER_M556_ORIGINAL.json',hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const put=(k:string,v:unknown)=>{const j=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};expect(j[k]).toBeUndefined();j[k]=v;writeFileSync(file,JSON.stringify(j,null,2)+'\n');};
const records=(xs:readonly CanonicalValue[],type:bigint)=>xs.filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===type).map(v=>rec(v,type));
const topic=text('mapped-original-proposition'),holder=(i:number)=>typedIdentifier(1000,text('observer/assembled-communication/'+(i===1?'a':'b')));
for(const family of ['lying','interpretation','display']as const)it('final556 original '+family,async()=>{
 const names=Object.keys(family==='lying'?LF.cases():family==='interpretation'?IF.cases():EF.cases()),cases:unknown[]=[];let prefixes=0;
 for(const name of names){
  const source=family==='lying'?L.lyingRecipe(1,2):family==='interpretation'?I.interpretationRecipe(1,1):E.emotionalDisplayRecipe(1,2,2);
  const inputBytes=family==='lying'?LF.ordered(LF.cases()[name as keyof ReturnType<typeof LF.cases>]):family==='interpretation'?IF.ordered(IF.cases()[name as keyof ReturnType<typeof IF.cases>]):EF.ordered(EF.cases()[name as keyof ReturnType<typeof EF.cases>]);
  const initial=family==='lying'?LF.initialState:family==='interpretation'?IF.initialState:EF.initialState;
  const seed=family==='lying'?LF.seed:family==='interpretation'?IF.seed:EF.seed;
  const r=family==='lying'?await(async()=>{const m=await L.compileLyingModel(source);return createLyingRuntime(m,await L.compileLyingInputs(m,initial,inputBytes,seed));})():family==='interpretation'?await(async()=>{const m=await I.compileInterpretationModel(source);return createInterpretationRuntime(m,await I.compileInterpretationInputs(m,initial,inputBytes,seed));})():await(async()=>{const m=await E.compileEmotionalDisplayModel(source);return createEmotionalDisplayRuntime(m,await E.compileEmotionalDisplayInputs(m,initial,inputBytes,seed));})();
  const mapped:CanonicalValue[][]=[[],[]],steps:unknown[]=[];let priorCount=0;
  for(let step=0;step<16;step++){
   const settled=await r.settle();if(!settled)break;expect(step).toBeLessThan(15);prefixes++;
   const s=r.snapshot(),fresh=s.outputs.slice(priorCount);priorCount=s.outputs.length;
   if(family==='lying'){
    const intent=records(fresh,1090n)[0],context=rec(f(intent,3n),1089n),belief=LM.claim(f(context,2n)),sample=items(belief,'list');
    expect(key(f(intent,5n))).toBe(key(list(sample.length?[uint(f(intent,4n))===1n?sample[0]:sample[0]!==true]:[])));
    const effect=records(fresh,1093n)[0];expect(key(f(effect,5n))).toBe(key(f(effect,4n)===true?f(intent,5n):list([])));
    for(const i of [1,2]){const obs=records(fresh,1085n).find(o=>key(f(o,2n))===key(L.HOLDERS[i]))!,claim=f(obs,4n);
     const row=interpretReceipt(list([typedIdentifier(1168,u(step+1)),holder(i),signed(step+1),encodeMessage(claim,1n),u(1),list([]),topic]));
     if(items(claim,'list').length)mapped[i-1].push(row);
     const old=s.state.read(L.path(i)).value??LM.emptyKnowledge();expect(key(communicationEstimate(list(mapped[i-1]),false,true))).toBe(key(LM.estimate(old,false)));
    }
   }else if(family==='interpretation'){
    const intent=records(fresh,1121n)[0],context=rec(f(intent,3n),1120n),ctx=IM.speakerContext(f(context,2n)),effect=records(fresh,1124n)[0];
    expect(key(f(effect,5n))).toBe(key(f(effect,4n)===true?encodeMessage(f(intent,5n),ctx):list([])));
    for(const i of [1,2]){const obs=records(fresh,1129n).find(o=>key(f(o,2n))===key(I.HOLDERS[i]))!,meaning=records(fresh,1130n).find(m=>key(f(m,2n))===key(obs))!;
     const row=interpretReceipt(list([typedIdentifier(1168,u(step+1)),holder(i),signed(step+1),f(obs,4n),f(obs,5n),list([]),topic]));
     expect(key(items(row,'list')[3])).toBe(key(f(meaning,3n)));
     if(items(f(obs,4n),'list').length){validateChannelReceipt(items(row,'list'));mapped[i-1].push(row);}
     const old=s.state.read(I.path(i)).value??IM.emptyKnowledge();expect(key(communicationEstimate(list(mapped[i-1]),false,true))).toBe(key(IM.estimate(old)));
     expect(mapped[i-1]).toHaveLength(items(f(rec(old,1117n),1n),'list').length);
    }
   }else{
    const app=records(fresh,1113n)[0],coords=items(f(app,8n),'list'),intent=records(fresh,1105n)[0],effect=records(fresh,1108n)[0],world=records(fresh,1109n)[0];
    const frame=EF.cases()[name as keyof ReturnType<typeof EF.cases>][step];
    expect(key(f(effect,6n))).toBe(key(list(frame.displayEnabled!==false&&coords.length?[coords[1]]:[])));
    if(coords.length)expect(items(f(intent,5n),'list')).toEqual([false]);else expect(items(f(intent,5n),'list')).toHaveLength(0);
    expect(world).toBeDefined();
    for(const i of [1,2]){const obs=records(fresh,1100n).find(o=>key(f(o,2n))===key(E.HOLDERS[i]))!;
     const row=interpretReceipt(list([typedIdentifier(1168,u(step+1)),holder(i),signed(step+1),encodeMessage(f(obs,4n),1n),u(1),f(obs,8n),topic]));
     if(items(f(obs,4n),'list').length||items(f(obs,8n),'list').length){validateChannelReceipt(items(row,'list'));mapped[i-1].push(row);}
     const old=s.state.read(E.path(i)).value??EM.emptyKnowledge();
     expect(key(communicationEstimate(list(mapped[i-1]),false,true))).toBe(key(EM.estimate(old)));expect(key(cueEstimate(mapped[i-1]))).toBe(key(EM.estimate(old,true)));
    }
   }
   steps.push({at:String(s.clock),receivers:mapped.map(xs=>pack(enc(list(xs)))),actual:pack(enc(list(fresh)))});
  }
  const s=r.snapshot();expect(s.queue).toHaveLength(0);expect(r.diagnostic()).toBeUndefined();
  const expected=(family==='lying'?LF.cases()[name as keyof ReturnType<typeof LF.cases>]:family==='interpretation'?IF.cases()[name as keyof ReturnType<typeof IF.cases>]:EF.cases()[name as keyof ReturnType<typeof EF.cases>]).length;expect(steps).toHaveLength(expected);
  cases.push({name,input:pack(inputBytes),seed:hash(seed),prefixes:steps,state:pack(enc(s.state.canonicalValue())),outputs:pack(enc(list(s.outputs))),trace:pack(enc(list(s.trace))),save:pack(r.save())});
 }
 put(family,{pass:true,programs:names.length,prefixes,receiverChecks:prefixes*2,referenceSeed:13,allQueuesEmpty:true,cases});
},560000);
/* correspondence556 original: every accepted M417_ORIGINAL record under the same name; every non-block value equal;
 * every block equal by sha256 and length. */
it('correspondence556 original operators against accepted M417',()=>{
 const w=JSON.parse(readFileSync(file,'utf8')),old=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M417_ORIGINAL.json','utf8'));let blocks=0;
 const walk=(a:any,b:any,p:string)=>{if(a&&typeof a==='object'&&typeof a.deflateBase64==='string'){expect(b?.sha256,p).toBe(a.sha256);expect(b.length,p).toBe(a.length);blocks++;return;}
  if(a&&typeof a==='object'){expect(b&&typeof b==='object',p).toBe(true);expect(Object.keys(b).sort(),p).toEqual(Object.keys(a).sort());for(const k of Object.keys(a))walk(a[k],b[k],p+'/'+k);return;}expect(b,p).toEqual(a);};
 expect(Object.keys(w).filter(k=>k!=='correspondence556original').sort()).toEqual(Object.keys(old).sort());for(const k of Object.keys(old))walk(old[k],w[k],k);
 console.info('M556 original correspondence',Object.keys(old).length,blocks);expect(w.correspondence556original).toBeUndefined();
 w.correspondence556original={accepted:'docs/planning/ASSEMBLED_CHARACTER_M417_ORIGINAL.json',records:Object.keys(old).length,blocksExact:blocks,classification:'Every record and value equal; every block equal by sha256 and length; rules-independent operators on final production.'};
 writeFileSync(file,JSON.stringify(w,null,2)+'\n');
});
