# M519 — final Family12.2 replay: goal item, criterion and route (M333, M334)
On final0.186 the one character pursues one goal through actual execution and permitted
evidence, and keeps it across changes of route. An assessed capable action moves the item.
Failed competence, obstruction or denied permission does not. The goal settles from
permitted completion evidence, and an unobserved world change leaves it open. The seven
item arms keep their original status/action/truth/criterion rows, matching the original
Campaign3 goal-strategy model, with no random draws. Criterion sensing settles the goal
from permitted observations in the five original mappings (external reused once, external
hidden, absent external, false criterion, adoption criterion), with hidden privacy and
retained evidence. Across all eight original M242 route cases (main, noOutcome,
hiddenSuccess, expiry, denied, noDisplay, duplicate, noAdoption), the goal survives failed
attempts and gaps, switches to an available route, and stops after perceived fulfillment
or expiry; every row equals the original expected row. Rollback, repeat and continuation
are exact. All M333 and M334 gates pass unchanged and equal accepted M333/M334 (0.167).
This is the third package of the final Family12.2 series (clause 6 goal mappings).

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; planab851ebc; baseab851ebc.
[Checks](ASSEMBLED_CHARACTER_M519_CHECKS.txt); evidence:
[item](ASSEMBLED_CHARACTER_M519_ITEM_EVIDENCE.json),
[criterion](ASSEMBLED_CHARACTER_M519_CRITERION_EVIDENCE.json),
[route](ASSEMBLED_CHARACTER_M519_ROUTE_EVIDENCE.json).
New tests assembledGoalItemFinal, assembledCriterionFinal and assembledGoalRouteFinal
(.test.ts) are generated from the carry tests. Each0.167 current fixture passes through
the accepted M461 finalHabit receiver; assertions are unchanged. The criterion test reuses
the final M519 item external record in place of M333's, as the original reused M333's. No
production, formal, fixture, law or behavioral-assertion change.

## Retained failures and corrections
Two correspondence-classification failures stay in the log. All behavioral checks passed
both times and were not rerun.
1. correspondence519 item failed on continuation/checkpoint. There it is a raw save-hash
   string, which is version identity, while elsewhere checkpoint is a save block. String
   checkpoints are now identity; checkpoint blocks are still read as saves.
2. correspondence519 criterion failed on external/reusedFrom, which names the final M519
   item record by design. It is now required to be exactly the accepted M333 item path
   renamed to M519, then compared as identity.

correspondence519 passes for all three. Every non-block value equals the accepted record
except identity hashes. Blocks are classified explicitly; any other block fails.

| Record | State/outputs/trace parts | Checkpoint saves | Byte-exact blocks | Trace rows |
| --- | --- | --- | --- | --- |
| item | 7 | 1 | 13 (state4 and the Campaign3 originals) | 1986 |
| criterion | 4 | 1 | 0 | 961 |
| route | 8 | 1 | 16 (Campaign3 originals) | 2787 |

Every state is byte-exact, with no positive-formation strict reading and no canonical
description order.

M333/M334's0.167 receipts stay historical. Next M520: the finite Family12.2 acceptance
review. RO010/015/020 stay conditional. No UI/Campaign4.

Types, goal333i (9 tests), goal333c (7), goal334 (10), the three correspondence519 checks
(after the corrections), preservation, boundaries/evidence/research and staged checks pass.
Verification 1031.688s of 1800s (18 logged commands, 2 failed); longest 259.117s.
