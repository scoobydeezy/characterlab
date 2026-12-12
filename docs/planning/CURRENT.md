# Studio merged · optimization proposed

[UI16](CHARACTER_UI16_RESULT.md) is on main at `205bd30db`. The owner accepted the
current character inspection scope for handoff on 2026-12-11. Physical simulation is
outside this experiment. [M570](ASSEMBLED_CHARACTER_M570_RESULT.md) remains the
0.186 acceptance record. See the [optimization plan](CHARACTER_OPTIMIZATION_PLAN.md).
No implementation is active. The next proposed package is measurement only.

## O1 — measure advancing the character separately from inspecting it

1. Time preparation, settlement, observation and save/restore separately. Break observation
   into snapshot/history, projection and hashing. Count repeated reads and serialized bytes.
2. Measure growth in authoritative state, cumulative outputs, trace and save separately.
   Identify the largest measured cost and one deletion worth testing, or report no clear target.

Use one focused native test under src/test, existing src/assembled/character.ts and
src/ui scenario, execution and breadth helpers. No engine, schema, UI or fixture changes.
Use the same Node version, machine and fixed inputs. Report environment and cold start.
Run one warm-up then three paired trials of direct advancement vs recorded inspection
per short case, alternating order. Report medians and ranges, excluding verification time.
Do a separate untimed checkpoint comparison so instrumentation stays out of the direct path.

- Full 0.187 Control, seed 0, reserve 10, reports visible and participating history.
  Mixed first impression through 4 with social tasks, demanding repeated work through 8
  with independent tasks. Assert live appraisals and decisions, person estimate 2/3 in
  mixed and two practices in work. Check direct work vs save at 4 and continue to 8.
- Full 0.186 fixed memory pair through 26, both arms once for growth diagnostics.
  Use the original manifest inputs, required signals and recorded checkpoint hashes.
  No speed claim from single samples.

Check exact state, output, trace, decision history and save equality across equivalent
paths. Separate replay cost from advancing new instants. Guard against cold start,
cumulative serialization and observation changing the measured run. Stop on disagreement.
One job at a time, 600 s per command, 1,800 s total verification, at most 12 production/test
files and 20 evidence files / 5 MiB. Run focused tests, type check and Git size check.
Finish with one compact result and the proposed first cut. No automatic extension.
