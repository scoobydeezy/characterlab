# Current work — UI10 continuation and reproducible run controls
Owner2026-12-11 approves explain/continue/bounded comparisons; UI9 native checks pass
(CHARACTER_UI9_RESULT.md). Combined browser workflow follows UI11; no optimization.

## Contract and scope
Public create/settle/restore binds original S0, entire ordered inputs, model and seed.
Continue uses that exact saved run; never swaps in today's edited draft or learned S0.
No input append, arbitrary future branching or new laws. Existing scenarios already
contain later practice, encounters and recall; actual event instants may be sparse.
UI run options are seed0..4294967295 and1..24 settled checkpoints. Seed0 retains
original bytes; nonzero seeds have explicit four-byte big-endian encoding.
Version4 experiment metadata records options; versions1–3 migrate to seed0 and
original scenario pause. Rebuild and exact full-save comparison validate metadata.

## Active bounded card
Capabilities: choose seed/pause, continue original checkpoint (+4,max24), save/reopen
later prepared character with original configuration/history. Existing worker remains
single-job; continuation failure/cancel retains the prior completed record and pin.
Files <=12: runOptions, RunControls, execution, archive, session, worker, App,
Comparison, focused continuation test; existing tests only if migration requires it.
Compare same executing rest scenario seed1 uninterrupted8 vs checkpoint4+continue4;
exact frames/save and identity; reopen later archive; altered seed/length rejected.
Negative/unit checks: options domains, old archive migration, cancellation/stale replies.
Validate sparse next-event times directly; no fake empty instants or truncation.
Checks serial: native comparison, affected unit tests, build/boundary; combined browser
at UI11 completion.600s/command,1800s total;20 evidence files/5MiB. Stop on pass.
Done: genuine same-character continuation and reproduction, draft changes independent.
Next UI11: bounded serial profile/situation/seed matrix, actual run inspect/pin and
first displayed divergence. Same seed is never asserted to be shared dice.
