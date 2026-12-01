/** Current receiving preserves existing delayed/count/horizon/work declarations. */
import {expect} from 'vitest';
import {start as nativeStart,items,decode,enc,list,text,hash} from './assembledActivationNative';
import {GENERAL_HABIT_RULES,GENERAL_HABIT_REGISTRY,BENEFIT_RULES,HORIZON_POLICY_RULES,WORK_CUE_RULES} from '../../assembled/model';
import {COUNT} from '../../assembled/countedGoal';
export function current<T extends Parameters<typeof nativeStart>[0]>(base:T){
 expect([BENEFIT_RULES,HORIZON_POLICY_RULES,WORK_CUE_RULES]).toContain(base.s.rulesVersion);
 const slots=items(decode(base.s.registry),'list');expect(slots.length).toBe(base.s.rulesVersion===BENEFIT_RULES?62:63);
 const s={...base.s,rulesVersion:GENERAL_HABIT_RULES,registrySchemaVersion:GENERAL_HABIT_REGISTRY,
 registry:slots.length===62?enc(list([...slots,list([text(COUNT),list([])])])):base.s.registry};
 expect(enc(list(items(decode(s.registry),'list').slice(0,slots.length)))).toEqual(base.s.registry);
 expect(s.parameters).toEqual(base.s.parameters);
 return {...base,s,mapping:{priorRules:base.s.rulesVersion,rules:s.rulesVersion,priorRegistry:hash(base.s.registry),registry:hash(s.registry),parameters:hash(s.parameters),initial:hash(base.d.initialState),inputs:hash(base.d.orderedInputs),seed:hash(base.d.runSeed),delta:'version only; preserve original declarations and inputs; append empty COUNT only to62-slot source'}};
}
export async function start<T extends Parameters<typeof nativeStart>[0]>(base:T){return nativeStart(current(base));}
