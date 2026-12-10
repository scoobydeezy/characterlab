/** M438 plan95334ce6: original eight BODY sources on final0.186. */
import {vi,expect} from 'vitest';
vi.mock('./fixtures/assembledBodyTrajectory',async(importOriginal)=>{
 const original=await importOriginal<typeof import('./fixtures/assembledBodyTrajectory')>();
 const {receiveRoles}=await import('./fixtures/assembledAttentionRolesFinal');
 const {SOCIAL_SOURCE}=await import('../assembled/social');
 const {CONTINUANT_FEATURES}=await import('../assembled/semanticAppearance');
 return {...original,fixture:(...args:Parameters<typeof original.fixture>)=>{
  const b=original.fixture(...args),next=receiveRoles(b);
  expect(next.s.rulesVersion).toBe('rules/assembled-character/0.186-candidate');
  expect(next.d.runSeed).toEqual(b.d.runSeed);
  const {items,decode,list,key,text}=original;
  const before=items(decode(b.d.orderedInputs),'list'),after=items(decode(next.d.orderedInputs),'list');
  expect(after).toHaveLength(before.length);let converted=0;
  for(let i=0;i<before.length;i++){
   const a=items(before[i],'list'),n=[...items(after[i],'list')];
   if(key(a[2])===key(SOCIAL_SOURCE)){
    converted++;const p=items(a[3],'list'),v=[...items(n[3],'list')];
    expect(items(v[3],'list')).toEqual([p[3],false,false,false]);v[3]=p[3];
    const form=items(v[4],'list');expect(form).toHaveLength(2);expect(form[1]).toEqual(list([]));
    expect(form[0]).toEqual(list(items(p[4],'list').map(x=>list([text(CONTINUANT_FEATURES.find(x=>x.endsWith('person-form'))!),x,true]))));v[4]=p[4];
    const cues=items(v[5],'list'),old=items(p[5],'list');expect(cues).toHaveLength(old.length);
    for(let j=0;j<cues.length;j++){const c=items(cues[j],'list');expect(c).toHaveLength(4);expect(c[0]).toEqual({kind:'unsigned',value:1n});expect(c[3]).toBe(true);expect(list(c.slice(1,3))).toEqual(old[j]);}v[5]=p[5];
    expect(items(v[7],'list')).toEqual([...items(p[7],'list'),list([])]);v[7]=p[7];
    expect(v).toEqual(p);n[3]=p.length?list(p):list([]);
   }
   expect(list(n)).toEqual(before[i]);
  }
  expect(converted).toBe(3);console.info('M438 reversible original encounter payloads7/8/10; all other input values exact');
  return next;
 }};
});
import './assembledBodyFinalAssertions';
