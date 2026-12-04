/** M437: execute the unchanged M317 gates on final0.186; no source/calibration changes. */
import {vi,expect} from 'vitest';
vi.mock('./fixtures/assembledDecisionCarry',async(importOriginal)=>{
 const old=await importOriginal<typeof import('./fixtures/assembledDecisionCarry')>();
 const {ADAPT_CAPACITY_RULES,ADAPT_CAPACITY_REGISTRY}=await import('../assembled/model');
 const {RELIEF}=await import('../assembled/relief');
 const {PERSON_INFERENCE}=await import('../assembled/personInference');
 const {prepareCharacterModel,createCharacterRun}=await import('../assembled/character');
 const final=<T extends ReturnType<typeof old.fixture>>(b:T):T=>{
  const slots=[...old.items(old.decode(b.s.registry),'list')];expect(slots).toHaveLength(63);
  slots.push(old.list([old.text(RELIEF),old.list([])]),old.list([old.text(PERSON_INFERENCE),old.list([])]));
  old.bytes(old.enc(old.list(slots.slice(0,63))),b.s.registry);
  const next={...b,s:{...b.s,rulesVersion:ADAPT_CAPACITY_RULES,registrySchemaVersion:ADAPT_CAPACITY_REGISTRY,registry:old.enc(old.list(slots))}};
  for(const field of ['initialState','orderedInputs','runSeed'] as const)old.bytes(next.d[field],b.d[field]);
  for(const field of ['parameters','content'] as const)old.bytes(next.s[field],b.s[field]);
  return next;
 };
 return {...old,
  fixture:(...args:Parameters<typeof old.fixture>)=>final(old.fixture(...args)),
  significant:(...args:Parameters<typeof old.significant>)=>final(old.significant(...args)),
  async create(b=final(old.fixture()),at=10n){expect(b.s.rulesVersion).toBe(ADAPT_CAPACITY_RULES);const run=await createCharacterRun(await prepareCharacterModel(b.s),b.d);await old.through(run,at);return {b,run};}
 };
});
import './assembledDecisionCarry.test';
import './assembledDecisionCarryHistory.test';
