# M541 — final formation gates (M402) hold on final0.186
On final0.186 M402's assembled final formation gates pass unchanged. In all eight seeded
cohorts the full and partial self-context runs both reach a positive self appraisal, an
active motive and live ordinary task appraisals, and every formation seam row reproduces
finalFormationSignals exactly. The belief cause gate holds: within each seed the acquired
state and the earlier decisions are identical, and wherever the decision probability
differs, the belief mean and the motive differ too. The actual raw regression on M401's
seed0 decision keeps alignment 535/2041 and standing 2862250/87479301.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan a17d7374; base a17d7374.
[Checks](ASSEMBLED_CHARACTER_M541_CHECKS.txt); evidence ASSEMBLED_CHARACTER_M541_EVIDENCE.json
(283KB, committed).
The new receiver fixtures/assembledFormationFinal.ts keeps M402's fixture verbatim. It
asserts the final 65-slot layout is already present (empty RELIEF at 63, empty
PERSON_INFERENCE at 64) and moves only rules/registry identity 0.180 -> 0.186. It also
asserts registry, parameters, content, S0, ordered inputs and seed are byte-exact (as M454).
assembledFinalFormationFinal.test.ts is generated (gen541) from
assembledFinalFormation.test.ts. Evidence goes to M541, the prefix identity402 becomes
final541, and every assertion is unchanged. One added test, final541 layout, builds all
seven fixture modes without simulation.

| M402 gate (Family12.12 clauses 5/6) | Final0.186 |
| --- | --- |
| final541 layout (no simulation) | pass |
| cohort seeds 0–3, full and partial | pass |
| cohort seeds 4–7, full and partial | pass |
| belief cause gate | pass |
| actual raw regression (M401 seed0) | pass |
| correspondence541 against accepted M402 | pass |

The accepted M402 records store blocks and only a terminal save hash, not the save, so the
shared final-save reader cannot apply. correspondence541 instead requires the same 18 record
names and every value equal. It re-hashes all 160 blocks from their bytes, and each one is
byte-exact to M402's: self appraisals, motives, sources, live appraisal, decisions, acquired
state, earlier decisions, authoritative state and the belief cause pairs. The 16 terminal
save hashes differ, each only where the same record's authoritative state block is
byte-exact. The save header names the run's rules version.

No production, formal, law or behavioral-assertion change; no retained failure. M402/0.180
stays historical.

Next: M542, M402's observer gates (assembledFinalFormationObserver) on final0.186.
RO010/015/020 stay conditional. No UI/Campaign4.

Types, layout, the cohort and gate checks, correspondence541, preservation,
boundaries/evidence/research and staged checks pass.
Verification 1120.724s of 1800s (13 logged commands, 0 failed); longest 412.084s.
