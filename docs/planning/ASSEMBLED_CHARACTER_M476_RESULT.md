# M476 — final HABIT replay: relapse boundary restores
The one final character's acquired history, lapse and recovery survive direct
restoration before (9), during (12) and after (13) the distraction. Final main0's
packed saves from M472 restore directly; every later prefix save before/after,
continuation flag and the terminal save match the original final run through natural
completion at101. M374's native restores pass unchanged on final0.186. This is the
sixteenth package of the final HABIT/Family12.9 series (relapse, 12.9-10).

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan cf52089d; base cf52089d.
[Checks](ASSEMBLED_CHARACTER_M476_CHECKS.txt), [evidence](ASSEMBLED_CHARACTER_M476_EVIDENCE.json).
M472's assembledRelapseFinal.test.ts runs with CHARACTER_MEMORY_PACKAGE=M476 (plan id
filled in). These are actual restorePreparedCharacterRun calls, distinct from the
per-pair independent every-prefix runs. No production, formal, fixture or reader change.

| Boundary | Restored from | Later prefixes and terminal |
| --- | --- | --- |
| 9 (before distraction) | M472 main0 save9 | exact through101 |
| 12 (distraction) | M472 main0 save12 | exact through101 |
| 13 (recovery) | M472 main0 save13 | exact through101 |

Correspondence: the three records equal M374's semantically (pass, exact prefix, exact
full continuation). Only the source hash of src/assembled/character.ts differs, as
identity (844eaef0… at0.168, b28ccd4e… at final). There are no compressed blocks; the
restored saves are M472's, which already correspond with0.168.

M475's result wording is corrected in this commit: seed6 keeps p(A)=259/384 at12 but
samples B (the retained null). Its table and cohort record were already right.
Original31 stays historical (campaign3 control models, candidate-independent).
RO010/015/020 stay conditional. Next M477–478: the ten M377 relapse controls.
Corpus19/21; HABIT, REL and nine work-order conditions remain. No UI/Campaign4.

Raw1,873 bytes (below1MiB) are committed directly, not archived.

Types, restore9, restore12, restore13, correspondence476, preservation,
boundaries/evidence/research and staged checks pass. Verification 678.976s of 1800s
(12 logged commands, 0 failed); longest 191.286s.
