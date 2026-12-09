# Current work — M564 Values supplement on final (condition 9)
Full acceptance delegated2026-12-04; production063bdd726b79bf751d5606ef90334f5343e5854c,
rules/registry0.186. Corpus21/21; final families15/15 (condition8 met, M562).
| Research obligations | **1 active / 17 conditional / 0 unowned** |

[M563](ASSEMBLED_CHARACTER_M563_RESULT.md): condition-9 survey: all members/families/foundations final; open: Values supplement, RO-C3-009 ruling.
[M562](ASSEMBLED_CHARACTER_M562_RESULT.md): Family12.15 accepted on final0.186 (all twelve clauses); condition 8 met.
[M561](ASSEMBLED_CHARACTER_M561_RESULT.md): M421 denied, hidden and continuation pass on final0.186; all 12.15 replays done.
[M560](ASSEMBLED_CHARACTER_M560_RESULT.md): M420 native primary, capacity and captured proof pass on final0.186.
[M559](ASSEMBLED_CHARACTER_M559_RESULT.md): M419 current carry, coexistence and public suites pass on final0.186.
[M558](ASSEMBLED_CHARACTER_M558_RESULT.md): Family12.13 accepted on final0.186 (all nine clauses).
[M557](ASSEMBLED_CHARACTER_M557_RESULT.md): M418 completion gates pass on final0.186; all 12.13 replays done.
[M556](ASSEMBLED_CHARACTER_M556_RESULT.md): M417 correction, originals and public suites pass on final0.186.
[M555](ASSEMBLED_CHARACTER_M555_RESULT.md): M416 channel gates pass on final0.186.
[M554](ASSEMBLED_CHARACTER_M554_RESULT.md): Family12.12 accepted on final0.186 (all eight clauses).
[M553](ASSEMBLED_CHARACTER_M553_RESULT.md): M415 controls pass on final0.186; all 12.12 replays done.
[M552](ASSEMBLED_CHARACTER_M552_RESULT.md): M414 cohort passes on final0.186; M414 done.
[M551](ASSEMBLED_CHARACTER_M551_RESULT.md): M550 instruction0 classified (M413 record predates 03f72d35); M413 done.
[M550](ASSEMBLED_CHARACTER_M550_RESULT.md): M413 gates pass on final0.186.
[M549](ASSEMBLED_CHARACTER_M549_RESULT.md): M410 seeds 4–7, causal gate and repeat pass on final0.186; M410 done.
[M548](ASSEMBLED_CHARACTER_M548_RESULT.md): M410 seeds 0–3 pass on final0.186.
[M547](ASSEMBLED_CHARACTER_M547_RESULT.md): M408 cases and the all-final domain gate pass on final0.186.
[M546](ASSEMBLED_CHARACTER_M546_RESULT.md): M409 continuation domains pass on final0.186.
[M545](ASSEMBLED_CHARACTER_M545_RESULT.md): M406 exclusions pass on final0.186 (receiver from0.181).
[M544](ASSEMBLED_CHARACTER_M544_RESULT.md): M403 histories 4–7 and gate pass on final0.186; M403 done.
[M543](ASSEMBLED_CHARACTER_M543_RESULT.md): M403 histories 0–3 pass on final0.186 (shared same-version reader).
[M542](ASSEMBLED_CHARACTER_M542_RESULT.md): M402 observer gates pass on final0.186 (same-version save reader).
[M541](ASSEMBLED_CHARACTER_M541_RESULT.md): M402 formation gates pass on final0.186 (rules-only receiver).
[M540](ASSEMBLED_CHARACTER_M540_RESULT.md): Family12.14 accepted on final0.186 (all eight clauses).
[M532](ASSEMBLED_CHARACTER_M532_RESULT.md): Family12.7 accepted on final0.186 (all eight clauses).
M466 owner ruling2026-12-06: counted canonical description order reader class.
Next major milestone (owner2026-12-07 "proceed with the next major milestone"):
definition-of-assembled condition8 needs every family on the final candidate.
Condition 8 met (M562): every family replayed and accepted on final0.186.
Condition 9 next: the pinned baseline replays on the assembled character with accepted
explanations of differences; no unresolved defect, conflict, missing phenomenon or
unclassified difference may remain. Open (M563): Values supplement not replayed on
final (M564); then condition-9 acceptance (M565).
Owner ruling2026-12-09 ("yes, accept it"): condition 9 may be declared with RO-C3-009
still ACTIVE and its blocks (whole-biography qualification, identity reduction)
retained; it is neither discharged nor reclassified.
Kept historical: all version-scoped receipts and original controls.
Run Vitest from an upper-case C:/ cwd (see M455).
Continue independently under self-approval; no UI/Campaign4/autonomous peers.

## Bounded card (before code; amended after first step)
Values supplement on final0.186 (baseline.supplement, final Values integration closure).
First step read closure.json, plan.json, qualify-values-integration.mjs and the
qualification: the closure suites import src/campaign3 only (no assembled fixture rules
version; src/campaign3 unchanged since the closure). The 47 affected tests are
valuesIntegration(11), valuesIntegrationOwnership(2), valuesIntegrationPublic(22) and
valuesPublic(12). check-values-integration-matrix.mjs authenticates the frozen plan's
artifact graph against the tree and the stored receipts; it executes nothing.
Checks: the four suites unchanged (47 tests); the matrix check unchanged; a new
scripts/replay-values-integration-final.mjs, identical to the qualifier but for its
output directory (gitignored, plan.json copied byte-exact), executes all125 runs on
final production per model (asserting the frozen plan recomputes exactly); a new
assembledValuesFinalCorrespondence.test.ts asserts the one-literal derivation and that
every new receipt equals the closure's by sha256 and length (125 runs, 625 prefixes,
6500 stages), writing M564 evidence. assembledValues.test.ts (M34, rules0.34, the
assembled Values controls) runs unchanged as historical; the rules-only receiver does
not apply (fewer than65 slots). Failures retained and diagnosed; no criterion changes.
RO010/015/020 as M466.
Amendment (after the retained matrix-check failure): the plan hashes are over the
original Windows working bytes; this checkout (autocrlf) differs only by line endings
(118 LF, 15 CRLF, 8 split LF-then-CRLF; the public test is the documented phase50
correction). The checker and replay therefore run unchanged in a temporary detached
worktree of HEAD (autocrlf off) where new scripts/restore-values-closure-bytes.mjs
writes each artifact's frozen line endings, asserting every sha256 and that each file
normalizes to its committed blob. Its manifest joins the evidence; the correspondence
re-verifies it and compares receipts by LF bytes. The worktree is removed afterwards.
Amendment2 (retained frozen-plan failure): the runs predate the documented phase50 test
correction, so for the replay only, the tree's valuesIntegrationPublic.test.ts holds the
preserved pre-correction bytes (sha256 = frozenSha256; hashed, never executed by it).
Budget: 1800s, 600s per check. Checks serial: types; the four suites; assembledValues;
matrix check (retained failure); restoration; matrix check in the restored tree; five
model replays; correspondence; preservation diff; boundaries/evidence/research; staged.
Done: the Values supplement passes on final0.186 with its closure counts.
