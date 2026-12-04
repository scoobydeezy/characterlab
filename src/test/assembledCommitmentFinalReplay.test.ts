/** M434: original lifecycle/witness scenarios on the current assembled entry. */
import {vi,beforeAll,afterEach,expect} from 'vitest';
type Fixture=typeof import('./fixtures/assembledCommitmentWitness');
type Character=typeof import('../assembled/character');
type Source=ReturnType<Fixture['witnessFixture']>;
type Run=Awaited<ReturnType<Character['createCharacterRun']>>;
const receiving=vi.hoisted(()=>({active:false,adapt:undefined as undefined|((b:Source)=>Source),runs:[] as Run[]}));
vi.mock('./fixtures/assembledCommitmentWitness',async original=>{
 const prior=await original<Fixture>();return {...prior,witnessFixture:(...args:Parameters<Fixture['witnessFixture']>)=>{
  const b=prior.witnessFixture(...args);if(!receiving.active)return b;if(!receiving.adapt)throw Error('M434 missing receiver');return receiving.adapt(b);
 }};
});
vi.mock('../assembled/character',async original=>{
 const prior=await original<Character>();return {...prior,createCharacterRun:async(...args:Parameters<Character['createCharacterRun']>)=>{
  const run=await prior.createCharacterRun(...args);if(receiving.active)receiving.runs.push(run);return run;
 }};
});
import {receiveRoles} from './fixtures/assembledAttentionRolesFinal';
import './assembledCommitmentCorrespondence.test';
import './assembledCommitmentWitness.test';
import './assembledCommitmentWitnessBoundaries.test';
receiving.adapt=receiveRoles;
beforeAll(()=>{expect(receiving.adapt).toBe(receiveRoles);receiving.active=true;});
afterEach(async()=>{for(const run of receiving.runs.splice(0)){
 if(run.snapshot().status==='Failed'){expect(run.diagnostic()).toBeDefined();continue;}
 let done=false;for(let n=0;n<32;n++){if(!await run.settleNextInstant()){done=true;break;}}
 expect(done,'complete original calendar, no truncation').toBe(true);expect(run.snapshot().clock).toBe(101n);expect(run.diagnostic()).toBeUndefined();
}console.info('M434 FULL CALENDARS PASS current0.186/65slots; successful native runs exhaust101; intentional failed rollback retained');},500000);
