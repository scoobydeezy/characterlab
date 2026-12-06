# Current work — M465 final HABIT replay: reinforcement controls and privacy
Full acceptance delegated2026-12-04; production063bdd726b79bf751d5606ef90334f5343e5854c,
rules/registry0.186. Corpus19/21; final families12.5/12.6/12.8/12.10. Baseline56f6ba0f.
| Research obligations | **1 active / 17 conditional / 0 unowned** |

## Bounded card (before code)
Fifth package of the final HABIT/Family12.9 series; completes reinforcement (12.9-6).
Capability: learning is retained without acting when demand or access is absent.
Unseen practice leaves known zero; disabled learning leaves unknown. Perceived failed
delivery lowers the chosen estimate (500->333) and its consumed Base (M365). False
perceived success equals true success in the whole observer-safe stream, learning,
choices, expressions and draws while physical delivery differs. Hidden failure
equals withheld perception (M366).
Receiver: new fixtures/assembledReinforcementControlsFinal.ts wraps the exact M365/
M366 control fixture (seed2, header, source edits; noDemand's own definition edit) in
M461's version-only receiver. Each run first checks its prior registry, initial and
input hashes against M365/M366.
Tests (generated): assembledReinforcementControlsFinal.test.ts (M365 noDemand/
unavailable/unseenTraining/noLearning/failure) and assembledReinforcementPrivacyFinal
.test.ts (M366 falseSuccess/trueSuccess/hiddenFailure, falseSuccess comparison,
correspondence465). Evidence ASSEMBLED_CHARACTER_M465_EVIDENCE.json under m365/m366.
One predeclared within-version adaptation: M366 compares its registry/header and the
hidden-failure observer-safe view with M293's seed2 records. Version identity and the
formation entry legitimately change those (M462), so the final run compares with
M463's final m293 2-full/2-withheld records. M463 proved those equal to M293 in every
semantic value. Probe-field equalities are unchanged. M365's first-probe resolution/
expression/draw check keeps reading M293 unchanged.
Kept at M365/M366, not rerun: M365's saved diagnosis of its own retained failure and
M366's reconciliation record.
Predeclared comparison with M365/M366: every non-block value is equal except the
registry and prior-pointer hashes (priorEvidenceSha256, priorTerminalSha256). All 8
terminal saves correspond through the shared reader (exact except model/run identity;
zero-P0.180 rule, or strict reader where P>0). The three observer-safe views are
within-version (false=true and hidden=withheld asserted), with equality to 0.167
recorded. Any other difference fails first, is retained and diagnosed; behavioral
change stops for escalation. RO010/015/020 conditional.
Budget: 1800s, 600s per check (projected ~1250s); 20 files/5MiB evidence (projected
~3MiB raw, archived). Vitest from an upper-case C:/ cwd. Checks serial: types; M365
four nulls; M365 failure; M366 three runs, comparison and correspondence465;
preservation; boundaries/evidence/research; staged/git-size.
