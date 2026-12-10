# UI6c — configurable learning coefficients
Practice, performance expectation, disposition formation, interference loss and
skill disuse now consume declared coefficients under candidate0.187. The accepted
Ramp developmental curve, existing state owners and all legacy defaults remain.

Two focused tests pass (62.08s):
- Exact default update equality at all five development phases.
- Practice, loss and disuse differences; custom formation/expectation journal folds
  validate, while reading them with incorrect reference rates is rejected.
- Native permitted execution acquires skill1/2 versus1 with base rates1/8 versus1/4
  at phase0 (Ramp gain4). Both begin unskilled and actually execute/practice.
- Complete public save/restore and next-instant snapshot/save equality pass.
  Replacing the committed coefficients cannot restore the same save.
Types, boundaries and research checks pass; obligations0 active/18 conditional.

Initial type failures (duplicate import and missing append-rate signature) were
repaired. Initial predicted skill1/8 versus1/4 was wrong: it omitted the already
adopted developmental gain4. Corrected to1/2 versus1 without changing the curve.
That diagnosis also constrained expectationRate to[0,1/4], preserving convex
updates in every phase. Fold witnesses use phase4 to avoid saturation, not a law
change. The original failing predictions remain in this result and Git history.

Twelve production/test files. No new runtime, learned starting state, research verdict,
optimization or full-corpus qualification. UI6b now resumes with these real settings.
