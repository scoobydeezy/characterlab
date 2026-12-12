# Assembled character UI plan

Create one page for configuring a character, running a short situation, reading its
history and inspecting what it knows. Compare two setups without changing the
simulation's psychology or fragmenting the character into behavioral screens.

Status: UI1–6 delivered2026-12-10; all six declared v1 workflows accepted, with
independent selectors and the whole-character profile extension. See UI6 results below.
See [UI4 result](CHARACTER_UI4_RESULT.md). Download/reopen passed after the owner clarified the permission wait. Owner2026-12-10 adds independent character/situation dropdowns and comparison preparation before optimization.
Baseline: merged main16044de73, assembled rules/registry0.186; [acceptance](ASSEMBLED_CHARACTER_M570_RESULT.md)
and [RO009 amendment](ASSEMBLED_CHARACTER_M571_RESULT.md). All21/15/132 and nine
assembly conditions remain accepted;0 active/18 conditional obligations.
This plan governs the new UI only. The old Workbench remains stopped. Campaign4
research/reductions, autonomous peers and publishing require separate scope.

## First release and user workflow

1. Choose a starting character preset and review its condition, goals and experience.
2. Edit supported settings or evidence supplied by the situation; validate in place.
3. Run explicitly; see progress, cancel, and read committed history as it arrives.
4. Select an event to inspect the character's knowledge and the recorded reasons.
5. Pin A, change the draft, run B, and inspect the first relevant difference.
6. Save the experiment locally and reopen it with its inputs and reproducible results.

The release is complete when all six actions work for the one declared situation
and both presets. Missing a core action is incomplete, not a reason to add scenarios.
A current bounded single-holder simulation is the product baseline, not an unlimited
world or a claim of lifetime personality coverage.

## One page

The editor sits beside the results on desktop and stacks above them on small screens.
A compact situation/run strip remains shared by two views: History and Knowledge.
Comparison opens A/B within the selected view; it is not another subsystem screen.
Settings show pending edits separately from an immutable completed run.
A character name is presentation metadata, not an identifier whose spelling changes
recognition, choice or random addressing.

History entries use human language: noticed, recalled, considered, chose, attempted,
observed outcome, learned. Show only events actually present; no fabricated stages.
Distinguish intent, action attempt, physical result and perceived result.
Expand an entry for evidence, competing reasons and actual choice probabilities.
Templates summarize committed records; no generated inner monologue or invented cause.
Advanced raw details are collapsible; schema IDs and milestone numbers are not labels.
A time cursor selects committed instants. Older beliefs and meanings are not rewritten
using the final state; absent/unavailable quantities remain explicit.

## Character controls and presets

Use sliders with numeric entry for bounded quantities, switches for permissions and
structured choices for evidence. Preserve exact internal quantities; rounded display
values must not silently change the model. Show units and legal ranges at the field.
The proposed first control set is starting bodily reserve, workspace capacity,
importance of each of two competing goals, and person-observation access.
UI2 source inspection: this access gate covers reports, recognition and encountered
cooperation together; the control says “Observe the familiar person.” It does not
claim a separate report-only gate.
These are candidates to map against current admission in UI1, not claimed generic
personality dimensions. Name bodily reserve accurately rather than promise all-purpose energy.
Limit v1 to these five controls plus the starting-history preset; name/seed are metadata/run controls.
UI1 must pin each field's real source, domain, cross-field constraints and effect.
If a mapping fails, report the specific missing admission/producer before changing
the scope. Never replace a legal range with two hard-coded fixture choices.

Two starting-history presets: previously participated in cooperation, or only
observed it. Each uses ordinary permitted events in the same character.
Expose the preparation history and its outcome; a history preset is not an authored
psychological snapshot. A new seed can produce a different biography.
Knowledge means supplied observations/reports or legitimately retained evidence,
not a write to belief, recognition, relationship, skill or identity state.
Show what the character believes after preparation and which input supplied it.
Saved runs can be restored through the public boundary with original commitments.
Changed model/input setup starts a fresh run; save reuse must pass identity validation.
Editing a history-bearing setting is not live mutation or an arbitrary mid-run fork.
Trait-like quantities without an admitted control are read-only or later work.
Keep the adopted reference laws/calibration fixed in the ordinary editor.

## Knowledge view in v1

Start with an entity-centered evidence map for the familiar person and relevant tasks.
Select an entity or belief to see its value/status, prior changes, source events and
any observed contribution to the selected decision. Include a readable list alongside
the graph; keyboard users must reach the same information without dragging nodes.
Render current person belief, owned relationship experience and their evidence
connections first. Distinguish unknown, a known neutral value, an estimate and unavailable.
Relationship history and belief about that person are separate even when drawn together.
Use a small neighborhood around the selection, stable layout and typed edges.
An edge states evidence-for, observed-in, remembered-from or consumed-by only when
the corresponding record exists. Association is neither logical entailment nor causation.
Evidence counts are counts, not invented confidence percentages.
Later memory association/recall overlays must use the actual graph and actual publications.

History and Knowledge share selection, run and time. Clicking supporting evidence
opens its history entry. Highlight an actual decision consumer only when traced;
otherwise say no consumer was observed. Do not infer influence from mere presence.
Render the focal character's permitted view by default. Debug world truth, if later
added, is explicitly separate and cannot enter the knowledge map.
A/B aligns declared semantic entities/claims at common scenario checkpoints; never
align opaque IDs or dynamic events by list position, ordinal or incidental spelling.
Missing entities and evidence remain visible as differences, not filled with defaults.
Comparing saved characters means separate single-holder runs, not autonomous co-simulation.

## First situation and content boundary

Use one integrated situation: competing tasks involving a familiar person.
Start from the accepted [M488](ASSEMBLED_CHARACTER_M488_RESULT.md) source/receiving
witness, which includes ordinary perception, personal history, belief, choice,
explanation, breach/repair and contact. [M568](ASSEMBLED_CHARACTER_M568_RESULT.md)
supplies current non-preset admission evidence.
The appointment sketch was illustrative. A new appointment/body scenario is not a
second hidden v1 requirement; faithful labels follow the selected source's real actions.
In UI1 pin a short run boundary and all included events before benchmarking. A bounded
prefix must be called paused with pending events, never exhausted or fully complete.
Preserve the complete original research fixture and full continuation controls.

One data builder admits the declared content/events through the public model boundary.
Browser production must not import src/test, Vitest, Node helpers, reference/ or
Campaign3 factories. Extract only necessary source data/building logic, preserving
the original test controls; no recursive fixture/factory promotion chain.
Presets differ in data, not runtime dispatch. All supported mechanisms remain the same.
Keep item/material/action/skill definitions separate from instances and learned state.
Create only definitions required by this situation; no encyclopedia, schema plugin
system, generated item catalog or world-navigation project is needed for v1.
The first fixture-to-product correspondence must check source meaning and selected
behavior, not merely successful serialization or a matching final action.

## Runtime and comparison contract

Use the existing Vite/TypeScript setup and declared React dependencies as needed;
do not revive the old Workbench shell. One UI session controller and one worker
adapter call prepareCharacterModel/createCharacterRun and settleNextInstant.
Use decisionHistory/decisionPresentation plus validated read-only state projections.
Any additional display projector reads committed state/trace; it creates no cognitive
owner, scheduler, alternative psychology or cached value that becomes authoritative.
Projection coverage is explicit; the initial UI does not visualize every internal record.

A run request carries a frozen setup and request ID. Ignore stale worker messages.
One simulation job at a time; queue A/B serially. Cancellation can terminate/recreate
the worker and discard uncommitted work, while keeping the last committed display.
Do not copy or render full canonical saves/traces at every animation frame.
Keep a bounded projection per committed instant; checkpoint only when explicitly
needed for save/restore. Preserve raw simulation evidence rather than silently truncate it.

Editing a control updates a draft, not a running experiment. Run is explicit.
Repeat uses identical committed inputs. Compare records all changes and separates
different state, different probabilities and different sampled choices.
Same seed alone does not establish shared dice across changed models. Verify matched
purpose/address/draw correspondence or label coupling unavailable. Probability changes
may be shown directly from actual decision records without a matched-winner claim.
Do not introduce new seeds, retune laws or hunt contrasts to manufacture a difference.

## Delivery steps and stopping conditions

| Step | At most three delivered capabilities | Done when |
| --- | --- | --- |
| UI1 Real run and history | One admitted product scenario/data adapter; responsive worker run/cancel; readable history with expandable reasons | The mapped setup reaches its declared endpoint, named outputs correspond to the accepted source, history reflects real commits, cancellation/repeat work and latency is measured. Pin the five control mappings and knowledge identifiers here. |
| UI2 Character editor | Five mapped controls with validation; two history presets; visible preparation/knowledge provenance | Legal non-preset values run, invalid values explain their failure, both presets use the same model composition, and changing settings never alters the old run. |
| UI3 Knowledge view | Person/task evidence map and equivalent list; shared history/time navigation; inspect belief versus owned experience | A real report changes the displayed belief with its source, unobserved claims stay unknown, prior views remain correct and each claimed decision link names an actual consumer. |
| UI4 Compare and reproduce | Pinned A/B with input/history/knowledge differences; verified coupling labels; local save/import and final acceptance | One supported change produces a documented belief/reason/probability difference with both compared quantities live, unchanged repeats agree, imports reproduce the saved run, and all six workflow actions pass. |

Advance in dependency order; no parallel implementation or extra visualization track.
Before each step, CURRENT must pin files/contracts, exact scenario/comparison,
checks/risks, runtime/evidence budgets and done condition. At most12 production/test
files and3 capabilities per package. Split prospectively only for a named limit;
a split cannot replace the parent step's complete user workflow.
UI1 likely touches main.ts plus a small src/ui/{app,styles,session,worker,scenario,view}
set and focused tests, with exact names/total pinned in its before-code card.

## Performance and verification

Owner ruling2026-12-10: performance work belongs AFTER the UI is complete.
UI1 measured roughly15.6s; retain the measurement, but it is not a UI gate.
This supersedes UI1’s historical performance-first next-step proposal.
Finish UI2–4 without profiling or optimization prerequisites. The subsequent
optimization step is intended to simplify, cut out, streamline and substantially
reduce the implementation toward the smallest useful version. Its scope and
validation belong to that step; this UI package does not start those reductions.
Draft edits remain responsive and cancellation stays usable during expensive work.

Checks follow the changed risk: adapter/source correspondence, invalid admission,
repeat, cancellation/stale responses, historical/epistemic projection, coupling labels,
and public restore. Test selectors/projections that could misstate the character.
Use one focused browser pass per new interaction, including keyboard and narrow layout.
These are product checks, not corpus browser qualification or whole-corpus parity.
Run types/build and relevant boundary/research checks when affected. Do not run
historical receipt-producing suites merely because UI markup changed.
Per package:600s per command,1800s cumulative verification including failures,
20 evidence files/5MiB. Preserve meaningful failures. Stop verification on pass;
rerun only for an identified changed path or failure. Check Git-size before commits.
Do not reopen the full21/15/132 replay unless a changed simulation dependency warrants it.

## Owner extension — comparison preparation (2026-12-10)
Keep implementation, character and situation independently selectable on the same page.
Use simple dropdowns; retain History/Knowledge and pinned A/B. Character selection
preserves the situation; situation selection preserves the character configuration.
Saved experiments identify the implementation, scene adapter version and exact inputs.
Full accepted0.186 at16044de73 is the reference; an unavailable optimized engine cannot
be selected or silently aliased to it. Optimization remains a later scoped activity.

UI5 first package: control, observer, first-goal focused, second-goal focused and
prior-breach starting profiles; mixed, favorable and unfavorable evidence situations.
These are admitted capacity/priority/body configurations plus normal perceived
experience, not a completed personality-vector editor or a learned-state injection.
All situations share declared entities, actions and checkpoints for direct inspection.
Actual run settlement time and save size are descriptive; imported/rebuilt histories
cannot claim original execution timings. Same seed is still not verified shared dice.
Legacy v1 archives retain their original fixed-scene meaning through explicit migration.

Remaining authorized comparison direction: genuinely different world situations and
richer character biographies where admitted; implementation comparison once a real
successor exists. A compact character-by-situation summary can reuse the same run
records; do not introduce a new scenario factory or subsystem-specific viewer.
Before reductions, define observable behavior/provenance comparisons across versions:
internal storage-byte differences alone are not behavioral failures; displayed agreement
alone is not full acceptance. Existing corpus obligations and epistemic boundaries remain.

## Deferred after v1

Actual-versus-believed skill, observer/self comparisons, richer relationship lenses,
memory retrieval maps, affect trajectories and behavioral/personality projections
remain named follow-ups, not six more v1 screens. A cloud needs explicit measured
dimensions and comparable axes; historical seven-dimensional personality is a control.
World-content expansion follows actual learning/action use. Autonomous exploration,
multi-character simulation, animated scenes, arbitrary live interventions, large
cohorts, broad content editors, remote storage and publishing are separate scopes.
No promise that a knowledge visualization is already a general semantic world model.

## Planning handoff

The planning-only receipt is75d2ee636; UI1 began under card085fb5308. CURRENT now
routes the delivered result and next bounded UI step. Keep one plan
and one compact result per delivered step, with Git carrying revisions.
UI v1 is accepted; the owner extension above authorizes the next bounded comparison package.
Do not create continuing audits, catalog versions or unrelated feature prerequisites.

## Configurable-input audit — UI6 (2026-12-10)

Owner authorizes meaningful parameter extensions as part of this UI, before optimization.
Reviewed North Star sections 7–18/27, Architecture sections 4–5, the mechanism ledger,
and the actual assembled registry, initial-state admission and consuming owners.
The delivered profile contains 85 settings in eight human-oriented groups, plus the
main-page reserve, priorities, workspace, observation access and history (seed remains 0).
This is a concrete input audit, not a claim that every North Star proposal is implemented.

| Area | Exposed or converted | Deliberate boundary |
| --- | --- | --- |
| Body and needs | Reserve capacity/drain, interoceptive bands/bias/permissions, need threshold, action reserve gains/delays, physical execution and outcome observation | Abstract fuel units; no fabricated strength, pain, healing or separate hydration field where that mechanism does not exist |
| Regulation and sleep | Stress/reward baselines, recovery, response magnitude, sensing, starting stress; sleep debt, recovery, circadian phase, arousal, readiness, clearance and motor competence | Reward starts at its admitted baseline; sleep/reward controls need scenarios supplying their normal evidence |
| Newly configurable regulation | Stress and reward response gain, response threshold, satiation acquisition and recovery: eight coefficients | Same BODY owner and event ordering; initial satiation zero. Tolerance/sensitization retain their existing ADAPT authority |
| Adaptation | Existing exposure and tolerance capacity bounds | Not initial acquired tolerance; no duplicate adaptation state or replacement of reference kinetics |
| Attention and memory | Selection, storage and retrieval capacities; recall delay; association graph capacity | Learned episodes and edges still arise through perception/encoding |
| Newly configurable memory | Association acquisition/decay; retrieval spread, presentation decay/weight, affect-cue weight, recency exponent: seven coefficients | Preserve existing kernels, reference retention law and exact arithmetic; do not author affect or memories |
| Development and learning | Development phase, impairment, difficulty; practice, expectation and disposition learning rates; interference loss, disuse interval/retention: six newly configurable coefficients | Preserve adopted development curve. Expectation rate is at most 1/4 because early developmental gain is four; learned skill/standing remain evidence-derived |
| Appraisal, motivation and decisions | Task concern, motive pressure, threat severity, evidence-source weights, standing permission, task bounds/windows and main-page priorities | Weights do not make unknown factors known. Reference arbitration, dice granularity and alternative-law dispositions remain fixed |
| Knowledge, identity and relationships | Existing starter histories and evidence situations configure ordinary acquisition; run Knowledge view inspects the result | Rich biography/semantic-content editing needs structured histories, not direct writes to learned state |
| World/content definitions | Present action effects, task criteria and observation permissions | Materials, items, skill definitions, affordances and reports are structured scenario content. A general content authoring tool is not manufactured as numeric sliders |
| Personality proposals | Actual developmental, physiological and learning causes are editable | Historical seven-axis personality cloud is not accepted as seven independent causal inputs |

Twenty-one meaningful coefficients previously fixed by the composition are now
parameters of profile contract v1 and rules/registry 0.187-candidate. Existing numeric
values remain defaults. UI6a/6c results record real regulatory/learning effects and
memory kernel comparisons; UI6b verifies the complete editor-to-run/archive path.
The accepted 0.186 implementation remains selectable and retains original source bytes.
Parameter exploration is not blanket qualification of every new configuration or a
replacement for the accepted family receipts.

Every submitted profile is immutable, included in model/run identity and versioned
archives, and shown in A/B input differences. Draft edits cannot alter a recorded run.
Domains and cross-field constraints are checked before running; public model admission
remains authoritative. Settings that the current social situation does not exercise are
identified in help text. No autonomous-character architecture, subsystem screen set,
performance reduction or expanded corpus requirement was introduced.

## Preset/settings correspondence — UI7
Each preset is a complete configuration of the same editable fields, including
observation access and preparation history. The profile editor exposes starting
conditions as well as its85 detailed settings. Situation and implementation remain
independent. Selecting a preset resets all character values to its declaration;
manual restoration of the same values restores its name. Exact numeric equivalents
do not count as edits. UI7 proves identical source/input bytes for manual versus
dropdown selection across all five presets; no hidden preset-only pipeline exists.

## Varied characters and situations — UI8
Control plus ten experimental constitutions are complete editable configurations;
four earlier comparison starters remain available. Profiles combine biology,
attention/memory, learning rates, goal criteria/priorities and ordinary histories.
The North Star section30 is the design source; names are behavioral analogues,
not diagnostic validation or hidden personality primitives. Selecting a profile
preserves situation and implementation; each suggests a relevant situation.
Five new schedules add body uncertainty, repeated demanding work, exhaustion,
rest and reward/exposure to the three retained social-evidence situations.
They vary ordinary events over the same character and existing two-task vocabulary.
They do not yet provide arbitrary world/content or rich biography authoring.
Physical, sensed and learned readouts appear in the main view and A/B comparison.
Different choices alone remain noncausal without verified paired random draws.
UI8a/8b results record native evidence, admission and preserved failed controls.

## Owner extension2026-12-11 — explain, continue, compare
UI9 adds one response inspector on the existing page. UI10 resumes the original
committed event schedule and saves later checkpoints; it cannot mutate future inputs
or substitute learned S0 under the existing public contract. UI11 runs a small fixed
profile/situation/seed selection serially and opens actual records for inspection/A-B.
Keep unknown/unmapped causes explicit; explanations derive from frozen receipts.
Each package retains12-file/3-capability,600s/check,1800s cumulative limits.

## Explain, continue and compare — UI9–11 delivered2026-12-11
One response inspector shows frozen operands, mapped evidence, reasons, probabilities
and joined execution; unknown/unmapped paths are explicit. Native no-choice and
execution controls pass. Run controls record seed and1–24 checkpoints. Continue
retains the same character and original event schedule, adding up to four checkpoints;
version4 experiments reproduce later checkpoints exactly (versions1–3 still load).
The collapsed comparison panel freezes up to six profile/situation/seed cases, at
most48 checkpoints, and runs serially with cancellation and a ten-minute queue cap.
Open verified results, pin A and navigate the first mapped difference on this page.
Native, build and combined desktop/narrow browser checks pass; see UI9–11 results.
No arbitrary future-input editing, complete causal graph, general world editor or
performance reduction was added. Optimization remains separately scoped.

## Owner extension2026-12-11 — fixed breadth suite
Update Control itself to execute normally. Build15 curated whole-character
comparisons spanning biology/need, memory/recognition, belief/attribution, affect,
control/goals, competence, habit/recovery, social models, attachment, identity,
communication, execution and longitudinal change. Reuse accepted input histories
through one public engine; acquired state is earned, never authored by persona name.
Freeze exact source/input/seed/endpoint and explicit readouts before optimization.
This accessible breadth suite supplements the existing15-family acceptance tests;
it does not replace them or qualify every proposed reduction. Current ordinary
profile editing and the fixed benchmark preparations remain clearly distinguished.

## Breadth suite — UI12 delivered2026-12-11
Control now executes. Fifteen fixed comparisons provide30 recorded trajectories
through one assembled engine, covering all15 research families at sample depth.
The collapsed Studio panel selects a pair, compares actual measurements/history,
filters differences, replays one/all serially against checkpoint/save fingerprints,
cancels safely and exports source bytes plus results. Existing editable presets
remain separate. Native reference, repeat/restore, UI controls/build and browser
replay/download/narrow-layout checks pass. See CHARACTER_UI12_RESULT.md for limits
and the accepted safe-self decision-view compatibility repair. Optimization awaits
its own task; no broader acceptance claim follows from this suite.

## Review response — owner authorized
UI13–15 finish the shared adapter/inspection boundary, semantic comparisons and
whole-character input/history/cost views. Breadth and ordinary runs share inspection;
raw traces stay advanced details. No new presets or psychological mechanisms.
UI equivalence is scoped to supported semantic fields; full acceptance remains
a separate requirement. Engine storage may change without recreating old records.
Live continuation caching and stage profiling belong to later optimization, with
replay/import timings excluded from benchmark claims.

## Shared inspection and optimization preparation — UI13–15
Ordinary, batch and replayed breadth runs share History, Knowledge, response
inspection and A/B navigation. Each engine supplies typed inspection/1 projections;
raw current-engine decoding stays in its adapter. The semantic comparator reports
all mapped checkpoint/field differences and missing/unsupported coverage, with
export. Same-layout state differences are diagnostics, not preservation requirements.
History includes A/B quantity charts with exact-value tables, actual supplied-event
schedules, checkpoint timing/size, and expandable stage/state/random-draw details.
Draw pairing checks algorithm, seed, effective key, purpose, domain and result.
Explanations show recorded reason score distributions and source record types.
Batch opening uses existing records. Continue caching and stage/owner profiling
remain optimization work; per-setting consumption is not instrumented or inferred
from an unchanged outcome. Existing editable presets and the fixed native suite
remain distinct configurations of the same character. No new scenarios or laws.
See CHARACTER_UI13_RESULT.md through CHARACTER_UI15_RESULT.md for validation.

## UI16 — situation tasks
The editable situations have five pairs of objectives. The three social histories
keep the original tasks for comparing evidence. Working through exhaustion and
Rest before the next attempt share a shift so rest is the controlled difference.
Demanding repeated work, An uncertain bodily signal and Repeated reward and
exposure each have distinct tasks and action effects or practice conditions.
Task criteria follow the selected situation and any personal standard, with
explicit overrides in the profile. Changing situation or preset clears the overrides.
The shared 0–10 forecast and one/two-unit execution still bound these examples.
See CHARACTER_UI16_RESULT.md for observed outcomes and archive compatibility.
