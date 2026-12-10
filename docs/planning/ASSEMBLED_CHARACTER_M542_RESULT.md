# M542 — final formation observer gates (M402) hold on final0.186
On final0.186 M402's observer gates pass unchanged. In the six native observer cases
(main, private, hidden, correct, blind0, blind2), observers' identity beliefs form only
from observable acts. The isolation and correction gate holds: private self and hidden
truth are excluded, unknown differs from known-neutral, corrections append, observers do
not affect focal choices, and a blind observer's hidden biography is invariant. Restored
continuation is byte-exact, and a late phase-80 receiving fault rolls back atomically.
Zero formation carries against the historical observer-identity rules run, and mixed
standing preservation holds.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan 2095fc86; base 2095fc86.
[Checks](ASSEMBLED_CHARACTER_M542_CHECKS.txt); evidence ASSEMBLED_CHARACTER_M542_EVIDENCE.json
(593KB, committed).
The M541 receiver gains receiveFinalFormation, the same rules-only receiver for any
M402-era fixture. The observer fixture is kept verbatim as observerFixture, and fixture
passes it through the receiver (65-slot layout asserted, rules/registry 0.180 -> 0.186,
everything else byte-exact). assembledFinalFormationObserverFinal.test.ts is generated
(gen542). The prefix identity402observer becomes final542observer and every assertion is
unchanged. The zero carry control keeps its historical observer-identity rules run.
final542observer layout builds all ten cases without simulation.

| M402 observer gate (Family12.12 clauses 5/6) | Final0.186 |
| --- | --- |
| final542observer layout (no simulation) | pass |
| native main/private/hidden/correct/blind0/blind2 | pass |
| mixed standing preservation | pass |
| isolation and correction gate | pass |
| preservation (restored continuation, late-80 rollback) | pass |
| zero formation carry (historical rules control) | pass |
| correspondence542 against accepted M402 observer | pass |

correspondence542 requires all ten accepted records under the same names, with every value
equal. M402's historical failure-0 is excluded and listed. All 254 blocks are byte-exact,
re-hashed from their bytes. The main terminal save corresponds by a same-version reader:
every save field except model/run identity, every output and every trace field except
model/run identity is byte-exact. That covers 467 trace rows, 7 of them formation rows.
The five other terminal save hashes differ only where the same record's state is
byte-exact.

Two retained failures, both diagnosed without changing a criterion:
- The first types run failed. The receiver was generic over M541's fixture type, and the
  observer fixture type has one field fewer. The bound now names only the fields the
  receiver reads.
- The first correspondence542 run passed main's save to the shared final-save reader. That
  reader expects an accepted 0.167-era save whose formation rows predate final formation
  (seam label protection/0.1). M402's save already ran final formation0.180 (formation/0.2),
  so no formation kernel changes across this comparison. The same-version reader is
  stricter: it allows no description order and no standing class.

No production, formal, law or behavioral-assertion change. M402/0.180 stays historical.
M402 (12.12-5/6) is done on final.

Next: M543, M403 identity histories 0–3 on final0.186.
RO010/015/020 stay conditional. No UI/Campaign4.

Types, layout, the observer gates, correspondence542, preservation,
boundaries/evidence/research and staged checks pass.
Verification 1035.052s of 1800s (15 logged commands, 2 failed); longest 350.665s.
