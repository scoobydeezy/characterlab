# M461 — final HABIT replay: acquisition, correction and relearning
The one final character learns a cue-specific habit from what it perceives about
its own actual practice. That habit offers its action for another live goal, and
equal reward expectations with different histories give different choices. Control
holds the habit and then releases it. Corrective information changes the reward
expectation without erasing the habit; a later attempt perceived as unrewarding
weakens it below threshold. M290 and M291 pass unchanged on final0.186.
This is the first package of the final HABIT/Family12.9 series.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan6c53034e; base9c2213ec.
[Checks](ASSEMBLED_CHARACTER_M461_CHECKS.txt), [evidence](ASSEMBLED_CHARACTER_M461_EVIDENCE.json).
Three new test paths: receiver fixtures/assembledHabitFinal.ts,
assembledGeneralHabitFinal.test.ts and assembledHabitRelearningFinal.test.ts. Both
tests are generated from M290/M291 with unchanged assertions. No production, formal,
source, law or scenario change; the M290/M291 files and evidence are unchanged.

Receiver: the exact M290/M291 0.167 fixtures; only the version identity changes.
The registry prefix of63 slots is byte-exact, followed by empty RELIEF and
PERSON_INFERENCE slots (65). Parameters, content, S0, inputs and seed are exact, and
each run first checks its registry, initial and input hashes against the accepted
receipt.

| Case | A probability9 /10 /11 | Actions | Habit A |
| --- | --- | --- | --- |
| M290 recent | 1/2,1/2,1/2 | A,A,A | 1/2 |
| M290 remote | 0,0,0 | B,B,B | 1/16 |
| M290 other cue | 0,0,0 | B,B,B | 1/2 (cue inactive) |
| M290 controlled | 0,0,1/2 | B,B,A | 1/2; held9/10, released11 |
| M291 trained | 1/2,1/2,1/2 | A,A,A | 7/8, mean750 |
| M291 untrained | 0,0,0 | B,B,B | 0, mean0 |
| M291 reversed | 0,0,0 | B,B,B | 7/16, mean600 |
| M291 correction denied/absent | 1/2,1/2,1/2 | B,B,B | 7/8, mean1000; equal views |

Recent and remote have identical means (A200/B1000) but different histories. Every
probe has a live other-task motive and both routes known available; it reads both
habit owners and executes its choice with an Applied effect. The seam controls pass:
duplicate idempotent, missing history, unseen cue, Unknown/KnownUnavailable and zero
motive. Controlled save8 and reversed save8 restore every later complete byte through
the natural end.

Correspondence: every non-block value equals M290/M291's. That covers acquired
journals, means, strengths, samples, learning stages, alternatives, motives, offers,
held flags, probabilities, choices and signals. All 27 decision-resolution hashes are
also identical. All 14 saves (8 M290 prefix/terminal, 6 M291) and their 10,310 trace
rows correspond with accepted0.167 through the shared reader. State, queue, allocator,
inputs, outputs and every trace field are exact except model/run identity. The four
or seven formation rows per save are all P=0 and read under the exact zero-P0.180
rule; no save needed the strict reader. The two seam captures are byte-exact. So
0.168–0.186 are inert for these habit gates. Activation was already0 at0.167.

Kept at M290/M291 as historical or within-version controls: repeat290/repeat291
independent repeats and retained290 (the0.166 control). Determinism is covered by
the restore-continuations and exact correspondence with the accepted saves, which
were themselves repeated. RO010/015/020 stay conditional; MEC habit/learning/body
distinctions are preserved. Next M462: M367 overlap with live reward and M368
resistance. Corpus19/21; HABIT, REL and nine work-order conditions remain. No UI/Campaign4.

Raw3,794,421 bytes are archived losslessly in2,735,169 bytes; exact path/hash and restore verified.

Types, M290 four cases, M291 five arms, correspondence461, preservation, boundaries/evidence/research
and staged checks pass. Verification 1405.855s of 1800s (12 commands, none failed); longest 420.247s. No rerun.
