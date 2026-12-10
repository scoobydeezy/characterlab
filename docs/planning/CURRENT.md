# Current work — UI3 knowledge view (before-code card)

Owner2026-12-10: finish UI before optimization. No profiling/reduction gate.
[UI plan](CHARACTER_UI_PLAN.md); UI2 delivered at99e9be92e.
Engine0.186 accepted:21 members/15 families/132 clauses/nine conditions.
Obligations0 active/18 conditional/0 unowned. RO009 remains conditional.

## UI3 bounded card

Capability1: one person/task evidence map with an equivalent keyboard-readable list.
Capability2: shared committed-instant selection for History and Knowledge;
evidence opens its actual history entry, with earlier values preserved.
Capability3: inspect person belief separately from owned encounter experience,
including actual reason consumers only where an explicit evidence ID matches.

Scope: existing M488-derived scene, instants1–4, seed0, same complete ordered inputs.
Defaults: reserve10/workspace5/goals1+1, person observations visible, participation.
Compare unchanged participation versus witnessing and hidden person observations.
Visible reports build the person mean; only participation builds owned encounters.
Hidden evidence stays unknown. No authored belief, guessed graph edge or world truth.
Basis399/v1 kind1 -> provenance237/v1 kind1 identifies an observation source.
Unsupported basis kinds remain disclosed without a claimed knowledge edge.
A matching source proves a recorded reason input, not sole cause of a sampled choice.

Read-only projections: existing person/relationship histories and decisionHistory.
No model/state/schema/law/calibration/fixture/public runtime boundary changes.
Expected files: src/ui/view.ts, Knowledge.tsx, App.tsx, styles.css;
src/test/characterUiKnowledge.test.ts (five production/test files; maximum12).
Existing worker transports the expanded committed projection without a new store.
No dependency, family screen, personality projection or catalog expansion.

Predeclared checks: three native runs (participated/witnessed/hidden) through4;
assert live belief evolution, exact evidence provenance and real reason consumers;
earlier projection remains unchanged after later commits; no hidden/future edges.
Focused unsupported-basis/false-match check; TypeScript, build, boundary and Git size.
One browser pass: time/map/list/history links, keyboard, draft independence,
narrow layout and console errors. Existing UI1/2 behavior checked where affected.
Failures retained; rerun only changed/failing checks. No research/corpus replay.

Budget: one validation at a time;600s/command;1800s cumulative including failures
and browser checks;20 evidence files/5MiB; one compact result and one text check log.
Risks: confusing association with consumption, exposing future state, duplicate IDs
across record types, losing navigation on a new run, inaccessible graph-only detail.
Done: reports visibly change sourced belief, unknown stays unknown, owned experience
is separate, history selection is faithful, every displayed consumer has an explicit
recorded source link; relevant checks pass. Then stop UI3 and report UI4 next.
UI4: compare/reproduce/save-import. Optimization remains AFTER completed UI.
