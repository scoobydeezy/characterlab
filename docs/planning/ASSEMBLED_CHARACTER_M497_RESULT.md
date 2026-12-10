# M497 — final Family12.3 replay: defining cases 00–07
All 8 original M173 defining cases 00–07 pass unchanged on final0.186, and each equals its
accepted0.167 receipt in every semantic field. In each case the one final character's
historical and current meaning, what its retention law keeps, and whether the cue recalls it
match the original specification, with actual consumed use and selected-only history.
(Wording corrected at M506; the case table and receipts are unchanged.)
This continues the final Family12.3 series (clauses 2 and 5).

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan c9d68631; base c9d68631.
[Checks](ASSEMBLED_CHARACTER_M497_CHECKS.txt), [cases](ASSEMBLED_CHARACTER_M497_CASES.json).
New test assembledDefiningFinalReplay.test.ts is generated from assembledDefiningCarry.test.ts
(receiver: M496 finalMemory over M423 finalCandidate). No production, formal, fixture,
law or assertion change.

| Case | Spec | Historical / current meaning | Retained early | Selected | Accepted0.167 |
| --- | --- | --- | --- | --- | --- |
| 00 | High SignificanceFirst cap1 reh0 cue matching | Qualifies MovingCloser / Qualifies MovingCloser | [3] | [3] | 298 |
| 01 | High SharedProtection cap1 reh0 cue matching | Qualifies MovingCloser / Qualifies MovingCloser | [15] | [15] | 298 |
| 02 | High UseOnly cap1 reh0 cue matching | Qualifies MovingCloser / Qualifies MovingCloser | [15] | [15] | 298 |
| 03 | High AgeOnly cap1 reh0 cue matching | Qualifies MovingCloser / Qualifies MovingCloser | [15] | [15] | 298 |
| 04 | High SignificanceFirst cap1 reh3 cue matching | Qualifies MovingCloser / Qualifies MovingCloser | [3] | [3] | 299 |
| 05 | High SignificanceFirst cap1 reh0 cue matching | Qualifies MovingCloser / Qualifies MovingCloser | [3] | [3] | 299 |
| 06 | High SignificanceFirst cap1 reh0 cue matching | Qualifies MovingCloser / Qualifies MovingCloser | [3] | [3] | 299 |
| 07 | High SignificanceFirst cap0 reh0 cue matching | Qualifies MovingCloser / Qualifies MovingCloser | [] | [] | 299 |

Every queue ends at5001. This batch has 1 three-rehearsal case(s) and 0 retained-but-unselected
early-event case(s). Per case 141–180s. The correspondence compares spec, original
receipt hash, historical/current meaning, acquired memories (allocator IDs included), rehearsals,
retained, selected, retained-but-unselected, access scores and final reads with the single accepted
0.167 PASS receipt; model, run, state and trace hashes are version identity and are recorded.

One collection failure is retained. seq sets CHARACTER_MEMORY_PACKAGE to the M-prefixed
id (M497), while the generated test parsed a bare number and rejected it before any
case ran. The generator now strips a leading M. No assertion changed.

RO005/006/007/009/010/017/019/020/021/022 stay as M310. Next M498: defining cases 08–15. No UI/Campaign4.

Types, cases (00|01), cases (02|03), cases (04|05), cases (06|07),
preservation, boundaries/evidence/research and staged checks pass.
Verification 1596.273s of 1800s (14 logged commands, 1 failed); longest 387.936s.
