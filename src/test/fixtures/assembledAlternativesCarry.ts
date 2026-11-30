/** Current Family12.2 receiving adapter; original scenarios remain unchanged. */
import {expect} from 'vitest';
import {candidate249,native249,replay249,replay250} from './assembledSubstitutionCurrent';
import {fixture as substitution,type Case} from './assembledSubstitutionReplay';
import {fixture as outcome,type Case as Outcome} from './assembledRewardOutcomeBoundaries';
import {lift,start as nativeStart,items,decode,enc,list,text,hash} from './assembledActivationNative';
import {GENERAL_HABIT_RULES,GENERAL_HABIT_REGISTRY} from '../../assembled/model';
import {BENEFIT} from '../../assembled/delayedBenefit';
import {COUNT} from '../../assembled/countedGoal';
export function current<T extends Parameters<typeof lift>[0]>(base:T){
 const b=lift(base),slots=items(decode(b.s.registry),'list');expect(slots).toHaveLength(61);
 const s={...b.s,rulesVersion:GENERAL_HABIT_RULES,registrySchemaVersion:GENERAL_HABIT_REGISTRY,registry:enc(list([...slots,list([text(BENEFIT),list([])]),list([text(COUNT),list([])])]))};
 expect(enc(list(items(decode(s.registry),'list').slice(0,61)))).toEqual(b.s.registry);
 return {...b,s,mapping:{...b.mapping,registry:hash(s.registry),delta:b.mapping.delta+'; empty BENEFIT/COUNT; current0.167'}};
}
function bind<T extends Parameters<typeof lift>[0] & Parameters<typeof candidate249>[0]>(base:T,name:string){
 expect(replay249||replay250,'explicit original item-binding mapping enabled').toBe(true);
 const originalBinding=candidate249(base,name),b=current(originalBinding);return {...b,originalBinding};
}
export async function start(name:Case){const b=bind(substitution(name),name),x=await nativeStart(b);return {b,m:x.m,run:x.r};}
export async function startOutcome(name:Outcome){const b=bind(outcome(name),name),x=await nativeStart(b);return {b,m:x.m,run:x.r};}
export function nativeCarry(b:Awaited<ReturnType<typeof start>>['b'],run:Awaited<ReturnType<typeof start>>['run']){
 const old=native249(b.originalBinding,run);expect(old.native?.mapping).toBeDefined();
 return {native:{...old.native,rules:b.s.rulesVersion,currentMapping:b.mapping}};
}
