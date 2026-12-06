# Current work — M463 final HABIT replay: reinforcement cohort seeds0..3
Full acceptance delegated2026-12-04; production063bdd726b79bf751d5606ef90334f5343e5854c,
rules/registry0.186. Corpus19/21; final families12.5/12.6/12.8/12.10. Baseline9610f8d1.
| Research obligations | **1 active / 17 conditional / 0 unowned** |

## Bounded card (before code)
Third package of the final HABIT/Family12.9 series. The reinforcement gates (M293/
M364 cohort, M365 controls, M366 privacy) need about2600s of simulation, so they split:
M463 M293 seeds0..3; M464 M364 seeds4..7 and the combined cohort; M465 M365 controls
and M366 privacy. The rest of the series shifts by two (tolerance/absence/substitution
M466, craving/relapse M467, costly/joint M468+, then acceptance).
Capability: a perceived outcome of a freely chosen action raises that action's
learned expectation (500->667) and its next probability (1/2->2/3), changing later
actual choices. With perception withheld, the same executions leave estimates
unchanged. Physical reward is fixed; only perceived outcomes differ by arm.
Receiver: new fixtures/assembledReinforcementFinal.ts wraps the exact M293 fixture
(seed, arm, timed header) in M461's version-only receiver. That adds 0.186 identity
and empty RELIEF/PERSON_INFERENCE slots; the63-slot prefix, parameters, content, S0,
inputs, header and seed are exact. Each arm first checks its prior registry, initial
and input hashes against M293.
Test (generated, assertions unchanged): assembledReinforcementFinal.test.ts with
pairs seeds0..3 (full/withheld; seed0 full save6 restore-continuation to the natural
end) and correspondence463. Evidence ASSEMBLED_CHARACTER_M463_EVIDENCE.json under
m293; failures retained. Kept at M293: the independent repeat293; restore-continuation
and exact correspondence with the accepted, repeated saves cover determinism.
Predeclared comparison with M293: every non-block value (acquired, per-probe
origins, reason actions, motives, beliefs, habits, admissions, choices,
probabilities, signals and supports, raw/resolution/expression hashes, draws with
keys/spans/results/first candidates/records, effects, after-states, pair records)
is equal except the registry hash. All 9 prefix/terminal saves correspond through
the shared reader (exact except model/run identity; zero-P0.180 rule, or strict
reader where P>0). Headers are byte-exact. Any other difference fails first, is
retained and diagnosed; behavioral change stops for escalation.
RO010/015/020 conditional; MEC habit/learning/body distinctions preserved.
Budget: 1800s, 600s per check (projected ~1250s); 20 files/5MiB evidence (projected
~3MiB raw, archived). Vitest from an upper-case C:/ cwd. Checks serial: types; pairs
0+1; pairs 2+3 and correspondence463; preservation; boundaries/evidence/research;
staged/git-size.
