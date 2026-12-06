# M463 — final HABIT replay: reinforcement cohort seeds0..3
When the one final character perceives the outcome of a freely chosen action, that
action's learned expectation rises from500 to667 and its next probability from1/2
to2/3, changing later actual choices. With perception withheld, the same
executions leave its estimates unchanged. M293's fixed cohort seeds0..3 pass
unchanged on final0.186. This is the third package of the final HABIT/Family12.9
series; seeds4..7 (M464) and controls/privacy (M465) follow.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan9c818c1b; base9610f8d1.
[Checks](ASSEMBLED_CHARACTER_M463_CHECKS.txt), [evidence](ASSEMBLED_CHARACTER_M463_EVIDENCE.json).
Two new test paths: receiver fixtures/assembledReinforcementFinal.ts, which wraps the
exact M293 fixture in M461's version-only receiver, and assembledReinforcementFinal.test.ts,
which is generated from M293 with unchanged assertions; M464 reuses it. No production,
formal, source, law, seed or header change.

| Seed | Full choices7..11 | Withheld choices7..11 | Shared draws | Different |
| --- | --- | --- | --- | --- |
| 0 | A,B,B,B,A | A,B,A,B,A | 10 | yes |
| 1 | B,B,A,B,B | B,B,A,B,B | 10 | no (M293's null retained) |
| 2 | B,A,B,A,B | B,A,B,B,B | 10 | yes |
| 3 | B,A,A,B,B | B,A,B,A,B | 12 | yes |

In every pair, the first resolution, expression and probability (1/2,1/2) are equal
across arms. The first reinforced action's next probability is2/3. Every probe has a
live motive, both candidates admitted, Base signals consuming the previous admitted
receipts, and an Applied effect. Full arms record each perceived outcome, while
withheld arms keep the acquired500/500. Seed0 full save6 restores every later
complete byte through the natural end.

Correspondence: every non-block value equals M293's. That covers acquired records,
per-probe origins, reasons, motives, beliefs, habits, admissions, choices,
probabilities, signals and supports, and the raw/resolution/expression hashes. It
also covers draws (keys, spans, results, first candidates and record hashes), effects,
after-states and pair records; only the registry hash differs. All 9 saves (seed0
prefix6 and eight terminals) and 7,329 trace rows correspond with accepted0.167
through the shared reader. Every field is exact except model/run identity; formation
rows are all P=0 under the exact zero-P0.180 rule, and no save needed the strict
reader. The 8 timed headers are byte-exact.

Kept at M293, not rerun: the independent repeat293; the restore-continuation and exact
correspondence with the accepted, repeated saves cover determinism. M293's original
five-law receipts stay historical. The count of changed pairs is not a population
rate, and the claim stays the expectation-mediated loop while both options remain
positive. RO010/015/020 stay conditional. Next M464: seeds4..7 and the combined
cohort. Corpus19/21; HABIT, REL and nine work-order conditions remain. No UI/Campaign4.

Raw3,151,040 bytes are archived losslessly in2,126,457 bytes; exact path/hash and restore verified.

Types, pairs seeds0..3, correspondence, preservation, boundaries/evidence/research and staged
checks pass. Verification 1084.195s of 1800s (10 commands, 0 failed); longest 538.398s. No rerun.
