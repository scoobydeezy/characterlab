# Current work — M461 final HABIT replay: acquisition, correction and relearning
Full acceptance delegated2026-12-04; production063bdd726b79bf751d5606ef90334f5343e5854c,
rules/registry0.186. Corpus19/21; final families12.5/12.6/12.8/12.10. Baseline9c2213ec.
| Research obligations | **1 active / 17 conditional / 0 unowned** |

## Bounded card (before code)
HABIT follows MULTI in corpus row order. C-HABIT is mapped at0.89 (M118); its
current-version witnesses are M290/M291/M367 (0.167), carried to0.169 by M387. Family12.9
is accepted at0.169 (M388, from M290–M387). Provisional final series, with each card
re-bounded before code: M461 M290+M291; M462 M367 overlap+M368 resistance;
M463 reinforcement M364–366; M464 tolerance M325, absence M369, substitution
M330–335; M465 craving M370/371 and relapse M372–377; M466+ costly M378–387 and joint
M388; then acceptance of C-HABIT and all eleven Family12.9 clauses.
Capability: perceived outcomes of actual practice acquire a cue-specific habit. It
offers its action for another live goal; equal reward means with different histories
give different probabilities. Control holds it and releases it. Corrective
information changes the expectation without erasing the habit; a later perceived
unrewarding attempt weakens it below threshold. Privacy arms are equal.
Receiver (new fixtures/assembledHabitFinal.ts): the exact M290/M291 0.167 fixtures,
version identity only. The registry prefix of63 slots stays exact, plus empty RELIEF and
PERSON_INFERENCE (65); parameters, content, S0, inputs and seed exact (assembledControlFinal precedent).
0.167 already has activation0, so no behavioral change is predicted.
Tests: assembledGeneralHabitFinal.test.ts (M290 recent/remote/other-cue/controlled
and recent seam controls) and assembledHabitRelearningFinal.test.ts (M291 five arms,
privacy and correspondence461), generated from M290/M291 with unchanged assertions.
Evidence: ASSEMBLED_CHARACTER_M461_EVIDENCE.json under m290/m291, failures retained.
Dropped as historical/within-version (kept at M290/M291): repeat290/repeat291
independent repeats and retained290 (0.166 control). Restore-continuation in
controlled/reversed and exact correspondence with the accepted saves cover determinism.
Predeclared comparison with M290/M291: every non-block value (acquired journals,
means, strengths, samples, stages, alternatives, probes' motives, offers, held flags,
probabilities, choices, signals) is equal except the registry hash, decision-resolution
hashes and trace hashes. Those three embed model identity; they are recorded and read
through save correspondence. Every prefix8/terminal save corresponds through the
shared reader: all state/queue/allocator/inputs, outputs and trace fields are exact
except model/run identity, with formation rows under the exact zero-P0.180 rule
(strict reader where P>0). Seam captures are byte-exact. Any other difference fails
first, is retained and diagnosed; a behavioral difference stops for escalation.
RO010/015/020 conditional; MEC habit/learning/body distinctions preserved.
Budget: 1800s, 600s per check; 20 files/5MiB evidence (projected ~4MiB raw, archived).
Vitest from an upper-case C:/ cwd. Checks serial: types; M290 recent/remote/other-cue;
M290 controlled; M291 trained/untrained/denied; M291 reversed/absent; correspondence461;
preservation; boundaries/evidence/research; staged/git-size.
