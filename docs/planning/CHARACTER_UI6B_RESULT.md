# UI6b — whole-character profile editor
The single simulation page now has a searchable profile with 85 settings across
eight human-oriented groups. Defaults, exact fractions, sliders, permissions,
changed-only filtering and resets are visible. All values feed the public character
configuration; recorded runs remain immutable while the draft changes.

Rules 0.187-candidate/profile contract v1 exposes the UI6a and UI6c coefficients.
Accepted 0.186 remains selectable; legacy source/input bytes remain exact.
Experiment v3 stores every profile value and implementation identity; older archives
migrate explicitly to the reference. A/B lists all input values, including profile edits.
See CHARACTER_UI_PLAN.md for the completed architecture audit and boundaries.

## Verification
- Final relevant UI tests: 6 passed, 2 unrelated native checks skipped, 72.94s.
  Domains, exact binding, legacy bytes, migration, unknown fields, detached drafts,
  pinned comparisons and stale-result handling pass.
- Native combined custom profile: actual reserve30 after enabled execution;
  reference choice probability47/72 retained; all85 values survive export,
  public restore/history rebuild and exact next-instant continuation.
- Build, TypeScript and boundaries pass. Prior UI6a/c research checks remain valid:
  no new verdict/debt; 0 active/18 conditional.
- Browser: search, invalid1001 rejection, individual/all resets, changed-only,
  Escape/focus return, desktop and390x844 layout, and edits during an active run.
  Pinned default A vs depletion0 B shows exactly one setup difference (1 vs0);
  live second-task reason11/45 vs2/9, probabilities unchanged47/72 and25/72.
  No sampled-choice causation claim; shared dice explicitly unavailable.
  Final browser console has no errors. Temporary viewport reset.
- Twelve production/test files across the checkpointed UI6b package; serial checks
  remain below600s/command and1800s cumulative. No full browser/corpus qualification.

## Failures and corrections
The first effect test found execution disabled by the inherited scenario; exposed
its existing permission and used actual permitted execution, preserving the default.
An initial Profile.tsx filename collided with profile.ts on Windows; renamed the
component CharacterProfile.tsx. Corrected a test union annotation after type checking.
Browser review found focus lost on dismissal and stale0.186 recorded-run labels;
explicit opener focus and actual implementation labels now pass after rebuilding.
Search Escape first clears nonempty search, then closes the dialog, as native search does.
Vite reports large chunks; optimization remains the separate owner-requested later step.

A historical UI2 source-correspondence test assumed defaultSetup means0.186.
UI6d pinned that historical test to FULL_IMPLEMENTATION. Both original tests pass
(73.17s, including69.89s dependency collection); five unrelated imported historical
tests were excluded. All original source/input byte assertions remain. Type check passes.
No additional model breadth is required for this repair.
