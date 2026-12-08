# M536 — stakeholder knowledge holds on final0.186
On final0.186 each observer's knowledge of a failure's cause follows only the evidence
that observer was allowed. The character's actual blocked execution gives A a local
cause and leaves B Unknown. A received false report and a later correction change only
later knowledge. A duplicate report adds no weight, and a query reads prior knowledge
only. A changed private blocker or a report to A leaves B's whole view unchanged through
101. Invalid, forged, foreign or non-append knowledge is rejected. A reached learning
rollback restores the run, and it continues byte-exact to 101.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan 78f74fe8; base 78f74fe8.
[Checks](ASSEMBLED_CHARACTER_M536_CHECKS.txt); evidence ASSEMBLED_CHARACTER_M536_EVIDENCE.json
(1.23MB, archived in evidence-archives with a manifest entry, as M359's was).
The new assembledStakeholderReceivingFinal.test.ts is generated (genF v2) from
assembledStakeholderReceiving.test.ts. Its fixture(...args) becomes
finalHabit(receive(original(...args))), the test prefix currentStakeholder becomes
finalStakeholder, and every assertion is unchanged.

| M359 gate (Family12.14 clauses 4/6/7/8) | Final0.186 |
| --- | --- |
| correction connects actual own observations to later causal knowledge | pass |
| visibility and nonrecipient comparisons preserve own knowledge | pass |
| exact continuation and reached learning rollback | pass |
| admission, ownership and generated provenance reject invalid knowledge | pass |
| captured receiving diagnosis (reads the historical M359 failed record) | pass |
| correspondence536 against accepted M359 | pass |

correspondence536 shows that every non-block value in the nine accepted M359 records is
equal under the final test names. Eight terminal saves correspond through the shared
final-save reader, and the rolled-back run's state, outputs and trace correspond through
correspondParts: 2673 trace rows, with no strict reading and no description order.
M359's historical failed correction record is excluded from the comparison and listed.

No retained failures. No production, formal, fixture, law or behavioral-assertion change.
M359/0.167 and the original controls stay historical.

Next: M537 replays M360's four repeated-agency gates.
RO010/015/020 stay conditional. No UI/Campaign4.

Types, the five gates, correspondence536, preservation, boundaries/evidence/research and
staged checks pass.
Verification 616.155s of 1800s (10 logged commands, 0 failed); longest 353.406s.
