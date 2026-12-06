# Current work — M462 final HABIT replay: overlap with live reward and resistance
Full acceptance delegated2026-12-04; production063bdd726b79bf751d5606ef90334f5343e5854c,
rules/registry0.186. Corpus19/21; final families12.5/12.6/12.8/12.10. Baseline3ae94e99.
| Research obligations | **1 active / 17 conditional / 0 unowned** |

## Bounded card (before code)
Second package of the final HABIT/Family12.9 series (M461 recorded the series).
Capability: with both task motives live and reward expectations already admitting
both actions, recent versus remote practice still changes A from 0 to55/144 (M367).
Control can lose maintained access while retaining the goal, and a reminder restores
inhibition without deleting learning. A denied board cue equals an absent one, and
disabled inhibition leaves55/144 throughout (M368).
Receiver: M461's version-only fixtures/assembledHabitFinal.ts over the exact
M367/M368 0.167 fixtures, including M367's timed comparison header. M368 disabled
keeps its own registry edit (sleep-slot inhibition flag). Each run first checks its
prior registry, initial and input hashes against the accepted receipt.
Tests (generated, assertions unchanged): assembledHabitOverlapFinal.test.ts (M367
recent/remote/other-cue/controlled and comparisons) and
assembledHabitResistanceFinal.test.ts (M368 supported/lost/hidden/absent/disabled,
comparisons and correspondence462). Evidence ASSEMBLED_CHARACTER_M462_EVIDENCE.json
under m367/m368; failures retained.
Kept at M367/M368, not rerun: the independent repeats; M367's saved origin/reader/
decision diagnoses of its own retained failures (historical); M368's reconciliation
record. Restore-continuations (controlled save8, lost save9) and exact correspondence
with the accepted, repeated saves cover determinism.
Predeclared comparison with M367/M368: every non-block value (acquired/learned
records, motives, admissions, offers, held/maintained/inhibit, origins, signals,
background signals, probabilities, pA, choices, modes, raw/expression hashes, draws,
comparisons) is equal. The exceptions are registry and trace-row hashes (resolution,
candidateTrace), which embed model identity. All 18 prefix/terminal saves correspond
through the shared reader (exact except model/run identity; zero-P0.180 rule, or the
strict reader where P>0). M367 headers are byte-exact; M368 control trace rows and
observer views are within-version (hidden=absent asserted), with equality to
0.167 recorded. Any other difference fails first, is retained and diagnosed;
behavioral change stops for escalation.
RO010/015/020 conditional; MEC habit/learning/body/control distinctions preserved.
Budget: 1800s, 600s per check (projected ~1450s); if failures exhaust it, the rest
splits to M463. 20 files/5MiB evidence (projected ~5MiB raw, archived; an
evidence-only overrun follows the M456 precedent and is flagged). Vitest from an
upper-case C:/ cwd. Checks serial: types; M367 recent/remote/other-cue; M367
controlled+comparisons; M368 supported/hidden/absent/disabled; M368 lost+comparisons+
correspondence462; preservation; boundaries/evidence/research; staged/git-size.
