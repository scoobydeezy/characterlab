# M477 — final HABIT replay: relapse controls (first five)
The one final character keeps the relapse explanations apart. A different cue removes
the habit's contribution (p(A)259/384 -> 1/64 at12, B sampled). Unseen training leaves
no learning, and the character withholds throughout. With no goal there is nothing to
lapse from: A throughout at13/16. Negative information lowers the expectation (mean
200 -> 167) without removing the lapse at12. Retiring the goal at11 releases A
(B,B,A,A,A), which is not a maintained-goal lapse. M377's otherCue, unseenTraining,
noGoal, negativeBelief and retired pass unchanged on final0.186. This is the
seventeenth package of the final HABIT/Family12.9 series (relapse, 12.9-10).

Candidate063bdd726b79bf751d5606ef90334f5343e5854c; plan b744a097; base b744a097.
[Checks](ASSEMBLED_CHARACTER_M477_CHECKS.txt), [evidence](ASSEMBLED_CHARACTER_M477_EVIDENCE.json).
New test assembledRelapseControlsFinal.test.ts is generated from
assembledRelapseControls.test.ts with unchanged assertions through finalRelief. The
receiver checks prior registry, initial state, inputs and header against M377.
'controls complete' reads final main-7 (M475). M377's saved reason-reader test is its
diagnosis of its own failure and stays historical. No production, formal or fixture change.

| Control | Choices9..13 | p(A)9..13 | Source change |
| --- | --- | --- | --- |
| otherCue | B,B,B,B,B | 0,0,0,1/64,0 | cue12 off |
| unseenTraining | B,B,B,B,B | 0 throughout | acquisition denied (5) |
| noGoal | A,A,A,A,A | 13/16 throughout | no adoption9 |
| negativeBelief | B,B,B,A,B | 0,0,0,259/384,0 | negative report11 |
| retired | B,B,A,A,A | 0,0,13/16,13/16,13/16 | retired11 |

Correspondence: 5 terminal saves correspond with accepted0.168 through the shared
reader: 5,343 trace rows, all formation P=0, no strict save and no use of the ruled
description order. All 125 probe blocks are byte-exact (appraisal, control,
protection, decision, raw). Every other non-block value equals M377's, except the
registry and prefix save hashes, and except the signals noted below.

One correspondence failure is retained, a reader miss. M377's accepted records for
otherCue, unseenTraining, noGoal and retired (and lost, M478) keep the empty signal
views produced by its faulty reader (c7d76ba1). M377 saved the corrected reads
separately in reasonReaderCorrection without rerunning. The final runs use the
corrected reader. The diagnostic in the log shows that all 97 differences are those
signals. In each case the accepted view is empty, and the final signals equal M377's
corrected read of the same decision bytes (equal decision hashes). The reader now
compares those signals with the corrected reads after checking both facts (20 probes
counted), and the rerun passes. negativeBelief was rerun after M377's correction and
matches directly. No assertion changed.

Session interruption: the second command (noGoal, negativeBelief) was killed when the
previous Claude Code session ended. noGoal had passed and been written; negativeBelief
left no record. This is logged, and only the unfinished cases ran next. Passing cases
were not rerun. RO010/015/020 stay conditional. Next M478: lost, deniedCard,
absentUnknown, hiddenAllowed, hiddenBlocked and controls complete. Corpus19/21; HABIT,
REL and nine work-order conditions remain. No UI/Campaign4.

Raw2,245,650 bytes are archived losslessly in1,578,367 bytes; exact path/hash and restore verified.

Types, otherCue/unseenTraining, noGoal, negativeBelief/retired, diagnostics,
correspondence477, preservation, boundaries/evidence/research and staged checks pass.
Verification 1156.701s of 1800s (17 logged commands, 2 failed and retained: the
interrupted command and the reader miss); longest 342.420s.
