# M564 — Values supplement on final0.186
The pinned supplement (the final Values integration closure) passes on final production.
All 125 frozen runs were executed again, and every receipt equals the closure's byte for byte.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan c96e023c (card b2d0ba52, amended
09566909 and c96e023c); base c484a6e4. [Checks](ASSEMBLED_CHARACTER_M564_CHECKS.txt);
evidence ASSEMBLED_CHARACTER_M564_EVIDENCE.json.

| Closure item | Final0.186 |
| --- | --- |
| 47 affected tests (valuesIntegration 11, valuesIntegrationOwnership 2, valuesIntegrationPublic 22, valuesPublic 12) | 47 pass, unchanged |
| scripts/check-values-integration-matrix.mjs | PASS unchanged in the byte-restored tree (5 models, 125 runs, 625 prefixes, 6500 stages, 47/328 tests) |
| 125 runs, 625 prefixes (500 advancing, 125 terminal), 6500 native stages | executed on final production by the derived runner; 125 receipts equal by sha256 and length |
| assembled Values controls (assembledValues, M34, rules0.34) | 6 pass, unchanged (historical; the rules-only receiver does not apply) |

The source code is unchanged: src/campaign3 has had no change since the closure's
commit, and the preservation diff against production is empty. Two new scripts were
added:
- **scripts/replay-values-integration-final.mjs** is the closure's qualifier with only
  its output directory changed. The correspondence test asserts this one-literal
  derivation.
- **scripts/restore-values-closure-bytes.mjs** writes the frozen working bytes. It
  asserts every sha256, and that every file normalizes back to its committed blob.

Three failures are retained in the log and diagnosed. None changed a criterion.
1. **The matrix check failed in this checkout.** The plan's artifact hashes were taken
   over the original Windows working copy, and this checkout converts line endings
   (core.autocrlf). Every one of the 150 hashed files is its committed content in one of
   three line-ending forms:
   - 123 LF;
   - 19 CRLF;
   - 8 split: LF for the first lines, then CRLF. These are Campaign 3 codec and
     longitudinal files with mixed working bytes.

   The documented phase50 public-test correction keeps its corrected bytes.
2. **The matrix check failed in the restored tree.** The first restoration had covered
   only the plan artifacts, so the checker's three evidence files were not restored. The
   restoration now covers the closure's evidence and the preserved pre-correction source.
3. **The replay failed its frozen-plan check.** The runs predate the phase50 correction,
   and the qualifier hashes the test file. For the replay only, that file held the
   preserved frozen bytes (frozenSha256); the runner hashes it and never executes it.

The temporary worktree was removed after the replay.

Condition 9: the supplement is now final. Owner ruling 2026-12-09: condition 9 may be
declared with RO-C3-009 still ACTIVE and its blocks retained. M565 is next: the
condition-9 finite acceptance.

No production, formal, law or behavioral-assertion change.
RO010/015/020 stay conditional. No UI/Campaign4.
Verification 1325.173s of 1800s (23 logged commands, 3 failed); longest 424.027s.
