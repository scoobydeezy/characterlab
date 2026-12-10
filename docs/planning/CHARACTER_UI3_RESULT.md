# UI3 — inspect what the character knows

The page now shows how the character's person belief and personal experience develop
over the same run. A small evidence map and readable inspector connect admitted
observations to the recorded task reasons that explicitly cite those sources.

History and Knowledge share a committed-instant selector. A source opens its exact
history entry and moves keyboard focus there. Selecting an earlier instant removes
later sources and reason consumers. Draft edits leave the recorded view unchanged.

## Scope and evidence

Before-code card17aab1716; implementation follows UI2/99e9be92e.
[Plan](CHARACTER_UI_PLAN.md); [complete check log](CHARACTER_UI3_CHECKS.txt).
Five production/test files: view.ts, Knowledge.tsx, App.tsx, styles.css,
characterUiKnowledge.test.ts. No engine, source asset, fixture, law or schema edits.
No dependency added. Same public run, same worker and same source; rules0.186.

Person sources come from committed personHistory; owned encounters come from
relationshipHistory. Displayed estimate remains the existing personMean.
Reason consumers come from public decisionHistory and exact canonical observation
identity matching: basis399/v1 kind1, CharacterEvidenceRef237/v1 kind1.
Other evidence classes stay counted in reasons but get no invented graph edges.
The map projects existing records; it owns no psychological state.

Default participation: estimates0/1 ->1/2 ->2/3, three admitted claims, two owned
cooperative encounters. At4, First task's Standing reason cites the first two
observations at strength1/1; Second task's Situation reason cites all three at11/45.
Observed cooperation: same2/3 belief, zero owned encounters; accepted probabilities
remain25/72 for Make1 and47/72 for Make2. Participation remains47/72 and25/72.
Denied observation access: all four estimates Unknown, zero exposed person sources
and zero owned encounters, despite the unobserved supplied scenario events.
No shared-dice or sole-cause assertion follows from these display checks.

## Corrections preserved

The first native assertion wrongly required owned-source consumers to be exclusively
Standing reasons. An observation can carry both report and encounter information,
so its ID legitimately appears in Situation reasons too. The corrected gate retains
the required Standing consumer and permits other explicit consumers. The inspector
discloses this ambiguity; graph consumer edges begin at source nodes, not derived
estimate/count nodes. Source equality alone cannot prove which interpretation was used.
A second failure came from a synthetic unsupported atom rejected by the strict codec
constructor before projection. Directly constructed unsupported forms now exercise
the projector's exclusion check. Neither repair changed simulation inputs or laws.
Both failures and targeted reruns remain in the check log.

## Verification

Four focused tests pass across the original run and targeted rerun:
three native scenarios through4, immutable historical projections, exact owner-source
correspondence, no future sources, actual consumers and unsupported-basis exclusion.
TypeScript, production build and reference-boundary check pass.
Browser: live map/list; instant1/2/4; known1/2 versus Unknown; keyboard selection;
source-to-history focus; task reasons; fresh-run selection reset; draft independence.
At375px viewport, content360px: no horizontal overflow. Viewport restored.
Final build runs and source disclosure works; console errors/warnings0.
Two browser locator mismatches were corrected from observed AX/DOM state; no app
failure or simulation retry was hidden. Existing build chunk warning is unchanged;
performance and simplification remain deferred until the UI is finished.
Cumulative verification 325.899s /1800s including failures and browser allowance.
Git-size passes. Two evidence/result files, 14896 bytes before this summary edit; below20 files/5MiB.

## Boundary and next step

UI3 is complete for person belief, owned encounters and their explicit source links.
This is not a full memory/knowledge topology or a personality-cloud projection.
Unknown is not a neutral value. Counts are not confidence. Source citation is not a
claim that one component alone caused a sampled action.
Next: UI4 pinned A/B, input/history/knowledge differences, honest coupling labels,
and local save/import through the public restore boundary.
Stop UI3 verification here. No optimization, catalog expansion or research replay.
