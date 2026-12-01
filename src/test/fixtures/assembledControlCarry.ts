/** Current control/intention receiving; legacy WORK and every original input stay fixed. */
import {expect} from 'vitest';
import {changeDefinition} from './assembledCharacter';
import {start as nativeStart,items,decode,enc,list,text,hash,q} from './assembledActivationNative';
import {GENERAL_HABIT_RULES,GENERAL_HABIT_REGISTRY,ATTEMPT_RECEIPT_RULES} from '../../assembled/model';
import {BENEFIT} from '../../assembled/delayedBenefit';
import {COUNT} from '../../assembled/countedGoal';
export function current<T extends Parameters<typeof nativeStart>[0]>(base:T){
 expect(base.s.rulesVersion,'unmodified original fixture').toBe(ATTEMPT_RECEIPT_RULES);
 expect(items(decode(base.s.registry),'list')).toHaveLength(61);
 const activated=changeDefinition(base.s,'definition/task-reason-dice',2n,q(0,1));
 expect(changeDefinition(activated,'definition/task-reason-dice',2n,q(37,100)).registry).toEqual(base.s.registry);
 const s={...activated,rulesVersion:GENERAL_HABIT_RULES,registrySchemaVersion:GENERAL_HABIT_REGISTRY,
 registry:enc(list([...items(decode(activated.registry),'list'),list([text(BENEFIT),list([])]),list([text(COUNT),list([])])]))};
 expect(enc(list(items(decode(s.registry),'list').slice(0,61)))).toEqual(activated.registry);
 expect(s.parameters).toEqual(base.s.parameters);
 return {...base,s,mapping:{priorRules:base.s.rulesVersion,rules:s.rulesVersion,priorRegistry:hash(base.s.registry),registry:hash(s.registry),parameters:hash(s.parameters),initial:hash(base.d.initialState),inputs:hash(base.d.orderedInputs),seed:hash(base.d.runSeed),delta:'activation0; unchanged61 normalized slots; empty BENEFIT/COUNT; original legacy WORK timing'}};
}
export async function start<T extends Parameters<typeof nativeStart>[0]>(b:T){return nativeStart(current(b));}
