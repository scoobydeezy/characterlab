# Character optimization proposal

Find the smallest continuing character that still explains and reproduces the accepted behavior.
Aim to remove independent state, repeated work and code. Measure what each cut saves and which
counterexample would make us put it back. The owner accepted Studio for this handoff on
2026-12-11. This proposal makes no changes to the character.

## What stays fixed

- Git revision `205bd30dbf2ad56f8be9a33d9cc9d8b79bd55963` pins the merged Studio, full
  character, scenarios, manifests and comparison tools. Keep the reference reproducible from
  Git. No source tree copies, rewritten baselines or separate models per situation.
- [M570](ASSEMBLED_CHARACTER_M570_RESULT.md) defines the accepted 0.186 domain and nine
  conditions across 21 members, 15 families and 132 clauses. Compare Studio's editable
  0.187 profiles with full 0.187 separately. Keep non-preset configurations admissible.
- Use the existing world inputs and perceived stand-ins. No physics engine, population,
  content expansion or new screens. Keep the effects of actions on the body, the difference
  between actual and perceived state, and the consequences of learned experience.

## First three decisions

1. **Where does the work go?** Run the bounded [O1 measurement](CURRENT.md). Separate the
   character advancing from inspecting it, saving it and rebuilding history. Record counts
   and bytes alongside timings. A faster viewer counts only as a viewer improvement.
2. **Which repeated work can we delete exactly?** Attempt one measured change. If repeated
   serialization dominates, reuse one settled snapshot and decision history per checkpoint.
   If state copying dominates, test eliminating a redundant copy while keeping transaction
   isolation, failure rollback and immutable observations. Protect the frozen dependencies.
   Skip this step if neither has a clear payoff. No general cache or framework.
3. **Which fact can we stop storing?** Start at the boundary between bodily evidence and
   motivation. Find one real persisted value, its writers, readers and lifetime. Test
   deriving it from permitted observations, calibration and elapsed time. If the value is
   already derived or uniquely carries history, record that finding and move on. Never
   reconstruct a perception from hidden body truth. Count any new inputs or indexes in the cost.

The third question comes early because an error in sensing can propagate through attention,
memory, appraisal and action. Use equal bodies with different sensing, identical evidence with
different hidden truth, and a later recall or choice that consumes the evidence. Include a
missing observation and a save boundary. Check RO-C3-008 and any affected memory obligations.
A counterexample that needs independent state is a useful result. Stop after this decision
for review before expanding to memory, options or other mechanisms.

## How a cut earns its place

| Change | Required comparison |
| --- | --- |
| Exact implementation change | Same inputs, model and run identities. Match state, outputs, trace and decision history bytes at every settled instant, final save and restored continuation. Include failure atomicity when changing ownership or transactions. |
| Different representation or law | Declare a version, domain, affected clauses, competing implementation and semantic mapping before coding. Compare live evidence, provenance, updates, reasons, exact probabilities, decisions, executed effects and later learning under matched draws. Test each version's own deterministic continuation. |
| Proposed replacement of the full character | Reconcile all 21 members and 132 clauses against the nine conditions, with fresh comparisons where dependencies changed and explicit justification for carried evidence. Preserve every discrepancy. A narrower success stays bounded. |

Use the pinned [15 pairs](../../src/ui/breadth.json) and [recorded checkpoints](../../src/ui/breadthBaseline.json)
as a regression screen. Run affected pairs during a cut and all 30 arms before replacement.
Use the existing Studio adapter boundary for a real successor. Share scenario inputs, let each
engine decode its own state and use [inspection/1](../../src/ui/inspection.ts) to locate the
first divergence. Identity changes require semantic review. Unsupported, ambiguous or absent
fields and unmatched draws stay visible. A matching winner alone cannot establish equivalence.

Before changing a mechanism, consult the [ledger](REFERENCE_MECHANISM_LEDGER.md) and
[obligations](RESEARCH_OBLIGATIONS.json). Record relevant IDs, triggers, scope and reopen
conditions. RO-C3-009 remains conditional for identity versus retained history.
Follow Research Brief §§9, 17 and 22.2 and Campaign Plan §7. Rank later candidates by upstream
impact, discriminating phenomena, provenance risk, numerical validity and the availability
of a serious alternative. Production value breaks ties.

## Stop rules

- One bounded card, one validation job, one compact result. State the proposed deletion,
  primary measure, tolerated tradeoffs, negative control and failure condition in advance.
  Keep the existing file, time and evidence limits. No fixture tuning or seed searches.
- Report net changes in retained state, reachable runtime code, time per settled instant and
  checkpoint size, with history and tooling costs separate. Include any replacement work.
  Treat timing within run variation as inconclusive. Reject changes with no demonstrated gain.
- Record each tested distinction as RETAINED, DERIVED, MERGED, COMPRESSED, RETRACTED or
  UNRESOLVED with evidence and limits. Preserve failed comparisons. Stop on unexplained
  divergence, exhausted budget or passing checks. No follow-on verifier campaign.
