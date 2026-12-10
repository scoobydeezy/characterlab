# M294 — exact-byte evidence archive pilot
The existing archive path now preserves the complete M261 evidence, including its
failed and superseded comparisons. A missing original restores at the same path with
exactly the same bytes. This changes storage only; no character behavior or acceptance.

Plan4f6a5214; source blob last changed6cc23078. Production candidate133043a5/0.167
remains unchanged. [Checks](ASSEMBLED_CHARACTER_M294_CHECKS.txt).

## Provenance and storage
Original: `docs/planning/ASSEMBLED_CHARACTER_M261_EVIDENCE.json`.
The committed blob and checkout agree:5,722,105 bytes,
SHA-256 `8fc0b30f4c1bb59fbea766a323ce3096aea8483edf83223e161708b09dd99913`.
Archive: `evidence-archives/ASSEMBLED_CHARACTER_M261_EVIDENCE.json.gz`:
4,291,157 bytes, SHA-256
`f96c9ee3e6a6b7a4523e218fd47c35f825b5d0e64ffe260a2ab394f692393123`.
The archive saves1,430,948 tracked bytes before small manifest/result overhead.
The earlier4.18MB planning estimate is not this artifact's measured size.
M261's own receipt records112 compressed blocks/100,007,111 decoded payload bytes;
full-file equality preserves them, without reserializing JSON or changing any hash.

Only an exact original-path ignore and one existing-manifest entry were added.
The verified original remains restored locally and is removed only from Git tracking.
Readable M261 result/checks are unchanged; its incomplete outcome remains incomplete.
Old Git blobs/history remain. No new archive framework or broad ignore was introduced.

## Checks and correction
Committed-vs-checkout equality, gzip byte round trip, corrupted/truncated gzip
rejection, existing restoreOne archive validation and clean restoration at the
actual missing original path pass. A temporary preserved original was retained
until restored bytes matched, then removed. All four manifest archives verify.
Research checking first failed because planning commit4f6a5214 changed CURRENT's
required obligation-count table into prose. Restore the exact table format; no
registry counts or dispositions changed. The failure and successful targeted rerun
remain in CHECKS. No passing archive check was invalidated or repeated.
Document/artifact limits, intended staged diff and Git-size checks pass.
No source/formal/test change requires a simulation, type or frozen-control replay.
Verification including60s closing allowance remains below1800s; every command <600s.
Three new evidence artifacts (gzip, checks, result) remain below5MiB/20 files.

## Next
Begin the finite0.167 family carry-forward with memory12.3. Define current receiving
admission and affected gates before executing; old-version test passes alone cannot
qualify0.167. Retain original fixtures, competitors, checkpoints and full criteria.
M293 seeds4..7/control reconciliation resumes after the checkpoint unchanged.
E88/P21/N10/U13=132;21 members/15 families; nine historical version-scoped acceptances.
Final current-candidate replay remains open. No clause/obligation promotion or UI work.
