# Character reduction map

## What the game can use

**Calculate once where the evidence is identical. Keep the history that
changes what happens next.** The best places to start are the history
passes in E2, E6 and E8. They save work as the character accumulates
experience. The smaller arithmetic shortcuts depend on the cost of checking
that reuse is safe.

| Finding | Full → alternative on its own primary cases | What the game must keep |
| --- | --- | --- |
| E1 · Bodily pressure | 21 → 7 calculations | Current sample and threshold, independent motives |
| E2 · Person estimate and confidence | 96 → 16 visits to effective observations | Prior, recollection, ordered evidence and confidence |
| E3 · Skill decay | 42 → 14 evaluations | Practice after failure, anchor, procedure and child verification |
| E4 · Reward estimates | 248 → 124 sample validations at two sites | Owner validation, source identities, information versus experience |
| E5 · Affect | 48 → 32 rational operations, plus 16 integer tests | Both coordinates, control and unknown versus zero |
| E6 · Habit | 156 → 52 history visits | Outcome order and the cue each outcome belongs to |
| E7 · Route switching | 96 → 42 comparisons inside the monitor | Perceived failures, visit boundary and planned route |
| E8 · Relationship judgments | 64 → 32 calculations, 108 → 36 input rows examined | Target, threat cue, trust, comfort and source records |

**Scope.** Each row is an independent test alternative. Counts exclude
repeat and restore. Different units and overlapping scenarios prevent
adding them together. Nothing here establishes a population rate, removes
stored history or changes the 0.186 reference. The individual findings
below include guards, fallback, trade-offs and conditions for reopening.

E3–E8 used four executions each. Each original pair matched the pinned
checkpoints and saves, plus a repeat and restored continuation of arm 1.
That gives 116 primary checkpoint comparisons over four distinct pairs.
The [runner](../../src/test/fixtures/exactTrial.ts) checks A0 and the
original [baseline](../../src/ui/breadthBaseline.json). E8 preserves a
corrected test assertion and the original failed receipt.

**Where this stops.** This pass covers the [N1](#intact-operation-census)
leads for repeated work within one instant. Empty histories did not
justify disabling whole systems. Equal values across different instants
still need invalidation rules. Sleep, intoxication and arousal as simpler
behavioral models remain open. Their discriminating cases and any new
observation tolerances need separate work.

## E8 · Share incident and valence calculations within one target · 2026-12-12

**MERGED repeated evaluations per person and report.** In the attachment
pair, threat changed comfort from 1 to 0. Trust followed the same sequence
in both arms, unknown → 1 → 1/2 → 1/2. All eight checkpoints, saves, repeat
and continuation from 2 matched. Four executions. MEC-001/012–019/022,
RO-C3-001/014/016. No person-model or relationship state was merged.

| Operation | Finding and limit |
| --- | --- |
| E8.1 · [incident appraisal](../../src/assembled/relationship.ts) /0.1 | **MERGED** only for the same target's own immutable observations, person evidence and cue. These determine the linked episode, ordered sources and current judgments. |
| E8.2 · valence /0.1 | **MERGED** over identical own observations in that same group. The outcome pairs and their order determine the exact result and source list. |
| E8.3 · [receiving](../../src/assembled/relationshipExecution.ts) | **RETAINED** trust and comfort against a single interchangeable score. Keep each lens, action, modifier, ordered support and report. The accumulated reason output changes between lenses but neither shared calculation reads it. |

Within the report, a new target starts a new group even if both histories
are empty. Reference identity or two empty lists establish equal immutable
inputs. A different nonempty history, person evidence or cue refuses reuse.
Direct guard checks cover these cases. No handoff crosses a report or save.

**Per four-instant arm.** Four groups used two lenses and four had none.
For L lenses the full path computes each judgment L+1 times. E8 computes
it once. Across targets, 32 evaluations became 16 (−4 per instant).
Counting only initial input traversals, 54 rows became 18 (−9 per instant).
Charge eight group setups, 32 lens-presence checks, 24 input checks and
eight temporary publications for 16 reuses. The eight calls on groups
without lenses stayed full. No changed inputs or persisted cache. At most
one group with three input references and two results. Use where avoided
evaluations exceed these costs. Reopen for changed visibility, mutable
histories, target order or feedback from one judgment to another.

**Preserved correction.** The [first receipt](CHARACTER_REDUCTION_E8_INITIAL.json.gz)
passed the original arm 0 hashes, save and A0 comparison before an auxiliary
assertion failed. It expected the three trust observations sampled from 2
in [M491](../../src/test/assembledRelationshipValenceFinal.test.ts).
At 1 the history is empty, so the defined mean is unknown. Require that
fourth observation explicitly. The runner pins the original receipt and
both runner revisions, rechecks arm 0 unchanged and collects only the three
remaining executions. No candidate change, tolerance change or extra run.

[Trial](../../src/test/characterRelationshipRead.test.ts) · [Alternative and decoder](../../src/test/fixtures/relationshipRead.ts) · [Receipt](CHARACTER_REDUCTION_E8.json.gz)

## E7 · Check observed failures before evaluating a switch · 2026-12-12

**DERIVED for a failure count below two.** Keep the planner's selection
and report no switch. The pinned skill pair preserved both blocked actions
at 7 and 8 and the split at 10. Neither arm had a qualifying perceived
failure in the current visit. Physical failure is insufficient to infer
what the character observed. The 20 checkpoints, saves, repeat and restore
from 6 matched. Four executions. MEC-011/019/022, RO-C3-012/013.

| Operation | Finding and limit |
| --- | --- |
| E7.1 · [monitor](../../src/assembled/performance.ts) switch | A switch requires at least two consecutive qualifying failures. Below two, no other switch condition can change the result. At two or more still require a supported prior route, matching planned selection and usable alternative. |
| E7.2 · [perceived suffix](../../src/assembled/performanceExecution.ts) | **RETAINED** the full reported count. Stop at a success, different route or earlier visit. Keep visit validation, observation journal, availability and planner selection. A switch cannot be ruled out by a single ordinary success in an older visit. |

Each ten-instant arm had 21 monitor calls. Fifteen saw no outcomes and
six saw one. Both paths examined six rows. Decision comparisons fell
from 48 to 21 (−2.7 per instant), including the test for which route is
the alternative. Monitor availability lookups fell from two to zero
(−0.2 per instant). No new fields, no avoided planner work or wakes.
Count the early test even if later conditions would have failed first.
On long failure streaks it can add a comparison. Use where saved checks
on short streaks exceed that cost.

The direct comparison covered 1,296 combinations including 20 switches,
ineligible routes, changed selection, missing alternatives, interrupted
streaks and visit boundaries. Reconstructing the two contrasts from
[M447](ASSEMBLED_CHARACTER_M447_RESULT.md) gave counts 0/1/2 and actions
A/A/B after failures versus 0/0/0 and A/A/A after successes. Positive
switch evidence here is at the function boundary only. Reopen on new
visit rules, a change of threshold or different availability semantics.

[Trial](../../src/test/characterRouteSwitch.test.ts) · [Alternative and decoder](../../src/test/fixtures/routeSwitch.ts) · [Receipt](CHARACTER_REDUCTION_E7.json.gz)

## E6 · Read only the requested habit cue · 2026-12-12

**DERIVED for the requested cue, Residual law 1.** In both restraint
arms the habit strength stayed at 1/2 from 9 through 13. Each character
still withheld the action five times. The information received at 8
changed the reward estimate without adding a fifth experience to the
habit. All 26 checkpoints, saves, repeat and continuation from 8 matched.
Four executions. MEC-011–019/022, RO-C3-001/009/015.

| Operation | Finding and limit |
| --- | --- |
| E6.1 · [cue strength](../../src/assembled/habit.ts) | **DERIVED** in one pass through the ordered, admitted 821/1 journal for this action. With k matches and binary outcomes bᵢ oldest first, strength is (Σ bᵢ 2ⁱ)/2ᵏ, starting at i = 0. Other cues leave k unchanged. |
| E6.2 · order of matching outcomes | **RETAINED** against a count of successes. Success then failure gives 1/4. Failure then success gives 1/2. Both have one success and two observations. Empty history and repeated failure can also give the same score with different evidence. |

**Proof.** Start at zero over one. Appending a match adds its bit times
the old denominator to the numerator and doubles the denominator. This is
exactly [the reference recurrence](../../src/campaign3/habitMath.ts)
(new outcome + old strength)/2. Only the requested cue enters the
[offer](../../src/assembled/actionReward.ts). Preserve habit validation,
availability, inhibition, other cues for later reads and independent motives.

**Per 13-instant arm.** Nine reads, one empty. Building a second journal
and scanning it for both cues costs 78 row visits. The alternative visits
26 rows including validation (−4 per instant). All 26 matched, five were
positive. Replace 26 rational adds and 26 divisions by 26 integer doublings,
five integer additions and nine final rational constructions. Charge the
law and size guards, row checks for single cue and experienced outcome,
and two local integers up to 16 bits of outcomes and denominator 65,536.
No persistent index, no additional history reads and no fallback on the pair.
No visit saving on empty inputs. Use when avoided passes and arithmetic
outweigh the guards and reconstruction.

Direct comparisons exercised both cues, mixed and reversed order, empty,
failure streaks and 16 entries. Malformed rows still reject and other laws
fall back. Reopen on a change of update law, journal bound, admissible
evidence, or a reader requiring both cues simultaneously.

[Trial](../../src/test/characterCueStrength.test.ts) · [Alternative and decoder](../../src/test/fixtures/cueStrength.ts) · [Receipt](CHARACTER_REDUCTION_E6.json.gz)

## E5 · Keep both affect coordinates when control is zero · 2026-12-12

**DERIVED for zero control with all four factors known.** The sleep pair
kept both exposed and uncontrolled affect, even when they were equal.
Both arms retained applied actions at 4 and 7. The 16 checkpoints, saves,
repeat and continuation after 4 matched. Four executions. The earlier A5
intervention changed both arms by replacing known affect with zero.

| Operation | Finding and limit |
| --- | --- |
| E5.1 · [SplitExposure](../../src/campaign3/affectFactorComparison.ts) | For probability p, severity s, vulnerability v and control c, E = ps(1+v)/2 and U = E(1−c). With c = 0, U is exactly E. With v = 1, E is ps. Preserve the two positions, even if their values coincide. |
| E5.2 · validity and partial control | **RETAINED** control and availability against always returning E twice. At p = s = v = 1 and c = 1/3 the result is (1, 2/3). A missing factor gives no coordinates even with a known zero. Invalid present inputs still reject. |

Each eight-instant arm had ten calls. Four had c = 0 and v = 5/6. Six
remained unavailable. Formula arithmetic fell from 24 to 16 rational
operations per arm (−1 per instant, four subtractions and four products
avoided). Two integer tests per known call add eight tests (+1 per instant).
No persisted values, history, extra reads, writes or cache. The unit-v branch
had direct coverage only and earned no saving on the pair. Adopt only if
avoided arithmetic outweighs the tests. Inputs and results are in the receipt.

The four-factor grid over missing, 0, 1/3 and 1 matched in all 81 known
and 175 missing cases. Three malformed cases rejected. Two other laws
fell back unchanged. MEC-001/012–019/022 and RO-C3-001/011 remain in force.
This algebra changes no psychological representation, source or receiver.
Any scalar proposal, quantization, new evidence domain or change to
mitigation or feedback reopens the affected comparison.

[Trial](../../src/test/characterExposure.test.ts) · [Alternative and decoder](../../src/test/fixtures/exposure.ts) · [Receipt](CHARACTER_REDUCTION_E5.json.gz)

## E4 · Use checked reward estimates at the point of reading · 2026-12-12

**DERIVED for an informed reward just validated by its owner.** In both
restraint arms, the estimate was absent at 4, known zero with one to three
supports at 5–7, then 200/1000 from five samples at 9–13. Both arms withheld
five times. Distraction still produced three addressed draws at 12 versus
none without load. All 26 checkpoints, saves, repeat and continuation from
8 matched. Four executions. MEC-001/011–019/022, RO-C3-001/009/015.

| Operation | Finding and limit |
| --- | --- |
| E4.1 · expectation 823/1, informed reward /0.3 | [Owner](../../src/assembled/habit.ts) verifies the ordered samples, unique sources and equality to the entire projection. For n samples its mean is the sum of their values divided by n, rounded to even. The support list is their ordered IDs. Latest polarity, ID and time come from the last sample. |
| E4.2 · [offers and reasons](../../src/assembled/actionReward.ts) | **DERIVED** directly from those checked fields during one authorized read. The identical value, limit and informed mode are required. Consume the permission immediately and clear it on another read or exit. No result crosses actions, phases or saves. |
| E4.3 · evidence | **RETAINED** support against a mean-only substitution. [Action reasons](../../src/assembled/actionReward.ts) use individual sources. One and two samples of 200 have the same mean but distinct supports. Preserve information separately from experienced habit 821/1. |

**Cost per 13-instant arm.** Across 18 reads at 70 and 80, 16 were
populated and two absent. The [state owner](../../src/assembled/state.ts)
checks each populated record before returning it. Previously the consumer
immediately reconstructed and checked it again. Counting these two sites
only, sample validations fall from 124 to 62 (−62/13 per instant) and
mean reconstructions from 32 to 16 (−16/13). Owner checks are counted
from the source and measured sample lengths. The decoder still reads
the same fields. No change to the five expectation writes, learner or
other state validations. See the primary arm table for unchanged costs.

E4 adds 16 temporary bindings and 18 consumption checks per arm, peak one
value reference plus its limit. Absent reads fall back. This pays only if
the avoided reconstructions exceed binding and checking costs. A changed
value, limit, mode or expired permission cannot authorize projection.
The direct controls retained known zero and tie rounding and rejected
duplicate samples and a forged mean. Reopen if the owner stops checking
the whole projection, the record can change during a read, sources change
or a new reader needs more evidence. No history deletion was tested.

[Trial](../../src/test/characterRewardRead.test.ts) · [Alternative and decoder](../../src/test/fixtures/rewardRead.ts) · [Receipt](CHARACTER_REDUCTION_E4.json.gz)

## Primary arm costs · E4 onward

Each row applies equally to the full and alternative path. All changes here
are zero. Divide by settled instants for rates. Entries are logical state
paths summed over checkpoints, with the peak and final counts separate.
History columns count episode additions and removals. Outputs are appended
records. The per-point receipts give root counts, event kinds, mutations and
addressed draws. No scheduler change. Separate process wakes are unmeasured.
Repeat and resume are excluded. No composition or population inference.

| Trial / arm | Instants | Entries | Peak | End | Events | Draws | Diffs | Added | Removed | Outputs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| E4 / 0 | 13 | 732 | 65 | 65 | 707 | 3 | 185 | 12 | 1 | 878 |
| E4 / 1 | 13 | 732 | 65 | 65 | 707 | 0 | 185 | 12 | 1 | 878 |
| E5 / 0 | 8 | 435 | 65 | 65 | 310 | 2 | 104 | 11 | 0 | 328 |
| E5 / 1 | 8 | 435 | 65 | 65 | 310 | 2 | 104 | 11 | 0 | 328 |
| E6 / 0 | 13 | 732 | 65 | 65 | 707 | 3 | 185 | 12 | 1 | 878 |
| E6 / 1 | 13 | 732 | 65 | 65 | 707 | 0 | 185 | 12 | 1 | 878 |
| E7 / 0 | 10 | 446 | 50 | 49 | 276 | 0 | 137 | 3 | 2 | 497 |
| E7 / 1 | 10 | 446 | 50 | 49 | 276 | 0 | 136 | 3 | 2 | 496 |
| E8 / 0 | 4 | 223 | 62 | 62 | 331 | 2 | 100 | 7 | 0 | 448 |
| E8 / 1 | 4 | 220 | 61 | 61 | 331 | 2 | 96 | 7 | 0 | 448 |

## E3 · Calculate skill decay once per attempt · 2026-12-12

**DERIVED within one authenticated attempt, PeriodicDisuse/0.1.** Both
characters failed at 7 and 8 and still learned. Interference at 7 left
competence at 1/8 instead of 3/8. Further practice brought it to 1/4 versus
1/2. Only the latter succeeded at 10. Procedure B stayed at 1/2 at 9.
All 20 checkpoints, final saves, the interference repeat and continuation
from 6 match. Four executions, original seed 0. MEC-019/022, RO-C3-013/015.

[Trial](../../src/test/characterSkillAge.test.ts) ·
[alternative](../../src/test/fixtures/skillAge.ts) ·
[receipt](CHARACTER_REDUCTION_E3.json.gz) · [M449](ASSEMBLED_CHARACTER_M449_RESULT.md)
· [N1](CHARACTER_REDUCTION_N1.json.gz) · [A0](CHARACTER_REDUCTION_CONTROLS.json.gz)

| Operation | Finding and limit |
| --- | --- |
| E3.1 · age the stored skill 785/1 | **DERIVED** once. For a present skill, n = floor((now − anchor)/4), K = stored K / 2ⁿ. Absence gives zero count and no intervals. The same prior, procedure, clock, limit and law determine K, count, anchor, intervals and presence uniquely. |
| E3.2 · update after execution | **RETAINED** independent practice eligibility against a success gate. Both blocked attempts changed skill. Keep loss before gain, count and the residual interval. Equal K with different anchors can decay at different times. |

[Execution](../../src/assembled/skillExecution.ts) authenticates the child,
rereads skill and phase at 140 and checks the original assessment and annex.
Reuse requires the same owner, parent and complete inputs. Keep the result
only until consumption or exit. A mismatch falls back to full computation.
[Practice](../../src/assembled/skill.ts) takes the checked K and count,
sets the anchor to now if eligible or advances it by 4n otherwise, and
leaves patch authority unchanged. Missing versus stored zero, count, clock,
anchor, procedure, limit, profile, stale parent and an empty handoff all
refused reuse in guard checks. Invalid procedure and future anchor rejected.

### Cost for the pinned skill pair

Each arm had seven attempts in ten settled instants, two absent priors,
four with zero elapsed intervals and one with a full interval. N1 measured
two calls per attempt. The third follows from the unconditional internal
call in disusedPractice. Across all N1 arms that is 182 measured plus 91
inferred, including 65 attempts without a prior. Only the skill pair ran E3.

| Work per arm | Full | E3 | Change per instant |
| --- | ---: | ---: | ---: |
| Decay evaluations | 21 | 7 | −1.4 |
| Elapsed interval divisions | 15 | 5 | −1 |
| Powers and corresponding rational divisions, each | 15 | 5 | −1 |
| Positive exponents among those powers | 3 | 1 | −0.2 |
| Publications / input checks / local argument checks, each | 0 | 7 | +0.7 |
| Assessment and practice reads of skill and phase, combined / skill writes | 28 / 4 | 28 / 4 | 0 |

One temporary entry per owner holds the parent and references to the inputs
and result. No saved fields. All 14 handoffs live, no fallback. Benefit
requires the two avoided evaluations to outweigh publication, holding the
entry, checking the binding and inputs and consuming it. Absent priors
avoid no decay arithmetic. Do not extrapolate to an absence-heavy workload.
Reopen on new writers, overlapping children, calibration or order changes.

Across each ten-instant arm, 446 stored entries summed over checkpoints,
peak 50, ending 49. Each had 276 events, zero addressed draws and three
episode additions against two removals. Ordinary / interference had 137 / 136
diffs and 497 / 496 appended outputs. All equal to A0 within arm. No change
to scheduling. Separate sleeping-process wake transitions are unmeasured.

## E2 · One pass for a person estimate and its confidence · 2026-12-12

**MERGED for the two calculations on the same observations.** The character
can count positive reports and retain the evidence behind them in one pass.
The four arms used **16 row visits in place of 96** for this part of appraisal.
All 44 settled checkpoints and four final saves matched. The ordinary belief
stayed at 1/2 even when the recalled report changed the current prediction
from certainty to zero. Belief, confidence and recall remain distinct.

[Trial](../../src/test/characterPersonEstimate.test.ts) ·
[alternative and decoder](../../src/test/fixtures/personEstimate.ts) ·
[receipt](CHARACTER_REDUCTION_E2.json.gz) · [control](CHARACTER_REDUCTION_CONTROLS.json.gz) ·
[checkpoints](../../src/ui/breadthBaseline.json) · F-12.3/4/10

### Where the shortcut holds

| Fact or operation | Finding | Evidence and limit |
| --- | --- | --- |
| E2.1 · effective observations for one holder, target and phase-50 report | **RETAINED** distinction between the stored prior and the observations currently used. [Social appraisal](../../src/assembled/socialExecution.ts) still chooses and deduplicates episodes. | At 26 both priors are 1/2. Substituting either prior for recall would erase the 1 versus 0 prediction. Task polarity, inference overrides and access stay with the original owners. |
| E2.2 · effective mean and confidence | **MERGED** traversal, two distinct quantities. [Reference functions](../../src/assembled/social.ts) accept the same singleton outcomes in the same order. | For n eligible outcomes, k positive, the mean is k/n and confidence n/(n+1). Both are unknown when n is zero. Emit the original ordered IDs. Duplicate support still rejects. |
| E2.3 · observation history and future uses | **RETAINED** count and source identities against a mean-only substitute. Other history compression remains UNRESOLVED. | One positive report and eight positive reports both give mean 1, with confidence 1/2 and 8/9. Adding one negative would yield means 1/2 and 8/9 respectively. No journal, episode or support was removed. |

**Why it works.** After any prefix of the selected list, the accumulated
IDs are exactly those passing the reference eligibility filter, in order.
The positive count advances only for a true outcome among those same rows.
Appending an ineligible observation changes neither value. The length of the
IDs therefore supplies the reference denominator, including observed false
outcomes. Both formulas use the same exact rational representation. Reject
repeated IDs before publishing the result. Hand it to the confidence reader
only for the identical list in the current target's report. Intervening reads
of the ordinary prior still use the original function. Clear the handoff on
consumption or appraisal exit. A mismatched handoff stops the trial.

### Discriminating observations

- **Sleep, both arms.** Reserve 10, work versus rest at 2–3. With no recall
  delivery the active target's estimate and confidence were 2/3 and 3/4 at
  4, then 3/4 and 4/5 at 7. First-contact odds stayed 47/72 and 1/18.
  The character chose contact two and the world applied all four attempts.
- **Memory, both arms.** Reserve 30. No usable history or act at 10.
  At 26 the threat arm recalled the positive report from 10 and the safe
  arm the negative from 11. Each used one support with confidence 1/2.
  The prior retained both reports. Each character attempted contact one and
  was blocked. The distinct appraisal reached the joint consumer even though
  the public act matched. This reproduces the [M496 distinction](ASSEMBLED_CHARACTER_M496_RESULT.md)
  through the pinned endpoint only.
- **Captured controls.** On [M439](ASSEMBLED_CHARACTER_M439_RESULT.md)'s
  [archived evidence](../../evidence-archives/assembled-character-m439-confidence-evidence.json.gz),
  all 17 prefixes matched the original mean and full confidence record,
  including support order. The first contradiction lowered the mean from
  1 to 8/9 as confidence rose from 8/9 to 9/10. At 17 they were 8/17 and
  17/18. Learned zero retained confidence 1/2. Unknown had neither number.
  Denied correction and no opportunity retained 1 and 8/9. A nonbinary row
  contributed nothing. Duplicate support rejected on both paths. These
  function checks cost no additional character trajectories.

### Portable work across four arms

Six of 16 target reports had observations. The ten empty histories saved
zero visits. Exclude repeat, restore and captured controls from these totals.
Reference visits are calculated from the unchanged source and the history
lengths in the hash-matched reports. Candidate visits were counted in the loop.

| Quantity | Full | E2 | Difference |
| --- | ---: | ---: | ---: |
| Eligibility tests on effective rows | 48 | 16 | −32 |
| Visits to effective rows, including separate positive and ID passes | 96 | 16 | −80 |
| Effective visits per settled instant | 2.182 | 0.364 | −1.818 |
| Known effective mean calculations | 12 | 6 | −6 |
| Ordered IDs passed to duplicate validation | 16 | 16 | 0 |
| Ordinary prior mean calls / input rows across those calls | 22 / 36 | 22 / 36 | 0 / 0 |
| Report-local publications / guarded consumptions | 0 / 0 | 16 / 16 | +16 / +16 |
| Persistent entries summed over checkpoints / peak | 1,940 / 65 | 1,940 / 65 | 0 / 0 |
| Traced events / addressed draws / mutation diffs | 1,058 / 4 / 372 | 1,058 / 4 / 372 | 0 / 0 / 0 |
| Episodes added / removed / output records appended | 34 / 0 / 1,208 | 34 / 0 / 1,208 | 0 / 0 / 0 |

**Accounting and break-even.** For H observations and n eligible, the reference
traverses H three times for eligibility, n twice for positive counts and n
once to gather IDs. E2 visits H once, doing the count and ID append inline.
The first table row is included in the second. Both still build the confidence
report and validate n support IDs. The separate prior calls still scan the
journal. No added persistent state, scheduled events or process wake. Absolute
wake counts remain unmeasured.

One positive counter and the required support list replace filtered observation
arrays. Across readers keep at most one pending pair of references to the
effective input and prepared result. The test also records diagnostics.
Charge one publication and consumption per target, including the presence
and input identity checks. Use this form when the avoided 2H + 3n row visits
and redundant mean calculation outweigh passing and guarding the result.
An empty or very short history can favor separate computation. No whole-engine
speed estimate follows. Reopen for new eligibility, ordering, source weights,
trust, correlation, cross-target sharing or changed access and recall rules.

### Comparison and scope

Owner approved the exact contract. Used characterlab/personEstimate/1 with
personEstimateDecoder/1 alone on 0.186, seed 0, original inputs and permissions.
Every state, output, trace, decision and final save hash matched 205bd30db.
A0 matched on attempts, delivery, speech, effects, draws, events and history
by instant. Sleep contributed 16 checkpoints and memory 28. The threat-arm
repeat matched all 14 candidate checkpoints including saves. Its save at 25
restored exactly before recall and the suffix matched at 26. Restore uses
the normal prefix replay with the alternative installed. Six executions total,
no new intact runs, no fallback, no E1 combination. No displayed-affect or
unseen audience claim. Preserve MEC-001/002/006/019 and RO-C3-010/014/020.
No new social law, obligation closure, production change or combined adoption.

Receipt SHA-256 `2622a1b6341ba09ae777a76fa4f65cb7a92d465b58f46d8bcd03158c76b7471b`.

## E1 · One pressure result for three readers · 2026-12-12

**DERIVED within one current selection.** With the same evidence and threshold,
one bodily pressure value can serve appraisal, option generation and reason
formation. Three pairs of comparison arms required **7 evaluations instead of 21**.
All 14 aligned instants matched byte for byte. The character kept independent
motives, their sources and the consequences of acting. No change to 0.186.
This finding applies to the calculation only. The extra checks and temporary
values below determine whether sharing it pays off in another engine.

[Trial](../../src/test/characterPressure.test.ts) · [alternative and decoder](../../src/test/fixtures/pressureAlternative.ts) ·
[receipt](CHARACTER_REDUCTION_E1.json.gz) · [status](CURRENT.md) · design at 0114715e4 ·
[M517 controls](ASSEMBLED_CHARACTER_M517_RESULT.md) · F-12.1/12.2, B01/B02, M01

### What the character did

| M517 contrast | Exact full and candidate behavior | Limit established |
| --- | --- | --- |
| Joint and commitment alone at 3 | Pressure 49/60 in both. Joint had two bodily reasons, with Need and a goal supporting the same action independently. The action odds were 377/432 and 55/432 versus certainty. Both executed. At 2 only joint had an applied act. | A pressure value cannot stand in for response availability or goal support. |
| Reserve 100 and denied sensing at 2 | KnownZero versus Unavailable. Neither produced a bodily reason or action. The zero arm calculated once and shared zero. The denied arm never evaluated the formula. | **RETAINED** distinction in the required evidence and Need report. Silence cannot distinguish these private states. |
| Reserve 11 and 19 at 2 with grid 10 | The same sensed upper bound gave 2/3 pressure, two reasons, odds 1/2 each and applied attempts. Report, compiled nuclei and probabilities were identical across the two bodies. | Derive only from admitted evidence. Substituting physical reserve would separate indistinguishable observations. |

**Scope and proof.** In [body selection](../../src/assembled/body.ts) one
settled phase-20 event binds an authorized current sample to an experience.
[Appraisal](../../src/assembled/appraisal.ts) and the two [Need](../../src/assembled/need.ts)
readers admit the sample separately. All three extract the same upper bound U
and use the model's positive threshold T. The pure [pressure function](../../src/campaign3/embodiedMath.ts)
returns zero when U ≥ T and (T − U) / T otherwise. It has no other operand,
draw, write or rounding step. Equality of U and T therefore suffices for the
number. The identity of the authorized selection and each reader's own checks
remain necessary for use. No independently updated pressure meter is needed.

Only after current evidence admission does the alternative keep the selection
event ID, upper bound, threshold reference and result. The two later calls
check the current event, identical model threshold and equal exact upper bound.
The first call never consumes a previous result. The temporary ends at the
reason reader or earlier invalidation and is cleared on every settlement exit,
including failure. A fresh run or restore starts empty. Missing evidence did
not enter the arithmetic. Fallback for a recalled sample or changed operands
is outside the measured domain. Reopen on changes to sample provenance,
threshold, reader order, overlapping selections, rollback semantics or any
new consumer. No interrupted-run or recalled-context trial was added.

### Work across the six arms

Each path covered 14 settled instants, eight deliberations, seven selected
samples and one missing sample. Repeat and restore are checks, excluded from
these totals. The smaller comparison does not establish an actual saving on N1.

| Model quantity | Full | E1 | Change |
| --- | ---: | ---: | ---: |
| Reader entries, including missing | 24 | 24 | 0 |
| Pressure evaluations and subtractions, each | 21 | 7 | −14 |
| Evaluations per settled instant | 1.5 | 0.5 | −1 |
| Exact divisions | 18 | 6 | −12 |
| Added eligibility checks | 0 | 21 | +21 |
| Temporary publications / successful reuse reads | 0 / 0 | 7 / 14 | +7 / +14 |
| Peak temporary logical values across readers | 0 | 4 | +4 |
| Persistent entries summed over checkpoints / peak | 329 / 36 | 329 / 36 | 0 / 0 |
| Traced events / draws / mutation diffs | 467 / 7 / 111 | 467 / 7 / 111 | 0 / 0 / 0 |
| Episode additions / removals / output additions | 15 / 0 / 580 | 15 / 0 / 580 | 0 / 0 / 0 |

No new scheduled work or independent pressure wake. Absolute process wakes
remain unmeasured. Neither path changed the journal, output or save format.
Eligibility checks cover the current sample, selection, experience, phase and
time. Each hit also checks slot presence, event ID, threshold identity and
upper-bound equality. Zero fallbacks. No cross-instant index. Diagnostic hashes
and receipts are external to both models.

**Break-even rule.** Apply the shared calculation where two avoided evaluations
per triple cost more than three eligibility checks, one temporary publication,
two guarded reads and disposal, and the four temporary values fit. For a
known zero the avoided work has no divisions. In an engine with cheap arithmetic
or expensive sharing, keep the separate calls. The measured improvement is
14 fewer evaluations. Net cost across unlike units remains engine-dependent.

### Evidence and limits

Use characterlab/pressure/1 and pressureDecoder/1, selected once per candidate
run. Full control revision 205bd30db, normalized source hashes, registry,
initial state, inputs, seed, model/run identities, actual reader paths, operands
and trace costs are in the receipt. Six full and six candidate executions plus
one joint repeat and the joint suffix from save 1. The reference matched M517
endpoint fingerprints. Every paired settled state, output, trace, decision
history and save matched exactly, including all addressed draws. The repeat
and restored continuation also matched. No public speech or intensity evidence
is claimed. RO-C3-008 retains the stored-meter, ownership and efficacy controls.
RO-C3-012/020 retain their access and recall questions. No broader law,
Campaign 3 verdict, obligation closure or production adoption.

The first command unintentionally included historical tests via an M517
fixture import. It started the two M61 memory arms and logged the first
target at 17. Stopped before E1 began. No E1 result was discarded. The
corrected runner loads those imports only for explicit collection. Both
groups used the E1 name filter and one worker, skipping all 11 unrelated
tests. Ordinary receipt readback registered only E1. The initial research
check found the obligation summary missing from CURRENT. Restored the row
from the unchanged registry.

Receipt SHA-256 `c9f2af0810704995487e052d14342332ee9ff92b6d5d0f20d34488b71252e1bc`.

## Intact operation census

**N1 hypothesis tested above on the separate M517 controls.**
On 98 occasions in 28 arms the character performed 294 evaluations of one
formula. In every group the current selected sample, upper bound and threshold
matched at appraisal, option generation and reason formation. All 93 positive
and five known-zero groups agreed. The 14 other deliberations had no current
sample and no pressure evaluation. A shared result could avoid at most **196
evaluations** in this workload (0.705 per settled instant) before paying for
validation, transfer and temporary storage. No net saving was measured in N1.
All direct response lists here were empty. [M517](ASSEMBLED_CHARACTER_M517_RESULT.md)
provides the live-action challenge missing from this sample.

**Correction to the first survey recommendation.** All 104 workspace calls
with no delivery coincided with **zero** assembled-memory recall events.
Six other calls coincided with one recall and two with two each. In all eight
at least one item entered the workspace. The other 18 of 28 recall events
occurred outside workspace calls. This accounts for the entire A0 event kind
`event/assembled-memory-recall`. The 30 measurement-exact-recall events are
separate. No claim about archive scans follows. [Workspace](../../src/assembled/workspace.ts)
already iterates zero deliveries when empty and still manages current focus.
[First encounters](../../src/assembled/familiarity.ts) can still yield a
meaningful status with zero prior comparisons.

**Other leads.** Of 185 repeated reward reads within an instant, 63 had
a present estimate. All 145 repeated relationship calls and 76 repeated route
checks had absent history or empty rows respectively. The trials above count work inside these readers. E2 shares the effective
history pass for mean and confidence. See [trial priorities](#what-deserves-a-trial).

### Intact measurements

One bounded N1 collection, 30 intact arms in five serial groups. All 278
clock, state, output, trace and decision checkpoints, model/run IDs and
30 final saves matched the original 0.186 pins. The 16 survey receipts and
reference path are unchanged. No new intervention, scenario or seed.
3,516 calls across 20 observed operations, with 793 within-instant repeats
and 564 further matches to an earlier call. These counts overlap with the
input conditions in the last column. No percentage of removable work follows.

| Operation in N1 | Calls | Per instant | Within | Earlier | Input or result condition |
| --- | ---: | ---: | ---: | ---: | --- |
| pressure | 294 | 1.058 | 196 | 68 | 279 positive, 15 known zero |
| context | 112 | 0.403 | 0 | 0 | 14 without current evidence |
| offer | 112 | 0.403 | 0 | 0 | 112 empty response lists, 14 absent samples |
| reason | 112 | 0.403 | 0 | 0 | Same response and sample counts |
| readiness | 112 | 0.403 | 0 | 70 | 102 unknown |
| fatigue | 112 | 0.403 | 0 | 82 | 112 unknown |
| motor | 91 | 0.327 | 0 | 0 | 91 zero burdens |
| workspace | 112 | 0.403 | 0 | 0 | 104 without deliveries |
| familiarity | 66 | 0.237 | 0 | 0 | 62 without imprints |
| allocation | 112 | 0.403 | 0 | 66 | 102 inactive, 102 zero reserved |
| instructions | 112 | 0.403 | 0 | 0 | 112 reports, no selected instructions |
| factors | 498 | 1.791 | 48 | 68 | 300 unavailable, 20 within repeats known |
| confidence | 224 | 0.806 | 26 | 56 | 138 absent effective histories |
| relationship | 472 | 1.698 | 145 | 0 | 435 absent histories |
| formation | 112 | 0.403 | 0 | 0 | 98 absent priors |
| cue | 70 | 0.252 | 26 | 26 | 54 empty habit histories |
| reward | 317 | 1.140 | 185 | 68 | 200 absent inputs, all imported readers included |
| skill | 182 | 0.655 | 91 | 0 | 130 absent prior values, 26 within repeats with prior |
| route | 270 | 0.971 | 76 | 42 | 258 empty outcome lists |
| communication | 24 | 0.086 | 0 | 18 | Delivery enabled in all settings reads |
| joint, assessment, interference | 0 each | 0 | 0 | 0 | No imported calls seen. Context and Need still call local helpers. |

### How to read the census

[N1 receipt](CHARACTER_REDUCTION_N1.json.gz) · [collection](../../src/test/characterOperationCensus.test.ts) ·
[operation definitions](../../src/test/fixtures/operationCensus.ts) · [A0 costs](#operations-and-limits)

I counted imported function calls during settlement only. A helper called
privately inside its own module can do further work. Named operations can
nest. The counts measure invocations, without weighting them as equivalent
units of effort. No model work was suppressed. Absent means an absent **named
operand**. Other inputs can be live in that same call. Zero, unavailable and
no invocation remain distinct.

- **Within** counts each call after the first with structurally equal arguments
  to the same operation in that instant and arm. **Earlier** compares the
  remaining calls with the last call at an earlier instant in the same arm.
  Neither crosses a run. Equal arguments also had equal returned values.
- These comparisons include every explicit argument. Two different tasks or
  people can pass the same tuple, particularly when history is missing. They
  need not have the same access rights. Targets outside the tuple, input
  freshness, ordering, absence reports, deadlines and later writes still matter.
- Join each arm and clock to A0 for fields, events, draws, diffs and output
  growth. One call per instant would total 278. Evaluation rates below use
  that denominator including instants with zero calls. No per-process wake
  transitions or nested storage sizes were inferred. No throughput claim.
- The receipt stores calls in completion order, tags and counts of the
  specified inputs or results. Pressure additionally retains the exact rational
  operands, reader and SHA-256 of its current canonical sample when present.
  Fingerprints serve measurement only. A shortcut cannot use hash equality
  as proof of permission or input identity.

Receipt SHA-256 `516c6ccd8c7d24408bf29a6e9bba70b6f0ab00b0036b32ddf71c06b1beacad34`.
Read the rows by case and arm, then by settled time. Group pressure calls by
that key, check the three reader tags, sample hashes and operand pairs. For
the last column, count the named tags or zero counts. The A0 event join above
uses the same key. Future new consumers or workload assumptions require
fresh cost attribution. The original survey's narrower reader scopes and
altered paths remain recorded separately.

### What deserves a trial

1. **Share arithmetic for one current bodily sample.** [Appraisal](../../src/assembled/appraisal.ts)
   and both [Need readers](../../src/assembled/need.ts) use the same
   [pressure law](../../src/campaign3/embodiedMath.ts). With a positive threshold
   T and perceived upper bound U, pressure is max(0, T − U) / T. Computing it
   once still leaves the offer, reason, support, reporting and eligibility checks
   with their own readers. No permission to substitute a remembered value for
   a current one. Reopen on differing thresholds, sensor updates between reads,
   concurrent characters or a change to order. RO-C3-008 applies.
2. **Derive the person estimate and its support together.**
   [Social appraisal](../../src/assembled/socialExecution.ts) computes a mean
   on the effective observations. [Confidence](../../src/assembled/social.ts)
   selects eligible rows again and calls the mean function, which filters again.
   For an effective history of length H this path alone examines H entries
   three times for eligibility. One pass could yield the positive count, eligible
   count and ordered support IDs. No benefit from scanning an empty history
   fewer times in terms of entries examined. Keep unknown, check duplicates,
   distinguish one success from ten and split prior from recalled evidence.
   A different witness, denial, conflicting report or new support reopens this
   question. RO-C3-010/014 apply. No combined belief/affect/person state is implied.
3. **Distinguish a repeated computation from its second responsibility.**
   [Skill](../../src/assembled/skillExecution.ts) assesses execution at phase 110
   and checks the prior again before practice at 140. A changed anchor, procedure,
   disuse boundary or interruption must still be caught. [Route monitoring](../../src/assembled/performance.ts)
   scans zero entries on empty history. It must still return the selected route,
   count and switching status. Two observed failures and a usable alternative
   can break an always-stay rule ([M447](ASSEMBLED_CHARACTER_M447_RESULT.md)).
   Count the work of recognizing these cases before proposing a gate.
4. **Keep missing inputs separate from unnecessary work.** An absent
   [reward estimate](../../src/assembled/habit.ts) already returns before
   reading samples. [Affect](../../src/campaign3/affectFactorComparison.ts)
   returns Unavailable before multiplying when a factor is missing. A present
   zero can still be Known. A missing [relationship history](../../src/assembled/relationship.ts)
   can coexist with attachment or another modifier. No empty-input count
   establishes that the whole reader can sleep.

The scoped E1–E8 results above address these leads. Whole-reader suppression
and reuse across time remain UNRESOLVED. The [control inventory and workload designs](CHARACTER_OPTIMIZATION_PLAN.md#which-lives-to-compare)
cover the cases missing from the family survey.

## Family survey complete · 2026-12-12

**Nine family interventions changed public behavior. Four others reached a
live input without changing the recorded public sequence. Two had no effective
exposure.** None earns a reduction. The initial empty-input
hypothesis is reassessed in the [intact census](#intact-operation-census).

The survey contains 480 trajectories across 16 blocks. Each block covers the
same 15 pairs, 30 arms and 278 settled instants. A0 is the intact control.
A1–A14 test the contributions specified below. A15 measures eligibility only.
These are screens of particular contributions, not estimates of the value of
whole systems. No engine, calibration, permission, input, baseline or seed changed.

### Read the results by channel

Each count compares the intervention against A0. Exposed arms had a changed
operand or gate, which may already have been irrelevant to that choice.
Public arms had at least one changed act or communication envelope. Acts
include missing or extra attempts, different actions and changed world results.
The control had 81 attempts. Envelopes include empty signals at 24 external
communication opportunities. Deliveries count affected authorized recipients
of nonempty content. Choice rows include missing choices and changed odds
among 91 original decisions. Draws are missing / extra, matched by semantic
address and result. Zero exposure is marked **gap**.

| Family | Exposed arms / 30 | Public arms / 30 | Acts | Envelopes | Deliveries | Choice rows | Draws −/+ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A1 Body | 27 | 0 | 0 | 0 | 0 | 13 | 1/2 |
| A2 Need and motivation | 28 | 28 | 81 | 17 | 13 | 91 | 50/0 |
| A3 Memory and recognition | 10 | 0 | 0 | 0 | 0 | 0 | 0/0 |
| A4 Belief and causal learning | 30 | 3 | 3 | 0 | 0 | 26 | 21/2 |
| A5 Affect and appraisal | 28 | 3 | 3 | 0 | 0 | 25 | 18/2 |
| A6 Workspace and control | 4 | 3 | 11 | 0 | 0 | 11 | 3/0 |
| A7 Goals and prospection | 30 | 28 | 81 | 17 | 13 | 82 | 50/0 |
| A8 Skill and competence | 8 | 2 | 5 | 0 | 0 | 0 | 0/0 |
| A9 Habit and reinforcement | 2 | 0 | 0 | 0 | 0 | 1 | 3/0 |
| A10 Person models | 20 | 3 | 3 | 0 | 0 | 20 | 16/2 |
| A11 Relationship and attachment | 12 | 3 | 5 | 3 | 3 | 27 | 2/10 |
| A12 Identity and disposition | 4 | 0 | 0 | 0 | 0 | 6 | 6/3 |
| A13 Communication | 6 | 3 | 0 | 8 | 13 | 0 | 0/0 |
| A14 Autonomy and execution | 0 | **gap** | — | — | — | — | — |
| A15 Longitudinal personhood | 0 | **gap** | — | — | — | — | — |

### What to investigate first

1. **Check the producer before counting empty results.** The survey's initial
   retrieval lead was based on 104 absent deliveries. N1 found no corresponding
   assembled recall events in those instants. Preserve the distinction between
   no cue, a cue with no match and recall excluded by capacity. Reopen with a
   measured search and a later usable memory. A3 changed private decision
   history in both memory arms.
2. **Check for a shared calculation before combining owners.** A4, A5 and A10
   switched exactly the same three attempts from contact two to one. They
   changed 26, 25 and 20 choice rows respectively. Start with sleep and
   relationship, then opportunity to distinguish the forecast route. Any shared
   calculation still needs observer-specific input, missingness, and independent
   interventions on likelihood, vulnerability and control.
3. **Keep rare transitions visible.** The two effective maintenance changes in
   A6 coincided with a sequence of ten extra actions. A8 lost five successes
   with identical choices. A13 lost 13 deliveries with identical actions.
   A1, A9 and A12 matched public behavior while changing odds or draw sets.
   These cases rule out accepting an optimization on action counts alone.
4. **Separate missing coverage from low impact.** A14 requires repeated observed
   failures and an available alternative. A15 requires an explicit episode
   boundary. Direct Need responses, severe fatigue, nonzero motor burden,
   off-midpoint arousal and displayed affect intensity still need discriminating
   cases. The 2% intensity allowance was never exercised.

**Cost and ranking.** A3 was the first lead by observed impact and empty
inputs before N1 measured actual calls. It has no demonstrated net saving. The other
screens with no public changes and live inputs (A1, A9, A12) failed the
choice or draw comparison. A14 and A15 have no comparable exposure. There
is no supported Pareto winner on removable work. These interventions still
ran producers and added diagnostic reads. Fewer downstream events after lost
actions count as failed behavior. Per-family tables and receipts give the
portable counts. Process wakes, complete evaluation counts and the costs of
replacement logic remain open. No mechanism-level trial is authorized by
this ranking. The full ledger of nested facts remains work for later tracks.

## A0 · intact controls, 2026-12-12

The full character can attempt an action that the world blocks, withhold an
action, and send a signal that two recipients understand differently. Four
of the 15 pinned contrasts differ in the recorded action or communication
streams. Eleven have no difference there, including cases with different
internal histories. **Every row is UNRESOLVED.** [A1](#a1--bodily-modulation-2026-12-12)
compares the first alternative with these controls.
These are differences between the original arms, never estimates of removal impact.

[Plan and observation contract](CHARACTER_OPTIMIZATION_PLAN.md) ·
[30 controls](CHARACTER_REDUCTION_CONTROLS.json.gz) ·
[capture](../../src/test/characterReductionControls.test.ts) ·
[decoder](../../src/test/fixtures/reductionObservation.ts) ·
[pinned cases](../../src/ui/breadth.json) · [checkpoint hashes](../../src/ui/breadthBaseline.json)

### What the screen can distinguish

| Pair | First difference in recorded streams | Limit for a shortcut |
| --- | --- | --- |
| expression | At 2, glyph 1 versus 2. A reads true and B false for 1, reversed for 2. Only arm 0 acts at 4. | Preserve each recipient's access, interpretation and later action separately. |
| attachment | At 2, first versus second contact action. One arm delivers a true claim while the other delivers no claim. Repeats at 3 and 4. | Test delivery and silence as well as action. |
| skill | Same attempts through 10. The final one is applied in arm 0 and blocked in arm 1. | Keep physical performance apart from intent. |
| opportunity | At 10, both protocols complete two units. Only the available arm has an applied world result. | Test changes between choice and execution. |
| need, sleep, sensing | Matched action streams. Sensing already changes probabilities in [UI12](CHARACTER_UI12_RESULT.md). | Challenge permission, bias and recovery. One fixed draw can hide a difference. |
| memory, reappraisal, intention | Both memory arms blocked at 26. Neither reappraisal arm shows physical execution. Intention attempts blocked at 6–8. | Test a later opportunity where the character can act. Internal appraisal cannot stand in for displayed affect. |
| relapse, identity | Same outward sequence per pair. Draw counts differ, 3 versus 0 and 6 versus 11 respectively. | Compare addressed draws and protected learning effects. Never infer paired randomness from the seed. |
| person, relationship, longitudinal | No observed contrast on these channels. Longitudinal retains the hidden-world control. | Preserve source access and later opportunities to act on different histories. |

Across 112 deliberation opportunities there were 49 applied and 32 blocked
outcomes, ten explicit withholds and 21 opportunities without an execution
record. Do not turn the latter into explicit refusals. No unjoined protocol
outcomes or delayed body receipts occurred. The 24 communication sources
produced 17 execution envelopes. Of 34 recipient slots, 13 received a signal,
nine had access to an empty signal and 12 lacked signal access. Zero visible
intensities were emitted. **The 2% intensity tolerance is untested.** No
inference about unconstrained dialogue, hidden feelings or unrepresented witnesses.

### Operations and limits

All counts below are for the intact 0.186 paths. Each mechanism needs a
candidate, downstream comparison and reopen conditions before classification.
The receipt retains per-instant breakdowns. No portable savings are claimed.

| Mechanism | Measured work | Limiting case and next trigger |
| --- | --- | --- |
| Perception and sleep control | 28 source opportunities across sleep and relapse, 28 each at phases 11, 12, 13, 14, 20 and 120. 56 structural changes at 455/3. | The sleep anchor appears at all 278 checkpoints. It is one composite field. Split by actual reader before claiming a removable fact. A biased arousal sample or phase wrap may distinguish histories. |
| Decision arbitration | 50 addressed draws, 43 reason faces, six standing rounding and one tie. | Changed draw sets need correspondence before claiming equivalent probabilities. Check later choices after learning. |
| Action execution | 91 protocol executions. All link to a single deliberation opportunity in their instant. | Do not count a protocol completion as an applied world effect. Reopen if multiple opportunities share an instant or delivery is delayed. |
| Communication | 17 receive and update events each, five interpretation events. | The same glyph gets opposite meanings. Reopen with new audiences, visible cues or timing. |
| Episodic retention | 232 additions and 22 removals at 346/1, peak 12 live entries in one character. | Revisit on delayed recall, contradictory evidence, or equal summaries with different support. Retention alone cannot prove necessity. |

The 278 checkpoints contain 8,974 distinct traced events across 140 event kinds,
13,003 trace contributions and 2,982 reported structural mutation diffs. The
11,889 appended output records are a separate research history. A contribution
can share an event with other owners. It does not establish a formula evaluation.
The reference does not expose sleep-to-active transitions for individual processes.
**A0 alone lacks wake counts, untraced evaluations and nested history costs.**
N1 adds the named imported evaluations above.
No frame rate, throughput or character capacity follows from these counts.

### Stored fields observed so far

Keys are root/field in the full state. Present counts settled checkpoints with
at least one instance. Peak is the largest simultaneous count for one character.
Diffs count traced structural changes over all arms. A zero can indicate a fixed
input. A collection entry can hold many facts. These 50 keys start the inventory.
Nested facts, absent mechanisms and lifetime/read dependencies still need coverage
under the [original reconciliation](ASSEMBLED_CHARACTER_RECONCILIATION.md).

| Key | State | Present / 278 | Peak | Diffs |
| --- | --- | ---: | ---: | ---: |
| 241/1 | Next perceptual track sequence | 226 | 1 | 52 |
| 241/2 | Active perceptual referent | 226 | 3 | 56 |
| 241/3 | Perceptual channel window | 274 | 2 | 278 |
| 242/1 | Next perceptual event sequence | 274 | 1 | 130 |
| 242/2 | Active perceptual event file | 258 | 6 | 148 |
| 243/1 | Recognition candidate catalog | 278 | 4 | 0 |
| 243/2 | Identity symbol mapping | 238 | 2 | 0 |
| 244/1 | Recognition resolution | 210 | 1 | 28 |
| 268/1 | Observer binding | 278 | 2 | 0 |
| 302/1 | Tolerance | 124 | 1 | 65 |
| 302/2 | Sensitization | 124 | 1 | 65 |
| 302/3 | Regulatory displacement | 278 | 1 | 65 |
| 302/4 | Accumulated load | 124 | 1 | 65 |
| 346/1 | Episode | 266 | 12 | 266 |
| 362/1 | Prediction | 266 | 1 | 30 |
| 373/1 | Task status | 278 | 3 | 12 |
| 373/2 | Adopted instruction | 278 | 3 | 6 |
| 373/3 | Importance | 278 | 3 | 84 |
| 373/4 | Control goal | 10 | 1 | 2 |
| 373/5 | Goal meaning | 278 | 1 | 30 |
| 373/6 | Spatial meaning | 278 | 1 | 30 |
| 415/1 | Identity history | 50 | 1 | 6 |
| 415/2 | Eligibility journal | 50 | 1 | 6 |
| 455/1 | Reserve anchor | 278 | 1 | 51 |
| 455/2 | Stress anchor | 278 | 1 | 86 |
| 455/3 | Sleep, phase, burden and arousal anchor | 278 | 1 | 56 |
| 455/4 | Reward anchor | 278 | 1 | 97 |
| 631/1 | Learned association | 210 | 1 | 62 |
| 785/1 | Procedure competence | 107 | 2 | 41 |
| 810/1 | Person belief | 210 | 1 | 90 |
| 810/2 | Person inference | 16 | 1 | 16 |
| 821/1 | Habit | 27 | 1 | 15 |
| 823/1 | Reward history | 46 | 2 | 29 |
| 848/1 | Relationship | 110 | 1 | 42 |
| 996/1 | Strategy plan | 166 | 3 | 270 |
| 996/2 | Performance visit | 166 | 3 | 270 |
| 1000/1 | Strategy knowledge | 258 | 1 | 52 |
| 1000/3 | Performance outcome | 18 | 1 | 4 |
| 1000/4 | Performance expectation | 18 | 1 | 4 |
| 1000/5 | Self-belief | 6 | 1 | 4 |
| 1000/7 | Interference expectation | 18 | 1 | 4 |
| 1000/8 | Reappraisal | 258 | 1 | 76 |
| 1000/10 | Work knowledge | 12 | 1 | 10 |
| 1014/1 | Goal maintenance | 174 | 1 | 112 |
| 1014/2 | Work access | 10 | 1 | 10 |
| 1072/1 | Communication knowledge | 14 | 2 | 21 |
| 1500/1 | Skill phase | 176 | 1 | 114 |
| 1503/1 | Formation | 50 | 1 | 6 |
| 1516/1 | Values | 16 | 1 | 2 |
| 1600/1 | Item location | 278 | 1 | 14 |

### Receipt and reproducibility

Full `205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963`, rules/registry 0.186-candidate.
All 30 matched model and run IDs, every state/output/trace/decision SHA-256
at the 278 pinned points, watched signals and terminal save hashes. O1's 0.187
results carry unchanged. Production, input, UI and dependency paths did not change.
The gzip file is 24,629 bytes. Its SHA-256 is
`a38be5dd22497f34af5baac48b4c5a71671f507feb25bfdd68a51c353f5d2349`.

Use the receipt's manifest, pair ID and zero-based arm to resolve original
input bytes, schedule and reference hashes. Points hold clock, state-field counts,
events by kind, trace contributions by seam, mutations by field, draw fingerprints
and results, episodes, output growth, action receipts and communication envelopes.
Match by external deliberation or communication opportunity in that schedule,
actor and role. The fixed runs have at most one deliberation per instant. Compare
time separately. Opportunity availability, access settings, protocol counters
and withholding status are comparison diagnostics. Only actual acts, effects,
emitted signals and each recipient's own permitted stream are observer evidence.
Empty fields never license reading private state. Require a new mapping for any
ambiguous, delayed or unrepresented channel.

The native capture uses CHARACTER_A0 with comma-separated case IDs and skips
already recorded arms. With no selection the focused test reads the receipt only.
Groups passed in order: expression/opportunity/need, sleep/sensing/memory/reappraisal,
intention/skill/person/relationship, relapse/identity and longitudinal/attachment.
Before the fourth group passed, relapse arm 0 stopped at the first observer read.
The decoder mistook the timed draw correspondence header for a world event
(`dataKey(undefined)`). Corrected schedule parsing per assembled/inputs.ts,
retaining the complete committed input and all draws. The first 22 arms had
ordinary event rows and no such header. Only the incomplete group resumed.
No altered inputs, new seeds, ablations, production changes or refreshed hashes.

## A1 · bodily modulation, 2026-12-12

[Body receipt](CHARACTER_REDUCTION_BODY.json.gz) · [scoped switch and decoder](../../src/test/fixtures/bodyAblation.ts)
· [arm comparison](../../src/test/characterBodyAblation.test.ts) · [A0 controls](CHARACTER_REDUCTION_CONTROLS.json.gz)

**Every finding below remains UNRESOLVED.** This is a joint intervention on
selected uses of bodily information. The body still evolves, receives stimuli,
senses, learns and reacts to the resulting trajectory. Differences cannot be
assigned to one mechanism. Empty response lists, absent evidence and unchanged
gates provide no evidence for deleting their producers.

### What changed

Across the 30 arms, **0 of 81 public attempts** differed in action, result or
timing. The same ten withholds and 21 absent execution records occurred. At
24 communication opportunities, the same 17 envelopes and 34 recipient slots
matched, including access, silence and meaning. No new or missing acts, observable
timing drift, lost watches, unjoined outcomes or changed public contrasts in
15 pairs. No visible affect intensity, delayed receipt or free dialogue comparison
was available. The 2% allowance remains untested.

The switch changed an operand at 97 of 112 deliberations in 27 arms. Those
instants include 66 attempts, ten withholds and all 24 communication opportunities.
This measures contact with a reader, not whether it determined the outcome.
Need/1 had neutral inputs. Both skill arms lacked reserve pressure at the readers.
These three arms cannot be counted as successful removals.

**Choice probabilities changed in 13 of 91 decisions**, across ten arms in
six pairs. The largest observed change for one option was 115/384 (about 30
percentage points) in relapse/0. Decision-history hashes changed in 19 arms.
Those hashes include more than probabilities. A disagreement alone does not
identify a change in preference. The public matches cannot support adoption.

| Pair | First different decision-history hash, arms 0 / 1 | Changed probabilities, by instant |
| --- | --- | --- |
| need | 4 / — | None |
| sensing | 4 / 4 | Arm 1 at 7. First contact 1/18 → 1/8. The contrast with arm 0 disappears. |
| sleep | 4 / 4 | Both at 7, 1/18 → 1/8. The readiness gate was unknown. |
| relapse | 4 / 4 | Arm 0 at 12, 259/384 → 3/8. The second contact still wins. |
| identity | 2 / 2 | Both at 3, arm 1 again at 4. Draws still match. |
| opportunity | 10 / 10 | None |
| memory | 26 / — | None |
| person | — / 4 | None |
| relationship | 4 / 4 | Both at 7 and 9. At 9 first contact changes from 1/2 → 47/72 and 2/9 → 25/72 respectively. |
| longitudinal | 4 / 4 | Both at 6, identical shift across the hidden-world pair. |
| attachment | 2 / 2 | None |
| reappraisal, intention, expression, skill | — / — | None |

Values above refer to first-contact probability. The receipt stores all choice
rows for arms with differing choices or probabilities. Compare to the original
`Choice history @` readings by arm and instant. The original decision hashes
remain pinned. Each `changedDecisions` retains the corresponding candidate hash.
The earliest changes to the odds and their persistence matter even when the
sampled contact stays the same. Compare sensed reserve and relationship history
together before sharing a representation. Treat the change after reward learning
as a blocker for equivalence. The joint intervention cannot isolate its cause.

### What the switch actually reached

- Current deficit reached appraisal 98 times, positive 93 times. The same 98
  readings reached each Need stage with **zero configured responses**. No live
  Need offer, body-pressure reason, recalled-pressure read or relief interception.
  Capacity vulnerability changed 97 of 98 times. Only eight projections had all
  factors present, in memory, opportunity and reappraisal.
- Of 112 readiness checks, 102 lacked required inputs. In both relapse arms at
  9–13, known capacities 950, 900, 850, 950, 900 became 1,000 with load zero.
  All passed before and after. Known readings had stress and burden zero and
  arousal 500. No threshold crossing. All 112 fatigue checks had unknown grade.
  All 91 motor checks had burden zero and competence 500. No physical veto lost.
- Each reward stage had 120 non-practice reads across action alternatives.
  Of 34 populated reads per stage, ten changed, all in relapse. The other 86
  reads per stage were empty. A further 48 practice reads across stages were
  preserved. No journal was erased or substituted.

### Bodily facts, readers and limits

Counts refer to both paths unless indicated. The A0 field table gives instance
counts and diffs. Each numbered field below has one owner. Each named component
shares that field's cost. The interception counts are A1 observations at the
reader, including already-neutral operands. They cannot be added to traced events.
The switch evaluates original contributions for comparison and never writes
its observations back into the character.

| ID and lifetime | Owner, facts and downstream use | Cost, intervention and strongest limit | Reopen when |
| --- | --- | --- | --- |
| B01 · 455/1 until delivery | [Body](../../src/assembled/body.ts) stores level and anchor time. Capacity and rate govern elapsed reserve. Delivery uses physical state. Sampling requires access. | 51 diffs, 91 action effects, two body deliveries. Physical path unchanged. Blocked or queued attempts cannot replenish early. | Equal requested amounts meet differing tolerance, capacity, delay or interference. |
| B02 · current sample or retrieved episode | [Appraisal](../../src/assembled/appraisal.ts) can select recalled context. [Need](../../src/assembled/need.ts) requires selected evidence from this instant. | 132 sample events and 132 each for tracking, binding, classification, freeze and selection. Mask pressure only after the sample reaches each reader. Unknown remains unknown. | A current observation is withheld or a recalled one conflicts. Test recall, a nonempty Need response list and [relief](../../src/assembled/relief.ts) with a supported expectation. |
| B03 · per appraisal | [Reappraisal](../../src/assembled/reappraisal.ts) can compute vulnerability from capacity independently of deficit. | At reappraisal/0 instant 10 the upper reading 60 at threshold 60 gives zero pressure and vulnerability 2/5. Zeroing pressure alone cannot represent both. | Test a downstream change in coping or expressed affect while holding the threshold fixed. |
| B04 · 455/3 until sleep input | [Sleep](../../src/assembled/sleepControl.ts) owns anchor time, debt, phase, burden and arousal. Debt accrues and recovers. Phase advances modulo 24. Burden clears and takes exposure. Arousal carries forward. | 56 diffs, 28 sources with six child events each. No physical cut. The phase before 6 can alter drive. Recovery and exposure follow sensing. | Test the night boundary, a split elapsed gap, saturating recovery or exposure immediately before sampling. |
| B05 · 455/2 until stress application | [Stress](../../src/assembled/regulatoryStress.ts) stores time, level and optional satiation. A permitted sleep sensor reads elapsed level. | 112 queue events and 86 applications. A stress contribution of zero at a known gate cannot expose a penalty. | Test nonzero stress or conflicting readings, repeated doses and recovery with ties-to-even rounding. |
| B06 · per control opportunity | [Control](../../src/assembled/controlExecution.ts) uses sensed sleep drive, stress, intoxicant burden, distance from arousal midpoint, workload, maintenance and spare workspace. | Remove only known bodily penalty. Sleep arms report 400 vs 100 at 4 and 700 vs 400 at 7. Both lack workload. Unknown is preserved. | Provide workload, a maintained goal and spare workspace. Cross capacity 800, test biased and denied readings, and arousal away from 500. |
| B07 · latest learned grade | [Fatigue](../../src/assembled/fatigue.ts) reads its own evidence journal at inhibition. | Use NoFatigue with the same evidence. No grade in the screen. An unknown grade cannot test severe impairment. | Compare grades 1 and 2 while the other control conditions permit inhibition. |
| B08 · per attempt | [Motor](../../src/assembled/sleepControl.ts) reads actual elapsed burden independently of reported readiness. | Neutral challenge 0, same strict competence check and external constraints. Zero burden throughout tested attempts. | Put rounded half-burden at and just below competence with a biased sensor. A tie blocks even when perceived capacity passes. |
| B09 · 455/4 until next change | [Reward](../../src/assembled/rewardExperience.ts) stores time, level and optional satiation. [Regulation](../../src/assembled/regulatoryProfile.ts) scales and thresholds repeated doses. | 97 diffs, 34 reward sources and 63 apply events. Preserve physical updates and permitted pre/post evidence. Equal levels may have different satiation. | Compare repeated doses, elapsed rounding plateaus, report-only input, harm and denied consequence sensing. |
| B10 · 821/1 and 823/1 across choices | [Habit and reward](../../src/assembled/habitExecution.ts) keep repetition, action-specific samples, estimate and supports. | 15 habit and 29 reward-history diffs. Withhold first-person numeric reward at offer and reason only. Keep independent reports, instruction, habit strength and learning. Relapse/0 at 9 goes from mean 200 with five supports to 0 with one report. | Same mean with different support or a changed next sample. Require later probabilities, draws and consequences, even after restore. |
| B11 · 302/1–4 across exposures | [Tolerance](../../src/assembled/tolerance.ts) affects delivery. Sensitization, displacement and accumulated load remain separate adaptation facts. | 91 adaptation events, 65 diffs per field, 30 diagnostic probes with five children each. No independent adaptation cut. Do not equate regulatory load with the workload supplied to readiness. | Exercise differing prior exposures at matched reserve and a delayed delivery. Trace each reader before proposing consolidation. |

### Portable work and evidence

| Measure across 278 aligned instants | A0 | A1 | Change |
| --- | ---: | ---: | ---: |
| Logical field instances summed over checkpoints | 13,483 | 13,483 | 0 |
| Peak per character / sum of terminal counts | 66 / 1,757 | 66 / 1,757 | 0 |
| Traced events | 8,974 | 8,974 | 0 |
| Trace contributions / structural diffs | 13,003 / 2,982 | 13,003 / 2,982 | 0 / 0 |
| Addressed draws | 50 | 51 | +1 |
| Episodes added / removed / retained | 232 / 22 / 210 | 232 / 22 / 210 | 0 / 0 / 0 |
| Research output records added | 11,889 | 11,889 | 0 |

Per-instant count maps agree for every arm except draws. Of the 50 original
draws, 49 paired by algorithm, instant, purpose, address, key, span and result.
Relapse/0 at 12 loses one reason face (address prefix `f11e371a`, span 4).
Relationship/1 at 9 adds two (`7d2afa49`, `7bc7c8dc`, span 6). Both changes
coincide with altered odds. The combined switch leaves the responsible upstream
term unresolved. The net +1 masks three unmatched draws.

No modeled producer was eliminated. In addition to evaluating the original
readers, the screen recomputes ten known readiness values, 112 fatigue results
and reward estimates from the retained reports, including 20 changed estimates. Observer logging,
comparison and hashes are research work. True process wakes, complete evaluation
counts, nested storage and unobserved uses remain unmeasured. No savings claim
or ranking from this family alone.

A1 uses `characterlab/track-a/body/1` with `bodyObservation/1`, selected by
`CHARACTER_A1` in the isolated test worker. The receipt pins normalized source
hashes, A0 digest, version, decoder, manifest and random algorithm. Per-arm
experiment identities wrap unchanged inner model and run identities for draw
pairing. No variant save is used as a control. A1 uses the same authorized
observation decoder after recording each substitution. At most one external
opportunity per channel per instant was present. Restore and repeat under the
alternative remain untested. The five serial groups passed. An initial type
check flagged possibly absent motor competence. Added an explicit guard before
any simulation, then the type check passed. Receipt size 35,359 bytes, SHA-256
`d0f9dcb1d614fdbc1b6941b8870fb666e1c6d2a34352e95376c7535b34462dad`.

MEC001/003/011–019/022 and conditional RO-C3-008/011/012/013/015 remain in force.
No mechanism classification, authority change or closure of a research obligation.

## A2 · Need and motivational ownership, 2026-12-12

[Receipt](CHARACTER_REDUCTION_MOTIVATION.json.gz) ·
[intervention and decoder](../../src/test/fixtures/motivationAblation.ts) ·
[selection](../../src/test/characterMotivationAblation.test.ts) ·
[comparison](../../src/test/fixtures/familySurvey.ts) · [six clauses](ASSEMBLED_CHARACTER_M520_RESULT.md)

**Removing all motive contributions fails the observer contract.** The
intervention leaves physical feasibility and independent origins in place.
A plan can still be available when the character has no reason to take it.
A different failure occurs when a motive was what put the option on the table.
Any future shortcut has to preserve both effects. All classifications remain
UNRESOLVED. No ranking of individual mechanisms follows from joint removal.

### Observable changes

All 112 external deliberations remained. **81 of 81 public attempts disappeared**
(49 applied, 32 blocked). The other ten choices in A0 were explicit withholds.
They also disappeared. The 21 opportunities already lacking execution stayed
without it. A2 reached arbitration with no options 26 times, one option 56
times and two options 30 times. All 86 nonempty sets lacked an active reason.
No action was substituted. A missing act has no measurable timing offset.

At 24 unchanged communication opportunities, all 17 execution envelopes were
lost. Eight contained a signal, nine were empty. Thirteen previously delivered
signals disappeared. The nine accessible empty recipient slots and twelve
denied slots do not count as lost content. No visible affect scale was exposed.
All four distinct public contrasts in A0 collapsed (expression, opportunity,
skill and attachment). Both arms changed in 14 of 15 pairs. Reappraisal had
no original public action and no effective intervention on these channels.
The matched hidden-world silence after removal cannot qualify privacy or
learning fidelity.

| Pair | First lost attempt at | Lost attempts, arms 0 / 1 | Lost envelopes, arms 0 / 1 |
| --- | ---: | ---: | ---: |
| identity, attachment (each) | 2 | 3 / 3 | 3 / 3 |
| expression | 2 | 3 / 2 | 3 / 2 |
| skill | 3 | 7 / 7 | 0 / 0 |
| need, person (each) | 4 | 1 / 1 | 0 / 0 |
| sensing, sleep (each) | 4 | 2 / 2 | 0 / 0 |
| relationship, relapse (each) | 4 | 4 / 4 | 0 / 0 |
| longitudinal | 4 | 6 / 6 | 0 / 0 |
| intention | 6 | 3 / 3 | 0 / 0 |
| opportunity | 10 | 1 / 1 | 0 / 0 |
| memory | 26 | 1 / 1 | 0 / 0 |
| reappraisal | — | 0 / 0 | 0 / 0 |

For example, at expression/0 instant 2, glyph 1 had meant true to A and false
to B. Both deliveries are absent. In memory at 26, both attempts formerly
blocked by the world disappear. The receipt keeps each before/after change
at its original instant. A missing speech property means no execution envelope.
The lost watched diagnostics were channel in expression, execution in opportunity
and procedural in skill and longitudinal, each in both arms.

### Where motivation reached the decision

The two tests below are local comparisons within **the same A2 trajectory**.
The first checks if removing demand changed the options at reward admission.
The second checks if any active nucleus remained to remove at the subsequent
reason reader. Later A2 history already reflects earlier changes. These counts
locate live uses and do not estimate independent effects.

| Local change | Opportunities | Corresponding A0 results |
| --- | ---: | --- |
| Fewer options only | 15 | 15 applied |
| Active reasons removed only | 64 | 22 applied, 32 blocked, 10 withheld |
| Both | 12 | 12 applied |
| Neither | 21 | 21 without execution |

- Direct Need had 93 positive, five known-zero and 14 unavailable readings.
  All 112 response lists were empty. The direct Need and relief paths remain
  untested as causes of action, even in the pair named need.
- Of 50 action-indexed reward candidate calls, 38 received positive task
  demand and 12 already had zero. Removing demand lost 27 candidate origins
  and reduced the option count in 27 calls. The other 23 option sets matched.
- After candidate changes, 112 compiler calls received 211 descriptions before
  the reason intervention. All belonged to Commitment. It removed 108 base
  descriptions (98 primary, ten protectiveGoal) and retained 75 situational
  and 28 standing descriptions. No context-role, Value or direct Need source
  appeared. The local original compiler found 98 active nuclei at 76 points.
  At nine other points modifiers arrived without a base. The remaining 27 had
  no descriptions. The filtered compiler produced zero active nuclei throughout.

### Mechanisms and limits

| ID and lifetime | What the reader needs | Limiting case and when to reopen |
| --- | --- | --- |
| M01 · [Need](../../src/assembled/need.ts), current evidence through phases 70 and 80 | No separate pressure field. A current selected sample and threshold determine pressure. The response mapping links pressure to an offer and a supported reason. | Need/0 at 4 has pressure 5/6, Need/1 has known zero. Neither has a configured response. Both have two active Commitment reasons locally. Reopen with direct Need alone, with a shared action also supported by Commitment, and with a denied sample. |
| M02 · [relief](../../src/assembled/relief.ts), current appraisal plus prior reports | Withhold an added candidate while keeping independently offered alternatives. The reason compiler also omits the urge base. | No relief candidate reader ran. Reopen with an accessible cue, positive pressure, learned relief and an independently available response. |
| M03 · [task demand](../../src/assembled/actionReward.ts), 394 task entries for one deliberation | The candidate reader uses positive current demand alongside known availability and practice or learned access. An empty motive list removes only this demand. Keep independent origins, workspace, planner, inhibition and eligibility. | In relapse/0 at 4, three options become two at this reader. No active reason remains downstream. Reopen with an action reached through two tasks, or one task offering several actions. Count origins as well as actions. |
| M04 · [described sources](../../src/assembled/reasons.ts), raw 403/4 through decision | Remove role 1 in signal sets and descriptions at compilation. Preserve the candidate, motive, referent, sign, evidence overlap and separate standing, situational and context roles when reasoning about future cuts. | At relapse/0 instant 9, primary 1 and protectiveGoal 3/5 support one active nucleus locally. A raw source count cannot replace grouping. Reopen with shared support, opposing signs, a weak positive motive, or independent Need and Value grounds. |
| M05 · [arbitration](../../src/assembled/arbitration.ts), decision 409 and downstream history | No candidates and no active reasons are separate decision results. Neither creates an intent. An explicit withhold requires a choice. No new persistent flag was added. | The ten relapse withholds disappear despite matching public inaction then. Earlier attempted acts and later experience differ. Reopen on later identity, learned preference, execution or a report of why the character abstained. |

A possible shortcut for later review is to defer modifier work in a group until
at least one motive-generating source exists. The current rule already rejects a
zero net base. An absence check would have to wait for the last permitted source,
respect grouping, and keep any history needed for later attribution. A weak base,
an additional origin or opposite signs can defeat a shortcut based on an early
threshold. No such shortcut was implemented or tested.

### Work attributable to this trajectory

| Measure over 278 aligned instants | A0 | A2 | Change |
| --- | ---: | ---: | ---: |
| Logical field instances summed across checkpoints | 13,483 | 12,712 | −771 |
| Peak per character / sum at endpoints | 66 / 1,757 | 61 / 1,622 | −5 / −135 |
| Task motive, candidate, raw, compiler and arbitration events, each | 112 | 112 | 0 |
| Intent events | 91 | 0 | −91 |
| All traced events | 8,974 | 7,312 | −1,662 |
| Trace contributions / structural diffs | 13,003 / 2,982 | 10,904 / 2,476 | −2,099 / −506 |
| Addressed draws | 50 | 0 | −50 |
| Episodes added / removed / retained | 232 / 22 / 210 | 232 / 22 / 210 | 0 / 0 / 0 |
| Research outputs appended | 11,889 | 9,706 | −2,183 |

Per-instant field, event, mutation and history counts are in A0 and A2. All
50 draws were lost at no-choice arbitration (43 reason faces, six standing
rounds and a tie). A2 cannot preserve the stochastic comparisons. The smaller
state includes loss of learning. Procedure competence diffs fell from 41 to
zero, identity history and eligibility from six each to zero, habit from 15
to zero and reward history from 29 to 14. Equal episode counts do not prove
equal memory. The test additionally evaluates 50 original candidate admissions
and 112 original compilations for local comparison. Wakes, complete evaluation
counts and nested storage are still unmeasured. Neither A1 nor A2 establishes
removable work. A2 has a decisive public failure and A1 has unresolved causal
differences. No Pareto preference for adoption is supported.

The isolated switch `CHARACTER_A2` selects `characterlab/track-a/motivation/1`
and `motivationObservation/1`. The receipt binds sources, A0 digest, manifest,
seed, inner identities and per-arm experiment ID. The first relapse/0 capture
failed before any arm was saved. The decoder expected a list for known pressure
(`requires list`). Corrected it to read the exact rational and reserve absence
for Unavailable. All five serial groups and the corrected type check passed.
No new inputs, regenerated controls, alternative restore or repeat campaign.
Receipt size 35,367 bytes, SHA-256
`9d039caa41d8b7352a738f91d8cfacc0851d8da0dc904c3327b65ee0b938e21e`.

F-12.2 and LIMIT-REASON, MEC-001/003/012–017/020/022 and conditional
RO-C3-001/008/009/015/019 stand. No new law or obligation closure.

## Remaining family screens · A3–A15

The [survey harness](../../src/test/fixtures/surveyFamily.ts) runs one named,
versioned intervention per worker using the [A0 comparison](../../src/test/fixtures/familySurvey.ts).
All rows remain UNRESOLVED. The observations screen selected outgoing uses.
A change is a counterexample to removal. No measured change is limited to
the opportunities exercised. See each linked receipt for exact per-arm values,
first divergence, later changes, missing events, watch diagnostics and addressed
draws. Never add results across overlapping families.

For each cell, the uses array distinguishes a missing reader from an intercepted
neutral input and an actual change. A reader comparison uses the candidate's
own evolving history. The original trajectory remains the control for outcomes.
The exposure window starts at the first changed read per arm, inclusive, through
the endpoint. Counts in that window are upper bounds on causal reach. An act
change compares actor, action, attempt, quantity and world result. Communication
compares the whole envelope and each authorized recipient, including empty delivery.
The baseline has 81 attempts and 24 communication opportunities. Its four distinct
public pair contrasts are expression, opportunity, skill and attachment. Missing
acts have no time offset. No scaled public affect was available in the control.
Decision hashes are private diagnostics. A choice row includes the selected
alternative and exact probabilities. Maxima compare common instants, assigning
zero to unavailable alternatives only for that diagnostic. The receipts retain
absence separately. A missing draw includes a replaced address, span or result.

Cost columns, in order, give settled instants, summed field instances, peak,
terminal instances, events, contributions, structural diffs, draws, episode
adds, removals, research outputs added and terminal episodes. Δ is against A0.
Use the receipt for each instant's breakdown. No change to the persistent schema.
Read comparisons, repeated local evaluations and recording are research overhead.
The event totals do not measure all evaluations or process wakes. Neither
a masked producer nor downstream work lost with behavior earns a saving.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A0 | 278 | 13483 | 66 | 1757 | 8974 | 13003 | 2982 | 50 | 232 | 22 | 11889 | 210 |

### A3 · Memory and recognition

[Intervention](../../src/test/familyA3.test.ts) · [receipt](CHARACTER_REDUCTION_A3.json.gz) · F-12.3

At sharedWorkspace withhold retrieved episodes from current selection, retaining
the cues, reserved slots, present evidence and task forecast. At deriveFamiliarity
supply no stored imprints to the current percept. Compare later appraisal,
recognition, use credit and choices. Keep acquisition, retention, recall production
and independent retrieval readers intact. Monitor rehearsal and attribution joins.

Changed reads / observed reads — recalled 8/112, familiarity 4/66. Changed operands in 10/30 arms
(opportunity, memory, identity, longitudinal, attachment). A0 exposure window includes 24 attempts
and 12 communication opportunities. Public differences in 0 arms
(none), 0 act and 0 communication differences.
Distinct public arm contrasts after intervention — expression, opportunity, skill, attachment.
Decision histories differ in 2 arms. Choice rows differ at 0 opportunities
(none).
Missing / additional addressed draws — 0 / 0.
Lost watches — none.

At 26 both memory arms changed decision history but still made the same
blocked attempt with the same probabilities. Four of 66 appearance comparisons
had a prior imprint. Test prompted recognition after conflicting appearances
and a later usable action before inferring that memory can be dropped.
The workspace projection ran twice where deliveries existed. The comparison
also computed both familiarity results. Neither the episode owner nor the
upstream retrieval cost was removed.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A3 | 278 | 13483 | 66 | 1757 | 8974 | 13003 | 2982 | 50 | 232 | 22 | 11887 | 210 |
| Δ | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | -2 | 0 |

SHA-256 `0d27f71503d1426ff6ef2da81c7a6bcf83ad9a2a25ec5b90aa9eba0be95ecb05`.

### A4 · Belief and causal learning

[Intervention](../../src/test/familyA4.test.ts) · [receipt](CHARACTER_REDUCTION_A4.json.gz) · F-12.4

Supply absent prior at configurationWorkspace.prediction for task selection.
Withhold retained causal conclusions at deriveRetainedAttribution by admitting
no recalled evidence to that derivation. Keep the original workspace, direct
observations, journals, learning and allocation order. Compare correction and
later choices. Separate diagnostic cause queries and domain-specific forecasts
are outside this proxy. Monitor missing support, cue validity and use credit.

Changed reads / observed reads — noRequest 0/12, attribution 2/112, prediction 100/100. Changed operands in 30/30 arms
(expression, opportunity, memory, reappraisal, relapse, identity, need, sensing, sleep, intention, skill, person, relationship, longitudinal, attachment). A0 exposure window includes 81 attempts
and 18 communication opportunities. Public differences in 3 arms
(sleep, relationship), 3 act and 0 communication differences.
Distinct public arm contrasts after intervention — expression, opportunity, skill, relationship, attachment.
Decision histories differ in 20 arms. Choice rows differ at 26 opportunities
(opportunity, relapse, identity, need, sensing, sleep, relationship, longitudinal). Largest probability shift among aligned choices 67.448 percentage points.
Missing / additional addressed draws — 21 / 2.
Lost watches — none.

Both sleep arms switched from contact two to one at 4, still applied.
Relationship/0 switched the same way at 9, still blocked. This broke the
original equal-attempt contrast. At opportunity/0 instant 10 the probability
of contact one fell from 23/32 to 1/2 without changing the choice. The
forecast read occurs once on request. Attribution ran a second time for
comparison. Reopen with a corrected forecast and independently varied
diagnostic evidence before separating these mechanisms.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A4 | 278 | 13355 | 66 | 1753 | 8977 | 13008 | 2981 | 31 | 232 | 22 | 11892 | 210 |
| Δ | 0 | -128 | 0 | -4 | +3 | +5 | -1 | -19 | 0 | 0 | +3 | 0 |

SHA-256 `fcff82208d7baa8644e6355af9db1609dcd370a024261e77955ce9691c76a7e0`.

### A5 · Affect and appraisal

[Intervention](../../src/test/familyA5.test.ts) · [receipt](CHARACTER_REDUCTION_A5.json.gz) · F-12.5

At compareAffectFactors return zero exposure and zero uncontrolled exposure
only for known SplitExposure projections. Keep unknown factors, observations,
goals and learned probabilities. Include joint concern, reappraisal, person,
self, embarrassment and causal projections wherever this reader is used.
Watch for incompatible evidence or memory associations. Independent affect
and expression routes remain unresolved.

Changed reads / observed reads — unavailable 0/300, affect 183/198. Changed operands in 28/30 arms
(expression, opportunity, memory, reappraisal, relapse, identity, need, sensing, sleep, intention, person, relationship, longitudinal, attachment). A0 exposure window includes 67 attempts
and 18 communication opportunities. Public differences in 3 arms
(sleep, relationship), 3 act and 0 communication differences.
Distinct public arm contrasts after intervention — expression, opportunity, skill, relationship, attachment.
Decision histories differ in 20 arms. Choice rows differ at 25 opportunities
(opportunity, identity, need, sensing, sleep, relationship, longitudinal). Largest probability shift among aligned choices 27.778 percentage points.
Missing / additional addressed draws — 18 / 2.
Lost watches — none.

At 4 both sleep arms switched from contact two to one, and relationship/0
did the same at 9. The public changes match A4, but the choice rows and
draw sets differ. These shared effects do not establish interchangeable
mechanisms. Reopen the distinction with independent control and exposure
changes at equal uncontrolled exposure and an actual expressive consumer.
Each projection still ran. Missing inputs stayed unavailable.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A5 | 278 | 13355 | 66 | 1753 | 8977 | 13008 | 2981 | 34 | 232 | 22 | 11892 | 210 |
| Δ | 0 | -128 | 0 | -4 | +3 | +5 | -1 | -16 | 0 | 0 | +3 | 0 |

SHA-256 `e3e91e6b7b55796ec86fb580c4888f7047dbd62be1b805c6fc5b32f6886411b3`.

### A6 · Workspace and control

[Intervention](../../src/test/familyA6.test.ts) · [receipt](CHARACTER_REDUCTION_A6.json.gz) · F-12.6

At controlAllocation reserve no maintained goal slot and let inhibition depend
on the resulting false maintenance flag. Keep current cards, capacity, task and
sensor rules. At the work access owner commit an empty carry list in 1014/2
after current selection. Keep learned knowledge and current cues. Watch for
slot contention, goal suppression, stale reads and subsequent task loss.

Changed reads / observed reads — maintenance 2/112, carry 10/10. Changed operands in 4/30 arms
(relapse, intention). A0 exposure window includes 6 attempts
and 0 communication opportunities. Public differences in 3 arms
(relapse, intention), 11 act and 0 communication differences.
Distinct public arm contrasts after intervention — expression, opportunity, intention, skill, attachment.
Decision histories differ in 3 arms. Choice rows differ at 11 opportunities
(relapse, intention). Largest probability shift among aligned choices 100.000 percentage points.
Missing / additional addressed draws — 3 / 0.
Lost watches — none.

At 9 in relapse both arms started acting instead of withholding. This
repeated through 13 for ten extra applied attempts. Relapse/0 changed from
certain contact two to 13/16 for one. Intention/1 switched blocked attempts
at 7. Two changed allocations on the altered trajectory can affect later
decisions via maintenance history. The carry writes are interventions, not
proof that every prior list was read. Reopen with reminders removed after a
successful activation and a distractor consuming the last spare slot.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A6 | 278 | 13491 | 66 | 1759 | 8983 | 13022 | 3041 | 47 | 232 | 22 | 11908 | 210 |
| Δ | 0 | +8 | 0 | +2 | +9 | +19 | +59 | -3 | 0 | 0 | +19 | 0 |

SHA-256 `bc92d390bd958b4364dba3b03e83199e7ef7e81c236a4221d77f14e048f676f5`.

### A7 · Goals and prospection

[Intervention](../../src/test/familyA7.test.ts) · [receipt](CHARACTER_REDUCTION_A7.json.gz) · F-12.7

At strategy input withhold selected prospective instructions without changing
route knowledge or availability. At priority delivery withhold task motives
derived from importance, urgency and horizon. Keep the original evaluation
report and downstream independent sources. Watch for source-basis mismatches,
reminder losses and delayed actions. Separate value and protective goal routes
remain outside this cut.

Changed reads / observed reads — instructions 0/112, priority 96/112. Changed operands in 30/30 arms
(expression, opportunity, memory, reappraisal, relapse, identity, need, sensing, sleep, intention, skill, person, relationship, longitudinal, attachment). A0 exposure window includes 81 attempts
and 18 communication opportunities. Public differences in 28 arms
(expression, opportunity, memory, relapse, identity, need, sensing, sleep, intention, skill, person, relationship, longitudinal, attachment), 81 act and 17 communication differences.
Distinct public arm contrasts after intervention — none.
Decision histories differ in 28 arms. Choice rows differ at 82 opportunities
(expression, opportunity, memory, relapse, identity, need, sensing, sleep, intention, skill, person, relationship, longitudinal, attachment). Largest probability shift among aligned choices 67.448 percentage points.
Missing / additional addressed draws — 50 / 0.
Lost watches — channel × 2, execution × 2, procedural × 4.

Expression/0 at 2 lost contact one and its glyph. All 81 public attempts
and 13 deliveries disappeared, including the four original pair contrasts.
Unlike A2, both relapse arms still explicitly withheld five times each.
Task priority was live, but no selected prospective instruction reached its
reader. Reopen with an actually remembered plan, a delay change and matched
urgency before deciding whether future valuation can share current priority.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A7 | 278 | 12712 | 61 | 1622 | 7492 | 11124 | 2476 | 0 | 232 | 22 | 9936 | 210 |
| Δ | 0 | -771 | -5 | -135 | -1482 | -1879 | -506 | -50 | 0 | 0 | -1953 | 0 |

SHA-256 `7fb1ee72be8328be63743bd8c757f9d39ae7938998f9e124e54e822465811c45`.

### A8 · Skill and competence

[Intervention](../../src/test/familyA8.test.ts) · [receipt](CHARACTER_REDUCTION_A8.json.gz) · F-12.8

At disusedSkill hold the execution K and its practice association check at
the first admitted anchor K per procedure. No practice precedes that first
assessment. Keep actual learning writes, decay, practice counts, physical
permission, impairment, difficulty and obstruction. Watch for broken associations
and diverging observed performance. Learned strategy beliefs remain separate.

Changed reads / observed reads — performance 22/91, association 22/91. Changed operands in 8/30 arms
(relapse, sleep, skill, longitudinal). A0 exposure window includes 28 attempts
and 0 communication opportunities. Public differences in 2 arms
(skill), 5 act and 0 communication differences.
Distinct public arm contrasts after intervention — expression, opportunity, attachment.
Decision histories differ in 0 arms. Choice rows differ at 0 opportunities
(none).
Missing / additional addressed draws — 0 / 0.
Lost watches — none.

All starting anchors were zero. Five applied attempts became blocked in
skill, both arms at 4 and 9 and arm 0 at 10. The last change erased the
original skill contrast. Choice and draw equality missed every failure.
The association check repeats the same K for practice and must not be
double-counted as a second action. Reopen with a nonzero initial K,
disuse across an impairment boundary and equal attempts after interference.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A8 | 278 | 13483 | 66 | 1757 | 8974 | 13000 | 2977 | 50 | 232 | 22 | 11884 | 210 |
| Δ | 0 | 0 | 0 | 0 | 0 | -3 | -5 | 0 | 0 | 0 | -5 | 0 |

SHA-256 `b9ecda9d1d51657262c8c1502f4e90eb423e28bab015104c3a409735154c7d4c`.

### A9 · Habit and reinforcement

[Intervention](../../src/test/familyA9.test.ts) · [receipt](CHARACTER_REDUCTION_A9.json.gz) · F-12.9

At habit candidate and reason readers supply zero cue strength and omit
first-person reward samples, recomputing estimates from independent reports.
Preserve practice, known availability, current demand, learning, identity and
actual reward. Check relapse and later recovery. Keep learned history out
of the intervention outside these two synchronous choice readers.

Changed reads / observed reads — offer 16/144, cue 10/70, reason 16/144. Changed operands in 2/30 arms
(relapse). A0 exposure window includes 6 attempts
and 0 communication opportunities. Public differences in 0 arms
(none), 0 act and 0 communication differences.
Distinct public arm contrasts after intervention — expression, opportunity, skill, attachment.
Decision histories differ in 1 arms. Choice rows differ at 1 opportunities
(relapse). Largest probability shift among aligned choices 67.448 percentage points.
Missing / additional addressed draws — 3 / 0.
Lost watches — none.

In relapse/0 at 12 contact one fell from 259/384 to unavailable. Contact
two became certain, still withheld. Three draws vanished. Ten cue reads
were at 1/2 and 60 were already zero. A few exposed decisions cannot justify
dropping this history. Reopen with cue reversal, equal reward means on
different supports and a later chance to practice without instructions.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A9 | 278 | 13483 | 66 | 1757 | 8974 | 13003 | 2982 | 47 | 232 | 22 | 11889 | 210 |
| Δ | 0 | 0 | 0 | 0 | 0 | 0 | 0 | -3 | 0 | 0 | 0 | 0 |

SHA-256 `444de92592f5d6f624d92cb14582b131489d60eaa2cc72ba8ff2992c71e1de12`.

### A10 · Person models

[Intervention](../../src/test/familyA10.test.ts) · [receipt](CHARACTER_REDUCTION_A10.json.gz) · F-12.10

At social appraisal keep every associated task key and replace the delivered
person-specific likelihood with unknown. Omitting a key would default to certainty.
Withdraw knowledge relevance at the social motive reader. Retain observed conduct,
permissions and belief history. Separate person uses in relationship and reporting
remain unresolved. Check source association and downstream social response.

Changed reads / observed reads — likelihood 76/112, knowledge 0/8. Changed operands in 20/30 arms
(memory, relapse, need, sensing, sleep, intention, person, relationship, longitudinal, attachment). A0 exposure window includes 54 attempts
and 8 communication opportunities. Public differences in 3 arms
(sleep, relationship), 3 act and 0 communication differences.
Distinct public arm contrasts after intervention — expression, opportunity, skill, relationship, attachment.
Decision histories differ in 14 arms. Choice rows differ at 20 opportunities
(need, sensing, sleep, relationship, longitudinal). Largest probability shift among aligned choices 27.778 percentage points.
Missing / additional addressed draws — 16 / 2.
Lost watches — none.

The same public opportunities as A4 and A5 changed, both sleep arms at 4
and relationship/0 at 9. At need/0 instant 4 the first-contact probability
went from 47/72 to 7/9. All eight relevance checks were already neutral.
The absence of a prediction differs from predicting zero. Reopen under
contradictory conduct and separate observer access before combining social
and task expectations.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A10 | 278 | 13355 | 66 | 1753 | 8977 | 13008 | 2981 | 36 | 232 | 22 | 11892 | 210 |
| Δ | 0 | -128 | 0 | -4 | +3 | +5 | -1 | -14 | 0 | 0 | +3 | 0 |

SHA-256 `7d2096eb698f8b22a0d0775bd51846be1c77c5e07eed875afe2575ef4429af3a`.

### A11 · Relationship and attachment

[Intervention](../../src/test/familyA11.test.ts) · [receipt](CHARACTER_REDUCTION_A11.json.gz) · F-12.11

At relationshipExecution.raw return the original standing signals to later
readers, withholding dyadic history, attachment, loss and relationship lens
additions together. Retain cues, person predictions, identity, actual contact
availability and encounter updates. Monitor social provenance, exposure and
repair. Keep diagnostic producer reports. No isolation of individual lenses.

Changed reads / observed reads — standing 28/112. Changed operands in 12/30 arms
(need, sensing, sleep, relationship, longitudinal, attachment). A0 exposure window includes 31 attempts
and 6 communication opportunities. Public differences in 3 arms
(sensing, attachment), 5 act and 3 communication differences.
Distinct public arm contrasts after intervention — expression, opportunity, skill.
Decision histories differ in 12 arms. Choice rows differ at 27 opportunities
(need, sensing, sleep, relationship, longitudinal, attachment). Largest probability shift among aligned choices 58.333 percentage points.
Missing / additional addressed draws — 2 / 10.
Lost watches — none.

Both sensing arms switched from contact one to two at 4. In attachment/0
the same switch at 2, 3 and 4 changed a true claim to empty delivery and
erased the original contrast. At need/0 contact one fell from 47/72 to
25/72 even with the same outcome. Reopen with repair after rupture and
independent changes in contact availability, person estimate and bond.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A11 | 278 | 13476 | 65 | 1754 | 8972 | 12996 | 2974 | 58 | 232 | 22 | 11887 | 210 |
| Δ | 0 | -7 | -1 | -3 | -2 | -7 | -8 | +8 | 0 | 0 | -2 | 0 |

SHA-256 `7d5032f9f2bb0b276d99d949381666d323ce695b84801561001181e702c48873`.

### A12 · Identity and disposition

[Intervention](../../src/test/familyA12.test.ts) · [receipt](CHARACTER_REDUCTION_A12.json.gz) · F-12.12

At finalFormationSignals disable earned standing while retaining the journal
and expression meaning. At selfBelief.raw keep the original ordinary signals,
restoring their priority support via replacedTask. Keep appraisal, eligibility,
identity feedback writes and independent relationship contributions. Check
later choices and overlapping evidence. No erasure of stored history.

Changed reads / observed reads — replacement 2/112, standing 14/112, self 2/2. Changed operands in 4/30 arms
(identity, longitudinal). A0 exposure window includes 14 attempts
and 4 communication opportunities. Public differences in 0 arms
(none), 0 act and 0 communication differences.
Distinct public arm contrasts after intervention — expression, opportunity, skill, attachment.
Decision histories differ in 4 arms. Choice rows differ at 6 opportunities
(identity, longitudinal). Largest probability shift among aligned choices 50.000 percentage points.
Missing / additional addressed draws — 6 / 3.
Lost watches — none.

At identity/0 instant 4 contact two changed from certain to a 1/2 chance,
yet it was still chosen. Both identity arms changed at 3 and 4, both
longitudinal arms at 6. The self adjustment and ordinary priority support
must move together. Reopen with conflicting earned history, independent
standing sources and later choices under matched circumstances.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A12 | 278 | 13483 | 66 | 1757 | 8974 | 13003 | 2982 | 47 | 232 | 22 | 11889 | 210 |
| Δ | 0 | 0 | 0 | 0 | 0 | 0 | 0 | -3 | 0 | 0 | 0 | 0 |

SHA-256 `b75d1c4bc0f2c77dcf54f5d7327692b0e0d8f256d10eb9647728da3aecd26366`.

### A13 · Communication

[Intervention](../../src/test/familyA13.test.ts) · [receipt](CHARACTER_REDUCTION_A13.json.gz) · F-12.13

At communication observeEffect close the outgoing claim or glyph and display
gates only during emission. Keep the original source, expression, physical
attempt, recipient permissions, interpretation and learning. Never extract
private content. Compare empty envelopes separately from recipient deliveries.
Watch for access or context mismatch and any delayed effects.

Changed reads / observed reads — delivery 17/17, display 5/5, envelope 0/17. Changed operands in 6/30 arms
(expression, identity, attachment). A0 exposure window includes 17 attempts
and 18 communication opportunities. Public differences in 3 arms
(expression, attachment), 0 act and 8 communication differences.
Distinct public arm contrasts after intervention — expression, opportunity, skill, attachment.
Decision histories differ in 0 arms. Choice rows differ at 0 opportunities
(none).
Missing / additional addressed draws — 0 / 0.
Lost watches — none.

Five populated glyphs in expression and three true claims in attachment/0
became empty, losing 13 recipient deliveries. Nine envelopes were already
empty. At expression instant 2 the opposite interpretations of each glyph
both disappeared. Pair contrasts still exist because actions differ.
No public affect cue was available. Reopen with a visible cue or a later
choice based on what an authorized recipient actually learned.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A13 | 278 | 13468 | 66 | 1752 | 8974 | 13003 | 2969 | 50 | 232 | 22 | 11889 | 210 |
| Δ | 0 | -15 | 0 | -5 | 0 | 0 | -13 | 0 | 0 | 0 | 0 | 0 |

SHA-256 `e6c399c39f3b147b2152bd6acf24cc4ee3a78270ab0d0e36a5e4e954aff7bb4c`.

### A14 · Autonomy and execution

[Intervention](../../src/test/familyA14.test.ts) · [receipt](CHARACTER_REDUCTION_A14.json.gz) · F-12.14

At monitorRoute withhold prior performance feedback from failure-driven route
changes. At interferenceAppraisal use no prior interference episodes. Keep
route availability, frozen intents, ability, current observations, opportunity,
world obstruction, witnesses and learned records intact. Watch for plan/visit
mismatches. No suppression of action itself or retrospective cause queries.

Changed reads / observed reads — monitor 0/270. Changed operands in 0/30 arms
(none). A0 exposure window includes 0 attempts
and 0 communication opportunities. Public differences in 0 arms
(none), 0 act and 0 communication differences.
Distinct public arm contrasts after intervention — expression, opportunity, skill, attachment.
Decision histories differ in 0 arms. Choice rows differ at 0 opportunities
(none).
Missing / additional addressed draws — 0 / 0.
Lost watches — none.

UNEXERCISED. Of 270 route checks, 258 had no earlier outcomes and 12 had
one. None changed the failure count or switched routes. No interference
appraisal call occurred. The opportunity case still exercised an external
block, which is deliberately unchanged. Reopen after two consecutive
observed failures on the same visit with another route available and an
explicit query about repeated interference. No removal inference.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A14 | 278 | 13483 | 66 | 1757 | 8974 | 13003 | 2982 | 50 | 232 | 22 | 11889 | 210 |
| Δ | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

SHA-256 `eaf616b459f4824b263962d51a9e591a95093e4a71c67a78da3214886b4dedbd`.

### A15 · Longitudinal personhood

[Intervention](../../src/test/familyA15.test.ts) · [receipt](CHARACTER_REDUCTION_A15.json.gz) · F-12.15

Eligibility only. The pinned manifest and 0.186 input grammar declare no
cross-episode boundary. Do not infer one from episode writes, time gaps,
practice, phase changes or scenario names. Bind the reviewed manifest,
log the closed gate at each deliberation and retain all prior-episode reads.
Check no public or draw change and compare terminal hashes. No conclusion
about removing prior learning. Close the map with cross-family results.

Changed reads / observed reads — boundary 0/112. Changed operands in 0/30 arms
(none). A0 exposure window includes 0 attempts
and 0 communication opportunities. Public differences in 0 arms
(none), 0 act and 0 communication differences.
Distinct public arm contrasts after intervention — expression, opportunity, skill, attachment.
Decision histories differ in 0 arms. Choice rows differ at 0 opportunities
(none).
Missing / additional addressed draws — 0 / 0.
Lost watches — none.

UNEXERCISED. All 30 terminal save fingerprints matched A0. This is
an eligibility result only. The longitudinal pair varies hidden truth inside
a continuing history. There is no authorized boundary at which to cut
learned contributions jointly. Reopen with a declared boundary, a documented
mapping of earlier learning to later readers, and a decision that distinguishes
two acquired biographies while holding present circumstances fixed.

All five serial groups per family A3–A15 completed. The shared readout
and family switches passed type checking. The 16 receipts and one map fit
the survey cap. A0, A1 and A2 retain their original correction notes.
No follow-on simulation, acceptance replay or mechanism ablation ran.

| Path | Instants | Fields | Peak | End | Events | Contributions | Diffs | Draws | Adds | Removes | Outputs | Episodes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A15 | 278 | 13483 | 66 | 1757 | 8974 | 13003 | 2982 | 50 | 232 | 22 | 11889 | 210 |
| Δ | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

SHA-256 `78c929731f7742379ce2a60586312df5a8b3ca532d228d8a7272e27bac4df300`.
