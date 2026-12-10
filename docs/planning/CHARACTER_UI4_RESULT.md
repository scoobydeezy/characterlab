# UI4 — comparison and local reproduction accepted

The page can pin A, run a changed B, and compare recorded settings, history, person
knowledge, reason strengths and choice probabilities inside History or Knowledge.
The first displayed difference is selectable. Editing the draft does not alter A/B.

Complete experiment save/import is implemented, including optional pinned A.
Native restore, rebuilt history, rejection controls and continuation pass.
Owner-authorized retry completed the browser file workflow on2026-12-10.
All six declared UI workflows are accepted. Earlier blocked attempts remain below.

## Implementation

Before-code carde99407510; UI3 baseca9100544.
[Plan](CHARACTER_UI_PLAN.md); [checks](CHARACTER_UI4_CHECKS.txt).
Ten production/test files; no engine, law, fixture, asset or dependency edits.
One worker job; imported A and B validate serially and publish atomically.
Imports use restoreCharacterRun, enforcing original model/S0/input commitments
and every byte of the canonical save. The same constructor rebuilds historical
frames; its complete save must equal the imported save. No imported display data
is trusted. The original future queue, full trace and outputs remain intact.

Archivecharacterlab-experiment/1, scenefamiliar-person-ui/1, current UI adapter only.
Contains validated setup and full canonical save for current and optional pinned A;
no file-controlled scenario dispatch. Unsupported versions/fields/encodings rejected.
64MiB total file limit; exact numeric metadata uses the existing editor domains.
A direct native download link exposes the complete archive; Open uses a file input.
Rejected/cancelled imports restore the prior display; pinned A changes only on success.

Comparison aligns declared person/task/action semantics at common scene instants.
Opaque observation/decision IDs are not paired across runs. Multiple decisions
without a declared correspondence remain unaligned. Missing reasons are not zero.
Both quantities must be present before a numeric difference is displayed.
Shared dice is explicitly unavailable; seed0 does not assert paired randomness.
Probabilities display percentages and exact fractions, with B-minus-A differences.
Matching complete saves is described as equality, not proof of an independent repeat.

## Passed checks

Aparticipated versus Bwitness: both belief2/3; owned encounters2 versus0.
First displayed difference at1. At4 both decisions/probabilities live:
Make1 A47/72, B25/72, delta-11/36; Make2 reverses, delta+11/36.
Native export JSON3373150 bytes. Both imported records, fingerprints, rebuilt
histories and complete saves exactly match originals. Rebuilding also verifies
unchanged-repeat equality. Original/restored A continue identically at instant5,
including snapshot state/outputs/trace and complete save.
Changed starting-state settings and a corrupted save are rejected.
Parser rejects foreign versions, extra display fields, malformed data and invalid
settings; long legal exact decimals remain importable. Pin isolation, missing
declarations, unknown-versus-zero, import rollback/cancel/stale replies pass.
Existing UI1/2 cancellation/stale-message/frozen-setting controls pass.
TypeScript, production build and boundary checks pass; Git-size logged at commit.

Browser confirms run/cancel/repeat, pin/edit/run B, first-difference navigation,
both comparison views and draft independence. Final readable65.3% versus34.7%
keeps exact47/72 versus25/72.375px viewport/content360: no page overflow.
Temporary viewport restored; application console warnings/errors0.

## Retained initial blockers — resolved by owner-authorized retry

The documented download-event orchestration stalled419.955s and reset the tool.
No saved path was confirmed. A direct button click produced no file in the normal
Downloads folder. Replaced the synthetic click with a persistent native file link.
The documented link.downloadMedia call then stalled432.630s and reset the tool;
again no path was returned. Both requested short timeouts, but the tool exceeded
them. Both elapsed times are included in the unchanged verification budget.
Initial disposition: stop transfer retries under the two-attempt rule. The owner
later explained that these calls were waiting on permission; they did not establish
an application or transfer-tool defect.
A short verification-runner rounding error prevented three queued commands from
launching; flooring its millisecond timeout fixed it. Attempts remain in the log.

The formerly open file gate is now closed. Download succeeded to Downloads,
then a clean page reload and file reopen restored current witnessB and pinned
participationA through public verification (65.27s). Earlier history and person
knowledge remained correct, including instant1 and the instant4 probabilities.
Malformed input was rejected; cancelling a new import retained both saved runs.
The picker API rejects empty setFiles, so OS-dialog dismissal was not simulated;
this acceptance covers the actual app import Cancel control and invalid-file handling.
No optimization, corpus replay or extra scenario was started.

Initial package used1336.184s /1800s, including both permission stalls;463.816s remained.
Git-size passes. Three compact result/log/invalid-envelope evidence files; no archive blobs committed.

Downloaded file3373150 bytes; SHA256
bb793e25ccc8e6decad7764eb321f58e83a6baef8e33b6c2e7e5cca301160527.
Console errors/warnings0. No implementation changes or native-suite reruns were needed.
Final cumulative verification1569.690s /1800s, including the retained stalls and retry.
