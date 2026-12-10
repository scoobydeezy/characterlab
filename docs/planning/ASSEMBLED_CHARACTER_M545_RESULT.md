# M545 — final undertaking exclusions (M406) hold on final0.186
On final0.186 M406's six undertaking exclusions pass unchanged:
| Case | Acquisition status |
| --- | --- |
| trivial | Insignificant |
| partial | Insignificant |
| pressured | Constrained |
| withheld | ExperimentWithheld |
| absentMeaning | NoEligibleChannel |
| unaccepted | NoEligibleChannel |

Each runs 22 instants to 101. Formation stays empty with P zero, and self-belief and
observer beliefs stay unknown. Every undertaking choice remains a P-shaped decision with
live ordinary task appraisals, and every acquisition bundle is unaccepted with the
expected status.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan ab6f252d; base ab6f252d.
[Checks](ASSEMBLED_CHARACTER_M545_CHECKS.txt); evidence ASSEMBLED_CHARACTER_M545_EVIDENCE.json
(2.35MB, archived in evidence-archives with a manifest entry, as M406's was).
M406's fixture builds on the undertaking meaning fixture at rules0.181.
receiveFinalFormation now takes the accepted rules version (default0.180). It still
asserts the 65-slot layout and moves only rules/registry identity to0.186, with
everything else byte-exact. The model's feature cascade confirms, with no simulation, that
0.181 already ran final formation (seam label formation/0.2).
assembledUndertakingExclusionsFinal.test.ts is generated (gen545). The prefix identity406
becomes final545 and every assertion is unchanged. final545 layout builds all six cases
without simulation.

| M406 gate (Family12.12 clause 2) | Final0.186 |
| --- | --- |
| final545 layout (no simulation) | pass |
| trivial and partial | pass |
| pressured and withheld | pass |
| absentMeaning and unaccepted | pass |
| correspondence545 against accepted M406 | pass |

The shared same-version reader now also covers runs captured as state/outputs/trace blocks
and terminalSha256 strings. correspondence545 requires all six M406 records under the same
names, with every value equal, including every instant's status. All 18 input, state and
output blocks are byte-exact. All six traces correspond by the same-version reader: 5136
rows, byte-exact except model/run identity, formation rows included. The six terminal save
hashes differ only where the same record's state is byte-exact.

Correction to the M542–M544 wording: those results said no formation kernel changes
between an accepted0.180 save and final0.186. In fact the0.185 distinct standing flag
reaches the final formation kernel. Their readers required byte-exactness, so the
conclusions stand: the flag changed nothing in those runs, nor in M545's. The shared
reader's comment now says this.

No production, formal, law or behavioral-assertion change; no retained failure.
M406/0.181 stays historical. M406 (12.12-2) is done on final.

Next: M546, M409's cross-context undertaking domains on final0.186.
RO010/015/020 stay conditional. No UI/Campaign4.

Types, layout, the six exclusions, correspondence545, preservation,
boundaries/evidence/research and staged checks pass.
Verification 995.596s of 1800s (12 logged commands, 0 failed); longest 250.904s.
