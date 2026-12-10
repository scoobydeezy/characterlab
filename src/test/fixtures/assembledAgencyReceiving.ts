/** Current agency receiving; accepted sources and controls remain immutable. */
import {expect} from 'vitest';
import {promote} from './assembledSkillCarry';
import {current} from './assembledSkillCurrent';
import {AuthoritativeState,restoreAuthoritativeState,statePathValue} from '../../substrate/state';
import {receivingRecord} from '../../assembled/codecs';
import type {CanonicalValue} from '../../substrate/canonicalEncoding';
import {items,decode,enc,key} from './assembledSkillDisuse';
// @ts-expect-error Evidence identity.
import {createHash} from 'node:crypto';
// @ts-expect-error Durable evidence.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
// @ts-expect-error Lossless saved trace.
import {deflateRawSync} from 'node:zlib';
// @ts-expect-error Package selection only, never model selection.
import {env} from 'node:process';
export const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex');
export const evidence=()=> 'docs/planning/ASSEMBLED_CHARACTER_'+(env.CHARACTER_MEMORY_PACKAGE??'M356')+'_EVIDENCE.json';
export function put(name:string,value:unknown){const path=evidence(),e=existsSync(path)?JSON.parse(readFileSync(path,'utf8')):{candidate:'0.167',production:'133043a5'};e[name]=value;writeFileSync(path,JSON.stringify(e,null,2)+'\n');}
export const zipped=(b:Uint8Array)=>({length:b.length,sha256:hash(b),deflateBase64:deflateRawSync(b).toString('base64')});
export function receive<T extends Parameters<typeof promote>[0]>(b:T){
 const donor=current(promote(b)),originalState=restoreAuthoritativeState(decode(b.d.initialState)),all=restoreAuthoritativeState(decode(donor.d.initialState)).entries();
 const extra=all.filter(e=>!originalState.read(e.path).presence),excluded=extra.filter(e=>![455n,1600n].includes(e.path.rootStateTypeId)),added=extra.filter(e=>[455n,1600n].includes(e.path.rootStateTypeId));
 const next={...donor,d:{...donor.d,initialState:enc(new AuthoritativeState([...originalState.entries(),...added]).canonicalValue())}};
 const old=items(decode(b.s.registry),'list'),now=items(decode(next.s.registry),'list');
 expect(old).toHaveLength(55);expect(now).toHaveLength(63);
 expect(next.d.orderedInputs,'original source operands').toEqual(b.d.orderedInputs);
 expect(next.d.runSeed).toEqual(b.d.runSeed);
 const changed=old.flatMap((v,i)=>key(v)===key(now[i])?[]:[i]);
 return {...next,receiving:{...next.receiving,addedInitial:added.map(e=>key(statePathValue(e.path))),excludedDonorInitial:excluded.map(e=>({path:key(statePathValue(e.path)),value:key(e.value)})),rejectedDonorInitialHash:hash(donor.d.initialState),priorRules:b.s.rulesVersion,currentRules:next.s.rulesVersion,changedSlots:changed,originalRegistry:hash(b.s.registry),registry:hash(next.s.registry),originalParameters:hash(b.s.parameters),parameters:hash(next.s.parameters),originalInitial:hash(b.d.initialState),initial:hash(next.d.initialState),inputs:hash(b.d.orderedInputs),seed:hash(b.d.runSeed)}};
}

export {receivingRecord as rec};
export function outputs(bytes:Uint8Array|CanonicalValue,type:bigint){return items(bytes instanceof Uint8Array?decode(bytes):bytes,'list').filter(v=>typeof v!=='boolean'&&v.kind==='record'&&v.schema.typeId===type).map(v=>receivingRecord(v,type));}
