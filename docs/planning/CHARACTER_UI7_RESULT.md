# UI7 — presets are complete editable configurations
Every character preset now contains all85 profile values plus reserve, workspace,
both goal priorities, preparation history and observation access. Selecting a preset
restores this complete configuration while preserving implementation and situation.
One shared starting-settings component makes these controls available both on the
main page and inside the profile editor. Presets supply no hidden model behavior.

Actual values determine the name: all settings must match; changed or invalid
settings show Custom. Exact numeric equivalents such as80/80.0 and0/1/0 retain
the named preset and do not count as profile edits. Restoring values restores its name.
Observation access previously escaped preset matching and survived selection;
it is now explicitly part of each preset (On for all five existing starters).
The existing preset biographies and numerical calibrations are unchanged.

## Checks
Three focused tests pass (7.05s final run; two unchanged native simulation tests
excluded). All five manually reconstructed configurations produce exactly the same
scenario source and input bytes as dropdown selection. Every profile-field and
quick-number perturbation breaks matching, access edits are detected, numeric
equivalents match, invalid drafts remain safe, and preset values are frozen.
Build/TypeScript/boundary checks pass. No simulation owner, source adapter or archive
format changed, so UI6 native effect/restore evidence remains applicable.

Browser confirms First-goal focused reserve80, equivalent80.0, access edit -> Custom,
preset reselection -> named profile, satiation500 -> Custom, reset/0/1 -> named profile,
and unchanged unfavorable situation. No console errors. Shared preparation-history
styling and search feedback were corrected during review and rebuilt/rechecked.
Six production/test files; checks serial, below600s/command and900s cumulative.
Vite's existing large-chunk warning remains; optimization has not started.
