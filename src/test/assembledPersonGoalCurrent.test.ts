import {it,expect,afterEach} from 'vitest';
import {fixture,start,rec,f,items,key,decode,enc,list,text,C,type CanonicalValue} from './fixtures/assembledPersonInferenceRich';
import {ATTRIBUTED_KNOWLEDGE_RULES,ATTRIBUTED_KNOWLEDGE_REGISTRY} from '../assembled/model';
import {personInferencePath} from '../assembled/personInference';
import {restoreAuthoritativeState} from '../substrate/state';
// @ts-expect-error evidence IO.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error evidence compression.
import {inflateRawSync,deflateRawSync} from 'node:zlib';
// @ts-expect-error evidence hash.
import {createHash} from 'node:crypto';
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),pack=(v:Uint8Array)=>({sha256:hash(v),length:v.length,deflateBase64:deflateRawSync(v).toString('base64')});
const tag=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='list'&&v.items.length&&typeof v.items[0]!=='boolean'&&v.items[0].kind==='text'?v.items[0].value:undefined;
const fraction=(v:CanonicalValue)=>typeof v!=='boolean'&&v.kind==='rational'?v.numerator+'/'+v.denominator:'not rational';
let pending:Awaited<ReturnType<typeof start>>|undefined;
afterEach(ctx=>{if(ctx.task.result?.state==='fail'&&pending)writeFileSync('docs/planning/ASSEMBLED_CHARACTER_M392_GOAL_FAILURE.json',JSON.stringify({failure:String(ctx.task.result.errors),terminal:pack(pending.r.save())},null,2)+'\n');});
it('person392 opposite goal consumer',async()=>{
 const b=fixture('goal'),slots=[...items(decode(b.s.registry),'list')],decl=items(slots[64],'list'),binding=[...items(items(decl[1],'list')[0],'list')];binding[1]=list(items(binding[1],'list').map(v=>{const a=[...items(v,'list')];if(key(a[0])===key(b.task))a[2]=true;return list(a);}));slots[64]=list([decl[0],list([list(binding)])]);
 const x=await start({...b,s:{...b.s,rulesVersion:ATTRIBUTED_KNOWLEDGE_RULES,registrySchemaVersion:ATTRIBUTED_KNOWLEDGE_REGISTRY,registry:enc(list(slots))}});pending=x;
 for(let i=0;i<40;i++){if(!await x.r.settleNextInstant())break;expect(i).toBeLessThan(39);}
 const out=items(decode(x.r.snapshot().outputs),'list'),joint=out.filter(v=>tag(v)==='assembled-body-appraisal/0.1'),rows=joint.slice(2).map(v=>items(items(v,'list')[4],'list').map(v=>items(v,'list')).find(v=>key(v[0])===key(b.task))!);
 expect(rows).toHaveLength(2);for(const r of rows)expect(r,'live opposite-goal appraisal').toHaveLength(5);
 expect(rows.map(v=>fraction(v[3]))).toEqual(['11/480','11/1200']);for(const r of rows)expect(r[4]).toEqual(r[3]);
 const prior=JSON.parse(readFileSync('docs/planning/ASSEMBLED_CHARACTER_M390_EVIDENCE.json','utf8')).goal,oldSafe=decode(inflateRawSync(Uint8Array.from(atob(prior.safe.deflateBase64),c=>c.charCodeAt(0)))),oldState=restoreAuthoritativeState(items(oldSafe,'list')[0]),state=restoreAuthoritativeState(decode(x.r.snapshot().state));
 expect(state.read(personInferencePath(C,b.target)).value).toEqual(oldState.read(personInferencePath(C,b.target)).value);
 const file='docs/planning/ASSEMBLED_CHARACTER_M392_GOAL.json';expect(existsSync(file)).toBe(false);expect(x.r.diagnostic()).toBeUndefined();writeFileSync(file,JSON.stringify({pass:true,from:'0.172 desired=false',to:'0.173 desired=true',sameAdmittedEvidenceAndBeliefs:true,priorCoordinates:['11/160','33/400'],coordinates:rows.map(v=>fraction(v[3])),terminal:pack(x.r.save())},null,2)+'\n');
},560000);
