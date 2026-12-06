/** M467 final0.186 receiving for M330's exact item-bound substitution fixture:
 * candidate249 + current (0.167) as in assembledAlternativesCarry, then M461's
 * version-only finalHabit. Original scenarios, inputs and seeds are unchanged. */
import {expect} from 'vitest';
import {candidate249,replay249,replay250} from './assembledSubstitutionCurrent';
import {fixture as substitution,type Case} from './assembledSubstitutionReplay';
import {fixture as outcome,type Case as Outcome} from './assembledRewardOutcomeBoundaries';
import {current} from './assembledAlternativesCarry';
import {start as nativeStart} from './assembledActivationNative';
import {finalHabit} from './assembledHabitFinal';
export function fixture(name:Case){
 expect(replay249||replay250,'explicit original item-binding mapping enabled').toBe(true);
 const originalBinding=candidate249(substitution(name),name),b=current(originalBinding);return finalHabit({...b,originalBinding});
}
export async function start(name:Case){const b=fixture(name),x=await nativeStart(b);return {b,m:x.m,run:x.r};}
/** M468: M332's exact outcome fixture through the same binding. */
export function outcomeFixture(name:Outcome){
 expect(replay249||replay250,'explicit original item-binding mapping enabled').toBe(true);
 const originalBinding=candidate249(outcome(name),name),b=current(originalBinding);return finalHabit({...b,originalBinding});
}
export async function startOutcome(name:Outcome){const b=outcomeFixture(name),x=await nativeStart(b);return {b,m:x.m,run:x.r};}
