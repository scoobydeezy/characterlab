# M483 — final HABIT replay: costly cohort, restores, rollback and harm
The one final character's costly learning is real and persistent. In the 24-run cohort
every main seed repeats the costly action during distraction. Each of the four actual
harms (probes11..14) is learned, read as prior evidence at the next decision and
weighed against the maintained goal. Every decision is deterministic (Auto, no draws).
Restores before, during and after the costly lapse continue exactly. A fault after
the harm patch rolls back without touching committed state. Harm learning has its own
owner and domain. M378's harm domains, M379's restores, rollback and actual harm, and
M383's complete cohort pass unchanged on final0.186. This is the twenty-third package
of the final HABIT/Family12.9 series (costly reward, 12.9-11).

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan1681e4d2; base1681e4d2.
[Checks](ASSEMBLED_CHARACTER_M483_CHECKS.txt), [evidence](ASSEMBLED_CHARACTER_M483_EVIDENCE.json).
M479's assembledCostlyRewardFinal.test.ts and assembledHarmFinal.test.ts run with
CHARACTER_MEMORY_PACKAGE=M483 (plan id filled in). No production, formal, fixture or
reader change.

| Gate | Final0.186 |
| --- | --- |
| restore379 | final main0 saves8/11/16 restore directly; 26/23/18 later prefixes and the terminal save exact |
| actual harm379 | actual applied harm at11,12,13,14 in final main0's world outputs; prior/after means as recorded |
| rollback379 | fault after the harm patch at3: clock/state/outputs/trace unchanged, faulted save refused, snapshot isolated, restore continues exactly |
| cohort383 | 24 runs/816 whole-save prefixes; 192 Auto decisions, 0 rolls; all eight seeds repeat costly action; analytical probabilities change for all 8 seeds, effective choices for none |
| harm378 | 16 finite masks, 10 malformed rejects, owner/scope/append-only, initial learned state and old version rejected; 8 actual prior reads, 8 writes |

Correspondence: every record equals M378/M379/M383's semantically except checkpoint
and terminal hashes; the cohort's per-run rows, world rows and counts are equal. The
rollback checkpoint save corresponds with accepted0.169 through the shared reader (84
trace rows, formation P=0, exact). The restores read M479's final saves, which already
correspond.

Costly cohort replay is complete (M479–483). M379's 0.168 old-branch replay and
original50 (campaign3 costly models) stay historical. RO010/015/020 stay conditional.
Next M484–485: costly controls (M384–M387). Corpus19/21; HABIT, REL and nine
work-order conditions remain. No UI/Campaign4.

Raw90,339 bytes (below1MiB) are committed directly, not archived.

Types, restore8/11 + actual harm, restore16 + rollback, cohort, harm, correspondence483,
preservation, boundaries/evidence/research and staged checks pass. Verification
1252.278s of 1800s (13 logged commands, 0 failed); longest 440.032s.
