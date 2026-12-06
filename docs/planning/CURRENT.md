# Current work — M464 final HABIT replay: reinforcement seeds4..7 and combined cohort
Full acceptance delegated2026-12-04; production063bdd726b79bf751d5606ef90334f5343e5854c,
rules/registry0.186. Corpus19/21; final families12.5/12.6/12.8/12.10. Baseline ec2280e5.
| Research obligations | **1 active / 17 conditional / 0 unowned** |

## Bounded card (before code)
Fourth package of the final HABIT/Family12.9 series; second half of the reinforcement
cohort (M463 did M293 seeds0..3; M465 does M365 controls and M366 privacy next).
Capability as M463: a perceived chosen outcome raises the action's estimate500->667
and next probability1/2->2/3 and changes later choices; withheld perception leaves
estimates unchanged. Fixed physical reward; seeds4..7 complete the fixed0..7 cohort.
Receiver/test: M463's fixtures/assembledReinforcementFinal.ts and
assembledReinforcementFinal.test.ts with CHARACTER_MEMORY_PACKAGE=M464 (group m364,
prior M364). The test's M464 plan id is filled in (it read PENDING). One finite test is
added, 'combined final reinforcement cohort'. It joins M463's final seeds0..3 with
M464's seeds4..7: 16 runs with one registry/initial/header and identical inputs per arm.
Its rows, changed/unchanged seeds, shared draws (84), runs and free probes (80) must
equal M364's combinedCohort. No simulation, production, formal, fixture or M463
evidence change.
Evidence ASSEMBLED_CHARACTER_M464_EVIDENCE.json under m364; failures retained. Kept at
M364: its source/preservation pins in combinedCohort (historical).
Predeclared comparison with M364, as M463: every non-block value is equal except the
registry hash. All 8 terminal saves correspond through the shared reader (exact except
model/run identity; zero-P0.180 rule, or strict reader where P>0). Headers are byte-exact.
Any other difference fails first, is retained and diagnosed; behavioral change stops for escalation.
RO010/015/020 conditional.
Budget: 1800s, 600s per check (projected ~1050s); 20 files/5MiB evidence (projected
~3MiB raw, archived). Vitest from an upper-case C:/ cwd. Checks serial: types; pairs
4+5; pairs 6+7, correspondence and combined cohort; preservation; boundaries/
evidence/research; staged/git-size.
