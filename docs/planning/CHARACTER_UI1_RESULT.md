# UI1 — one live character page

The page now runs the assembled character, shows its admitted person evidence and
own cooperative encounters, and expands the recorded reasons behind its choice.
It can cancel and repeat. The character reaches the declared pause at instant4.

**Functional scope delivered; five-second warm target unmet.** Browser runs took
15.57–15.70s. This is recorded performance debt, not a changed acceptance threshold.
No editor, knowledge graph, comparison screen or additional scenario was added.

## Source and boundaries

Before-code card085fb5308; source baseline16044de73; accepted engine rules0.186.
The149,388-byte scenario.json contains the unchanged M488 history fixture's source,
initial state, seed0 and **entire** ordered-input program. The test-only extractor
compares every field/byte against assembledRelationshipFinal.ts; hashes are in the
asset and [check log](CHARACTER_UI1_CHECKS.txt). No test harness enters the browser.
The preserved fixture and engine files are unchanged.

Settled instants1,2,3,4 are displayed; later inputs remain pending. The page says
“Paused,” not exhausted. Source identity and all future inputs stay intact.
One worker calls prepareCharacterModel/createCharacterRun. It owns no substitute
psychology, scheduler or state. Cancellation terminates it; request IDs reject late
messages. Every displayed frame comes from a committed snapshot.
No save/restore, cross-configuration shared-dice or full-scenario claim is made.

## What the user sees

Unfavorable evidence at1, favorable evidence at2/3; owned cooperation at1/2.
Retained person estimate0,1/2,2/3 remains separate from own encounter count1,2.
At4 the live decision has probabilities47/72 and25/72 and selects the first action.
Reasons are projected from decisionHistory's actual source/strength/basis records;
the linked permitted outcome count is displayed without claiming a physical result.
The current definition391 declares contact counts1/2, so final labels read
“Make 1 contact” / “Make 2 contacts”, rather than
inventing world activities. First/Second task are UI aliases for declared task keys.
Raw role inputs are labelled Base/Situation/Standing/Context, not invented narration.

## Pinned controls and knowledge identifiers

These are mappings for UI2, not enabled controls or altered inputs in UI1.
Canonical list positions below are zero-based; record field IDs are the schema IDs.

| Control | Exact input mapping | Current / allowed |
| --- | --- | --- |
| Starting reserve | Initial state455/field1, map key holder; anchor454/field1 at time0 |10; exact0..capacity100 from registry slot6[1] |
| Workspace capacity | Registry slot0 definition/task-workspace, definition378/field2 |5; unsigned0..32 in current model |
| First goal importance | At1 PRIORITY_DISPLAY payload[1], row keyed taskA, row[1] optional unit; row[2] visibility |1/1; exact0..1; normal perception/adoption, never state373/3 injection |
| Second goal importance | Same, row keyed taskB |1/1; same admission |
| Report visibility | SOCIAL_SOURCE ordered-input row[3] payload[1][5], reports at1/2/3 |true; boolean admitted access; payload[1][6] physical delivery remains separate |

The asset pins canonical holder/person/taskA/taskB identities. Learned person state
810/1 and owned relationship848/1 are addressed by [holder,person]. They are absent
at S0. Projection reads those owned records, not source truth. Observation occurrence
IDs and reason-source IDs remain attached to view data; display aliases never change
simulation identity, model bytes or random addressing. Unknown remains explicit.

## Checks and performance

- Source equality: passed after correcting an extractor-only nonexistent third-task
  convenience property. Third-task source bytes were never removed.
- One native4-instant run: passed2/3, own count2, exact47/72+25/72, live reasons and
  three admitted report rows; later inputs retained.12.79s run/17.61s command.
- Mapped initial fields/goal adoption/report access and stale/cancelled reply tests:
  passed. Source controls were not mutated for these checks.
- Browser cold15.63s; warm15.57s and15.70s. Both warm histories/explanations equal the
  cold result; state SHA256006fc79812ded00152bc3c6270bc9cdda52055e997fec0a6b9f86b4710b5e044.
- Mean warm phase costs: worker startup0.22s, prepare2.96s, settle11.57s,
  snapshot/history projection0.90s. Preparing cached models alone cannot meet5s.
  No events, phases, laws or comparisons were weakened to improve the number.
- Browser: keyboard repeat/disclosure/cancel; cancellation after instant1 retains1/4;
  narrow375CSS-width layout has no page overflow; no console errors/warnings.
- Type check initially caught an ArrayBuffer typing mismatch in UI-only digest data;
  explicit byte copy repaired it. No authoritative bytes or engine type was changed.
- Final types/build, boundaries, final label/contrast/recovery checks and Git-size
  results are in the append-only check log. No full corpus rerun or research verdict
  edit: accepted21/15/132/nine conditions and conditional debts remain unchanged.

Ten production/test files. One result and one check log; well below20 files/5MiB.
One validation job at a time. Cumulative timings, including failures and conservative
browser allowances, are recorded in the log and remain within1800s.

## Next step

Before broadening into UI2, use one bounded performance package on this exact source.
Profile prepare/settle hot spots; prioritize avoidable repeated validation/encoding,
and only make behavior-preserving changes with exact source, state, outputs, trace
and random-address correspondence. Keep the four-instants endpoint and original
latency target. No benchmark sweep, reduced model, cache of completed answers or
new feature track. A simulation-law change remains outside UI performance scope.
