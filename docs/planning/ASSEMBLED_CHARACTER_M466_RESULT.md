# M466 — final HABIT replay: tolerance and absence
The one final character earns tolerance by actually taking a dose. Later delivery
under Reciprocal attenuation falls 40/3, 10, 8, 20/3 against Unattenuated 40, and its
perceived body state and reasons change with it. Unseen reserve stays outside
cognition. A perceived zero reward is learned (2 samples, mean300; live reason3/10
at10) without disclosing physical success. After acquired adaptation, physical
absence gives a deficit at the same level (LinearGap2/5 vs naive0); support removes
it without deleting adaptation. M325 (12.9-7) and M369 (12.9-8) pass unchanged on
final0.186. This is the sixth package of the final HABIT/Family12.9 series.

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan781d1bfc, pre-code amendment
83bf9a6c; base e8b420f5. [Checks](ASSEMBLED_CHARACTER_M466_CHECKS.txt),
[evidence](ASSEMBLED_CHARACTER_M466_EVIDENCE.json).
Three new test paths, generated with unchanged assertions through M461's version-only
receiver: assembledToleranceFinal.test.ts, assembledRewardZeroFinal.test.ts (split out
of the planned tolerance file because the two originals' imports collide) and
assembledAbsenceFinal.test.ts. One shared test-reader change, described below. No
production, formal, fixture or historical-evidence change.

| Gate | Final0.186 |
| --- | --- |
| tolerance325 | Earned2/3/4/5 in both laws; Reciprocal40/3,10,8,20/3 vs40; views at3/5/7 nets77/197,7/19,7/22 vs77/197,49/169,7/27; captured four-option arbitration1/4 each |
| continuation325 | Repeat and checkpoint3 with receipt pending restore exactly to101; learned start rejected |
| hidden325 | Unavailable appraisal and whole observer-safe equality despite unequal private effects |
| reward325 zero | Applied vs Blocked: equal learning (2/mean300) and observer view; activation reference equals M220 and differs from final |
| absence369 | Nine cases x three laws as at M369 (acquiredAbsent2/5,1/5,0; naive0; support0); acquiredAbsent 18 adaptation patches; finite7,623 checks, six domain rejects; save3 restores and all-prefix continuations exact |

Correspondence: every non-block value equals M325/M369's except registry, save,
checkpoint, prefix and observer-safe hashes. M325 tolerance kept only save hashes, so
it is compared on every semantic value; the final saves are now packed. The 27 M369
saves (save3/at5/terminal) and the two reward-zero runs (state/outputs/trace) correspond
with accepted0.167 through the shared reader: 2,502 trace rows, all formation P=0, no
strict save. Protected5 state is byte-exact in all nine cases. Protected5 outputs are
within-version and also byte-equal to0.167; the trace5 projections are within-version
and not byte-equal, because they include the formation rows.

Owner ruling2026-12-06. correspondence466 first failed on reward zero's state. Final
formation0.180 sorts each described raw's descriptions canonically, even at P zero.
At0.167, reward's experiencedPleasure preceded protection's protectiveGoal, so the two
swap at 0.186. The swap reaches identity eligibility's stored raw (state 415/2) and
152/150 trace/output fields. With that sort applied, state, every trace row and all
non-formation outputs are byte-equal. Probabilities, sources, choices and learning are
unchanged. The formation contract's P-zero wording ("preserve every preexisting
description", equal non-formation state/output) does not describe this sort. That is
recorded as a known discrepancy, with no production change. The shared reader
(fixtures/finalSaveCorrespondence.ts) gains one named class, canonical description
order. Both sides are compared with that sort; everything else stays exact, and each
use is counted. It was used only in the two reward-zero runs, and none of the 27
absence saves needed it. M461–465's saves were already exact.

Two correspondence failures are retained in the log: the description order above,
and a reader miss. The current absence test records terminalAssessment, which M369's
code did not. The reader now requires it to equal M369's probes[4], and it does. All
diagnostic scripts and their output are in the log. Assertions are unchanged.

Kept at M325/M369, not rerun: M369's independent repeat (all-prefix restores cover
determinism); reward325 masked and known-zero (12.1 gates); the retained0.159 zero
control, whose activation reference is read from M325's packed outputs. M325's
write-time M271/M268 checks and M369's saved failures stay historical.
RO010/015/020 stay conditional. Next M467: substitution M330 (12.9-4/5).
Corpus19/21; HABIT, REL and nine work-order conditions remain. No UI/Campaign4.

Raw1,901,294 bytes are archived losslessly in1,366,748 bytes; exact path/hash and restore verified.

Types, tolerance325, continuation/hidden, reward zero with absence cases/finite, all-prefix, correspondence466,
diagnostics, preservation, boundaries/evidence/research and staged checks pass. Verification 1338.233s of 1800s
(21 commands, 2 failed and retained); longest 290.591s.
