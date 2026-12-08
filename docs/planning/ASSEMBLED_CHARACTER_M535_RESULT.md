# M535 — interference scope and witness hold on final0.186
On final0.186 the one character learns from interference only within the context and
goal where it acquired the evidence. Native scope filtering keeps other contexts and an
unrelated goal separate. If acquisition is absent, later context or a hidden truth does
not repair it, and the whole safe state stays equal. The acquisition and the direct
witness are atomic. A reached acquisition rollback restores the run, and it continues
byte-exact to 101.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan 80c587a7; base 80c587a7.
[Checks](ASSEMBLED_CHARACTER_M535_CHECKS.txt); evidence ASSEMBLED_CHARACTER_M535_EVIDENCE.json
(1.71MB, archived in evidence-archives with a manifest entry, as M358's was).
The new assembledInterferenceScopeReceivingFinal.test.ts is generated (genF, from gen533)
from assembledInterferenceScopeReceiving.test.ts. Its fixture becomes
finalHabit(receive(original(name))), the test prefix currentScope becomes finalScope, and
every assertion is unchanged.

| M358 gate (Family12.14 clause 6) | Final0.186 |
| --- | --- |
| native scope filtering and goal separation (main/otherContext/goalZero; admission) | pass |
| absent acquisition not repaired by later context or hidden truth (privacy) | pass |
| acquisition and witness survive atomic rollback and exact continuation | pass |
| correspondence535 against accepted M358 | pass |

correspondence535 shows that every non-block value in the seven accepted M358 records is
equal. All seven terminal saves correspond through the shared final-save reader: 4329
trace rows, with no strict reading and no description order.

No retained failures. No production, formal, fixture, law or behavioral-assertion change.
M358/0.167 and the original controls stay historical.

Next: M536 replays M359's five stakeholder gates.
RO010/015/020 stay conditional. No UI/Campaign4.

Types, the three gates, correspondence535, preservation, boundaries/evidence/research and
staged checks pass.
Verification 1033.617s of 1800s (11 logged commands, 0 failed); longest 310.879s.
