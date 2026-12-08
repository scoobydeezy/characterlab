# M528 — final Family12.7 replay: temporal goals, last11 and controls (M347)
On final0.186 the one character keeps two independent goals with different horizons.
The last11 original M279 temporal histories (cohorts2/3) pass with their original
valuations, decisions, receipts and workspace contents. All25 histories (M527 and M528)
keep complete correspondence: 200 conditional distributions checked against captured
dice, the three observer pairs equal, forecast correction moving the long factor from1/4
to1/1, and main completing both goals independently. Main repeats, continues and rolls
back exactly at two injected faults. The forecast correction continues exactly, and the
old-policy M277 carry still corresponds. All six M347 gates pass, and every record equals
accepted M347 (0.167). This is the fourth package of the final Family12.7 series
(clause 8).

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan 82b1fe70; base 82b1fe70.
[Checks](ASSEMBLED_CHARACTER_M528_CHECKS.txt); evidence ASSEMBLED_CHARACTER_M528_EVIDENCE.json
(2779073 bytes) is kept as evidence-archives/ASSEMBLED_CHARACTER_M528_EVIDENCE.json.gz
(manifest entry). New test assembledTemporalCompletionFinal.test.ts is generated (gen527
M528) from assembledTemporalCompletionCarry.test.ts: fixtures receive
finalHabit(liftCurrent(...)); reads of accepted M346 evidence read M527. No production,
formal, fixture or law change.

## Retained failures and classifications
1. M279 source gate: the registry comparison failed as in M527. It now requires exactly
   the M279 slots plus only the two empty final slots.
2. Old-policy carry: the M277 counted source was compiled under the reference's rules
   version, which on final is0.186, and failed on slot count. It now takes the
   reference's0.167 version (finalHabit's prior) and passes through the same accepted
   finalHabit receiver.
3. Old-policy carry: compareDisuseCarry against M277 then failed on "ALL other runtime
   outputs", the M527 signature. Both disuse comparisons (M277 and M279) now use
   compareDisuseCarryFinal. It passes only if the formation reason reports are equal in
   content and order and every other state and output byte passes the unchanged
   comparison. No separate byte read was made for this run, because the failure record
   captured the correction run, not the old-policy run. The wrapper's pass is the check.
The two failure records (both old-policy carry) are kept in the evidence. Only failing
or unrun gates were rerun; the25 histories, complete correspondence, findings and main
repeat were not.

correspondence528 passes. Every accepted record is present, plus the two retained
failure records. Every non-block value equals accepted M347 except identity (rules and
terminal/continuation/diagnostic save hashes). Fourteen saves (5786 trace rows)
correspond through the shared final-save reader, with no positive-formation strict
reading and no canonical description order. Eleven registries are the accepted0.167
slots plus only the two empty final slots, and11 source blocks are byte-exact.

Budget: verification is 1811.618s, over the 1800s package budget by the retained-failure
reruns (three reruns of about 90s collection each). No check was skipped to fit.

M347's0.167 receipts, M279 and M277 stay historical. Next M529: M348 procrastination,
first histories and controls (12.7-1/5). RO010/015/020 stay conditional. No UI/Campaign4.

Types, the11 histories, the six gates, correspondence528, preservation,
boundaries/evidence/research and staged checks pass.
Verification 1811.618s of 1800s (19 logged commands, 3 failed); longest 413.061s.
